import { generateAIResponse } from "../../nodes/agent/index";
import { sendEmail } from "../../nodes/email";
import { addToMailWatch } from "../../nodes/email-checker/index";
import { sendAutomatedResponse } from "../../nodes/send-response/index";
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

        case "email-checker": {
          console.log(`Executing email-checker node with data:`, {
            pollInterval: processedData.pollInterval,
            credentialId: processedData.credentialId,
            workflowId: executionData?.inputPayload?.workflowId || "",
            userId: executionData?.inputPayload?.userId || "",
          });

          const checkResult = await addToMailWatch({
            pollInterval: processedData.pollInterval,
            credentialId: processedData.credentialId,
            workflowId: executionData?.inputPayload?.workflowId || "",
            userId: executionData?.inputPayload?.userId || "",
          });

          console.log(`Email-checker result:`, checkResult);

          if (!checkResult.success) {
            console.error(`Email-checker failed:`, checkResult.error);
            return { success: false, error: checkResult.error };
          }

          return {
            success: true,
            output: { added: checkResult.added },
          };
        }

        case "agent": {
          // Get email data from inputPayload (for email-checker triggered executions)
          const emailData = executionData?.inputPayload?.emailData ||
            executionData?.inputPayload?.body || {};

          // If no email data, skip processing
          if (!emailData.subject && !emailData.body) {
            console.log("No email data for agent, skipping AI generation");
            return {
              success: true,
              output: { response: "", emailData: null },
            };
          }

          const agentResult = await generateAIResponse(
            emailData, // Use email data from inputPayload
            {
              prompt: processedData.prompt,
              credentialId: processedData.credentialId,
              workflowId: executionData?.inputPayload?.workflowId || "",
              executionId: executionData?.inputPayload?.executionId || "",
              userId: executionData?.inputPayload?.userId || "",
              emailWatchId: executionData?.inputPayload?.emailWatchId || "",
            },
          );

          if (!agentResult.success) {
            return { success: false, error: agentResult.error };
          }

          return {
            success: true,
            output: {
              response: agentResult.response,
              emailData: emailData, // Pass through email data for send-response node
              originalMessage: emailData // Alias for backward compatibility
            },
          };
        }

        case "send-response": {
          const previousOutputs = executionData?.nodeOutputs || {};

          // Get email data from multiple sources
          let emailData = executionData?.inputPayload?.emailData ||
            executionData?.inputPayload?.body;

          // Also check agent node output for email data
          const agentNodeOutput = Object.values(previousOutputs).find(
            (out: any) => out.response && (out.emailData || out.originalMessage)
          );

          if (agentNodeOutput && (agentNodeOutput.emailData || agentNodeOutput.originalMessage)) {
            emailData = agentNodeOutput.emailData || agentNodeOutput.originalMessage;
          }

          // Get AI response from agent node output
          const agentResponse = agentNodeOutput?.response ||
            Object.values(previousOutputs).find(
              (out: any) => out.response
            )?.response;

          if (!emailData || !agentResponse) {
            return {
              success: false,
              error: `Missing required data: ${!emailData ? 'email data' : ''} ${!agentResponse ? 'agent response' : ''}`,
            };
          }

          console.log(`Sending response to email from: ${emailData.from}`);

          const sendResult = await sendAutomatedResponse(
            agentResponse,
            emailData,
            {
              subject: processedData.subject,
              credentialId: processedData.credentialId,
              workflowId: executionData?.inputPayload?.workflowId || "",
              executionId: executionData?.inputPayload?.executionId || "",
              userId: executionData?.inputPayload?.userId || "",
              emailWatchId: executionData?.inputPayload?.emailWatchId || "",
            },
          );

          if (!sendResult.success) {
            return { success: false, error: sendResult.error };
          }

          return {
            success: true,
            output: { sent: true, messageId: sendResult.messageId },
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
