import { NextResponse } from "next/server";
import { destroyBombShelterSession } from "@/lib/auth";

export async function POST() {
  await destroyBombShelterSession();
  const response = NextResponse.json({
    success: true,
    message: "BombShelter admin session terminated.",
  });
  response.cookies.delete("bombshelters_admin_session");
  return response;
}

