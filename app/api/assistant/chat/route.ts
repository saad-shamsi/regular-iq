// app/api/assistant/chat/route.ts

import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import OpenAI from "openai";
import { CohereClient } from "cohere-ai";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

import { getServerSession } from "@/lib/session";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import Business from "@/lib/models/Business";
import { Employee } from "@/lib/models/Employee";
import BusinessComplianceItem from "@/lib/models/BusinessComplianceItem";
import Conversation from "@/lib/models/Conversation";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type ChatBody = {
  message?: string;
  conversationId?: string;
};

type UploadedAssistantFile = {
  name: string;
  fileName: string;
  filePath: string;
  size: number;
  mimeType: string;
  extractedText?: string | null;
};

const FALLBACK_REPLY =
  "I'm currently unable to connect to the AI service. Please check your compliance checklist or try again in a moment.";

const MAX_FILE_SIZE = 15 * 1024 * 1024;
const MAX_FILES = 6;

const ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "application/pdf",
  "text/plain",
  "text/markdown",
  "text/csv",
  "application/json",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

function isAllowedFile(file: File) {
  if (ALLOWED_MIME_TYPES.includes(file.type)) return true;

  const name = file.name.toLowerCase();

  return (
    name.endsWith(".txt") ||
    name.endsWith(".md") ||
    name.endsWith(".csv") ||
    name.endsWith(".json") ||
    name.endsWith(".pdf") ||
    name.endsWith(".doc") ||
    name.endsWith(".docx") ||
    name.endsWith(".png") ||
    name.endsWith(".jpg") ||
    name.endsWith(".jpeg") ||
    name.endsWith(".webp")
  );
}

function safeFileName(name: string) {
  const ext = path.extname(name);
  const base = path
    .basename(name, ext)
    .replace(/[^a-zA-Z0-9-_]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);

  return `${base || "assistant-file"}-${randomUUID()}${ext}`;
}

function formatDate(value: any) {
  if (!value) return "No due date";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "No due date";
  }

  return date.toLocaleDateString();
}

