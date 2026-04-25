import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import { hashPassword } from "@/lib/password";
import { verifyOtpWithExpiry } from "@/lib/otp";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { email, otp, newPassword, action } = await req.json();

    if (!email || !otp || !action) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    await dbConnect();
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (action === "verify") {
      const isValid = await verifyOtpWithExpiry(user.otpHash, otp, user.otpExpiry);
      if (!isValid) {
        return NextResponse.json({ error: "Invalid or expired OTP" }, { status: 401 });
      }
      return NextResponse.json({ success: true });
    }

    if (action === "reset") {
      if (!newPassword || newPassword.length < 8) {
        return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
      }

      const isValid = await verifyOtpWithExpiry(user.otpHash, otp, user.otpExpiry);
      if (!isValid) {
        return NextResponse.json({ error: "Invalid or expired OTP" }, { status: 401 });
      }

      // Update password
      const passwordHash = await hashPassword(newPassword);
      user.passwordHash = passwordHash;
      user.otpHash = null;
      user.otpExpiry = null;
      await user.save();

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}