import { Account, Credential, User, mongoose } from "@repo/database";
import { google } from "googleapis";
import type { Context } from "hono";
import { encrypt } from "@/lib/encryption";
import factory from "@/lib/factory";

const scopes = ["https://www.googleapis.com/auth/gmail.readonly"];

export const handleStartGmailOAuth = factory.createHandlers(
  async (c: Context) => {
    try {
      const user = c.get("user");

      // Store the title in session or database for later
      const { title } = await c.req.json();
      if (!title) {
        return c.json({ error: "Title is required" }, 400);
      }

      console.log("Starting Gmail OAuth for user:", user.id, "title:", title);

      // Check environment variables
      if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
        console.error("Missing Google OAuth credentials");
        return c.json({ error: "Google OAuth not configured" }, 500);
      }

      // Store in database temporarily
      await User.findOneAndUpdate({ _id: user.id }, { image: title });

      console.log("Title stored in user image field");

      const oauth2Client = new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        `${process.env.BETTER_AUTH_URL || "http://localhost:3000"}/api/v1/credentials/gmail-callback`,
      );

      const authorizationUrl = oauth2Client.generateAuthUrl({
        access_type: "offline",
        scope: scopes,
        include_granted_scopes: true,
        state: user.id, // Pass user ID in state
      });

      console.log("Generated authorization URL");

      return c.json({ authorizationUrl });
    } catch (error) {
      console.error("Start Gmail OAuth error:", error);
      return c.json(
        {
          error: "Failed to start Gmail OAuth",
          details: error instanceof Error ? error.message : String(error),
        },
        500,
      );
    }
  },
);

export const handleGmailOAuthCallback = factory.createHandlers(
  async (c: Context) => {
    try {
      const query = c.req.query();
      const { code, state: userId, error, error_description } = query;

      console.log("Callback received:", {
        hasCode: !!code,
        hasUserId: !!userId,
        hasError: !!error,
        userId,
      });

      // Handle OAuth errors
      if (error) {
        console.error("OAuth error:", error, error_description);
        return c.redirect(
          `${process.env.CORS_ORIGIN || "http://localhost:3001"}/credentials?error=${encodeURIComponent(error_description || error)}`,
        );
      }

      if (!code || !userId) {
        console.error("Missing code or state:", {
          code: !!code,
          userId: !!userId,
        });
        return c.json({ error: "Missing code or state" }, 400);
      }

      console.log("Looking up user:", userId);
      console.log("DB name:", mongoose.connection.db?.databaseName);
      console.log("DB readyState:", mongoose.connection.readyState);

      // Get the stored title
      const user = await User.findOne({ _id: userId });
      console.log("All users count:", await User.countDocuments());
      const allUsers = await User.find({}).limit(5);
      console.log(
        "Sample users:",
        allUsers.map((u) => ({ id: u._id, email: u.email })),
      );

      console.log(
        "User found:",
        !!user,
        "id:",
        user?._id,
        "email:",
        user?.email,
      );

      if (!user) {
        console.error("User not found:", userId);
        return c.json({ error: "User not found" }, 400);
      }

      if (!user.image) {
        console.error("Title not stored for user:", userId);
        return c.json({ error: "Title not stored" }, 400);
      }

      const title = user.image;

      // Clear the temporary storage
      await User.findOneAndUpdate({ _id: userId }, { image: null });

      const oauth2Client = new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        `${process.env.BETTER_AUTH_URL || "http://localhost:3000"}/api/v1/credentials/gmail-callback`,
      );

      console.log("Exchanging code for tokens");

      const { tokens } = await oauth2Client.getToken(code);
      oauth2Client.setCredentials(tokens);

      console.log("Tokens received:", {
        hasAccessToken: !!tokens.access_token,
        hasRefreshToken: !!tokens.refresh_token,
      });

      // Find existing account or create new
      const existingAccount = await Account.findOne({
        userId: userId,
        providerId: "google",
      });

      console.log("Existing account:", !!existingAccount);

      if (existingAccount) {
        // Update existing
        await Account.findByIdAndUpdate(existingAccount._id, {
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token,
          accessTokenExpiresAt: tokens.expiry_date
            ? new Date(tokens.expiry_date)
            : undefined,
          scope: scopes.join(" "),
        });
        console.log("Updated existing account");
      } else {
        // Create new
        await Account.create({
          accountId: userId,
          providerId: "google",
          userId: userId,
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token,
          accessTokenExpiresAt: tokens.expiry_date
            ? new Date(tokens.expiry_date)
            : undefined,
          scope: scopes.join(" "),
        });
        console.log("Created new account");
      }

      console.log("Creating credential for user:", userId, "title:", title);

      // Create the credential
      const credential = await Credential.create({
        title,
        platform: "gmail",
        data: {
          access_token: encrypt(tokens.access_token!),
          refresh_token: tokens.refresh_token
            ? encrypt(tokens.refresh_token)
            : undefined,
          expires_at: tokens.expiry_date
            ? new Date(tokens.expiry_date)
            : undefined,
        },
        userId: userId,
      });

      console.log("Credential created:", credential._id);

      // Redirect to frontend
      return c.redirect(
        `${process.env.CORS_ORIGIN || "http://localhost:3001"}/credentials?linked=gmail`,
      );
    } catch (error) {
      console.error("Gmail OAuth callback error:", error);
      return c.json(
        {
          error: "Failed to complete Gmail OAuth",
          details: error instanceof Error ? error.message : String(error),
        },
        500,
      );
    }
  },
);

