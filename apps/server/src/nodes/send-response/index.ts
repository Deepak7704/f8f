import { Credential, EmailWatchResponseList, Execution } from "@repo/database";

type TaskStatus = "pending" | "in_progress" | "completed" | "failed";

import nodemailer from "nodemailer";

export interface SendResponseConfig {
  subject: string;
  email: string;
  appPassword: string;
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
    const { email, appPassword } = config;

    // Check if we have valid email data
    if (!originalMessage.from) {
      throw new Error("No recipient email address available");
    }

    // Create transporter
    const transporter = nodemailer.createTransport({
      service: "Gmail",
      auth: {
        user: email,
        pass: appPassword,
      },
    });

    // Prepare the email
    const mailOptions = {
      from: email,
      to: originalMessage.from,
      subject: config.subject,
      text: response,
      inReplyTo: originalMessage.messageId,
      references: originalMessage.messageId,
    };

    // Send the email
    await transporter.sendMail(mailOptions);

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
