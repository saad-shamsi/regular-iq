import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Conversation from "@/lib/models/Conversation";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();

    const userDoc = await User.findById(session.userId).lean();
    const user = Array.isArray(userDoc) ? userDoc[0] : userDoc;

    if (!user?.businessId) {
      return NextResponse.json({ conversations: [] });
    }

    if (user.role !== "owner" && user.role !== "manager") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const query: Record<string, unknown> = {
      businessId: user.businessId,
    };

    if (user.role === "manager") {
      query.userId = user._id;
    }

    const conversations = await Conversation.find(query)
      .sort({ updatedAt: -1 })
      .limit(50)
      .lean();

    return NextResponse.json({
      conversations: conversations.map((conversation: any) => ({
        _id: String(conversation._id),
        businessId: String(conversation.businessId),
        userId: String(conversation.userId),
        role: conversation.role,
        messages: (conversation.messages || []).map((msg: any) => ({
          role: msg.role,
          content: msg.content,
          timestamp: msg.timestamp,
        })),
        createdAt: conversation.createdAt,
        updatedAt: conversation.updatedAt,
      })),
    });
  } catch (error) {
    console.error("GET /api/assistant/history error:", error);
    return NextResponse.json({ error: "Failed to load assistant history" }, { status: 500 });
  }
}
