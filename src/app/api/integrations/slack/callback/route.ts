import { NextResponse } from "next/server";
import { requireWorkspaceForCurrentUser } from "@/lib/workspace";
import { exchangeSlackCode } from "@/lib/integrations/slack";
import { consumeOAuthState } from "@/lib/oauth-state";
import { encryptToken } from "@/lib/crypto";
import { prisma } from "@/lib/prisma";
import { IntegrationProvider } from "@prisma/client";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const redirectBase = new URL("/dashboard/integrations", process.env.NEXTAUTH_URL);

  const stateOk = await consumeOAuthState("slack_oauth_state", state);
  if (!stateOk || !code) {
    redirectBase.searchParams.set("error", "Slack connection failed: invalid state.");
    return NextResponse.redirect(redirectBase);
  }

  let workspace;
  try {
    ({ workspace } = await requireWorkspaceForCurrentUser());
  } catch {
    return NextResponse.redirect(new URL("/login", process.env.NEXTAUTH_URL));
  }

  try {
    const { accessToken, teamId, teamName } = await exchangeSlackCode(code);
    await prisma.integration.upsert({
      where: { workspaceId_provider: { workspaceId: workspace.id, provider: IntegrationProvider.SLACK } },
      create: {
        workspaceId: workspace.id,
        provider: IntegrationProvider.SLACK,
        accessTokenEnc: encryptToken(accessToken),
        externalId: teamId,
        externalMeta: { teamName },
      },
      update: {
        accessTokenEnc: encryptToken(accessToken),
        externalId: teamId,
        externalMeta: { teamName },
      },
    });
    redirectBase.searchParams.set("connected", "slack");
  } catch (err) {
    redirectBase.searchParams.set("error", err instanceof Error ? err.message : "Slack connection failed.");
  }

  return NextResponse.redirect(redirectBase);
}
