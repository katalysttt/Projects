import { google } from "googleapis";

// Google OAuth2 + Drive API client.
// Google Cloud setup: console.cloud.google.com -> new project -> OAuth consent
// screen -> Credentials -> OAuth client ID (Web application).
// Enable the "Google Drive API" for the project.
// Redirect URI to register: {NEXTAUTH_URL}/api/integrations/google/callback

const GOOGLE_SCOPES = ["https://www.googleapis.com/auth/drive.readonly", "https://www.googleapis.com/auth/userinfo.email"];

function baseUrl() {
  const url = process.env.NEXTAUTH_URL;
  if (!url) throw new Error("NEXTAUTH_URL is not set.");
  return url;
}

function getOAuthClient() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error("GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET are not set.");
  }
  return new google.auth.OAuth2(clientId, clientSecret, `${baseUrl()}/api/integrations/google/callback`);
}

export function getGoogleAuthorizeUrl(state: string) {
  const client = getOAuthClient();
  return client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: GOOGLE_SCOPES,
    state,
  });
}

export async function exchangeGoogleCode(code: string) {
  const client = getOAuthClient();
  const { tokens } = await client.getToken(code);
  if (!tokens.access_token) {
    throw new Error("Google OAuth did not return an access token.");
  }

  client.setCredentials(tokens);
  const oauth2 = google.oauth2({ auth: client, version: "v2" });
  const { data: profile } = await oauth2.userinfo.get();

  return {
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token ?? undefined,
    expiryDate: tokens.expiry_date ? new Date(tokens.expiry_date) : undefined,
    email: profile.email ?? undefined,
  };
}

export async function refreshGoogleToken(refreshToken: string) {
  const client = getOAuthClient();
  client.setCredentials({ refresh_token: refreshToken });
  const { credentials } = await client.refreshAccessToken();
  if (!credentials.access_token) {
    throw new Error("Google token refresh did not return an access token.");
  }
  return {
    accessToken: credentials.access_token,
    expiryDate: credentials.expiry_date ? new Date(credentials.expiry_date) : undefined,
  };
}

export async function listRecentDriveFiles(accessToken: string) {
  const client = getOAuthClient();
  client.setCredentials({ access_token: accessToken });
  const drive = google.drive({ version: "v3", auth: client });
  const { data } = await drive.files.list({
    pageSize: 20,
    orderBy: "modifiedTime desc",
    fields: "files(id, name, webViewLink, modifiedTime, owners(displayName))",
  });
  return data.files ?? [];
}
