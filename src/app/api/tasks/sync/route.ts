import { NextResponse } from "next/server";
import { requireWorkspaceForCurrentUser } from "@/lib/workspace";
import { prisma } from "@/lib/prisma";
import { decryptToken, encryptToken } from "@/lib/crypto";
import { listAsanaTasks, listAsanaWorkspaces, refreshAsanaToken } from "@/lib/integrations/asana";
import { IntegrationProvider, TaskStatus } from "@prisma/client";

async function getFreshAsanaAccessToken(integration: {
  id: string;
  accessTokenEnc: string;
  refreshTokenEnc: string | null;
  expiresAt: Date | null;
}) {
  const isExpired = integration.expiresAt ? integration.expiresAt.getTime() < Date.now() + 60_000 : false;
  if (!isExpired) return decryptToken(integration.accessTokenEnc);

  if (!integration.refreshTokenEnc) {
    throw new Error("Asana token expired and no refresh token is stored. Reconnect Asana.");
  }
  const refreshed = await refreshAsanaToken(decryptToken(integration.refreshTokenEnc));
  await prisma.integration.update({
    where: { id: integration.id },
    data: {
      accessTokenEnc: encryptToken(refreshed.access_token),
      expiresAt: new Date(Date.now() + refreshed.expires_in * 1000),
    },
  });
  return refreshed.access_token;
}

export async function POST() {
  let workspace;
  try {
    ({ workspace } = await requireWorkspaceForCurrentUser());
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const integration = await prisma.integration.findUnique({
    where: { workspaceId_provider: { workspaceId: workspace.id, provider: IntegrationProvider.ASANA } },
  });
  if (!integration) {
    return NextResponse.json({ error: "Asana is not connected." }, { status: 400 });
  }

  try {
    const accessToken = await getFreshAsanaAccessToken(integration);
    const asanaWorkspaces = await listAsanaWorkspaces(accessToken);
    const asanaWorkspace = asanaWorkspaces[0];
    if (!asanaWorkspace) {
      return NextResponse.json({ error: "No Asana workspace found for this account." }, { status: 400 });
    }

    const tasks = await listAsanaTasks(accessToken, asanaWorkspace.gid);

    let synced = 0;
    for (const task of tasks) {
      await prisma.task.upsert({
        where: { workspaceId_provider_externalId: { workspaceId: workspace.id, provider: IntegrationProvider.ASANA, externalId: task.gid } },
        create: {
          workspaceId: workspace.id,
          integrationId: integration.id,
          provider: IntegrationProvider.ASANA,
          externalId: task.gid,
          title: task.name,
          url: task.permalink_url,
          status: task.completed ? TaskStatus.DONE : TaskStatus.OPEN,
          assignee: task.assignee?.name ?? null,
          dueAt: task.due_on ? new Date(task.due_on) : null,
        },
        update: {
          title: task.name,
          url: task.permalink_url,
          status: task.completed ? TaskStatus.DONE : TaskStatus.OPEN,
          assignee: task.assignee?.name ?? null,
          dueAt: task.due_on ? new Date(task.due_on) : null,
        },
      });
      synced += 1;
    }

    return NextResponse.json({ synced });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Sync failed." }, { status: 500 });
  }
}
