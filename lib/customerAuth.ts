import { cookies } from "next/headers";
import { randomUUID } from "crypto";
import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import {
  Customer,
  getCustomerById,
  saveCustomerSession,
  deleteCustomerSession,
  isCustomerSessionActive,
} from "./customerStore";

export const CUSTOMER_COOKIE_NAME = "bombshelters_customer_session";
export const SESSION_EXPIRY_DAYS = 30;

/**
 * Returns the signing secret for customer session JWTs.
 * - Production: BOMBSHELTER_CUSTOMER_SESSION_SECRET is required (min 32 chars); we fail closed.
 * - Development: if unset, a random per-process secret is used (sessions reset on restart).
 * Resolved lazily so `next build` does not need the secret.
 */
function getCustomerSecret(): Uint8Array {
  const configured = process.env.BOMBSHELTER_CUSTOMER_SESSION_SECRET;
  if (configured && configured.length >= 32) {
    return new TextEncoder().encode(configured);
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "BOMBSHELTER_CUSTOMER_SESSION_SECRET must be set (at least 32 characters) in production."
    );
  }
  const g = globalThis as unknown as { __bsDevCustomerSecret?: string };
  if (!g.__bsDevCustomerSecret) {
    g.__bsDevCustomerSecret = randomUUID() + randomUUID();
  }
  return new TextEncoder().encode(g.__bsDevCustomerSecret);
}

export async function hashCustomerPassword(plainText: string): Promise<string> {
  return bcrypt.hash(plainText, 10);
}

export async function verifyCustomerPassword(plainText: string, hashed: string): Promise<boolean> {
  if (!hashed || typeof hashed !== "string") return false;
  return bcrypt.compare(plainText, hashed);
}

export interface CustomerSessionUser {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
  email_verified: boolean;
  status: string;
  billing_address?: {
    street?: string;
    city?: string;
    state?: string;
    zip?: string;
    country?: string;
  };
  saved_plans?: string[];
  created_at?: string;
}

/**
 * Creates customer session and sets HttpOnly cookie (30-day session)
 */
export async function createCustomerSession(customer: Customer): Promise<string> {
  const expiresAt = Date.now() + SESSION_EXPIRY_DAYS * 24 * 60 * 60 * 1000;

  // 1. Sign cryptographic JWT token
  // Keep the token minimal: no PII inside the JWT (profile is loaded server-side by id).
  const sessionToken = await new SignJWT({ id: customer.id })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setJti(randomUUID())
    .setExpirationTime(`${SESSION_EXPIRY_DAYS}d`)
    .sign(getCustomerSecret());

  // 2. Persist session
  await saveCustomerSession({
    id: randomUUID(),
    session_token: sessionToken,
    customer_id: customer.id,
    expires_at: expiresAt,
    created_at: new Date().toISOString(),
  });

  // 3. Set secure HttpOnly cookie
  try {
    const cookieStore = cookies();
    cookieStore.set(CUSTOMER_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: new Date(expiresAt),
      maxAge: SESSION_EXPIRY_DAYS * 24 * 60 * 60,
    });
  } catch (err) {
    console.warn("Could not set cookie in current execution context:", err);
  }

  return sessionToken;
}

/**
 * Retrieves the currently authenticated customer from the cookie
 */
export async function getCustomerSession(req?: Request): Promise<CustomerSessionUser | null> {
  try {
    let token: string | undefined;
    try {
      const cookieStore = cookies();
      token = cookieStore.get(CUSTOMER_COOKIE_NAME)?.value;
    } catch {
      // not in request context with cookies()
    }

    if (!token && req) {
      const authHeader = req.headers.get("authorization");
      if (authHeader && authHeader.startsWith("Bearer ")) {
        token = authHeader.slice(7).trim();
      }
    }

    if (!token) {
      return null;
    }

    // Verify cryptographic JWT token
    const { payload } = await jwtVerify(token, getCustomerSecret(), { algorithms: ["HS256"] });

    if (!payload || !payload.id) {
      return null;
    }

    // Check session was not revoked in customer_sessions
    const active = await isCustomerSessionActive(token);
    if (!active) {
      return null;
    }

    // Verify customer still exists and is active
    const customer = await getCustomerById(payload.id as string);
    const statusUpper = String(customer?.status || "").toUpperCase();
    if (!customer || statusUpper === "SUSPENDED" || statusUpper === "DISABLED") {
      return null;
    }

    return {
      id: customer.id,
      email: customer.email,
      name: customer.name,
      phone: customer.phone,
      email_verified: customer.email_verified,
      status: customer.status,
      billing_address: customer.billing_address,
      saved_plans: customer.saved_plans,
      created_at: customer.created_at,
    };
  } catch (err) {
    return null;
  }
}

/**
 * Clears the customer session cookie
 */
export async function clearCustomerSession(): Promise<void> {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get(CUSTOMER_COOKIE_NAME)?.value;
    if (token) {
      await deleteCustomerSession(token);
    }
    cookieStore.delete(CUSTOMER_COOKIE_NAME);
  } catch (err) {
    console.warn("Error clearing customer cookie:", err);
  }
}
