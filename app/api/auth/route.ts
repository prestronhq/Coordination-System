import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { validateCredentials, SESSION_COOKIE } from "@/lib/auth";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const username = typeof body?.username === "string" ? body.username.trim() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (!username || !password) {
    return NextResponse.json({ error: "Enter your username and password." }, { status: 400 });
  }

  const user = validateCredentials(username, password);
  if (!user) {
    return NextResponse.json(
      { error: "The username or password is wrong. Check them and try again." },
      { status: 401 }
    );
  }

  const sessionData = JSON.stringify({ userId: user.id });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, sessionData, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24, // 24h
  });

  return NextResponse.json({ redirectTo: user.redirectTo, name: user.name });
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  return NextResponse.json({ ok: true });
}
