// Node data types for workflow nodes

export interface BaseNodeData {
  onUpdate?: (nodeId: string, newData: any) => void;
  availableFields?: string[];
}

export interface EmailNodeData extends BaseNodeData {
  to?: string;
  subject?: string;
  body?: string;
  from?: string;
  cc?: string[];
  bcc?: string[];
  attachments?: string[];
  selectedFields?: string[];
}

export interface TelegramNodeData extends BaseNodeData {
  chatId?: string;
  message?: string;
  parseMode?: "Markdown" | "HTML" | "MarkdownV2";
  disableNotification?: boolean;
  replyToMessageId?: string;
  selectedFields?: string[];
}

export interface WebhookNodeData extends BaseNodeData {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path?: string;
  headers?: Record<string, string>;
  secret?: string;
  selectedFields?: string[];
  parameters?: Record<string, any>;
}

export interface WorkflowNodeData extends BaseNodeData {
  title?: string;
  enabled?: boolean;
  description?: string;
  tags?: string[];
}

export type NodeData =
  | EmailNodeData
  | TelegramNodeData
  | WebhookNodeData
  | WorkflowNodeData;
