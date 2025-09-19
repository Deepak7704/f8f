import { Hono } from "hono";

// Workflow routes
import { handleWorkflowCreate } from "@/route/workflow/create";
import { handleWorkflowGet, handleWorkflowGetAll } from "@/route/workflow/get";
import { handleWorkflowUpdate } from "@/route/workflow/update";
import { handleWorkflowDelete } from "@/route/workflow/delete";

// Credential routes
import { handleCredentialCreate } from "@/route/credential/create";
import {
  handleCredentialGet,
  handleCredentialGetAll,
} from "@/route/credential/get";
import { handleCredentialUpdate } from "@/route/credential/update";
import { handleCredentialDelete } from "@/route/credential/delete";

// Execution routes
import { handleExecutionCreate } from "@/route/execution/create";
import {
  handleExecutionGet,
  handleExecutionGetAll,
  handleExecutionGetByWorkflow,
} from "@/route/execution/get";
import { handleExecutionUpdate } from "@/route/execution/update";
import { handleExecutionDelete } from "@/route/execution/delete";

// Webhook routes
import { handleWebhookCreate } from "@/route/webhook/create";
import {
  handleWebhookGet,
  handleWebhookGetAll,
  handleWebhookGetByWorkflow,
} from "@/route/webhook/get";
import { handleWebhookUpdate } from "@/route/webhook/update";
import { handleWebhookDelete } from "@/route/webhook/delete";
import { handleWebhookExecute } from "@/route/webhook/execute";

// Available routes
import {
  handleAvailableTriggersGetAll,
  handleAvailableTriggersGet,
} from "@/route/available/triggers";
import {
  handleAvailableActionsGetAll,
  handleAvailableActionsGet,
} from "@/route/available/actions";
import {
  handleAvailableCredentialsGetAll,
  handleAvailableCredentialsGet,
} from "@/route/available/credentials";

const api = new Hono();

// Workflow endpoints
api
  .post("/workflow", ...handleWorkflowCreate)
  .get("/workflow", ...handleWorkflowGetAll)
  .get("/workflow/:id", ...handleWorkflowGet)
  .patch("/workflow/:id", ...handleWorkflowUpdate)
  .delete("/workflow/:id", ...handleWorkflowDelete);

// Credential endpoints
api
  .post("/credential", ...handleCredentialCreate)
  .get("/credential", ...handleCredentialGetAll)
  .get("/credential/:id", ...handleCredentialGet)
  .patch("/credential/:id", ...handleCredentialUpdate)
  .delete("/credential/:id", ...handleCredentialDelete);

// Execution endpoints
api
  .post("/execution", ...handleExecutionCreate)
  .get("/execution", ...handleExecutionGetAll)
  .get("/execution/:id", ...handleExecutionGet)
  .get("/execution/workflow/:workflowId", ...handleExecutionGetByWorkflow)
  .patch("/execution/:id", ...handleExecutionUpdate)
  .delete("/execution/:id", ...handleExecutionDelete);

// Webhook endpoints
api
  .post("/webhook", ...handleWebhookCreate)
  .get("/webhook", ...handleWebhookGetAll)
  .get("/webhook/:id", ...handleWebhookGet)
  .get("/webhook/workflow/:workflowId", ...handleWebhookGetByWorkflow)
  .patch("/webhook/:id", ...handleWebhookUpdate)
  .delete("/webhook/:id", ...handleWebhookDelete)
  .post("/webhook/execute/:webhookId/*", ...handleWebhookExecute);

// Available endpoints
api
  .get("/available/triggers", ...handleAvailableTriggersGetAll)
  .get("/available/triggers/:id", ...handleAvailableTriggersGet)
  .get("/available/actions", ...handleAvailableActionsGetAll)
  .get("/available/actions/:id", ...handleAvailableActionsGet)
  .get("/available/credentials", ...handleAvailableCredentialsGetAll)
  .get("/available/credentials/:id", ...handleAvailableCredentialsGet);

export const appRouter = api;
export type AppRouter = typeof appRouter;
