// app/api/assistant/chat/route.ts
import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import OpenAI from "openai";
import { CohereClient } from "cohere-ai";
import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Business from "@/lib/models/Business";
import { Employee } from "@/lib/models/Employee";
import BusinessComplianceItem from "@/lib/models/BusinessComplianceItem";
import Conversation from "@/lib/models/Conversation";

type ChatBody = {
  message?: string;
  conversationId?: string;
};

const FALLBACK_REPLY =
  "I'm currently unable to connect to the AI service. Please check your compliance checklist or try again in a moment.";

// Cohere fallback (native SDK)
async function getCohereResponse(prompt: string): Promise<string> {
  try {
    const cohere = new CohereClient({ token: process.env.COHERE_API_KEY });
    const response = await cohere.chat({
      model: "command-a-03-2025",
      message: prompt,
    });
    return response.text || "";
  } catch (error) {
    console.error("Cohere fallback error:", error);
    return "";
  }
}

// Primary: Groq, Fallback: Cohere
async function getAIResponse(prompt: string): Promise<string> {
  // 1. Try Groq first (OpenAI compatible)
  try {
    const groq = new OpenAI({
      apiKey: process.env.GROQ_API_KEY,
      baseURL: "https://api.groq.com/openai/v1",
    });
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 600,
    });
    const reply = completion.choices[0]?.message?.content;
    if (reply) return reply;
  } catch (error) {
    console.warn("Groq primary failed, falling back to Cohere...");
  }

  // 2. Fallback to Cohere
  const cohereReply = await getCohereResponse(prompt);
  if (cohereReply) return cohereReply;

  // 3. Final fallback
  return FALLBACK_REPLY;
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let body: ChatBody;
    try {
      body = (await req.json()) as ChatBody;
    } catch {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const message = (body.message || "").trim();
    if (!message) {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    await dbConnect();

    const userDoc = await User.findById(session.userId).lean();
    const user = Array.isArray(userDoc) ? userDoc[0] : userDoc;
    if (!user?.businessId) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }

    if (user.role !== "owner" && user.role !== "manager") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const businessDoc = await Business.findById(user.businessId).lean();
    const business = Array.isArray(businessDoc) ? businessDoc[0] : businessDoc;
    if (!business) {
      return NextResponse.json({ error: "Business not found" }, { status: 404 });
    }

    const [employees, complianceItems] = await Promise.all([
      Employee.find({ businessId: user.businessId })
        .select("name roleTitle certifications")
        .lean(),
      BusinessComplianceItem.find({ businessId: user.businessId })
        .select("title status dueDate category jurisdiction")
        .lean(),
    ]);

    let conversation: any = null;
    if (body.conversationId && Types.ObjectId.isValid(body.conversationId)) {
      const query: any = { _id: body.conversationId, businessId: user.businessId };
      if (user.role === "manager") query.userId = user._id;
      conversation = await Conversation.findOne(query);
    }

    if (!conversation) {
      conversation = await Conversation.create({
        businessId: user.businessId,
        userId: user._id,
        role: user.role,
        messages: [],
      });
    }

    const recentHistory = conversation.messages
      .slice(-8)
      .map((m: any) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`)
      .join("\n");

    const employeeContext = employees
      .slice(0, 25)
      .map((emp: any) => {
        const certs = emp.certifications || [];
        const certSummary = certs
          .slice(0, 4)
          .map((c: any) => `${c.certificationName} (${c.status})`)
          .join(", ");
        return `- ${emp.name} (${emp.roleTitle || "No role"})${certSummary ? `: ${certSummary}` : ""}`;
      })
      .join("\n");

    const complianceContext = complianceItems
      .slice(0, 40)
      .map((item: any) => {
        const due = item.dueDate ? new Date(item.dueDate).toLocaleDateString() : "No due date";
        return `- ${item.title} | status: ${item.status || "pending"} | due: ${due} | category: ${item.category || "n/a"} | jurisdiction: ${item.jurisdiction || "n/a"}`;
      })
      .join("\n");

    const prompt = [
      "You are RegularIQ Assistant, a compliance copilot for restaurant operators.",
      "Provide concise, practical guidance. If legal certainty is required, recommend consulting a licensed attorney.",
      "",
      "Business context:",
      `- Business name: ${business.name || "Unknown"}`,
      `- Business state: ${business.state || "Unknown"}`,
      `- Restaurant subtype: ${business.restaurantSubtype || "Unknown"}`,
      `- Employee count range: ${business.employeeCount || "Unknown"}`,
      `- Total employees tracked: ${employees.length}`,
      `- Total compliance items tracked: ${complianceItems.length}`,
      "",
      "Employees snapshot:",
      employeeContext || "- No employees found",
      "",
      "Compliance snapshot:",
      complianceContext || "- No compliance items found",
      "",
      "Recent conversation:",
      recentHistory || "(none)",
      "",
      `User question: ${message}`,
    ].join("\n");

    const assistantReply = await getAIResponse(prompt);

    conversation.messages.push({ role: "user", content: message, timestamp: new Date() });
    conversation.messages.push({ role: "assistant", content: assistantReply, timestamp: new Date() });
    await conversation.save();

    return NextResponse.json({
      success: true,
      conversationId: String(conversation._id),
      reply: assistantReply,
    });
  } catch (error) {
    console.error("Assistant route error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}