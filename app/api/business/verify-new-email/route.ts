import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Business from "@/lib/models/Business";
import { generateOtp, hashOtp, getOtpExpiry } from "@/lib/otp";
import { sendOtpEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { newEmail } = await req.json();
    if (!newEmail) {
      return NextResponse.json({ error: "New email is required" }, { status: 400 });
    }

    await dbConnect();

    const user = await User.findById(session.userId);
    if (!user || user.role !== "owner") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const business = await Business.findOne({ ownerId: user._id });
    if (!business) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }

    const biz = business as any;

    if (biz.companyAlertEmail === newEmail) {
      return NextResponse.json({ error: "This is already the current company email" }, { status: 400 });
    }

    // Generate OTP
    const otp = generateOtp();
    const otpHash = await hashOtp(otp);
    const otpExpiry = getOtpExpiry();

    // Save pending change
    biz.pendingCompanyEmail = newEmail;
    biz.pendingEmailOtpHash = otpHash;
    biz.pendingEmailOtpExpiry = otpExpiry;
    await biz.save();

    // Send OTP to new email
    await sendOtpEmail(newEmail, otp, "Owner");

    return NextResponse.json({ success: true, message: "Verification code sent to new email" });
  } catch (error) {
    console.error("Verify new email error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}