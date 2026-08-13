import Link from "next/link";
import { requireWorkspaceForCurrentUser } from "@/lib/workspace";
import { prisma } from "@/lib/prisma";
import { AlertTriangle, CheckCircle2, Plug, Workflow } from "lucide-react";

export default async function DashboardOverviewPage() {
  const { workspace } = await requireWorkspaceForCurrentUser();

  const [totalTasks, overdueTasks, activeWorkflows, integrations, recentTasks] = await Promise.all([
    prisma.task.count({ where: { workspaceId: workspace.id } }),
    prisma.task.count({
      where: { workspaceId: workspace.id, status: { not: "DONE" }, dueAt: { lt: new Date() } },
    }),
    prisma.workflow.count({ where: { workspaceId: workspace.id, status: "ACTIVE" } }),
    prisma.integration.findMany({ where: { workspaceId: workspace.id }, select: { provider: true } }),
    prisma.task.findMany({
      where: { workspaceId: workspace.id },
      orderBy: { updatedAt: "desc" },
      take: 8,
    }),
  ]);

  const stats = [
    { label: "Total tasks tracked", value: totalTasks, icon: CheckCircle2 },
    { label: "Overdue right now", value: overdueTasks, icon: AlertTriangle },
    { label: "Active workflows", value: activeWorkflows, icon: Workflow },
    { label: "Connected tools", value: integrations.length, icon: Plug },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-ink-900">Overview</h1>
      <p className="mt-1 text-sm text-ink-700">Everything happening across {workspace.name}, in one place.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-2xl bg-white p-5 shadow-sm shadow-ink-900/5">
            <Icon className="h-5 w-5 text-violet-600" />
            <p className="mt-3 text-2xl font-bold text-ink-900">{value}</p>
            <p className="mt-1 text-sm text-ink-700">{label}</p>
          </div>
        ))}
      </div>

      {integrations.length === 0 && (
        <div className="mt-8 rounded-2xl bg-violet-500/10 p-6">
          <p className="text-sm font-semibold text-violet-700">Connect a tool to get started</p>
          <p className="mt-1 text-sm text-ink-700">
            Alliance needs at least one connected tool to build workflows and track tasks.
          </p>
          <Link
            href="/dashboard/integrations"
            className="mt-4 inline-block rounded-full bg-violet-500 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-600"
          >
            Connect Slack, Asana or Google Drive
          </Link>
        </div>
      )}

      <div className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-ink-900">Recent tasks</h2>
          <Link href="/dashboard/tasks" className="text-sm font-medium text-violet-600 hover:text-violet-700">
            View all
          </Link>
        </div>
        <div className="mt-4 overflow-hidden rounded-2xl bg-white shadow-sm shadow-ink-900/5">
          {recentTasks.length === 0 ? (
            <p className="p-6 text-sm text-ink-700">
              No tasks yet. Connect Asana and sync to pull in your team&rsquo;s work.
            </p>
          ) : (
            <table className="w-full text-sm">
              <tbody>
                {recentTasks.map((task) => {
                  const overdue = task.status !== "DONE" && task.dueAt && task.dueAt < new Date();
                  return (
                    <tr key={task.id} className="border-b border-ink-900/5 last:border-0">
                      <td className="px-5 py-3 font-medium text-ink-900">{task.title}</td>
                      <td className="px-5 py-3 text-ink-700">{task.assignee ?? "Unassigned"}</td>
                      <td className="px-5 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            overdue
                              ? "bg-coral-500/10 text-coral-500"
                              : task.status === "DONE"
                                ? "bg-emerald-500/10 text-emerald-600"
                                : "bg-ink-900/5 text-ink-700"
                          }`}
                        >
                          {overdue ? "Overdue" : task.status.replace("_", " ")}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
