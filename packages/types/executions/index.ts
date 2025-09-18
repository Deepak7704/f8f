export interface Execution {
  id: string;
  workflowId: string;
  workflow: import("../workflow").Workflow;
  status: TaskStatus;
  totalTasks: number;
  taskDone: number;
  inputPayload: Record<string, any>; // JSON field
  outputPayload: Record<string, any>; // JSON field
  error?: Record<string, any>; // JSON field
  createdAt: Date;
  updatedAt: Date;
}

export enum TaskStatus {
  pending = "pending",
  in_progress = "in_progress",
  completed = "completed",
  failed = "failed",
}

export interface CreateExecutionRequest {
  workflowId: string;
  inputPayload?: Record<string, any>;
}

export interface UpdateExecutionRequest {
  status?: TaskStatus;
  totalTasks?: number;
  taskDone?: number;
  outputPayload?: Record<string, any>;
  error?: Record<string, any>;
}

export interface ExecutionResponse {
  id: string;
  workflowId: string;
  workflow: import("../workflow").WorkflowResponse;
  status: TaskStatus;
  totalTasks: number;
  taskDone: number;
  inputPayload: Record<string, any>;
  outputPayload: Record<string, any>;
  error?: Record<string, any>;
  createdAt: string; // API response has serialized dates
  updatedAt: string;
}

export interface ExecutionProgress {
  executionId: string;
  currentTask: number;
  totalTasks: number;
  percentage: number;
  status: TaskStatus;
  currentTaskName?: string;
  estimatedTimeRemaining?: number; // in seconds
}

export interface ExecutionResult {
  success: boolean;
  output: Record<string, any>;
  error?: ExecutionError;
  executionTime: number; // in milliseconds
  taskResults: TaskResult[];
}

export interface TaskResult {
  taskId: string;
  taskName: string;
  success: boolean;
  output?: Record<string, any>;
  error?: string;
  executionTime: number; // in milliseconds
  startedAt: Date;
  completedAt: Date;
}

export interface ExecutionError {
  code: string;
  message: string;
  details?: Record<string, any>;
  stackTrace?: string;
  nodeId?: string; // Which node failed
  taskId?: string; // Which task failed
}

export interface ExecutionStats {
  totalExecutions: number;
  successfulExecutions: number;
  failedExecutions: number;
  averageExecutionTime: number; // in milliseconds
  successRate: number; // percentage
  lastExecutionAt?: Date;
}

export interface ExecutionFilters {
  workflowId?: string;
  status?: TaskStatus;
  dateFrom?: Date;
  dateTo?: Date;
  limit?: number;
  offset?: number;
}

export interface ExecutionLog {
  id: string;
  executionId: string;
  level: "info" | "warn" | "error" | "debug";
  message: string;
  timestamp: Date;
  nodeId?: string;
  taskId?: string;
  data?: Record<string, any>;
}

export interface BulkExecutionRequest {
  workflowIds: string[];
  inputPayloads?: Record<string, any>[];
  parallel?: boolean;
  maxConcurrency?: number;
}

export interface BulkExecutionResult {
  executions: ExecutionResponse[];
  successful: number;
  failed: number;
  total: number;
}
