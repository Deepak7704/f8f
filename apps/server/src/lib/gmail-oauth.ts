import { decrypt, encrypt } from "./encryption";

export interface GmailTokens {
  access_token: string;
  refresh_token: string;
  expires_at: Date;
}

export async function refreshGmailToken(
  refreshToken: string,
): Promise<GmailTokens | null> {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    console.error("Google OAuth credentials not configured");
    return null;
  }

  try {
    const response = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: refreshToken,
        grant_type: "refresh_token",
      }),
    });

    if (!response.ok) {
      console.error("Failed to refresh token");
      return null;
    }

    const data = await response.json();
    const { access_token, expires_in } = data;

    return {
      access_token: encrypt(access_token),
      refresh_token: encrypt(refreshToken), // Keep the same refresh token
      expires_at: new Date(Date.now() + expires_in * 1000),
    };
  } catch (error) {
    console.error("Error refreshing token:", error);
    return null;
  }
}

export function decryptTokens(
  data: any,
): { access_token: string; refresh_token: string } | null {
  try {
    return {
      access_token: decrypt(data.access_token),
      refresh_token: decrypt(data.refresh_token),
    };
  } catch (error) {
    console.error("Error decrypting tokens:", error);
    return null;
  }
}
