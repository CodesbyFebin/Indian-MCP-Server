"use server";

import { redirect } from "next/navigation";
import { clearSession, getSession, setDemoSession } from "@/lib/auth/session";

export async function signInAsDemo(): Promise<string> {
  if (process.env.ENABLE_DEMO_CONSOLE !== "true" || !process.env.SESSION_SECRET) {
    return "The shared demo console is disabled on this deployment.";
  }
  await setDemoSession();
  redirect("/dashboard");
}

export async function signOut(): Promise<void> {
  await clearSession();
  redirect("/dashboard");
}

export async function whoami(): Promise<{ name: string; email: string; role: string } | null> {
  const session = await getSession();
  if (!session) return null;
  return { name: session.name, email: session.email, role: session.role };
}
