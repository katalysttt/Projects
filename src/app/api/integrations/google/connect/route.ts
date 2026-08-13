import { NextResponse } from "next/server";
import { requireWorkspaceForCurrentUser } from "@/lib/workspace";
import { getGoogleAuthorizeUrl } from "@/lib/integrations/google";
import { issueOAuthState } from "@/lib/oauth-state";

export async function GET() {
  try {
    await requireWorkspaceForCurrentUser();
  } catch {
    return NextResponse.redirect(new URL("/login", process.env.NEXTAUTH_URL));
  }

  const state = await issueOAuthState("google_oauth_state");
  try {
    const url = getGoogleAuthorizeUrl(state);
    return NextResponse.redirect(url);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Google is not configured.";
    return NextResponse.redirect(
      new URL(`/dashboard/integrations?error=${encodeURIComponent(message)}`, process.env.NEXTAUTH_URL)
    );
  }
}
