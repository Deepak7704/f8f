import { prisma } from "@repo/database";

async function seed() {
  await prisma.availableNode.createMany({
    data: [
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
      { name: "webhook", description: "Webhook trigger", parameters: {} },
      { name: "workflow", description: "Workflow trigger", parameters: {} },
    ],
  });
  console.log("Seeded AvailableNode");
}

seed().catch(console.error);
