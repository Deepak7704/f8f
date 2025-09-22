import { sendEmail } from "../../nodes/email";
import { sendTelegramMessage } from "../../nodes/telegram";

export class NodeRunner {
  static replaceParameters(
    value: any,
    executionData?: {
      inputPayload: Record<string, any>;
      nodeOutputs?: Record<string, any>;
    },
  ): any {
    if (typeof value !== "string") {
      return value;
    }

    let result = value;

    // Replace simple parameter names (e.g., {{a}}, {{m}}, {{s}})
    result = result.replace(/\{\{(\w+)\}\}/g, (match, paramName) => {
      // First try webhook body parameters
      let replacement = executionData?.inputPayload?.body?.[paramName];
      if (replacement !== undefined && replacement !== null) {
        return replacement;
      }

      // Then try webhook query parameters
      replacement = executionData?.inputPayload?.query?.[paramName];
      if (replacement !== undefined && replacement !== null) {
        return replacement;
      }

      return match;
    });

    // Replace {{nodeId.outputKey}} with values from previous nodes
    result = result.replace(
      /\{\{(\w+)\.(\w+)\}\}/g,
      (match, nodeId, outputKey) => {
        if (!executionData?.nodeOutputs) {
          return match;
        }

        const nodeOutput = executionData.nodeOutputs[nodeId];
        if (!nodeOutput) {
          return match;
        }

        const replacement = nodeOutput[outputKey];
        if (replacement !== undefined && replacement !== null) {
          return replacement;
        }

        return match;
      },
    );

    // Replace {{nodeId.outputKey.subKey}} for nested access (e.g., webhook.body.email)
    result = result.replace(
      /\{\{(\w+)\.(\w+)\.(.+?)\}\}/g,
      (match, nodeId, outputKey, subKey) => {
        if (!executionData?.nodeOutputs) {
          return match;
        }

        const nodeOutput = executionData.nodeOutputs[nodeId];
        if (!nodeOutput) {
          return match;
        }

        if (
          !nodeOutput[outputKey] ||
          typeof nodeOutput[outputKey] !== "object"
        ) {
          return match;
        }

        const replacement = nodeOutput[outputKey][subKey];
        if (replacement !== undefined && replacement !== null) {
          return replacement;
        }

        return match;
      },
    );

    return result;
  }

  static async execute(
    node: {
      id: string;
      type: string;
      data: Record<string, any>;
    },
    executionData?: {
      inputPayload: Record<string, any>;
      nodeOutputs?: Record<string, any>;
    },
  ): Promise<{ success: boolean; output?: any; error?: string }> {
    try {
      // Replace parameters in node data
      const processedData = { ...node.data };
      for (const [key, value] of Object.entries(processedData)) {
        processedData[key] = NodeRunner.replaceParameters(value, executionData);
      }

      switch (node.type) {
        case "workflow": {
          // Workflow node outputs the workflow parameters
          const workflowParams = node.data?.parameters || {};

          // Output the workflow parameters so subsequent nodes can access them
          const workflowOutput: Record<string, any> = {
            parameters: workflowParams,
            ...workflowParams, // Flatten parameters for easier access
          };

          return { success: true, output: workflowOutput };
        }

        case "webhook": {
          // Webhook node outputs the incoming webhook data as-is
          const webhookData = executionData?.inputPayload || {};

          // Output the webhook data so subsequent nodes can access it
          const output: Record<string, any> = {
            query: webhookData.query || {},
            body: webhookData.body || {},
            webhook: webhookData, // Full webhook data for backward compatibility
          };

          return { success: true, output };
        }

        case "email": {
          const emailSuccess = await sendEmail(
            processedData.to,
            processedData.subject,
            processedData.body || processedData.html,
          );
          return { success: emailSuccess, output: { sent: emailSuccess } };
        }

        case "telegram": {
          const telegramMessage =
            processedData.message ||
            processedData.body ||
            processedData.text ||
            "Hello from workflow!";
          const telegramChatId =
            processedData.chatId || processedData.to || processedData.chat_id;

          const telegramSuccess = await sendTelegramMessage(
            telegramMessage,
            telegramChatId,
          );
          return {
            success: telegramSuccess,
            output: { sent: telegramSuccess },
          };
        }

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
