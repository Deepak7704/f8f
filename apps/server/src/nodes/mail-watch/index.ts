import { google } from "googleapis";
import { prisma, type TaskStatus } from "@repo/database";

export interface GmailReceivingConfig {
  watchedEmail: string;
  credentialId: string;
  workflowId: string;
  executionId: string;
  userId: string;
}

export async function receiveGmailEmails(config: GmailReceivingConfig) {
  try {
    // Get credential data
    const credential = await prisma.credential.findUnique({
      where: { id: config.credentialId },
    });

    if (!credential || !credential.data) {
      throw new Error("Gmail credential not found");
    }

    const { access_token, refresh_token, client_id, client_secret } =
      credential.data as any;

    // Set up OAuth2 client
    const oauth2Client = new google.auth.OAuth2(
      client_id,
      client_secret,
      process.env.GOOGLE_REDIRECT_URI ||
        "http://localhost:3001/auth/google/callback",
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
      await prisma.emailWatchResponseList.create({
        data: {
          email: config.watchedEmail,
          workflowId: config.workflowId,
          executionId: config.executionId,
          userId: config.userId,
          receivedMessage,
          status: "pending",
        },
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
    await prisma.execution.update({
      where: { id: config.executionId },
      data: { status: "in_progress" as TaskStatus },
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
