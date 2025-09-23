import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { ChatOpenAI } from "@langchain/openai";
import { prisma, type TaskStatus } from "@repo/database";

export interface AgentConfig {
  prompt: string;
  credentialId: string;
  workflowId: string;
  executionId: string;
  userId: string;
}

export async function generateAIResponse(
  receivedMessage: any,
  config: AgentConfig,
) {
  try {
    // Get OpenAI credential
    const credential = await prisma.credential.findUnique({
      where: { id: config.credentialId },
    });

    if (!credential || !credential.data) {
      throw new Error("OpenAI credential not found");
    }

    const { api_key } = credential.data as any;

    if (!api_key) {
      throw new Error("OpenAI API key not found in credential");
    }

    // Initialize ChatOpenAI client with OpenRouter
    const chat = new ChatOpenAI(
      {
        model: "x-ai/grok-4-fast:free",
        temperature: 0.7,
        streaming: false,
        apiKey: api_key,
      },
      {
        baseURL: "https://openrouter.ai/api/v1",
        defaultHeaders: {
          "HTTP-Referer": process.env.SITE_URL || "",
          "X-Title": process.env.SITE_NAME || "",
        },
      },
    );

    // Prepare the prompt with email data
    const fullPrompt = config.prompt
      .replace("{subject}", receivedMessage.subject || "")
      .replace("{body}", receivedMessage.body || "")
      .replace("{from}", receivedMessage.from || "")
      .replace("{to}", receivedMessage.to || "");

    // Generate response
    const aiResponse = await chat.invoke([
      new SystemMessage(
        "You are an AI assistant that generates helpful email responses. Keep responses professional and concise.",
      ),
      new HumanMessage(fullPrompt),
    ]);

    const response = aiResponse.content as string;

    if (!response) {
      throw new Error("No response generated from AI");
    }

    // Find and update the EmailWatchResponseList entry
    const emailEntry = await prisma.emailWatchResponseList.findFirst({
      where: {
        workflowId: config.workflowId,
        executionId: config.executionId,
        userId: config.userId,
      },
    });

    if (emailEntry) {
      await prisma.emailWatchResponseList.update({
        where: { id: emailEntry.id },
        data: {
          response,
          status: "processed",
        },
      });
    }

    // Update execution status if successful
    await prisma.execution.update({
      where: { id: config.executionId },
      data: { status: "in_progress" as TaskStatus },
    });

    return {
      success: true,
      response,
    };
  } catch (error) {
    console.error("Error generating AI response:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}
