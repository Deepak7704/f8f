export interface WebhookFormData {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  headers?: Record<string, string>;
  secret?: string;
  selectedFields: string[]; // Fields to extract from request body/query
  parameters: Record<string, any>; // Additional parameters for the webhook
}

export interface WebhookFormValidation {
  method: boolean;
  path: boolean;
  headers?: boolean;
  secret?: boolean;
  selectedFields: boolean;
  parameters?: boolean;
}
