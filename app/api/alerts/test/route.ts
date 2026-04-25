import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Business from "@/lib/models/Business";
import { sendAlertEmail } from "@/lib/email";

export async function POST(req: NextRequest) {
  try {
    console.log("=== TEST ALERT ENDPOINT CALLED ==="); // ✅ Check if called twice
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const user = await User.findById(session.userId).lean();
    if (!user?.businessId) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }

    const business = await Business.findById(user.businessId).lean();
    if (!business) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }

    // Use a Set to deduplicate recipients
    const recipients = new Set<string>();

    if (business.companyAlertEmail) {
      recipients.add(business.companyAlertEmail);
    }

    if (user.email && user.email !== business.companyAlertEmail) {
      recipients.add(user.email);
    }

    const sentTo: string[] = [];
    for (const recipient of recipients) {
      await sendAlertEmail(
        recipient,
        "RegularIQ Test Alert",
        "This is a test alert from your RegularIQ account.",
        0,
        business.name
      );
      sentTo.push(recipient);
    }

    return NextResponse.json({ success: true, sentTo });
  } catch (error) {
    console.error("Test alert error:", error);
    return NextResponse.json({ error: "Failed to send test alert" }, { status: 500 });
  }
}