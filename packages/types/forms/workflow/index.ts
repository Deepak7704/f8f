export interface WorkflowFormData {
  title: string;
  enabled: boolean;
  description?: string;
  tags?: string[];
}

export interface WorkflowFormValidation {
  title: boolean;
  enabled: boolean;
  description?: boolean;
  tags?: boolean;
}
