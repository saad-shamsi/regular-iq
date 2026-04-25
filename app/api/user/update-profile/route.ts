import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Business from "@/lib/models/Business";
import { generateOtp, hashOtp, getOtpExpiry, verifyOtpWithExpiry } from "@/lib/otp";
import { sendOtpEmail } from "@/lib/email";
import { usStates } from "@/lib/us-states";

function normalizeStateToFullName(value: string) {
  const v = (value || "").trim();
  if (!v) return "";

  const byName = usStates.find((s) => s.name.toLowerCase() === v.toLowerCase());
  if (byName) return byName.name;

  const byCode = usStates.find((s) => s.code.toLowerCase() === v.toLowerCase());
  if (byCode) return byCode.name;

  return v;
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { type, data, action, otp } = await req.json();
    await dbConnect();

    const user = await User.findById(session.userId);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (action === "send-otp") {
      // Generate OTP
      const generatedOtp = generateOtp();
      user.otpHash = await hashOtp(generatedOtp);
      user.otpExpiry = getOtpExpiry();
      await user.save();

      // Determine which email to send to (if email is being changed, use new email)
      const targetEmail = type === "personal" && data.email ? data.email : user.email;
      await sendOtpEmail(targetEmail, generatedOtp, user.fullName);

      return NextResponse.json({ success: true });
    }

    if (action === "verify") {
      if (!otp) {
        return NextResponse.json({ error: "OTP required" }, { status: 400 });
      }

      const isValid = await verifyOtpWithExpiry(user.otpHash, otp, user.otpExpiry);
      if (!isValid) {
        return NextResponse.json({ error: "Invalid or expired OTP" }, { status: 401 });
      }

      // Apply updates
      if (type === "personal") {
        if (data.fullName) user.fullName = data.fullName;
        if (data.email) user.email = data.email.toLowerCase();
        if (data.phone !== undefined) user.phone = data.phone;
        if (data.personalAddress !== undefined) user.personalAddress = data.personalAddress;
      } else if (type === "business") {
        const business = await Business.findOne({ ownerId: user._id });
        if (business) {
          if (data.name) business.name = data.name;
          if (data.restaurantSubtype !== undefined) business.restaurantSubtype = data.restaurantSubtype;
          if (data.address !== undefined) business.address = data.address;
          if (data.city !== undefined) business.city = data.city;
          if (data.state !== undefined) business.state = normalizeStateToFullName(data.state);
          if (data.postalCode !== undefined) business.postalCode = data.postalCode;
          if (data.employeeCount) business.employeeCount = data.employeeCount;
          if (data.servesAlcohol !== undefined) business.servesAlcohol = Boolean(data.servesAlcohol);
          if (data.hasDelivery !== undefined) business.hasDelivery = Boolean(data.hasDelivery);
          if (data.hasDineIn !== undefined) business.hasDineIn = Boolean(data.hasDineIn);
          await business.save();
        }
      }

      // Clear OTP
      user.otpHash = null;
      user.otpExpiry = null;
      await user.save();

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Update profile error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}