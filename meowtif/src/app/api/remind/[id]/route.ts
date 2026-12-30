import { NextResponse } from "next/server";
import { Redis } from "@upstash/redis";
import type { StoredReminder } from "./interface";
import { Client } from "@upstash/qstash";

const redis = Redis.fromEnv();
const qstash = new Client({ token: process.env.QSTASH_TOKEN! });

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;

  if (!id) {
    return NextResponse.json({ error: "Не указан id" }, { status: 400 });
  }

  const raw = await redis.lrange<string | StoredReminder>("reminders", 0, -1);
  const parsed = raw.map((item) =>
    typeof item === "string" ? (JSON.parse(item) as StoredReminder) : item,
  );

  const target = parsed.find((item) => item.id === id);
  if (!target) {
    return NextResponse.json(
      { error: "Напоминание не найдено" },
      { status: 404 },
    );
  }

  if (target.messageId) {
    try {
      await qstash.messages.delete(target.messageId);
    } catch (err) {
      console.warn("QStash message delete skipped:", err);
    }
  }

  const filtered = parsed.filter((item) => item.id !== id);
  const pipeline = redis.pipeline();
  pipeline.del("reminders");
  if (filtered.length > 0) {
    const serialized = [...filtered]
      .reverse()
      .map((item) => JSON.stringify(item));
    pipeline.rpush("reminders", ...serialized);
  }
  await pipeline.exec();

  return NextResponse.json({ ok: true, id });
}
