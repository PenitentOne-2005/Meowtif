import { NextResponse } from "next/server";
import { Redis } from "@upstash/redis";

const redis = Redis.fromEnv();

export async function POST(req: Request) {
  const subscription = await req.json();

  await redis.set("push_subscription", subscription);
  return NextResponse.json({ ok: true });
}
