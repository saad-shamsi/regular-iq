import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Business from "@/lib/models/Business";
import { generateOtp, hashOtp, getOtpExpiry } from "@/lib/otp";
import { sendTeamInviteEmail } from "@/lib/email";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const currentUser = await User.findById(session.userId).lean();
    if (!currentUser || currentUser.role !== "owner") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { id } = await params;
    const targetUser = await User.findById(id);

    if (!targetUser) {
      return NextResponse.json({ error: "Member not found" }, { status: 404 });
    }

    const targetBusinessId = targetUser.businessId?.toString();
    const currentBusinessId = currentUser.businessId?.toString();

    if (!targetBusinessId || targetBusinessId !== currentBusinessId) {
      return NextResponse.json({ error: "Member not in your business" }, { status: 403 });
    }

    if (targetUser._id.toString() === currentUser._id.toString()) {
      return NextResponse.json({ error: "Cannot reset your own access" }, { status: 400 });
    }

    // Generate new OTP
    const otp = generateOtp();
    const otpHash = await hashOtp(otp);
    const otpExpiry = getOtpExpiry();

    targetUser.otpHash = otpHash;
    targetUser.otpExpiry = otpExpiry;
    targetUser.status = "invited";
    await targetUser.save(); // ✅ Fixed typo

    const business = await Business.findById(currentUser.businessId).lean();
    const businessName = business?.name || "Your Restaurant";

    await sendTeamInviteEmail(
      targetUser.email,
      targetUser.fullName,
      businessName,
      targetUser.role,
      otp
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Reset access error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}