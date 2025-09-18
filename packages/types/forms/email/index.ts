export interface EmailFormData {
  to: string;
  subject: string;
  body: string;
  from?: string;
  cc?: string[];
  bcc?: string[];
  attachments?: string[];
  selectedFields: string[]; // Fields to use from previous nodes
}

export interface EmailFormValidation {
  to: boolean;
  subject: boolean;
  body: boolean;
  from?: boolean;
  cc?: boolean;
  bcc?: boolean;
  attachments?: boolean;
  selectedFields: boolean;
}
