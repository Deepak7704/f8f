import "dotenv/config";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { auth } from "./lib/auth";
import { handleWebhookExecute } from "./route/workflow/webhook-execute";
import { appRouter } from "./routers";
import { Worker } from "./classes/worker";
import { startEmailMonitor } from "./lib/email-monitor";
import { startWorkflowProcessor } from "./lib/workflow-processor";
import "@repo/database";

interface User {
  id: string;
  name?: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

const app = new Hono<{
  Variables: {
    user: User;
  };
}>();

app.use(logger());
app.use(
  "/*",
  cors({
    origin: process.env.CORS_ORIGIN || "*",
    allowMethods: ["GET", "POST", "OPTIONS", "PUT", "DELETE", "PATCH"],
    allowHeaders: ["Content-Type", "Authorization", "x-webhook-secret"],
    credentials: true,
  }),
);

app.all("/api/webhook/execute/:workflowId/*", handleWebhookExecute);

app.use("/api/v1/*", async (c, next) => {
  try {
    const session = await auth.api.getSession({
      headers: c.req.raw.headers,
    });
    if (!session || !session.user) {
      return c.json({ error: "Unauthorized" }, 401);
    }
    c.set("user", session.user);
    await next();
  } catch (error) {
    console.error("Auth middleware error:", error);
    return c.json({ error: "Unauthorized" }, 401);
  }
});

app.use("/api/auth/*", async (c) => {
  const request = c.req.raw;
  try {
    const response = await auth.handler(request);
    return response;
  } catch (error) {
    console.error("Auth error:", error);
    return c.text("Auth Error", 500);
  }
});

app.get("/", (c) => {
  return c.text("OK");
});
app.route("/api/v1", appRouter);

Worker.startAllCrons().catch(console.error);
startEmailMonitor();
startWorkflowProcessor();

const port = process.env.PORT || 3000;

export default {
  port,
  fetch: app.fetch,
};
