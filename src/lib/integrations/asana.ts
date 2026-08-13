// Asana OAuth2 + minimal REST client.
// Asana app setup: https://app.asana.com/0/developer-console -> create app.
// Redirect URL to register: {NEXTAUTH_URL}/api/integrations/asana/callback

const ASANA_CLIENT_ID = process.env.ASANA_CLIENT_ID;
const ASANA_CLIENT_SECRET = process.env.ASANA_CLIENT_SECRET;

function baseUrl() {
  const url = process.env.NEXTAUTH_URL;
  if (!url) throw new Error("NEXTAUTH_URL is not set.");
  return url;
}

export function getAsanaAuthorizeUrl(state: string) {
  if (!ASANA_CLIENT_ID) {
    throw new Error("ASANA_CLIENT_ID is not set. Create an app at https://app.asana.com/0/developer-console.");
  }
  const params = new URLSearchParams({
    client_id: ASANA_CLIENT_ID,
    redirect_uri: `${baseUrl()}/api/integrations/asana/callback`,
    response_type: "code",
    state,
  });
  return `https://app.asana.com/-/oauth_authorize?${params.toString()}`;
}

interface AsanaTokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  data?: { gid: string; email: string };
}

export async function exchangeAsanaCode(code: string) {
  if (!ASANA_CLIENT_ID || !ASANA_CLIENT_SECRET) {
    throw new Error("Asana app credentials are not configured.");
  }
  const res = await fetch("https://app.asana.com/-/oauth_token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      client_id: ASANA_CLIENT_ID,
      client_secret: ASANA_CLIENT_SECRET,
      redirect_uri: `${baseUrl()}/api/integrations/asana/callback`,
      code,
    }),
  });
  if (!res.ok) throw new Error(`Asana token exchange failed: ${await res.text()}`);
  return (await res.json()) as AsanaTokenResponse;
}

export async function refreshAsanaToken(refreshToken: string) {
  if (!ASANA_CLIENT_ID || !ASANA_CLIENT_SECRET) {
    throw new Error("Asana app credentials are not configured.");
  }
  const res = await fetch("https://app.asana.com/-/oauth_token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      client_id: ASANA_CLIENT_ID,
      client_secret: ASANA_CLIENT_SECRET,
      refresh_token: refreshToken,
    }),
  });
  if (!res.ok) throw new Error(`Asana token refresh failed: ${await res.text()}`);
  return (await res.json()) as AsanaTokenResponse;
}

async function asanaApi<T>(path: string, accessToken: string): Promise<T> {
  const res = await fetch(`https://app.asana.com/api/1.0${path}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(`Asana API ${path} failed: ${await res.text()}`);
  const json = await res.json();
  return json.data as T;
}

export async function listAsanaWorkspaces(accessToken: string) {
  return asanaApi<{ gid: string; name: string }[]>("/workspaces", accessToken);
}

export interface AsanaTask {
  gid: string;
  name: string;
  completed: boolean;
  due_on: string | null;
  assignee: { name: string } | null;
  permalink_url: string;
}

export async function listAsanaTasks(accessToken: string, workspaceGid: string, assigneeGid = "me") {
  const params = new URLSearchParams({
    workspace: workspaceGid,
    assignee: assigneeGid,
    completed_since: "now",
    opt_fields: "name,completed,due_on,assignee.name,permalink_url",
  });
  return asanaApi<AsanaTask[]>(`/tasks?${params.toString()}`, accessToken);
}
