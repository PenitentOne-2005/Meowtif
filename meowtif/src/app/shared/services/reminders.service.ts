import type { Reminder } from "../../interface";
import { ENDPOINTS } from "../endpoints/endpoints";
import type {
  CreateReminderPayload,
  CreateReminderResponse,
  RemindersResponse,
} from "../interface";
import { ApiError } from "../utils";

class RemindersService {
  private readonly baseUrl: string;

  constructor(baseUrl = "") {
    this.baseUrl = baseUrl;
  }

  private async request<T>(path: string, init?: RequestInit): Promise<T> {
    let response: Response;

    try {
      response = await fetch(`${this.baseUrl}${path}`, {
        ...init,
        headers: {
          "Content-Type": "application/json",
          ...init?.headers,
        },
      });
    } catch {
      throw new ApiError("Нет соединения с сервером", 0);
    }

    let payload: unknown = null;
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      try {
        payload = await response.json();
      } catch {
        payload = null;
      }
    }

    if (!response.ok) {
      const serverMessage =
        typeof payload === "object" &&
        payload !== null &&
        "error" in payload &&
        typeof (payload as { error?: unknown }).error === "string"
          ? (payload as { error: string }).error
          : `Ошибка запроса (${response.status})`;

      throw new ApiError(serverMessage, response.status);
    }

    return payload as T;
  }

  async getReminders(): Promise<Reminder[]> {
    const data = await this.request<RemindersResponse>(ENDPOINTS.reminders, {
      method: "GET",
      cache: "no-store",
    });
    return data.reminders || [];
  }

  async createReminder(payload: CreateReminderPayload): Promise<Reminder> {
    const data = await this.request<CreateReminderResponse>(
      ENDPOINTS.reminders,
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    );
    return data.reminder;
  }

  async subscribePush(subscription: PushSubscription): Promise<void> {
    await this.request<{ ok: boolean }>(ENDPOINTS.subscribe, {
      method: "POST",
      body: JSON.stringify(subscription),
    });
  }

  async deleteReminder(id: string): Promise<void> {
    await this.request<{ ok: boolean; id: string }>(
      `${ENDPOINTS.reminders}/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
      },
    );
  }
}

export const remindersService = new RemindersService();
