import { Hono } from "hono";
import {
  handleAvailableActionsGet,
  handleAvailableActionsGetAll,
} from "@/route/available/actions";
import {
  handleAvailableCredentialsGet,
  handleAvailableCredentialsGetAll,
} from "@/route/available/credentials";
// Available routes
import {
  handleAvailableTriggersGet,
  handleAvailableTriggersGetAll,
} from "@/route/available/triggers";
// Credential routes
import { handleCredentialCreate } from "@/route/credential/create";
import { handleCredentialDelete } from "@/route/credential/delete";
import {
  handleCredentialGet,
  handleCredentialGetAll,
} from "@/route/credential/get";
import { handleCredentialUpdate } from "@/route/credential/update";
import {
  handleCreateGmailCredential,
  handleGmailOAuthCallback,
  handleStartGmailOAuth,
} from "@/route/credentials/create-gmail";
// Execution routes
import { handleExecutionCreate } from "@/route/execution/create";
import { handleExecutionDelete } from "@/route/execution/delete";
import {
  handleExecutionGet,
  handleExecutionGetAll,
  handleExecutionGetByWorkflow,
} from "@/route/execution/get";
import { handleExecutionUpdate } from "@/route/execution/update";
// Workflow routes
import { handleWorkflowCreate } from "@/route/workflow/create";
import { handleWorkflowDelete } from "@/route/workflow/delete";
import { handleWorkflowGet, handleWorkflowGetAll } from "@/route/workflow/get";
import { handleWorkflowUpdate } from "@/route/workflow/update";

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
  .post("/credentials/create-gmail", ...handleCreateGmailCredential)
  .post("/credentials/start-gmail-oauth", ...handleStartGmailOAuth)
  .get("/credentials/gmail-callback", ...handleGmailOAuthCallback)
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
