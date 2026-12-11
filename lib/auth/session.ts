import { cookies } from "next/headers";
import { cacheLife } from "next/cache";
import { createHmac, timingSafeEqual } from "node:crypto";

export interface Session {
  userId: string;
  tenantId: string;
  name: string;
  email: string;
  role: "owner" | "engineer" | "auditor";
  issuedAt: number;
}

const COOKIE = "mcps_session";
const MAX_AGE = 60 * 60 * 8;

function secret(): string {
  const value = process.env.SESSION_SECRET;
  if (!value) throw new Error("Signing key has not been configured");
  return value;
}

function encode(session: Session): string {
  const payload = Buffer.from(JSON.stringify(session)).toString("base64url");
  const sig = createHmac("sha256", secret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

/**
 * Clock read behind `use cache`.
 *
 * With Cache Components, reading the wall clock during render is an error — a
 * value that changes between renders cannot be part of a prerendered shell. A
 * one-minute cached "now" is plenty for an eight-hour session TTL and keeps the
 * check inside a cache boundary instead of disabling it.
 */
export async function cachedNow(): Promise<number> {
  "use cache";
  cacheLife("minutes");
  return Date.now();
}

function decode(value: string, now: number): Session | null {
  const dot = value.lastIndexOf(".");
  if (dot <= 0) return null;
  const payload = value.slice(0, dot);
  const sig = value.slice(dot + 1);
  const expected = createHmac("sha256", secret()).update(payload).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as Session;
    if (now - session.issuedAt > MAX_AGE * 1000) return null;
    return session;
  } catch {
    return null;
  }
}

const demoSession: Session = {
  userId: "example_owner",
  tenantId: "11111111-1111-4111-8111-111111111111",
  name: "Example workspace",
  email: "owner@example.invalid",
  role: "owner",
  issuedAt: 0,
};

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  if (!process.env.SESSION_SECRET) return null;
  const raw = store.get(COOKIE)?.value;
  if (!raw) return null;
  return decode(raw, await cachedNow());
}

export async function setDemoSession(): Promise<void> {
  const store = await cookies();
  const session: Session = { ...demoSession, issuedAt: Date.now() };
  store.set(COOKIE, encode(session), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearSession(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE);
}

export async function requireSession(): Promise<Session> {
  const session = await getSession();
  if (!session) {
    throw new Error("UNAUTHENTICATED");
  }
  return session;
}

export const sessionCookieName = COOKIE;
