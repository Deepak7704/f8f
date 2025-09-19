import { prisma } from "@repo/database";
import { Worker } from "../worker";

export class Webhook {
    private static activeWebhooks: Map<
        string,
        { workflowId: string; userId: string }
    > = new Map(); // webhookId -> {workflowId, userId}

    static generateUrl(webhookId: string, path: string): string {
        const baseUrl = process.env.BETTER_AUTH_URL || "http://localhost:3000";
        return `${baseUrl}/api/webhook/execute/${webhookId}`;
    }

    static async start(webhookId: string): Promise<void> {
        const webhook = await prisma.webhook.findUnique({
            where: { id: webhookId },
            include: { workflow: true },
        });

        if (!webhook) {
            throw new Error("Webhook not found");
        }

        if (!webhook.isActive) {
            throw new Error("Webhook is not active");
        }

        // Check if already active
        if (this.activeWebhooks.has(webhookId)) {
            throw new Error("Webhook already active");
        }

        this.activeWebhooks.set(webhookId, {
            workflowId: webhook.workflowId,
            userId: webhook.userId,
        });

        // Note: In a real implementation, you'd set up HTTP listeners here
        // For now, we'll handle execution when the execute method is called
    }

    static async stop(webhookId: string): Promise<void> {
        this.activeWebhooks.delete(webhookId);
    }

    static async execute(
        webhookId: string,
        requestData: {
            method: string;
            headers: Record<string, string>;
            body: any;
            query: Record<string, string>;
        },
    ): Promise<{ success: boolean; executionId?: string; error?: string }> {
        const webhook = await prisma.webhook.findUnique({
            where: { id: webhookId },
            include: { workflow: true },
        });

        if (!webhook) {
            return { success: false, error: "Webhook not found" };
        }

        if (!webhook.isActive) {
            return { success: false, error: "Webhook is not active" };
        }

        // Validate method
        if (webhook.method !== requestData.method) {
            return { success: false, error: "Method not allowed" };
        }

        // Validate secret if provided
        if (webhook.secret) {
            const receivedSecret =
                requestData.headers["x-webhook-secret"] ||
                requestData.headers["authorization"];
            if (receivedSecret !== webhook.secret) {
                return { success: false, error: "Invalid secret" };
            }
        }

        // Validate headers if specified
        if (webhook.header && typeof webhook.header === "object") {
            for (const [key, expectedValue] of Object.entries(webhook.header)) {
                const receivedValue = requestData.headers[key.toLowerCase()];
                if (receivedValue !== expectedValue) {
                    return { success: false, error: `Header ${key} mismatch` };
                }
            }
        }

        try {
            // Create execution
            const execution = await prisma.execution.create({
                data: {
                    workflowId: webhook.workflowId,
                    userId: webhook.userId,
                    inputPayload: {
                        method: requestData.method,
                        headers: requestData.headers,
                        body: requestData.body,
                        query: requestData.query,
                    },
                    totalTasks: 0, // Will be updated by worker
                },
            });

            // Start worker
            await Worker.start(execution.id, webhook.userId);

            return { success: true, executionId: execution.id };
        } catch (error) {
            return {
                success: false,
                error: error instanceof Error ? error.message : "Execution failed",
            };
        }
    }

    static isActive(webhookId: string): boolean {
        return this.activeWebhooks.has(webhookId);
    }

    static getActiveWebhooks(): string[] {
        return Array.from(this.activeWebhooks.keys());
    }
}
