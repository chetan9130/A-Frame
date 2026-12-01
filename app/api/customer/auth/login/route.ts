import { NextRequest, NextResponse } from "next/server";
import { getCustomerByEmail } from "@/lib/customerStore";
import { verifyCustomerPassword, createCustomerSession } from "@/lib/customerAuth";
import { checkLoginRateLimit, recordFailedLogin, clearLoginAttempts } from "@/lib/rateLimit";
import { getClientIp } from "@/lib/requestUtils";

// Valid-format bcrypt hash of a random string; used only to equalise timing for unknown emails.
const DUMMY_BCRYPT_HASH = "$2b$10$K/U/o1HCNDopeklq7KLWOO0ePxiFnZMPlcqHG4191zJT5nb.JNewG";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!email || !password || email.length > 254 || password.length > 200) {
      return NextResponse.json(
        { success: false, message: "Email and password are required." },
        { status: 400 }
      );
    }

    // Namespaced so customer lockouts never collide with admin lockouts for the same email.
    const limiterKey = `customer:${email}`;
    const ip = getClientIp(req);
    const limit = await checkLoginRateLimit(limiterKey, ip);
    if (limit.isLocked) {
      return NextResponse.json(
        {
          success: false,
          message: `Too many failed attempts. Please try again in ${limit.lockedMinutesRemaining ?? 15} minutes.`,
        },
        { status: 429 }
      );
    }

    const customer = await getCustomerByEmail(email);
    const statusUpper = String(customer?.status || "").toUpperCase();
    const disabled = statusUpper === "SUSPENDED" || statusUpper === "DISABLED";

    // Always run a bcrypt comparison so response time does not reveal whether the email exists.
    const validPassword = await verifyCustomerPassword(
      password,
      customer?.password_hash || DUMMY_BCRYPT_HASH
    );

    if (!customer || !validPassword || disabled) {
      await recordFailedLogin(limiterKey, ip);
      // Same response for unknown email, wrong password and disabled account (no account oracle).
      return NextResponse.json(
        { success: false, message: "Invalid email or password." },
        { status: 401 }
      );
    }

    await clearLoginAttempts(limiterKey, ip);

    // Create session & set HttpOnly cookie
    const sessionToken = await createCustomerSession(customer);

    const safeCustomer = {
      id: customer.id,
      email: customer.email,
      name: customer.name,
      phone: customer.phone,
      status: customer.status,
    };
    const response = NextResponse.json({
      success: true,
      message: "Successfully signed in.",
      user: safeCustomer,
      customer: safeCustomer,
      token: sessionToken,
    });

    response.cookies.set("bombshelters_customer_session", sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 30 * 24 * 60 * 60,
    });

    return response;
  } catch (err: any) {
    console.error("Customer login error:", err);
    return NextResponse.json(
      { success: false, message: "Internal server error. Please try again." },
      { status: 500 }
    );
  }
}

