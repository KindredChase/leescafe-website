import "server-only";
import { NextResponse } from "next/server";
import { isAuthenticated } from "./auth";

export async function requireAdmin(): Promise<NextResponse | null> {
  if (await isAuthenticated()) return null;
  return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
}
