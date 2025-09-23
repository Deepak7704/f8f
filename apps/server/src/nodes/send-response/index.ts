import { Credential, EmailWatchResponseList, Execution } from "@repo/database";

type TaskStatus = "pending" | "in_progress" | "completed" | "failed";

import { google } from "googleapis";

export interface SendResponseConfig {
  subject: string;
  credentialId: string;
  workflowId: string;
  executionId: string;
  userId: string;
}

export async function sendAutomatedResponse(
  response: string,
  originalMessage: any,
  config: SendResponseConfig,
) {
  try {
    // Get Gmail credential
    const credential = await Credential.findById(config.credentialId);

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
        "http://localhost:3000/api/auth/google/callback",
    );

    oauth2Client.setCredentials({
      access_token,
      refresh_token,
    });

    // Create Gmail API client
    const gmail = google.gmail({ version: "v1", auth: oauth2Client });

    // Prepare the email
    const emailLines = [
      `To: ${originalMessage.from}`,
      `Subject: ${config.subject}`,
      `In-Reply-To: ${originalMessage.messageId || ""}`,
      `References: ${originalMessage.messageId || ""}`,
      "",
      response,
    ];

    const email = emailLines.join("\r\n");

    // Encode the email
    const encodedEmail = Buffer.from(email)
      .toString("base64")
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

    // Send the email
    await gmail.users.messages.send({
      userId: "me",
      requestBody: {
        raw: encodedEmail,
      },
    });

    // Update EmailWatchResponseList status
    const emailEntry = await EmailWatchResponseList.findOne({
      workflowId: config.workflowId,
      executionId: config.executionId,
      userId: config.userId,
    });

    if (emailEntry) {
      await EmailWatchResponseList.findByIdAndUpdate(emailEntry._id, {
        status: "sent",
      });
    }

    // Update execution status if successful
    await Execution.findByIdAndUpdate(config.executionId, {
      status: "completed" as TaskStatus,
    });

    return {
      success: true,
      messageId: "sent", // Gmail API doesn't return message ID immediately
    };
  } catch (error) {
    console.error("Error sending automated response:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
