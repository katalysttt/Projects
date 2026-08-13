import { requireWorkspaceForCurrentUser } from "@/lib/workspace";
import { prisma } from "@/lib/prisma";
import { IntegrationCard } from "@/components/dashboard/IntegrationCard";
import { IntegrationProvider } from "@prisma/client";

export default async function IntegrationsPage({
  searchParams,
}: {
  searchParams: Promise<{ connected?: string; error?: string }>;
}) {
  const { workspace } = await requireWorkspaceForCurrentUser();
  const { connected, error } = await searchParams;

  const integrations = await prisma.integration.findMany({ where: { workspaceId: workspace.id } });
  const byProvider = Object.fromEntries(integrations.map((i) => [i.provider, i]));

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-ink-900">Integrations</h1>
      <p className="mt-1 text-sm text-ink-700">
        Connect the tools your team already uses. Alliance reads task and activity data to build
        workflows and follow-ups.
      </p>

      {connected && (
        <div className="mt-6 rounded-xl bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-700">
          Connected {connected.replace("_", " ")} successfully.
        </div>
      )}
      {error && (
        <div className="mt-6 rounded-xl bg-coral-500/10 px-4 py-3 text-sm font-medium text-coral-500">{error}</div>
      )}

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <IntegrationCard
          provider="slack"
          name="Slack"
          description="Post automated follow-ups and reminders directly into your team's channels."
          connected={!!byProvider[IntegrationProvider.SLACK]}
          meta={
            byProvider[IntegrationProvider.SLACK]
              ? String((byProvider[IntegrationProvider.SLACK].externalMeta as { teamName?: string } | null)?.teamName ?? "")
              : null
          }
        />
        <IntegrationCard
          provider="asana"
          name="Asana"
          description="Pull in tasks, due dates and assignees so Alliance always knows what's overdue."
          connected={!!byProvider[IntegrationProvider.ASANA]}
          showSync
        />
        <IntegrationCard
          provider="google_drive"
          name="Google Drive"
          description="See recently touched docs and files alongside your team's task activity."
          connected={!!byProvider[IntegrationProvider.GOOGLE_DRIVE]}
          meta={
            byProvider[IntegrationProvider.GOOGLE_DRIVE]
              ? String((byProvider[IntegrationProvider.GOOGLE_DRIVE].externalMeta as { email?: string } | null)?.email ?? "")
              : null
          }
        />
      </div>
    </div>
  );
}
