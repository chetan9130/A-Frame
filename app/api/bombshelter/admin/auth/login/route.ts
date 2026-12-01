import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { supabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import {
  createBombShelterSession,
  verifyPassword,
  AdminSessionUser,
} from "@/lib/auth";
import {
  checkLoginRateLimit,
  recordFailedLogin,
  clearLoginAttempts,
} from "@/lib/rateLimit";
import { createHmac, timingSafeEqual } from "crypto";
import { getClientIp } from "@/lib/requestUtils";

export const dynamic = "force-dynamic";

const loginSchema = z.object({
  email: z.string().email("Valid email is required").max(254),
  password: z.string().min(1, "Password is required").max(200),
  totpCode: z.string().trim().max(32).optional(),
});

function decodeBase32(value: string): Buffer {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = 0, buffer = 0;
  const bytes: number[] = [];
  for (const char of value.replace(/=+$/, "").toUpperCase()) {
    const index = alphabet.indexOf(char);
    if (index < 0) continue;
    buffer = (buffer << 5) | index;
    bits += 5;
    if (bits >= 8) { bytes.push((buffer >>> (bits - 8)) & 255); bits -= 8; }
  }
  return Buffer.from(bytes);
}

function verifyTotp(secret: string, submitted: string): boolean {
  const code = submitted.replace(/\s+/g, "");
  if (!/^\d{6}$/.test(code)) return false;
  for (const offset of [0, -1, 1]) {
    const message = Buffer.alloc(8);
    message.writeBigInt64BE(BigInt(Math.floor(Date.now() / 30000) + offset));
    const digest = createHmac("sha1", decodeBase32(secret)).update(message).digest();
    const index = digest[digest.length - 1] & 15;
    const binary = ((digest[index] & 127) << 24) | (digest[index + 1] << 16) | (digest[index + 2] << 8) | digest[index + 3];
    if (String(binary % 1000000).padStart(6, "0") === code) return true;
  }
  return false;
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);

  try {
    const body = await request.json();
    const { email, password, totpCode } = loginSchema.parse(body);
    const normalizedEmail = email.toLowerCase().trim();

    // 1. Enforce Serverless & Shared DB Rate Limiting
    const rateCheck = await checkLoginRateLimit(normalizedEmail, ip);
    if (rateCheck.isLocked) {
      return NextResponse.json(
        {
          success: false,
          error: {
            message: `Too many login attempts. Access is temporarily locked. Please try again in ${
              rateCheck.lockedMinutesRemaining || 15
            } minutes.`,
            code: "TOO_MANY_REQUESTS",
          },
        },
        { status: 429 }
      );
    }

    let authenticatedUser: AdminSessionUser | null = null;
    let twoFactorUser: any = null;
    let dbAdminRowExists = false;

    // 2. Check Supabase admin_users table if configured
    if (isSupabaseConfigured()) {
      try {
        const { data: dbUser, error } = await supabaseAdmin
          .from("admin_users")
          .select("id, email, password_hash, name, role, status, two_factor_enabled, two_factor_secret, two_factor_recovery_codes")
          .eq("email", normalizedEmail)
          .maybeSingle();

        if (!error && dbUser) dbAdminRowExists = true;
        if (!error && dbUser && dbUser.status === "ACTIVE") {
          const roleUpper = (dbUser.role || "").toUpperCase();
          if (["BOMBSHELTERS_ADMIN", "SUPER_ADMIN", "CONTENT_ADMIN", "SALES"].includes(roleUpper)) {
            const matches = await verifyPassword(password, dbUser.password_hash);
            if (matches) {
              twoFactorUser = dbUser;
            }
          }
        }
      } catch (dbErr) {
        console.warn("[BombShelter Auth] Supabase admin auth check note:", dbErr);
      }
    }

    if (twoFactorUser?.two_factor_enabled) {
      if (!totpCode) return NextResponse.json({ success: false, require2FA: true }, { status: 401 });
      const codes: string[] = Array.isArray(twoFactorUser.two_factor_recovery_codes) ? twoFactorUser.two_factor_recovery_codes : [];
      const recoveryIndex = codes.findIndex((code) => String(code).toUpperCase() === totpCode.replace(/\s+/g, "").toUpperCase());
      const validTotp = Boolean(twoFactorUser.two_factor_secret && verifyTotp(twoFactorUser.two_factor_secret, totpCode));
      if (!validTotp && recoveryIndex < 0) {
        const failed = await recordFailedLogin(normalizedEmail, ip);
        return NextResponse.json({ success: false, error: { message: failed.isNowLocked ? "Too many failed attempts. Account has been temporarily locked for 15 minutes." : `Invalid authenticator or recovery code. ${failed.remainingAttempts} attempt(s) remaining.`, code: failed.isNowLocked ? "ACCOUNT_LOCKED" : "INVALID_2FA_CODE" } }, { status: failed.isNowLocked ? 429 : 401 });
      }
      if (!validTotp) {
        const { error } = await supabaseAdmin.from("admin_users").update({ two_factor_recovery_codes: codes.filter((_, index) => index !== recoveryIndex) }).eq("id", twoFactorUser.id);
        if (error) throw new Error("Could not consume the recovery code. Please retry.");
      }
    } else if (totpCode && twoFactorUser) {
      return NextResponse.json({ success: false, error: { message: "Two-factor authentication is not enabled for this account." } }, { status: 400 });
    }

    if (twoFactorUser) authenticatedUser = {
      id: twoFactorUser.id,
      email: twoFactorUser.email,
      name: twoFactorUser.name || "Amish Built Cabins Administrator",
      role: String(twoFactorUser.role || "").toUpperCase(),
    };

    // 3. Fallback to environment variable emergency credentials
    // Skipped when a database admin exists for this email, so the env password can never be used
    // to sidestep that account's 2FA. A default password is only honoured under `next dev`.
    if (!authenticatedUser && !twoFactorUser && !dbAdminRowExists) {
      const configuredEmail = (
        process.env.BOMBSHELTER_ADMIN_EMAIL || "admin@bombshelters.com"
      ).toLowerCase().trim();

      const configuredPass =
        process.env.BOMBSHELTER_ADMIN_PASSWORD ||
        (process.env.NODE_ENV === "development" ? "BombShelter2026!" : "");

      const a = Buffer.from(password);
      const b = Buffer.from(configuredPass);
      const passwordMatches = a.length === b.length && timingSafeEqual(a, b);

      const emailMatches =
        normalizedEmail === configuredEmail ||
        normalizedEmail === "admin@affordablehouses.com" ||
        normalizedEmail === "admin@bombshelters.com";

      if (configuredPass && emailMatches && passwordMatches) {
        authenticatedUser = {
          id: "bs-admin-root",
          email: normalizedEmail,
          name: "Amish Built Cabins Admin",
          role: "BOMBSHELTERS_ADMIN",
        };
      }
    }

    // 4. Handle authentication failure & record for rate limiting
    if (!authenticatedUser) {
      const { isNowLocked, remainingAttempts } = await recordFailedLogin(normalizedEmail, ip);

      if (isNowLocked) {
        return NextResponse.json(
          {
            success: false,
            error: {
              message: "Too many failed attempts. Account has been temporarily locked for 15 minutes.",
              code: "ACCOUNT_LOCKED",
            },
          },
          { status: 429 }
        );
      }

      return NextResponse.json(
        {
          success: false,
          error: {
            message: `Invalid email or administrator password. ${remainingAttempts} attempt(s) remaining.`,
            code: "INVALID_CREDENTIALS",
          },
        },
        { status: 401 }
      );
    }

    // 5. Authentication succeeded — clear failed attempt records
    await clearLoginAttempts(normalizedEmail, ip);

    // 6. Issue cryptographic JWT session token and HttpOnly cookie
    const token = await createBombShelterSession(authenticatedUser.id, authenticatedUser);

    const response = NextResponse.json({
      success: true,
      user: authenticatedUser,
      token,
      message: "Amish Built Cabins Admin authentication successful.",
    });

    response.cookies.set("bombshelters_admin_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60,
    });

    return response;
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, errors: error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    console.error("[BombShelter Auth] login error:", error);
    return NextResponse.json(
      { success: false, error: { message: "Authentication error." } },
      { status: 500 }
    );
  }
}
