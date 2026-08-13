import { NextResponse } from "next/server";
import { requireWorkspaceForCurrentUser } from "@/lib/workspace";
import { exchangeAsanaCode } from "@/lib/integrations/asana";
import { consumeOAuthState } from "@/lib/oauth-state";
import { encryptToken } from "@/lib/crypto";
import { prisma } from "@/lib/prisma";
import { IntegrationProvider } from "@prisma/client";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const redirectBase = new URL("/dashboard/integrations", process.env.NEXTAUTH_URL);

  const stateOk = await consumeOAuthState("asana_oauth_state", state);
  if (!stateOk || !code) {
    redirectBase.searchParams.set("error", "Asana connection failed: invalid state.");
    return NextResponse.redirect(redirectBase);
  }

  let workspace;
  try {
    ({ workspace } = await requireWorkspaceForCurrentUser());
  } catch {
    return NextResponse.redirect(new URL("/login", process.env.NEXTAUTH_URL));
  }

  try {
    const token = await exchangeAsanaCode(code);
    const expiresAt = new Date(Date.now() + token.expires_in * 1000);
    await prisma.integration.upsert({
      where: { workspaceId_provider: { workspaceId: workspace.id, provider: IntegrationProvider.ASANA } },
      create: {
        workspaceId: workspace.id,
        provider: IntegrationProvider.ASANA,
        accessTokenEnc: encryptToken(token.access_token),
        refreshTokenEnc: encryptToken(token.refresh_token),
        expiresAt,
        externalId: token.data?.gid,
        externalMeta: { email: token.data?.email },
      },
      update: {
        accessTokenEnc: encryptToken(token.access_token),
        refreshTokenEnc: encryptToken(token.refresh_token),
        expiresAt,
        externalId: token.data?.gid,
        externalMeta: { email: token.data?.email },
      },
    });
    redirectBase.searchParams.set("connected", "asana");
  } catch (err) {
    redirectBase.searchParams.set("error", err instanceof Error ? err.message : "Asana connection failed.");
  }

  return NextResponse.redirect(redirectBase);
}
