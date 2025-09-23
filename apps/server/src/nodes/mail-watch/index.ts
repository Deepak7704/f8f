import { Credential, EmailWatchResponseList, Execution } from "@repo/database";

type TaskStatus = "pending" | "in_progress" | "completed" | "failed";

import { google } from "googleapis";
import { decrypt } from "@/lib/encryption";
import { decryptTokens, refreshGmailToken } from "@/lib/gmail-oauth";

export interface MailWatchConfig {
  watchedEmail: string;
  credentialId: string;
  workflowId: string;
  executionId: string;
  userId: string;
}

export async function receiveGmailEmails(config: MailWatchConfig) {
  try {
    // Get credential data
    const credential = await Credential.findById(config.credentialId);

    if (!credential || !credential.data) {
      throw new Error("Gmail credential not found");
    }

    // Decrypt tokens
    const tokens = decryptTokens(credential.data);
    if (!tokens) {
      throw new Error("Failed to decrypt Gmail tokens");
    }

    let { access_token, refresh_token } = tokens;
    const expires_at = (credential.data as any).expires_at;

    // Check if token is expired or will expire soon (within 5 minutes)
    const now = new Date();
    const expiresAt = new Date(expires_at);
    const fiveMinutesFromNow = new Date(now.getTime() + 5 * 60 * 1000);

    if (expiresAt <= fiveMinutesFromNow) {
      console.log("Access token expired or expiring soon, refreshing...");
      const refreshedTokens = await refreshGmailToken(refresh_token);
      if (refreshedTokens) {
        access_token = decrypt(refreshedTokens.access_token);
        refresh_token = decrypt(refreshedTokens.refresh_token);

        // Update credential with new tokens
        await Credential.findByIdAndUpdate(config.credentialId, {
          data: {
            access_token: refreshedTokens.access_token,
            refresh_token: refreshedTokens.refresh_token,
            expires_at: refreshedTokens.expires_at.toISOString(),
          },
        });
      } else {
        throw new Error("Failed to refresh Gmail access token");
      }
    }

    // Set up OAuth2 client
    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI ||
        "http://localhost:3000/api/auth/callback/google",
    );

    oauth2Client.setCredentials({
      access_token,
      refresh_token,
    });

    // Create Gmail API client
    const gmail = google.gmail({ version: "v1", auth: oauth2Client });

    // Fetch unread messages
    const response = await gmail.users.messages.list({
      userId: "me",
      q: `to:${config.watchedEmail} is:unread`,
      maxResults: 10, // Limit for now
    });

    const messages = response.data.messages || [];

    const receivedMessages: any[] = [];

    for (const message of messages) {
      if (!message.id) continue;

      const msgResponse = await gmail.users.messages.get({
        userId: "me",
        id: message.id,
        format: "full",
      });

      const msg = msgResponse.data;

      // Parse headers
      const headers = msg.payload?.headers || [];
      const subject = headers.find((h) => h.name === "Subject")?.value || "";
      const from = headers.find((h) => h.name === "From")?.value || "";
      const to = headers.find((h) => h.name === "To")?.value || "";

      // Parse body (simplified)
      let body = "";
      if (msg.payload?.body?.data) {
        body = Buffer.from(msg.payload.body.data, "base64").toString();
      } else if (msg.payload?.parts) {
        // Handle multipart
        const textPart = msg.payload.parts.find(
          (p) => p.mimeType === "text/plain",
        );
        if (textPart?.body?.data) {
          body = Buffer.from(textPart.body.data, "base64").toString();
        }
      }

      const receivedMessage = {
        subject,
        body,
        from,
        to,
        messageId: message.id,
      };

      // Save to EmailWatchResponseList
      await EmailWatchResponseList.create({
        email: config.watchedEmail,
        workflowId: config.workflowId,
        executionId: config.executionId,
        userId: config.userId,
        receivedMessage,
        status: "pending",
      });

      receivedMessages.push(receivedMessage);

      // Mark as read (optional)
      await gmail.users.messages.modify({
        userId: "me",
        id: message.id,
        requestBody: {
          removeLabelIds: ["UNREAD"],
        },
      });
    }

    // Update execution status
    await Execution.findByIdAndUpdate(config.executionId, {
      status: "in_progress" as TaskStatus,
    });

    return {
      success: true,
      receivedMessages,
      count: receivedMessages.length,
    };
  } catch (error) {
    console.error("Error receiving Gmail emails:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
