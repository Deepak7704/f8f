export interface WebhookFormData {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  headers?: Record<string, string>;
  secret?: string;
  selectedFields: string[];
  queryParameters: Record<string, { type: string; description?: string }>;
  bodyParameters: Record<string, { type: string; description?: string }>;
}

export interface WebhookFormValidation {
  method: boolean;
  path: boolean;
  headers?: boolean;
  secret?: boolean;
  selectedFields?: boolean;
  parameters?: boolean;
}