function formatFileSize(bytes: number) {
  if (!bytes) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

async function extractTextFromFile(file: File, buffer: Buffer) {
  const name = file.name.toLowerCase();
  const type = file.type;

  const isTextLike =
    type.startsWith("text/") ||
    type === "application/json" ||
    name.endsWith(".txt") ||
    name.endsWith(".md") ||
    name.endsWith(".csv") ||
    name.endsWith(".json");

  if (!isTextLike) {
    return null;
  }

  const rawText = buffer.toString("utf-8");

  return rawText.length > 8000
    ? `${rawText.slice(0, 8000)}\n\n[Text truncated]`
    : rawText;
}

async function saveAssistantFiles(files: File[]) {
  const uploadDir = path.join(process.cwd(), "public", "uploads", "assistant");
  await mkdir(uploadDir, { recursive: true });

  const uploadedFiles: UploadedAssistantFile[] = [];

  for (const file of files.slice(0, MAX_FILES)) {
    if (!isAllowedFile(file)) {
      throw new Error(`${file.name} is not a supported file type.`);
    }

    if (file.size > MAX_FILE_SIZE) {
      throw new Error(`${file.name} is larger than 15MB.`);
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const fileName = safeFileName(file.name);
    const absoluteFilePath = path.join(uploadDir, fileName);
    const relativeFilePath = `/uploads/assistant/${fileName}`;

    await writeFile(absoluteFilePath, buffer);

    const extractedText = await extractTextFromFile(file, buffer);

    uploadedFiles.push({
      name: file.name,
      fileName,
      filePath: relativeFilePath,
      size: file.size,
      mimeType: file.type || "application/octet-stream",
      extractedText,
    });
  }

  return uploadedFiles;
}

function buildAttachmentContext(files: UploadedAssistantFile[]) {
  if (files.length === 0) return "";

  const fileSummaries = files
    .map((file, index) => {
      const isImage = file.mimeType.startsWith("image/");

      return [
        `Attachment ${index + 1}:`,
        `- Original name: ${file.name}`,
        `- Type: ${file.mimeType || "unknown"}`,
        `- Size: ${formatFileSize(file.size)}`,
        `- Stored URL: ${file.filePath}`,
        isImage
          ? "- Note: This is an image. The current AI backend can see metadata and file URL, but it cannot visually inspect the image unless a vision model is added."
          : "",
        file.extractedText
          ? `- Extracted text:\n${file.extractedText}`
          : "- Extracted text: Not available for this file type in the current backend.",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n\n");

  return [
    "Uploaded attachments provided by the user:",
    fileSummaries,
    "",
    "When responding:",
    "- Mention the uploaded files when relevant.",
    "- If extracted text is available, use it.",
    "- If the file is an image/PDF/DOCX without extracted text, explain what can be inferred from the filename and ask the user to provide text/details if exact content analysis is needed.",
  ].join("\n");
}

async function parseRequest(req: NextRequest) {
  const contentType = req.headers.get("content-type") || "";

  if (contentType.includes("multipart/form-data")) {
    const formData = await req.formData();

    const message = String(formData.get("message") || "").trim();
    const conversationId = String(formData.get("conversationId") || "").trim();

    const files = formData
      .getAll("files")
      .filter((item): item is File => item instanceof File && item.size > 0);

    if (!message && files.length === 0) {
      throw new Error("Message or attachment is required");
    }

    return {
      message: message || "Please review the attached file(s).",
      conversationId: conversationId || undefined,
      files,
    };
  }

  let body: ChatBody;

  try {
    body = (await req.json()) as ChatBody;
  } catch {
    throw new Error("Invalid request payload");
  }

  const message = (body.message || "").trim();

  if (!message) {
    throw new Error("Message is required");
  }

  return {
    message,
    conversationId: body.conversationId,
    files: [] as File[],
  };
}

// Cohere fallback
async function getCohereResponse(prompt: string): Promise<string> {
  try {
    const cohere = new CohereClient({
      token: process.env.COHERE_API_KEY,
    });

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

// Primary: Groq, fallback: Cohere
async function getAIResponse(prompt: string): Promise<string> {
  try {
    const groq = new OpenAI({
      apiKey: process.env.GROQ_API_KEY,
      baseURL: "https://api.groq.com/openai/v1",
    });

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      max_tokens: 900,
    });

    const reply = completion.choices[0]?.message?.content;

    if (reply) return reply;
  } catch (error) {
    console.warn("Groq primary failed, falling back to Cohere...", error);
  }

  const cohereReply = await getCohereResponse(prompt);

  if (cohereReply) return cohereReply;

  return FALLBACK_REPLY;
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();

    if (!session?.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let parsedRequest: {
      message: string;
      conversationId?: string;
      files: File[];
    };

    try {
      parsedRequest = await parseRequest(req);
    } catch (error) {
      return NextResponse.json(
        {
          error: error instanceof Error ? error.message : "Invalid request",
        },
        { status: 400 },
      );
    }

    await dbConnect();

    const userDoc = await User.findById(session.userId).lean();
    const user = Array.isArray(userDoc) ? userDoc[0] : userDoc;

    if (!user?.businessId) {
      return NextResponse.json(
        { error: "Business not found" },
        { status: 404 },
      );
    }

    if (user.role !== "owner" && user.role !== "manager") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const businessDoc = await Business.findById(user.businessId).lean();
    const business = Array.isArray(businessDoc) ? businessDoc[0] : businessDoc;

    if (!business) {
      return NextResponse.json(
        { error: "Business not found" },
        { status: 404 },
      );
    }

    const uploadedFiles =
      parsedRequest.files.length > 0
        ? await saveAssistantFiles(parsedRequest.files)
        : [];

    const [employees, complianceItems] = await Promise.all([
      Employee.find({ businessId: user.businessId })
        .select("name roleTitle certifications")
        .lean(),

      BusinessComplianceItem.find({ businessId: user.businessId })
        .select("title status dueDate category jurisdiction")
        .lean(),
    ]);

    let conversation: any = null;

    if (
      parsedRequest.conversationId &&
      Types.ObjectId.isValid(parsedRequest.conversationId)
    ) {
      const query: any = {
        _id: parsedRequest.conversationId,
        businessId: user.businessId,
      };

      if (user.role === "manager") {
        query.userId = user._id;
      }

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
      .map(
        (message: any) =>
          `${message.role === "user" ? "User" : "Assistant"}: ${message.content}`,
      )
      .join("\n");

    const employeeContext = employees
      .slice(0, 25)
      .map((employee: any) => {
        const certs = employee.certifications || [];

        const certSummary = certs
          .slice(0, 4)
          .map((certification: any) => {
            return `${certification.certificationName} (${certification.status})`;
          })
          .join(", ");

        return `- ${employee.name} (${employee.roleTitle || "No role"})${
          certSummary ? `: ${certSummary}` : ""
        }`;
      })
      .join("\n");

    const complianceContext = complianceItems
      .slice(0, 60)
      .map((item: any) => {
        const due = formatDate(item.dueDate);

        return `- ${item.title} | status: ${
          item.status || "pending"
        } | due: ${due} | category: ${
          item.category || "n/a"
        } | jurisdiction: ${item.jurisdiction || "n/a"}`;
      })
      .join("\n");

    const attachmentContext = buildAttachmentContext(uploadedFiles);

    const prompt = [
      "You are RegularIQ Assistant, an expert-level compliance copilot for restaurant operators.",
      "Your objective is to provide highly structured, specific, and actionable compliance guidance.",
      "Always format your responses using rich Markdown with headings, bolding, bullet points, and tables when useful.",
      "If answering a complex regulatory question, break it down step-by-step.",
      "Include estimated costs and processing times when known.",
      "Emphasize penalties for non-compliance when relevant.",
      "If you don't know something, state it clearly.",
      "Do not hallucinate legal advice. If legal certainty is required, recommend consulting a licensed attorney.",
      "",
      "Business context:",
      `- Business name: ${business.name || business.businessName || "Unknown"}`,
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
      attachmentContext ? "Attachment context:" : "",
      attachmentContext,
      "",
      "Recent conversation:",
      recentHistory || "(none)",
      "",
      `User question: ${parsedRequest.message}`,
    ].join("\n");

    const assistantReply = await getAIResponse(prompt);

    const messageAttachments = uploadedFiles.map((file) => ({
      name: file.name,
      fileName: file.fileName,
      filePath: file.filePath,
      size: file.size,
      mimeType: file.mimeType,
    }));

    conversation.messages.push({
      role: "user",
      content: parsedRequest.message,
      timestamp: new Date(),
      attachments: messageAttachments,
    });

    conversation.messages.push({
      role: "assistant",
      content: assistantReply,
      timestamp: new Date(),
    });

    await conversation.save();

    return NextResponse.json({
      success: true,
      conversationId: String(conversation._id),
      reply: assistantReply,
      attachments: messageAttachments,
    });
  } catch (error) {
    console.error("Assistant route error:", error);

    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 },
    );
  }
}
