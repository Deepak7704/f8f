import { Credential, EmailWatchResponseList, Execution } from "@repo/database";
import { decrypt } from "../../lib/encryption";

type TaskStatus = "pending" | "in_progress" | "completed" | "failed";

import nodemailer from "nodemailer";

// Helper function to safely decrypt credentials (handles both encrypted and plain text)
function safeDecrypt(value: string): string {
  // Check if value is in encrypted format (iv:authTag:encrypted)
  if (value.includes(':') && value.split(':').length === 3) {
    try {
      return decrypt(value);
    } catch (error) {
      console.warn(`Failed to decrypt value, using as plain text:`, error);
      return value;
    }
  }
  // Return as plain text if not in encrypted format
  return value;
}

export interface SendResponseConfig {
  subject: string;
  credentialId: string;
  workflowId: string;
  executionId: string;
  userId: string;
  emailWatchId?: string;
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

    // Safely process the credentials (handles both encrypted and plain text)
    let email: string;
    let appPassword: string;

    try {
      email = safeDecrypt(credentialData.email) || credential.title;
      appPassword = safeDecrypt(credentialData.app_password || credentialData.appPassword);
      console.log(`🔓 Processed send-response credentials for ${email}`);
    } catch (decryptError) {
      console.error(`❌ Failed to process send-response credentials:`, decryptError);
      throw new Error(`Failed to process credentials: ${decryptError instanceof Error ? decryptError.message : 'Unknown error'}`);
    }

    if (!email || !appPassword) {
      throw new Error(
        "Email and app password not found in credential. Please ensure the credential has both email and app_password fields.",
      );
    }

    // Check if we have valid email data
    if (!originalMessage.from) {
      console.log("No sender email address available, skipping send");

      // Update EmailWatchResponseList status if exists
      let emailEntry;
      if (config.emailWatchId) {
        emailEntry = await EmailWatchResponseList.findById(config.emailWatchId);
      } else {
        emailEntry = await EmailWatchResponseList.findOne({
          workflowId: config.workflowId,
          executionId: config.executionId,
          userId: config.userId,
        });
      }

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
    let emailEntry;
    if (config.emailWatchId) {
      // Use direct ID lookup if available
      emailEntry = await EmailWatchResponseList.findById(config.emailWatchId);
    } else {
      // Fall back to query-based lookup
      emailEntry = await EmailWatchResponseList.findOne({
        workflowId: config.workflowId,
        executionId: config.executionId,
        userId: config.userId,
      });
    }

    if (emailEntry) {
      await EmailWatchResponseList.findByIdAndUpdate(emailEntry._id, {
        status: "sent",
      });
      console.log(`Updated EmailWatchResponseList ${emailEntry._id} status to sent`);
    } else {
      console.warn("Could not find EmailWatchResponseList entry to update status");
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
