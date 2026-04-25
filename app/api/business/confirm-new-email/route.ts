import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Business from "@/lib/models/Business";
import { verifyOtpWithExpiry } from "@/lib/otp";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { otp } = await req.json();
    if (!otp) {
      return NextResponse.json({ error: "OTP is required" }, { status: 400 });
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

    if (!biz.pendingCompanyEmail || !biz.pendingEmailOtpHash) {
      return NextResponse.json({ error: "No pending email change request" }, { status: 400 });
    }

    const isValid = await verifyOtpWithExpiry(
      biz.pendingEmailOtpHash,
      otp,
      biz.pendingEmailOtpExpiry
    );
    if (!isValid) {
      return NextResponse.json({ error: "Invalid or expired OTP" }, { status: 401 });
    }

    // Update company email
    biz.companyAlertEmail = biz.pendingCompanyEmail;
    // Clear pending fields
    biz.pendingCompanyEmail = null;
    biz.pendingEmailOtpHash = null;
    biz.pendingEmailOtpExpiry = null;
    await biz.save();

    return NextResponse.json({ success: true, newEmail: biz.companyAlertEmail });
  } catch (error) {
    console.error("Confirm new email error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}