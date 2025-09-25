import { Credential } from "@repo/database";
import { getEmails } from "../../lib/email-monitor";
import { mailWatch } from "../../lib/mail-watch";
import { decrypt } from "../../lib/encryption";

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

    console.log(`📋 Raw credential data structure:`, {
      id: credential._id,
      title: credential.title,
      platform: credential.platform,
      dataKeys: Object.keys(credential.data || {}),
      dataType: typeof credential.data,
    });

    const credentialData = credential.data as {
      email: string;
      appPassword: string;
    };

    console.log(`🔍 Parsed credential data:`, {
      email: credentialData.email,
      appPasswordExists: !!credentialData.appPassword,
      appPasswordLength: credentialData.appPassword?.length,
      appPasswordPreview: credentialData.appPassword?.substring(0, 4) + '...',
    });

    // Check if this is an app password credential (for IMAP)
    if (credentialData.appPassword) {
      // Safely decrypt the credentials (handles both encrypted and plain text)
      let appPassword: string;
      let email: string;

      try {
        appPassword = safeDecrypt(credentialData.appPassword);
        email = safeDecrypt(credentialData.email);
        console.log(`🔓 Processed credentials successfully for ${email}`);
        console.log(`🔑 App password length: ${appPassword.length}, preview: ${appPassword.substring(0, 4)}...`);
      } catch (decryptError) {
        console.error(`❌ Failed to process credentials:`, decryptError);
        throw new Error(`Failed to process credentials: ${decryptError instanceof Error ? decryptError.message : 'Unknown error'}`);
      }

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
      let testSuccessful = false;

      // TEMPORARY: Skip IMAP test for now to test workflow logic
      if (process.env.NODE_ENV === 'development' && process.env.SKIP_IMAP_TEST === 'true') {
        console.log(`⚠️  DEVELOPMENT MODE: Skipping IMAP test for ${email}`);
        testSuccessful = true;
      } else {
        try {
          console.log(`Testing IMAP connection for ${email}`);
          console.log(`IMAP config being used:`, { ...imapConfig, password: '[MASKED]' });

          const testStartTime = Date.now();
          const testEmails = await getEmails(imapConfig);
          const testEndTime = Date.now();

          console.log(
            `IMAP test successful for ${email}, found ${Object.keys(testEmails as any).length} recent emails (took ${testEndTime - testStartTime}ms)`,
          );
          testSuccessful = true;
        } catch (testError) {
          console.error(`IMAP test failed for ${email}:`, testError);
          console.error(`Error type: ${testError?.constructor?.name}, Message: ${testError instanceof Error ? testError.message : 'Unknown'}`);
          console.warn(`Proceeding to add ${email} to mailWatch despite test failure - will retry during monitoring`);
          // Don't throw error, let the email monitor handle retries
        }
      }      // Add to mailWatch
      console.log(`Adding ${email} to mailWatch with key: ${key}`);
      mailWatch.set(key, {
        email,
        appPassword,
        workflowId: config.workflowId,
        userId: config.userId,
        pollInterval: config.pollInterval,
      });

      console.log(`MailWatch now has ${mailWatch.size} entries`);
      console.log(`MailWatch contents:`, Array.from(mailWatch.entries()).map(([k, v]) => ({ key: k, email: v.email, workflowId: v.workflowId })));

      // Only trigger immediate check if initial test was successful
      if (testSuccessful) {
        console.log(`Triggering immediate email check for ${email}`);
        try {
          const immediateEmails = await getEmails(imapConfig);
          console.log(`Immediate check found ${Object.keys(immediateEmails as any).length} emails`);
        } catch (immediateError) {
          console.warn(`Immediate email check failed (will retry on next cron):`, immediateError);
        }
      } else {
        console.log(`Skipping immediate email check due to initial test failure - will retry on next cron`);
      }

      return { success: true, added: true };      // Trigger an immediate email check for this newly added account
      console.log(`Triggering immediate email check for ${email}`);
      try {
        const immediateEmails = await getEmails(imapConfig);
        console.log(`Immediate check found ${Object.keys(immediateEmails as any).length} emails`);
      } catch (immediateError) {
        console.warn(`Immediate email check failed (will retry on next cron):`, immediateError);
      }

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
