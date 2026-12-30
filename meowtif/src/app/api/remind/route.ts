import { NextResponse } from "next/server";
import { Client } from "@upstash/qstash";
import { Redis } from "@upstash/redis";

const qstash = new Client({ token: process.env.QSTASH_TOKEN! });
const redis = Redis.fromEnv();

export async function POST(req: Request) {
  const { text, triggerAt } = await req.json();

  if (!text || !triggerAt) {
    return NextResponse.json({ error: "Не хватает данных" }, { status: 400 });
  }

  const timestampSec = Math.floor(new Date(triggerAt).getTime() / 1000);
  const nowSec = Math.floor(Date.now() / 1000);

  if (timestampSec <= nowSec) {
    return NextResponse.json(
      { error: "Время должно быть в будущем" },
      { status: 400 },
    );
  }

  const id = crypto.randomUUID();
  const scheduled = await qstash.publishJSON({
    url: `${process.env.NEXT_PUBLIC_APP_URL}/api/send-push`,
    body: { id, text },
    notBefore: timestampSec,
  });

  const reminder = {
    id,
    text,
    triggerAt,
    messageId: scheduled.messageId,
  };

  await redis.lpush("reminders", JSON.stringify(reminder));

  return NextResponse.json({ ok: true, reminder });
}

export async function GET() {
  const raw = await redis.lrange("reminders", 0, 50);
  const reminders = raw.map((item) =>
    typeof item === "string" ? JSON.parse(item) : item,
  );
  return NextResponse.json({ reminders });
}
