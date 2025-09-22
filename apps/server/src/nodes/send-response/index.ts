import { google } from "googleapis";
import { prisma, type TaskStatus } from "@repo/database";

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
    const emailEntry = await prisma.emailWatchResponseList.findFirst({
      where: {
        workflowId: config.workflowId,
        executionId: config.executionId,
        userId: config.userId,
      },
    });

    if (emailEntry) {
      await prisma.emailWatchResponseList.update({
        where: { id: emailEntry.id },
        data: {
          status: "sent",
        },
      });
    }

    // Update execution status if successful
    await prisma.execution.update({
      where: { id: config.executionId },
      data: { status: "completed" as TaskStatus },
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
