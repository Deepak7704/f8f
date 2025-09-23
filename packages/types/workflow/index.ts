export interface Workflow {
  _id: string;
  title: string;
  enabled: boolean;
  nodes: Record<string, any>; // JSON field for node data
  connections: Record<string, any>; // JSON field for connection data
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  executions?: Execution[];
}

// API request/response types
export interface CreateWorkflowRequest {
  title: string;
}

export interface UpdateWorkflowRequest {
  title?: string;
  enabled?: boolean;
  nodes?: Record<string, any>;
  connections?: Record<string, any>;
}

export interface WorkflowResponse {
  _id: string;
  title: string;
  enabled: boolean;
  nodes: Record<string, any>;
  connections: Record<string, any>;
  createdAt: string; // API response has serialized dates
  updatedAt: string;
  executions?: Execution[];
}

// Workflow execution types
export enum TaskStatus {
  pending = "pending",
  in_progress = "in_progress",
  completed = "completed",
  failed = "failed",
}

export interface Execution {
  _id: string;
  workflowId: string;
  workflow: Workflow;
  status: TaskStatus;
  totalTasks: number;
  taskDone: number;
  inputPayload: Record<string, any>; // JSON field
  outputPayload: Record<string, any>; // JSON field
  error?: Record<string, any>; // JSON field
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export type { Graph } from "./graph";

export interface WorkflowNode {
  id: string;
  type: string;
  position?: { x: number; y: number };
  data: Record<string, any>; // Flexible data for different node types
}

export interface WorkflowEdge {
  source: string;
  target: string;
}

export interface AvailableTrigger {
  id: string;
  name: string;
  description: string;
  parameters?: Record<string, any>; // JSON field
}

export interface AvailableAction {
  id: string;
  name: string;
  description: string;
  parameters?: Record<string, any>; // JSON field
}

export interface AvailableCredentialsApplication {
  id: string;
  name: string;
  description: string;
  parameters?: Record<string, any>; // JSON field
}

export interface WorkflowValidationError {
  nodeId?: string;
  edgeId?: string;
  message: string;
  type: "error" | "warning";
}

export interface WorkflowValidationResult {
  isValid: boolean;
  errors: WorkflowValidationError[];
}

export enum EmailWatchListStatus {
  pending = "pending",
  processed = "processed",
  sent = "sent",
}

export interface EmailWatchResponseList {
  id: string;
  email: string;
  workflowId: string;
  executionId: string;
  userId: string;
  receivedMessage: Record<string, any>;
  response?: string;
  status: EmailWatchListStatus;
  createdAt: Date;
  updatedAt: Date;
}
