"use client";

import { useEffect, useState } from "react";
import type { UseRemindersInitResult } from "./interface";
import type { Reminder } from "../interface";
import { remindersService } from "../shared/services";
import { getErrorMessage } from "../shared/utils";

const useRemindersInit = (): UseRemindersInitResult => {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [subscribed, setSubscribed] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function init() {
      try {
        const list = await remindersService.getReminders();
        if (active) {
          setReminders(list);
          setError(null);
        }
      } catch (err) {
        if (active) {
          const message = getErrorMessage(err);
          setError(message);
          console.error("Failed to load reminders:", message);
        }
      } finally {
        if (active) setIsInitialLoading(false);
      }

      if ("serviceWorker" in navigator) {
        try {
          const reg = await navigator.serviceWorker.register("/sw.js");
          const sub = await reg.pushManager.getSubscription();
          if (active && sub) {
            setSubscribed(true);

            remindersService.subscribePush(sub).catch((err) => {
              console.warn("Push subscription sync skipped:", err);
            });
          }
        } catch (err) {
          console.error("Service worker registration failed:", err);
        }
      }
    }

    init();

    return () => {
      active = false;
    };
  }, []);

  return {
    reminders,
    setReminders,
    subscribed,
    setSubscribed,
    isInitialLoading,
    error,
  };
};

export default useRemindersInit;
