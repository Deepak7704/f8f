import { Credential } from "@repo/database";
import { getEmails } from "../../lib/email-monitor";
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
    // Get Gmail credential
    const credential = await Credential.findById(config.credentialId);

    if (!credential || !credential.data) {
      throw new Error("Gmail credential not found");
    }

    const credentialData = credential.data as {
      email: string;
      appPassword: string;
    };

    // Check if this is an app password credential (for IMAP)
    if (credentialData.appPassword) {
      const appPassword = credentialData.appPassword;
      const email = credentialData.email;

      // Check if already in mailWatch
      const key = `${config.userId}-${email}`;
      if (mailWatch.has(key)) {
        return { success: true, added: false };
      }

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

      const imapConfig = {
        user: email,
        password: appPassword,
        host: "imap.gmail.com",
        port: 993,
        tls: true,
      };

      // Test IMAP connection before adding
      try {
        console.log(`Testing IMAP connection for ${email}`);
        const testEmails = await getEmails(imapConfig);
        console.log(
          `IMAP test successful for ${email}, found ${Object.keys(testEmails as any).length} recent emails`,
        );
      } catch (testError) {
        console.error(`IMAP test failed for ${email}:`, testError);
        throw new Error(
          `IMAP connection test failed: ${testError instanceof Error ? testError.message : "Unknown error"}`,
        );
      }

      // Add to mailWatch
      mailWatch.set(key, {
        email,
        appPassword,
        workflowId: config.workflowId,
        userId: config.userId,
        pollInterval: config.pollInterval,
      });

      return { success: true, added: true };
    }
    // OAuth-based credential (not supported for IMAP)
    throw new Error(
      "OAuth credentials are not supported for IMAP email checking. Please use app password credentials instead.",
    );
  } catch (error) {
    console.error("Error adding to mail watch:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
