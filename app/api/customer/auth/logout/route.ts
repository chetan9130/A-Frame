import { NextResponse } from "next/server";
import { clearCustomerSession } from "@/lib/customerAuth";

export async function POST() {
  try {
    await clearCustomerSession();
    const response = NextResponse.json({
      success: true,
      message: "Successfully logged out.",
    });
    response.cookies.delete("bombshelters_customer_session");
    return response;
  } catch (err: any) {
    console.error("Customer logout error:", err);
    return NextResponse.json(
      { success: false, message: "Error during logout." },
      { status: 500 }
    );
  }
}

