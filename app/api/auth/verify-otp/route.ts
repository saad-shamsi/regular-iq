import { NextResponse, NextRequest } from "next/server";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import { verifyOtp } from "@/lib/otp";

export async function POST(req: NextRequest) {
  try {
    const { email, otp } = await req.json();

    if (!email || !otp) {
      return NextResponse.json(
        { success: false, error: "Missing email or OTP" },
        { status: 400 }
      );
    }

    await dbConnect();

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    // Check if OTP has expired
    if (!user.otpHash || !user.otpExpiry || new Date() > user.otpExpiry) {
      return NextResponse.json(
        { success: false, error: "OTP has expired. Please request a new one." },
        { status: 400 }
      );
    }

    // Check attempt lockout (max 5 attempts)
    if (user.otpAttempts >= 5) {
      return NextResponse.json(
        { success: false, error: "Too many attempts. Please request a new OTP." },
        { status: 429 }
      );
    }

    // Verify OTP using bcrypt comparison
    const isValid = await verifyOtp(otp, user.otpHash);

    if (!isValid) {
      // Increment attempt counter
      await User.findByIdAndUpdate(user._id, {
        $inc: { otpAttempts: 1 },
      });

      return NextResponse.json(
        { success: false, error: "Invalid OTP code" },
        { status: 400 }
      );
    }

    // OTP is valid — activate user, clear OTP fields
    await User.findByIdAndUpdate(user._id, {
      status: "active",
      emailVerified: new Date(),
      otpHash: null,
      otpExpiry: null,
      otpAttempts: 0,
    });

    return NextResponse.json({
      success: true,
      message: "Email verified successfully",
    });
  } catch (error: any) {
    console.error("OTP Verification error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
