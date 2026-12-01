import { NextResponse } from "next/server";
import { createBombShelterSession, getBombShelterSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST() {
  const user = await getBombShelterSession();
  if (!user) {
    return NextResponse.json({ success: false, error: { message: "Admin session expired. Please sign in again." } }, { status: 401 });
  }

  // Reissue the signed, HttpOnly cookie so the server session expiry moves with
  // confirmed user activity, instead of only resetting the browser countdown.
  const token = await createBombShelterSession(user.id, user);
  const response = NextResponse.json({ success: true, user, token, expiresInSeconds: 3600 });
  response.cookies.set("bombshelters_admin_session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60,
  });
  return response;
}
