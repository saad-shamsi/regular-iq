import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import { hashPassword } from "@/lib/password";
import { verifyOtpWithExpiry } from "@/lib/otp";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const { email, otp, password } = await req.json();
    if (!email || !otp || !password) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
    }

    await dbConnect();
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (user.status !== "invited") {
      return NextResponse.json({ error: "Account does not require password setup" }, { status: 400 });
    }

    // Verify OTP with expiry
    const isValidOtp = await verifyOtpWithExpiry(user.otpHash, otp, user.otpExpiry);
    if (!isValidOtp) {
      return NextResponse.json({ error: "Invalid or expired OTP" }, { status: 401 });
    }

    // Hash new password
    const passwordHash = await hashPassword(password);

    // Update user
    user.passwordHash = passwordHash;
    user.status = "active";
    user.otpHash = null;
    user.otpExpiry = null;
    user.emailVerified = new Date();
    await user.save();

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Set password error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}