// Slack OAuth v2 + minimal Web API client.
// Slack app setup: https://api.slack.com/apps -> create app -> OAuth & Permissions.
// Required Bot Token Scopes: channels:read, chat:write, users:read, team:read
// Redirect URL to register: {NEXTAUTH_URL}/api/integrations/slack/callback

const SLACK_CLIENT_ID = process.env.SLACK_CLIENT_ID;
const SLACK_CLIENT_SECRET = process.env.SLACK_CLIENT_SECRET;
const SLACK_SCOPES = ["channels:read", "chat:write", "users:read", "team:read"].join(",");

function baseUrl() {
  const url = process.env.NEXTAUTH_URL;
  if (!url) throw new Error("NEXTAUTH_URL is not set.");
  return url;
}

export function getSlackAuthorizeUrl(state: string) {
  if (!SLACK_CLIENT_ID) {
    throw new Error("SLACK_CLIENT_ID is not set. Create a Slack app at https://api.slack.com/apps.");
  }
  const params = new URLSearchParams({
    client_id: SLACK_CLIENT_ID,
    scope: SLACK_SCOPES,
    redirect_uri: `${baseUrl()}/api/integrations/slack/callback`,
    state,
  });
  return `https://slack.com/oauth/v2/authorize?${params.toString()}`;
}

interface SlackOAuthResponse {
  ok: boolean;
  error?: string;
  access_token?: string;
  team?: { id: string; name: string };
  authed_user?: { id: string };
}

export async function exchangeSlackCode(code: string) {
  if (!SLACK_CLIENT_ID || !SLACK_CLIENT_SECRET) {
    throw new Error("Slack app credentials are not configured.");
  }
  const res = await fetch("https://slack.com/api/oauth.v2.access", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: SLACK_CLIENT_ID,
      client_secret: SLACK_CLIENT_SECRET,
      code,
      redirect_uri: `${baseUrl()}/api/integrations/slack/callback`,
    }),
  });
  const data = (await res.json()) as SlackOAuthResponse;
  if (!data.ok || !data.access_token || !data.team) {
    throw new Error(`Slack OAuth failed: ${data.error ?? "unknown error"}`);
  }
  return { accessToken: data.access_token, teamId: data.team.id, teamName: data.team.name };
}

async function slackApi<T>(method: string, accessToken: string, body?: Record<string, unknown>): Promise<T> {
  const res = await fetch(`https://slack.com/api/${method}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json; charset=utf-8",
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!data.ok) throw new Error(`Slack API ${method} failed: ${data.error}`);
  return data as T;
}

export async function listSlackChannels(accessToken: string) {
  const data = await slackApi<{ channels: { id: string; name: string; num_members: number }[] }>(
    "conversations.list",
    accessToken,
    { types: "public_channel", limit: 100 }
  );
  return data.channels;
}

export async function listSlackUsers(accessToken: string) {
  const data = await slackApi<{ members: { id: string; name: string; real_name?: string; is_bot: boolean }[] }>(
    "users.list",
    accessToken
  );
  return data.members.filter((m) => !m.is_bot);
}

export async function postSlackMessage(accessToken: string, channel: string, text: string) {
  return slackApi<{ ts: string }>("chat.postMessage", accessToken, { channel, text });
}
