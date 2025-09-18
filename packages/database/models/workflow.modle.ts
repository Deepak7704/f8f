import { model, Schema } from "mongoose";

const workflow = new Schema(
  {
    _id: { type: String },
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

const webhook = new Schema(
  {
    _id: { type: String },
    title: { type: String, required: true },
    method: { type: String, required: true },
    path: { type: String, required: true },
    header: { type: Object },
    secret: { type: String },
    isActive: { type: Boolean, default: true },
    workflowId: { type: String, ref: "Workflow", required: true },
    userId: { type: String, ref: "User", required: true },
  },
  { timestamps: true, collection: "webhook" },
);

const credential = new Schema(
  {
    _id: { type: String },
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

const execution = new Schema(
  {
    _id: { type: String },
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

const Webhook = model("Webhook", webhook);
const Credential = model("Credential", credential);
const Workflow = model("Workflow", workflow);
const Execution = model("Execution", execution);
const AvailableTriggers = model("AvailableTriggers", available_triggers);
const AvailableActions = model("AvailableActions", available_actions);
const AvailableCredentialsApplications = model(
  "AvailableCredentialsApplications",
  available_credentials_applications,
);

export {
  Workflow,
  Webhook,
  Credential,
  Execution,
  AvailableTriggers,
  AvailableActions,
  AvailableCredentialsApplications,
};
