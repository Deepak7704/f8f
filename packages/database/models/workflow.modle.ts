import { model, Schema } from "mongoose";

const workflow = new Schema(
  {
    title: { type: String, required: true },
    enabled: { type: Boolean, default: false },
    nodes: {
      type: Object,
      default: {},
    },
    connections: {
      type: Object,
      default: {},
    },
    userId: { type: String, ref: "User", required: true },
  },
  { timestamps: true, collection: "workflow" },
);

const credential = new Schema(
  {
    title: { type: String, required: true },
    platform: { type: String, required: true },
    data: {
      type: Object,
      default: {},
    },
    userId: { type: String, ref: "User", required: true },
  },
  { timestamps: true, collection: "credential" },
);

const TASK_STATUS = ["pending", "in_progress", "completed", "failed"];

const EMAIL_WATCH_LIST_STATUS = ["pending", "processed", "sent"];

const execution = new Schema(
  {
    workflowId: { type: String, ref: "Workflow", required: true },
    status: {
      type: String,
      enum: TASK_STATUS,
      default: "pending",
    },
    totalTasks: {
      type: Number,
      default: 0,
    },
    taskDone: {
      type: Number,
      default: 0,
    },
    inputPayload: {
      type: Object,
      default: {},
    },
    outputPayload: {
      type: Object,
      default: {},
    },
    error: {
      type: Object,
      default: null,
    },
    userId: { type: String, ref: "User", required: true },
  },
  { timestamps: true, collection: "execution" },
);

const available_triggers = new Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    parameters: { type: Object },
  },
  { _id: false, collection: "available_triggers" },
);

const available_actions = new Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    parameters: { type: Object },
  },
  { _id: false, collection: "available_actions" },
);

const available_credentials_applications = new Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    parameters: { type: Object },
  },
  { _id: false, collection: "available_credentials_applications" },
);

const emailWatchResponseList = new Schema(
  {
    email: { type: String, required: true },
    emailFrom: { type: String, required: true },
    workflowId: { type: String, ref: "Workflow", required: true },
    executionId: { type: String, ref: "Execution", required: true },
    userId: { type: String, ref: "User", required: true },
    receivedMessage: {
      type: Object,
      default: {},
    },
    response: { type: String },
    status: {
      type: String,
      enum: EMAIL_WATCH_LIST_STATUS,
      default: "pending",
    },
  },
  { timestamps: true, collection: "emailWatchResponseList" },
);

const Credential = model("Credential", credential);
const Workflow = model("Workflow", workflow);
const Execution = model("Execution", execution);
const AvailableTriggers = model("AvailableTriggers", available_triggers);
const AvailableActions = model("AvailableActions", available_actions);
const AvailableCredentialsApplications = model(
  "AvailableCredentialsApplications",
  available_credentials_applications,
);

const agentNodeResponse = new Schema(
  {
    userId: { type: String, ref: "User", required: true },
    workflowId: { type: String, ref: "Workflow", required: true },
    executionId: { type: String, ref: "Execution", required: true },
    response: { type: String, required: true },
  },
  { timestamps: true, collection: "agentNodeResponse" },
);

const EmailWatchResponseList = model(
  "EmailWatchResponseList",
  emailWatchResponseList,
);

const AgentNodeResponse = model("AgentNodeResponse", agentNodeResponse);

export {
  Workflow,
  Credential,
  Execution,
  AvailableTriggers,
  AvailableActions,
  AvailableCredentialsApplications,
  EmailWatchResponseList,
  AgentNodeResponse,
};
