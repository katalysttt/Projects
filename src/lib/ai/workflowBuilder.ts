import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";

// Structured shape stored in Workflow.definition. Keep in sync with the
// tool schema below and with src/lib/workflow-engine.ts, which interprets it.
export const workflowDefinitionSchema = z.object({
  name: z.string(),
  description: z.string(),
  trigger: z.object({
    type: z.enum(["task_overdue", "task_created", "schedule"]),
    config: z.record(z.string(), z.unknown()).default({}),
  }),
  steps: z
    .array(
      z.object({
        type: z.enum(["slack_message", "reassign_task", "create_task", "notify_channel"]),
        config: z.record(z.string(), z.unknown()).default({}),
      })
    )
    .min(1),
});

export type WorkflowDefinition = z.infer<typeof workflowDefinitionSchema>;

interface WorkflowContext {
  workspaceName: string;
  connectedProviders: string[];
  taskSample: { title: string; status: string; assignee: string | null; dueAt: string | null; provider: string }[];
  userPrompt?: string;
}

const WORKFLOW_TOOL: Anthropic.Tool = {
  name: "propose_workflow",
  description: "Propose a single automated workflow for the team based on their connected tools and task patterns.",
  input_schema: {
    type: "object",
    properties: {
      name: { type: "string", description: "Short, human-friendly workflow name" },
      description: { type: "string", description: "One sentence explaining what this workflow does and why" },
      trigger: {
        type: "object",
        properties: {
          type: { type: "string", enum: ["task_overdue", "task_created", "schedule"] },
          config: {
            type: "object",
            description:
              "Trigger-specific settings, e.g. { \"hoursOverdue\": 24 } for task_overdue or { \"cron\": \"0 9 * * 1-5\" } for schedule",
          },
        },
        required: ["type", "config"],
      },
      steps: {
        type: "array",
        minItems: 1,
        items: {
          type: "object",
          properties: {
            type: { type: "string", enum: ["slack_message", "reassign_task", "create_task", "notify_channel"] },
            config: {
              type: "object",
              description:
                "Step-specific settings, e.g. { \"messageTemplate\": \"...\" } for slack_message",
            },
          },
          required: ["type", "config"],
        },
      },
    },
    required: ["name", "description", "trigger", "steps"],
  },
};

function getClient() {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error(
      "ANTHROPIC_API_KEY is not set. Get a key at https://console.anthropic.com/ and add it to your environment."
    );
  }
  return new Anthropic({ apiKey });
}

export async function generateWorkflow(context: WorkflowContext): Promise<WorkflowDefinition> {
  const client = getClient();

  const systemPrompt = `You are the AI workflow builder inside Alliance, a workflow automation product for remote teams.
Given a workspace's connected tools and a sample of its current tasks, propose ONE concrete, useful automation.
Prefer workflows that chase overdue work, keep assignments balanced, or reduce manual status chasing.
Only reference providers that are actually connected. Call the propose_workflow tool exactly once with your answer.`;

  const userPrompt = `Workspace: ${context.workspaceName}
Connected tools: ${context.connectedProviders.join(", ") || "none yet"}
Sample of current tasks (JSON): ${JSON.stringify(context.taskSample).slice(0, 4000)}
${context.userPrompt ? `\nThe team specifically asked for: ${context.userPrompt}` : ""}`;

  const response = await client.messages.create({
    model: "claude-sonnet-5",
    max_tokens: 1024,
    system: systemPrompt,
    messages: [{ role: "user", content: userPrompt }],
    tools: [WORKFLOW_TOOL],
    tool_choice: { type: "tool", name: "propose_workflow" },
  });

  const toolUse = response.content.find(
    (block): block is Anthropic.ToolUseBlock => block.type === "tool_use"
  );
  if (!toolUse) {
    throw new Error("Claude did not return a structured workflow proposal.");
  }

  return workflowDefinitionSchema.parse(toolUse.input);
}
