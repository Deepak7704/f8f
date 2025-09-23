import { AvailableActions, AvailableTriggers } from "@repo/database";

async function seed() {
  // Seed available actions (nodes)
  await AvailableActions.insertMany([
    {
      name: "email",
      description: "Send email",
      parameters: { to: "string", subject: "string", html: "string" },
    },
    {
      name: "telegram",
      description: "Send Telegram message",
      parameters: { message: "string" },
    },
    {
      name: "mail-watch",
      description: "Watch for incoming emails",
      parameters: {
        watchedEmail: "string",
        credentialId: "string",
        workflowId: "string",
        executionId: "string",
        userId: "string",
      },
    },
    {
      name: "email-checker",
      description: "Periodically check for new emails",
      parameters: {
        workflowId: "string",
        userId: "string",
        pollInterval: "string",
        watchedEmail: "string",
        credentialId: "string",
      },
    },
    {
      name: "send-response",
      description: "Send automated email response",
      parameters: {
        subject: "string",
        credentialId: "string",
        workflowId: "string",
        executionId: "string",
        userId: "string",
      },
    },
    {
      name: "agent",
      description: "Generate AI response using OpenAI",
      parameters: {
        prompt: "string",
        credentialId: "string",
        workflowId: "string",
        executionId: "string",
        userId: "string",
      },
    },
  ]);

  // Seed available triggers
  await AvailableTriggers.insertMany([
    { name: "webhook", description: "Webhook trigger", parameters: {} },
    { name: "workflow", description: "Workflow trigger", parameters: {} },
  ]);

  console.log("Seeded AvailableActions and AvailableTriggers");
}

seed().catch(console.error);
