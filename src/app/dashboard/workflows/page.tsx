import { requireWorkspaceForCurrentUser } from "@/lib/workspace";
import { prisma } from "@/lib/prisma";
import { WorkflowGenerator } from "@/components/dashboard/WorkflowGenerator";
import { WorkflowCard } from "@/components/dashboard/WorkflowCard";
import type { WorkflowDefinition } from "@/lib/ai/workflowBuilder";

export default async function WorkflowsPage() {
  const { workspace } = await requireWorkspaceForCurrentUser();

  const workflows = await prisma.workflow.findMany({
    where: { workspaceId: workspace.id },
    orderBy: { createdAt: "desc" },
    include: { runs: { orderBy: { ranAt: "desc" }, take: 1 } },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-ink-900">Workflows</h1>
      <p className="mt-1 text-sm text-ink-700">
        Automations Alliance runs on your behalf — overdue nudges, assignment rules and more.
      </p>

      <div className="mt-8">
        <WorkflowGenerator />
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        {workflows.length === 0 ? (
          <p className="text-sm text-ink-700">
            No workflows yet. Generate one above, or connect a tool first for better suggestions.
          </p>
        ) : (
          workflows.map((workflow) => {
            const definition = workflow.definition as unknown as WorkflowDefinition;
            return (
              <WorkflowCard
                key={workflow.id}
                id={workflow.id}
                name={workflow.name}
                description={workflow.description ?? ""}
                status={workflow.status}
                trigger={definition.trigger}
                steps={definition.steps}
                generatedByAi={workflow.generatedByAi}
                runs={workflow.runs.map((r) => ({
                  id: r.id,
                  status: r.status,
                  summary: r.summary,
                  ranAt: r.ranAt.toISOString(),
                }))}
              />
            );
          })
        )}
      </div>
    </div>
  );
}
