import { prisma } from "@/lib/prisma";
import { decryptToken } from "@/lib/crypto";
import { postSlackMessage } from "@/lib/integrations/slack";
import type { WorkflowDefinition } from "@/lib/ai/workflowBuilder";
import { IntegrationProvider, WorkflowRunStatus } from "@prisma/client";

// Executes ACTIVE workflows of type "task_overdue" for a workspace: finds
// matching overdue tasks that haven't been followed up on recently, then
// runs each step (currently: slack_message). Called from the follow-up
// cron route. Real production versions of "reassign_task" / "create_task"
// would call back into Asana; left as TODOs since they require write scopes
// beyond what a follow-up nudge needs.
export async function runOverdueFollowUps(workspaceId: string) {
  const workflows = await prisma.workflow.findMany({
    where: { workspaceId, status: "ACTIVE" },
  });

  const results: { workflowId: string; tasksNotified: number }[] = [];

  for (const workflow of workflows) {
    const definition = workflow.definition as unknown as WorkflowDefinition;
    if (definition.trigger.type !== "task_overdue") continue;

    const hoursOverdue = Number(definition.trigger.config.hoursOverdue ?? 24);
    const cutoff = new Date(Date.now() - hoursOverdue * 60 * 60 * 1000);

    const overdueTasks = await prisma.task.findMany({
      where: {
        workspaceId,
        status: { not: "DONE" },
        dueAt: { lt: cutoff },
        OR: [{ lastFollowUpAt: null }, { lastFollowUpAt: { lt: cutoff } }],
      },
      take: 25,
    });

    let tasksNotified = 0;
    for (const task of overdueTasks) {
      const ran = await executeSteps(workspaceId, definition, task);
      if (ran) tasksNotified += 1;
    }

    await prisma.workflowRun.create({
      data: {
        workflowId: workflow.id,
        status: WorkflowRunStatus.SUCCESS,
        summary: `Followed up on ${tasksNotified} overdue task(s).`,
      },
    });

    results.push({ workflowId: workflow.id, tasksNotified });
  }

  return results;
}

async function executeSteps(
  workspaceId: string,
  definition: WorkflowDefinition,
  task: { id: string; title: string; assignee: string | null; url: string | null }
) {
  let notified = false;

  for (const step of definition.steps) {
    if (step.type !== "slack_message") continue; // other step types: future work

    const integration = await prisma.integration.findUnique({
      where: { workspaceId_provider: { workspaceId, provider: IntegrationProvider.SLACK } },
    });
    if (!integration) continue;

    const channel = typeof step.config.channel === "string" ? step.config.channel : null;
    if (!channel) continue;

    const template =
      typeof step.config.messageTemplate === "string"
        ? step.config.messageTemplate
        : "Reminder: *{{title}}* is overdue{{assignee}}. {{url}}";

    const message = template
      .replace("{{title}}", task.title)
      .replace("{{assignee}}", task.assignee ? ` (assigned to ${task.assignee})` : "")
      .replace("{{url}}", task.url ?? "");

    const accessToken = decryptToken(integration.accessTokenEnc);
    await postSlackMessage(accessToken, channel, message);

    await prisma.followUp.create({
      data: { taskId: task.id, channel: "slack", message },
    });
    await prisma.task.update({ where: { id: task.id }, data: { lastFollowUpAt: new Date() } });

    notified = true;
  }

  return notified;
}
