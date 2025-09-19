import { sendEmail } from "../../nodes/email";
import { sendTelegramMessage } from "../../nodes/telegram";

export class NodeRunner {
  static async execute(node: {
    id: string;
    type: string;
    data: Record<string, any>;
  }): Promise<{ success: boolean; output?: any; error?: string }> {
    try {
      switch (node.type) {
        case "email":
          const emailData = node.data;
          const emailSuccess = await sendEmail(
            emailData.to,
            emailData.subject,
            emailData.html,
          );
          return { success: emailSuccess, output: { sent: emailSuccess } };

        case "telegram":
          const telegramData = node.data;
          const telegramSuccess = await sendTelegramMessage(
            telegramData.message,
          );
          return {
            success: telegramSuccess,
            output: { sent: telegramSuccess },
          };

        default:
          return { success: false, error: `Unknown node type: ${node.type}` };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }
}
