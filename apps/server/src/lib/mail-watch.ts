interface MailWatchItem {
  email: string;
  appPassword: string;
  workflowId: string;
  userId: string;
  pollInterval: string;
}

export const mailWatch: Map<string, MailWatchItem> = new Map();
