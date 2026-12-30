import type { Reminder } from "../interface";

export interface UseRemindersInitResult {
  reminders: Reminder[];
  setReminders: React.Dispatch<React.SetStateAction<Reminder[]>>;
  subscribed: boolean;
  setSubscribed: React.Dispatch<React.SetStateAction<boolean>>;
  isInitialLoading: boolean;
  error: string | null;
}
