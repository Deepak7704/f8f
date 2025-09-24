import { Credential } from "@repo/database";
import { mailWatch } from "../../lib/mail-watch";

interface CheckEmailsConfig {
  pollInterval: string;
  credentialId: string;
  workflowId: string;
  userId: string;
  watchedEmail?: string;
}

export async function addToMailWatch(
  config: CheckEmailsConfig,
): Promise<{ success: boolean; error?: string; added?: boolean }> {
  try {
    // Check if already in mailWatch
    const existing = mailWatch.find(
      (item) =>
        item.workflowId === config.workflowId && item.userId === config.userId,
    );
    if (existing) {
      return { success: true, added: false };
    }

    // Get Gmail credential
    const credential = await Credential.findById(config.credentialId);

    if (!credential || !credential.data) {
      throw new Error("Gmail credential not found");
    }

    const credentialData = credential.data as any;

    // Check if this is an app password credential (for IMAP)
    if (
      credentialData.auth_type === "app_password" ||
      credentialData.appPassword
    ) {
      const appPassword =
        credentialData.app_password || credentialData.appPassword;
      const email = credentialData.email || credential.title;

      if (!appPassword || !email) {
        throw new Error(
          "Email and app password not found in credential. Please ensure the credential has both email and app_password fields.",
        );
      }

      // Validate watchedEmail matches credential email
      if (config.watchedEmail && config.watchedEmail !== email) {
        throw new Error(
          `Watched email (${config.watchedEmail}) does not match credential email (${email}). Please ensure they match.`,
        );
      }

      // Add to mailWatch
      mailWatch.push({
        email,
        appPassword,
        workflowId: config.workflowId,
        userId: config.userId,
        pollInterval: config.pollInterval,
      });

      return { success: true, added: true };
    } else {
      // OAuth-based credential (not supported for IMAP)
      throw new Error(
        "OAuth credentials are not supported for IMAP email checking. Please use app password credentials instead.",
      );
    }
  } catch (error) {
    console.error("Error adding to mail watch:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
