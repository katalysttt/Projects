import { NextResponse } from "next/server";
import { requireWorkspaceForCurrentUser } from "@/lib/workspace";
import { exchangeGoogleCode } from "@/lib/integrations/google";
import { consumeOAuthState } from "@/lib/oauth-state";
import { encryptToken } from "@/lib/crypto";
import { prisma } from "@/lib/prisma";
import { IntegrationProvider } from "@prisma/client";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const redirectBase = new URL("/dashboard/integrations", process.env.NEXTAUTH_URL);

  const stateOk = await consumeOAuthState("google_oauth_state", state);
  if (!stateOk || !code) {
    redirectBase.searchParams.set("error", "Google connection failed: invalid state.");
    return NextResponse.redirect(redirectBase);
  }

  let workspace;
  try {
    ({ workspace } = await requireWorkspaceForCurrentUser());
  } catch {
    return NextResponse.redirect(new URL("/login", process.env.NEXTAUTH_URL));
  }

  try {
    const token = await exchangeGoogleCode(code);
    if (!token.refreshToken) {
      // Google only returns a refresh token on the first consent grant.
      // If reconnecting, keep the previously stored one.
      const existing = await prisma.integration.findUnique({
        where: { workspaceId_provider: { workspaceId: workspace.id, provider: IntegrationProvider.GOOGLE_DRIVE } },
      });
      await prisma.integration.upsert({
        where: { workspaceId_provider: { workspaceId: workspace.id, provider: IntegrationProvider.GOOGLE_DRIVE } },
        create: {
          workspaceId: workspace.id,
          provider: IntegrationProvider.GOOGLE_DRIVE,
          accessTokenEnc: encryptToken(token.accessToken),
          expiresAt: token.expiryDate,
          externalId: token.email,
          externalMeta: { email: token.email },
        },
        update: {
          accessTokenEnc: encryptToken(token.accessToken),
          expiresAt: token.expiryDate,
          externalId: token.email,
          externalMeta: { email: token.email },
          refreshTokenEnc: existing?.refreshTokenEnc,
        },
      });
    } else {
      await prisma.integration.upsert({
        where: { workspaceId_provider: { workspaceId: workspace.id, provider: IntegrationProvider.GOOGLE_DRIVE } },
        create: {
          workspaceId: workspace.id,
          provider: IntegrationProvider.GOOGLE_DRIVE,
          accessTokenEnc: encryptToken(token.accessToken),
          refreshTokenEnc: encryptToken(token.refreshToken),
          expiresAt: token.expiryDate,
          externalId: token.email,
          externalMeta: { email: token.email },
        },
        update: {
          accessTokenEnc: encryptToken(token.accessToken),
          refreshTokenEnc: encryptToken(token.refreshToken),
          expiresAt: token.expiryDate,
          externalId: token.email,
          externalMeta: { email: token.email },
        },
      });
    }
    redirectBase.searchParams.set("connected", "google_drive");
  } catch (err) {
    redirectBase.searchParams.set("error", err instanceof Error ? err.message : "Google connection failed.");
  }

  return NextResponse.redirect(redirectBase);
}
