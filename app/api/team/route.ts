import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Business from "@/lib/models/Business";
import { generateOtp, hashOtp, getOtpExpiry } from "@/lib/otp";
import { sendTeamInviteEmail } from "@/lib/email";
import { hashPassword } from "@/lib/password";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const currentUser = await User.findById(session.userId).lean();
    if (!currentUser?.businessId) {
      return NextResponse.json({ members: [] });
    }

    if (currentUser.role !== "owner") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const members = await User.find({ businessId: currentUser.businessId })
      .select("fullName email role status createdAt")
      .lean();

    const transformed = members.map((m: any) => ({
      _id: m._id,
      user: {
        _id: m._id,
        fullName: m.fullName,
        email: m.email,
      },
      role: m.role,
      status: m.status === "invited" ? "invited" : m.status === "pending" ? "pending" : "active",
      invitedAt: m.createdAt,
    }));

    return NextResponse.json({ members: transformed });
  } catch (error) {
    console.error("GET /api/team error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const currentUser = await User.findById(session.userId);
    if (!currentUser?.businessId || currentUser.role !== "owner") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { fullName, email, role } = await req.json();
    if (!fullName || !email || !role || !["manager", "viewer"].includes(role)) {
      return NextResponse.json({ error: "Invalid fields" }, { status: 400 });
    }

    const normalizedEmail = email.toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return NextResponse.json({ error: "User already exists" }, { status: 409 });
    }

    // Generate OTP for password setup
    const otp = generateOtp();
    const otpHash = await hashOtp(otp);
    const otpExpiry = getOtpExpiry();

    // Dummy password hash (required by model)
    const dummyPassword = Math.random().toString(36).slice(-12) + Date.now();
    const passwordHash = await hashPassword(dummyPassword);

    const newUser = await User.create({
      fullName,
      email: normalizedEmail,
      passwordHash,
      role,
      status: "invited", // ✅ invited users need to set password
      businessId: currentUser.businessId,
      otpHash,
      otpExpiry,
      otpAttempts: 0,
    });

    const business = await Business.findById(currentUser.businessId).lean();
    const businessName = business?.name || "Your Restaurant";

    await sendTeamInviteEmail(normalizedEmail, fullName, businessName, role, otp);

    return NextResponse.json({
      success: true,
      member: {
        _id: newUser._id,
        user: { fullName, email: normalizedEmail },
        role,
        status: "invited",
      },
    });
  } catch (error) {
    console.error("POST /api/team error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}