export interface TelegramFormData {
  chatId: string;
  message: string;
  parseMode?: "Markdown" | "HTML" | "MarkdownV2";
  disableNotification?: boolean;
  replyToMessageId?: string;
  selectedFields: string[]; // Fields to use from previous nodes
}

export interface TelegramFormValidation {
  chatId: boolean;
  message: boolean;
  parseMode?: boolean;
  disableNotification?: boolean;
  replyToMessageId?: boolean;
  selectedFields: boolean;
}
