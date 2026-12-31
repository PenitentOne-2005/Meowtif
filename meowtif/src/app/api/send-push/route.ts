import { NextResponse } from "next/server";
import * as webpush from "web-push";
import { Redis } from "@upstash/redis";
import { verifySignatureAppRouter } from "@upstash/qstash/nextjs";

const redis = Redis.fromEnv();

webpush.setVapidDetails(
  process.env.VAPID_SUBJECT!,
  process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
  process.env.VAPID_PRIVATE_KEY!,
);

function isGonePushError(err: unknown): boolean {
  if (typeof err !== "object" || err === null) return false;
  const statusCode =
    "statusCode" in err
      ? (err as { statusCode?: unknown }).statusCode
      : undefined;
  return statusCode === 410 || statusCode === 404;
}

async function handler(req: Request) {
  const { text } = await req.json();
  const subscription =
    await redis.get<webpush.PushSubscription>("push_subscription");

  if (!subscription) {
    return NextResponse.json({ ok: true, skipped: "no_subscription" });
  }

  try {
    await webpush.sendNotification(
      subscription,
      JSON.stringify({
        title: "Напоминание ✨",
        body: text,
      }),
    );

    return NextResponse.json({ sent: true });
  } catch (err) {
    if (isGonePushError(err)) {
      await redis.del("push_subscription");
      console.warn("Removed expired push_subscription from Redis");
      return NextResponse.json({ ok: true, removedExpiredSubscription: true });
    }

    console.error("Failed to send push notification:", err);
    return NextResponse.json(
      { error: "Push delivery failed" },
      { status: 500 },
    );
  }
}

export const POST = verifySignatureAppRouter(handler);
