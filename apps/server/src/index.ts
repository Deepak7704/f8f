import "dotenv/config";
import { auth } from "./lib/auth";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import { appRouter } from "./routers";

const app = new Hono();

app.use(logger());
app.use(
  "/*",
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:3001",
    allowMethods: ["GET", "POST", "OPTIONS", "PUT", "DELETE"],
    allowHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);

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

const port = process.env.PORT || 3000;

export default {
  port,
  fetch: app.fetch,
};
