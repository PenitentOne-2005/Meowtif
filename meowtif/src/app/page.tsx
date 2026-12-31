"use client";

import { useState } from "react";
import {
  getDefaultDateTime,
  getErrorMessage,
  urlBase64ToUint8Array,
  wait,
} from "./shared/utils";
import { remindersService } from "./shared/services";
import useRemindersInit from "./hooks";
import DateTimeInput from "./DateTimeInput";

const Home = () => {
  const {
    reminders,
    setReminders,
    subscribed,
    setSubscribed,
    isInitialLoading,
    error,
  } = useRemindersInit();

  const [text, setText] = useState("");
  const [dateTime, setDateTime] = useState("");
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [removingIds, setRemovingIds] = useState<string[]>([]);

  async function enableNotifications() {
    if (!("serviceWorker" in navigator)) return;

    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
      alert("Нужно разрешить уведомления в настройках!");
      return;
    }

    try {
      const reg = await navigator.serviceWorker.ready;
      const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!vapidKey) {
        throw new Error("Не задан NEXT_PUBLIC_VAPID_PUBLIC_KEY");
      }

      const existingSub = await reg.pushManager.getSubscription();
      if (existingSub) {
        await existingSub.unsubscribe();
      }

      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidKey),
      });

      await remindersService.subscribePush(sub);
      setSubscribed(true);
    } catch (err) {
      alert(getErrorMessage(err));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!text || !dateTime) return;

    setLoading(true);
    try {
      const reminder = await remindersService.createReminder({
        text,
        triggerAt: new Date(dateTime).toISOString(),
      });

      setReminders((prev) => [reminder, ...prev]);
      setText("");
      setDateTime(getDefaultDateTime(0));
    } catch (err) {
      alert(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      await remindersService.deleteReminder(id);

      setRemovingIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
      await wait();

      setReminders((prev) => prev.filter((r) => r.id !== id));
      setRemovingIds((prev) => prev.filter((item) => item !== id));
    } catch (err) {
      alert(getErrorMessage(err));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="container">
      <header className="header">
        <h1 className="title">Напоминалка ✨</h1>
        <p className="subtitle">Чтобы точно ничего не забыть</p>
      </header>

      {!subscribed && (
        <button
          type="button"
          onClick={enableNotifications}
          className="btn btn-notify"
        >
          🔔 Включить уведомления
        </button>
      )}

      <form onSubmit={handleSubmit} className="card form">
        <input
          type="text"
          placeholder="Например: пойти в магазин"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="input"
          required
        />
        <DateTimeInput
          value={dateTime}
          onChange={setDateTime}
          className="input"
        />
        <button type="submit" disabled={loading} className="btn btn-submit">
          {loading ? "Сохраняю..." : "Напомнить"}
        </button>
      </form>

      <section>
        <h2 className="section-title">Ближайшие</h2>
        {isInitialLoading ? (
          <p className="empty">Загружаю...</p>
        ) : error ? (
          <p className="empty">{error}</p>
        ) : reminders.length === 0 ? (
          <p className="empty">Пока ничего нет</p>
        ) : (
          <div className="list">
            {reminders.map((r) => (
              <div
                key={r.id}
                className={`card reminder-item ${
                  removingIds.includes(r.id) ? "is-removing" : ""
                }`}
              >
                <div className="reminder-body">
                  <p className="reminder-text">{r.text}</p>
                  <p className="reminder-date">
                    {new Date(r.triggerAt).toLocaleString("ru-RU", {
                      day: "numeric",
                      month: "long",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(r.id)}
                  disabled={deletingId === r.id}
                  className="btn-delete"
                  aria-label="Удалить напоминание"
                  title="Удалить"
                >
                  {deletingId === r.id ? "..." : "✕"}
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

export default Home;
