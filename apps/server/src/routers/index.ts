import { Hono } from "hono";
import app from "..";
import { handleWorkflowCreate } from "@/route/workflow/create";
import { handleWorkflowGet, handleWorkflowGetAll } from "@/route/workflow/get";
import { handleWorkflowUpdate } from "@/route/workflow/update";
import { handleWorkflowDelete } from "@/route/workflow/delete";
import { handleCredentialCreate } from "@/route/credential/create";
import { handleCredentialDelete } from "@/route/credential/delete";

const api = new Hono();

api
  .post("/workflow", ...handleWorkflowCreate)
  .get("/workflow/", ...handleWorkflowGetAll)
  .get("/workflow/:id", ...handleWorkflowGet)
  .patch("/workflow/:id", ...handleWorkflowUpdate)
  .delete("/workflow/:id", ...handleWorkflowDelete)
  .post("/credential", ...handleCredentialCreate)
  .delete("/credential", ...handleCredentialDelete);

app.route("/api/v1", api);

export const appRouter = api;
export type AppRouter = typeof appRouter;
