import { requireWorkspaceForCurrentUser } from "@/lib/workspace";
import { prisma } from "@/lib/prisma";

export default async function TasksPage() {
  const { workspace } = await requireWorkspaceForCurrentUser();

  const tasks = await prisma.task.findMany({
    where: { workspaceId: workspace.id },
    orderBy: [{ dueAt: "asc" }, { updatedAt: "desc" }],
  });

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-ink-900">Tasks</h1>
      <p className="mt-1 text-sm text-ink-700">
        Every task Alliance has synced from your connected tools, in one unified view.
      </p>

      <div className="mt-8 overflow-hidden rounded-2xl bg-white shadow-sm shadow-ink-900/5">
        {tasks.length === 0 ? (
          <p className="p-6 text-sm text-ink-700">
            No tasks synced yet. Connect Asana from the Integrations page, then hit &ldquo;Sync
            tasks&rdquo;.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-ink-900/10 text-left text-xs font-semibold uppercase tracking-wide text-ink-700/60">
                <th className="px-5 py-3">Task</th>
                <th className="px-5 py-3">Assignee</th>
                <th className="px-5 py-3">Due</th>
                <th className="px-5 py-3">Source</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map((task) => {
                const overdue = task.status !== "DONE" && task.dueAt && task.dueAt < new Date();
                return (
                  <tr key={task.id} className="border-b border-ink-900/5 last:border-0">
                    <td className="px-5 py-3 font-medium text-ink-900">
                      {task.url ? (
                        <a href={task.url} target="_blank" rel="noreferrer" className="hover:text-violet-600">
                          {task.title}
                        </a>
                      ) : (
                        task.title
                      )}
                    </td>
                    <td className="px-5 py-3 text-ink-700">{task.assignee ?? "Unassigned"}</td>
                    <td className="px-5 py-3 text-ink-700">
                      {task.dueAt ? task.dueAt.toLocaleDateString() : "—"}
                    </td>
                    <td className="px-5 py-3 text-ink-700">{task.provider.replace("_", " ").toLowerCase()}</td>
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
  );
}
