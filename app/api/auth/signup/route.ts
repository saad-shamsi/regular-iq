import { NextResponse, NextRequest } from "next/server";
import { withSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Business from "@/lib/models/Business";
import bcrypt from "bcrypt";
import { generateOtp, hashOtp, getOtpExpiry } from "@/lib/otp";
import { sendOtpEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  return withSession(req, new NextResponse(), async (nodeReq: any) => {
    try {
      const { email, password, fullName, businessType } = await req.json();

      if (!email || !password || !fullName) {
        return NextResponse.json(
          { success: false, error: "Missing required fields" },
          { status: 400 }
        );
      }

      if (password.length < 8) {
        return NextResponse.json(
          { success: false, error: "Password must be at least 8 characters" },
          { status: 400 }
        );
      }

      await dbConnect();

      const existingUser = await User.findOne({ email: email.toLowerCase() });
      if (existingUser) {
        return NextResponse.json(
          { success: false, error: "User already exists with this email" },
          { status: 400 }
        );
      }

      const passwordHash = await bcrypt.hash(password, 10);

      const otp = generateOtp();
      const otpHash = await hashOtp(otp);
      const otpExpiry = getOtpExpiry();

      const newUser = await User.create({
        email: email.toLowerCase(),
        passwordHash,
        fullName,
        role: "owner",
        status: "pending",
        otpHash,
        otpExpiry,
        otpAttempts: 0,
      });

      // Create business shell with empty name; onboarding step 1 must set the actual business name.
      const newBusiness = new Business({
        ownerId: newUser._id,
        name: "",
        businessType: businessType || "restaurant",
        country: "US",
        state: "",
        city: "",
        postalCode: "",
        address: "",
        onboardingCompleted: false,
        onboardingStep: 1,
      });
      await newBusiness.save({ validateBeforeSave: false });

      newUser.businessId = newBusiness._id;
      await newUser.save();

      // Do NOT set session — user must verify OTP first
      await sendOtpEmail(newUser.email, otp, fullName);

      return NextResponse.json({
        success: true,
        pendingVerification: true,
        email: newUser.email,
        message: "Account created. Check your email for the verification code.",
      });
    } catch (error: any) {
      console.error("Signup error:", error);
      return NextResponse.json(
        { success: false, error: "Internal server error" },
        { status: 500 }
      );
    }
  });
}