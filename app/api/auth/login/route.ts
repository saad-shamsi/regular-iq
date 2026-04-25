import { NextResponse, NextRequest } from "next/server";
import { withSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Business from "@/lib/models/Business";
import bcrypt from "bcrypt";

export async function POST(req: NextRequest) {
  return withSession(req, new NextResponse(), async (nodeReq: any) => {
    try {
      const { email, password } = await req.json();

      if (!email || !password) {
        return NextResponse.json(
          { success: false, error: "Missing email or password" },
          { status: 400 }
        );
      }

      await dbConnect();

      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) {
        return NextResponse.json(
          { success: false, error: "Invalid credentials" },
          { status: 401 }
        );
      }

      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) {
        return NextResponse.json(
          { success: false, error: "Invalid credentials" },
          { status: 401 }
        );
      }

      const needsRehash = user.passwordHash.startsWith('$2a$') ||
                          (user.passwordHash.startsWith('$2b$') && user.passwordHash.split('$')[2] !== '10');
      if (needsRehash) {
        const newHash = await bcrypt.hash(password, 10);
        user.passwordHash = newHash;
        await user.save();
      }

      if (user.status === "pending") {
        return NextResponse.json(
          {
            success: false,
            pendingVerification: true,
            email: user.email,
            error: "Please verify your email with the OTP sent to your inbox.",
          },
          { status: 403 }
        );
      }

      if (user.status === "invited") {
        return NextResponse.json(
          {
            success: false,
            pendingSetup: true,
            email: user.email,
            error: "Please set your password using the OTP sent to your email.",
          },
          { status: 403 }
        );
      }

      if (user.status === "suspended") {
        return NextResponse.json(
          { success: false, error: "Account suspended. Contact support." },
          { status: 403 }
        );
      }

      nodeReq.session.userId = user._id;
      nodeReq.session.email = user.email;
      nodeReq.session.role = user.role;

      let redirectTo = "/dashboard";
      if (user.role === "owner") {
        const business = await Business.findOne({
          $or: [
            { ownerId: user._id },
            ...(user.businessId ? [{ _id: user.businessId }] : []),
          ],
        }).lean();

        const ownerBusiness = Array.isArray(business) ? business[0] : business;

        if (!ownerBusiness || !ownerBusiness.onboardingCompleted) {
          redirectTo = "/onboarding";
        } else if (!ownerBusiness.stripeCustomerId) {
          redirectTo = "/dashboard/settings/billing";
        } else {
          redirectTo = "/dashboard";
        }
      }

      return NextResponse.json({
        success: true,
        message: "Logged in successfully",
        redirectTo,
      });
    } catch (error: any) {
      console.error("Login error:", error);
      return NextResponse.json(
        { success: false, error: "Internal server error" },
        { status: 500 }
      );
    }
  });
}