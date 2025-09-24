interface MailWatchItem {
  email: string;
  emailFrom: string;
  appPassword: string;
  workflowId: string;
  userId: string;
  pollInterval: string;
}

export const mailWatch: MailWatchItem[] = [];
