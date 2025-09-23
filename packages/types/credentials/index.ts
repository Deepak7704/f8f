export interface Credential {
  _id: string;
  title: string;
  platform: string;
  data: Record<string, any>; // JSON field for credential data
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateCredentialRequest {
  title: string;
  platform: string;
  data?: Record<string, any>;
}

export interface UpdateCredentialRequest {
  title?: string;
  platform?: string;
  data?: Record<string, any>;
}

export interface CredentialResponse {
  _id: string;
  title: string;
  platform: string;
  data: Record<string, any>;
  createdAt: string; // API response has serialized dates
  updatedAt: string;
}

export interface CredentialValidationError {
  field: string;
  message: string;
  code?: string;
}

export interface CredentialValidationResult {
  isValid: boolean;
  errors: CredentialValidationError[];
}

export interface OAuthCredential {
  accessToken: string;
  refreshToken?: string;
  expiresAt?: Date;
  scope?: string[];
}

export interface ApiKeyCredential {
  apiKey: string;
  secretKey?: string;
}

export interface BasicAuthCredential {
  username: string;
  password: string;
}

export type CredentialData =
  | OAuthCredential
  | ApiKeyCredential
  | BasicAuthCredential
  | Record<string, any>;

// Supported platforms
export type SupportedPlatform =
  // | "google"
  // | "github"
  // | "slack"
  // | "discord"
  | "telegram"
  // | "twitter"
  // | "facebook"
  // | "instagram"
  // | "linkedin"
  // | "notion"
  // | "airtable"
  // | "stripe"
  // | "paypal"
  // | "twilio"
  // | "sendgrid"
  // | "mailgun"
  // | "aws"
  // | "azure"
  // | "gcp"
  | string;

export enum CredentialStatus {
  active = "active",
  inactive = "inactive",
  expired = "expired",
  invalid = "invalid",
}

export interface CredentialWithStatus extends Credential {
  status: CredentialStatus;
  expiresAt?: Date;
}
