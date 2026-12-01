import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getCustomerByEmail, saveCustomer, Customer } from "@/lib/customerStore";
import { hashCustomerPassword, createCustomerSession } from "@/lib/customerAuth";
import { checkLoginRateLimit, recordFailedLogin } from "@/lib/rateLimit";
import { getClientIp } from "@/lib/requestUtils";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const name =
      typeof body?.name === "string"
        ? body.name
        : typeof body?.fullName === "string"
        ? body.fullName
        : "";
    const email = typeof body?.email === "string" ? body.email.trim() : "";
    const phone = typeof body?.phone === "string" ? body.phone : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (!name.trim() || !email || !password) {
      return NextResponse.json(
        { success: false, message: "Name, email, and password are required." },
        { status: 400 }
      );
    }

    if (
      name.length > 120 ||
      email.length > 254 ||
      phone.length > 40 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return NextResponse.json(
        { success: false, message: "Please provide a valid name, email address and phone number." },
        { status: 400 }
      );
    }

    if (password.length < 8 || password.length > 200) {
      return NextResponse.json(
        { success: false, message: "Password must be between 8 and 200 characters long." },
        { status: 400 }
      );
    }

    // Throttle account creation per client IP (every attempt counts).
    const ip = getClientIp(req);
    const limiterKey = `signup:${ip}`;
    const limit = await checkLoginRateLimit(limiterKey, ip);
    if (limit.isLocked) {
      return NextResponse.json(
        { success: false, message: "Too many sign-up attempts. Please try again later." },
        { status: 429 }
      );
    }
    await recordFailedLogin(limiterKey, ip);

    const existing = await getCustomerByEmail(email);
    if (existing) {
      return NextResponse.json(
        { success: false, message: "An account with this email address already exists." },
        { status: 409 }
      );
    }

    const password_hash = await hashCustomerPassword(password);
    const newCustomer: Customer = {
      id: randomUUID(),
      email: email.trim().toLowerCase(),
      name: name.trim(),
      phone: phone.trim() || null,
      password_hash,
      email_verified: true,
      status: "ACTIVE",
      saved_plans: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const saved = await saveCustomer(newCustomer);

    // Create session & set HttpOnly cookie
    const sessionToken = await createCustomerSession(saved);

    const safeCustomer = {
      id: saved.id,
      email: saved.email,
      name: saved.name,
      phone: saved.phone,
      status: saved.status,
    };
    const response = NextResponse.json({
      success: true,
      message: "Account created successfully.",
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
    console.error("Customer signup error:", err);
    return NextResponse.json(
      { success: false, message: "Internal server error. Please try again." },
      { status: 500 }
    );
  }
}
