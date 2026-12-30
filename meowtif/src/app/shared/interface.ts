export interface Reminder {
  id: string;
  text: string;
  triggerAt: string;
}

export interface RemindersResponse {
  reminders: Reminder[];
}

export interface CreateReminderPayload {
  text: string;
  triggerAt: string;
}

export interface CreateReminderResponse {
  ok: boolean;
  reminder: Reminder;
}
