import { Credential, EmailWatchResponseList, Execution } from "@repo/database";

type TaskStatus = "pending" | "in_progress" | "completed" | "failed";

import nodemailer from "nodemailer";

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
    const { Credential } = await import("@repo/database");
    const credential = await Credential.findById(config.credentialId);

    if (!credential || !credential.data) {
      throw new Error("Gmail credential not found");
    }

    const credentialData = credential.data as any;

    // Check if this is an app password credential
    if (
      credentialData.auth_type !== "app_password" &&
      !credentialData.appPassword
    ) {
      throw new Error(
        "Only app password credentials are supported for sending emails. Please use app password credentials.",
      );
    }

    const email = credentialData.email || credential.title;
    const appPassword =
      credentialData.app_password || credentialData.appPassword;

    if (!email || !appPassword) {
      throw new Error(
        "Email and app password not found in credential. Please ensure the credential has both email and app_password fields.",
      );
    }

    // Check if we have valid email data
    if (!originalMessage.from) {
      console.log("No sender email address available, skipping send");

      // Update EmailWatchResponseList status if exists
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

      // Update execution status
      await Execution.findByIdAndUpdate(config.executionId, {
        status: "completed" as TaskStatus,
      });

      return {
        success: true,
        messageId: "skipped",
      };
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
    const subject = config.subject.replace(
      "{subject}",
      originalMessage.subject || "",
    );
    const mailOptions = {
      from: email,
      to: originalMessage.from,
      subject,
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