export const handleCreateGmailCredential = factory.createHandlers(
  async (c: Context) => {
    try {
      const body = await c.req.json();
      const { title } = body;
      if (!title) {
        return c.json({ error: "Title is required" }, 400);
      }

      const user = c.get("user");

      // Find the linked Google account
      const allAccounts = await Account.find({ userId: user.id });

      let account = await Account.findOne({
        userId: user.id,
        providerId: "google",
      });

      if (!account) {
        // Check if there's a google account for any user (for debugging)
        const anyGoogleAccount = await Account.findOne({
          providerId: "google",
        }).sort({ createdAt: -1 });
        if (anyGoogleAccount) {
          if (anyGoogleAccount.userId === user.id) {
            account = anyGoogleAccount;
          } else {
            return c.json(
              {
                error: `Google account exists but for different user. Account userId: ${anyGoogleAccount.userId.substring(0, 8)}..., Current userId: ${user.id.substring(0, 8)}...`,
              },
              400,
            );
          }
        }
      }

      if (!account || !account.accessToken || !account.refreshToken) {
        const errorMsg = `No linked Google account found. User ID: ${user.id.substring(0, 8)}... Found ${allAccounts.length} accounts with providers: ${allAccounts.map((a) => a.providerId).join(", ")}. Please connect your Google account first.`;
        return c.json(
          {
            error: errorMsg,
          },
          400,
        );
      }

      // Check if Gmail scope was granted
      const accountScopes = account.scope?.split(" ") || [];
      if (
        !accountScopes.includes(
          "https://www.googleapis.com/auth/gmail.readonly",
        )
      ) {
        return c.json(
          {
            error:
              "Gmail access not granted. Your app needs to be verified by Google to access Gmail. Please submit for app verification in Google Cloud Console.",
          },
          400,
        );
      }

      // Create the Gmail credential with encrypted tokens
      const credential = await Credential.create({
        title,
        platform: "gmail",
        data: {
          access_token: encrypt(account.accessToken),
          refresh_token: encrypt(account.refreshToken),
          expires_at: account.accessTokenExpiresAt,
        },
        userId: user.id,
      });

      return c.json({ success: true }, 201);
    } catch (error) {
      console.error("Create Gmail credential error:", error);
      return c.json({ error: "Failed to create Gmail credential" }, 500);
    }
  },
);
