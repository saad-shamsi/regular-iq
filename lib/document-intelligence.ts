/**
 * document-intelligence.ts
 * Uses Groq API (Llama 3.3) and pdf-parse to extract structured data from uploaded documents.
 */

import OpenAI from "openai";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { readFile } from "fs/promises";
import path from "path";
import { execSync } from "child_process";

export interface ExtractedDocData {
  businessName: string | null;
  documentNumber: string | null;
  issueDate: Date | null;
  expiryDate: Date | null;
  issuingAuthority: string | null;
  state: string | null;
  documentTypeDetected: string | null;
  confidence: number; // 0-1
  rawText?: string;
}

export interface ValidationResult {
  extractedData: ExtractedDocData;
  validationStatus: "valid" | "invalid" | "review_needed";
  validationMessage: string;
  isCorrectDocumentType: boolean;
}

export async function extractDocumentData(
  filePath: string,
  mimeType: string,
  expectedDocumentType: string,
  businessName?: string
): Promise<ValidationResult> {
  const fallback: ValidationResult = {
    extractedData: {
      businessName: null,
      documentNumber: null,
      issueDate: null,
      expiryDate: null,
      issuingAuthority: null,
      state: null,
      documentTypeDetected: null,
      confidence: 0,
    },
    validationStatus: "review_needed",
    validationMessage: "Document could not be automatically validated. Please review manually.",
    isCorrectDocumentType: false,
  };

  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      console.warn("[DocIntelligence] GROQ_API_KEY not set, skipping validation");
      return fallback;
    }

    const groq = new OpenAI({
      apiKey,
      baseURL: "https://api.groq.com/openai/v1",
    });

    const absolutePath = filePath.startsWith("/")
      ? path.join(process.cwd(), "public", filePath)
      : filePath;

    let extractedText = "";

    try {
      if (mimeType === "application/pdf") {
        const workerPath = path.join(process.cwd(), "lib", "pdf-parser-worker.js");
        const out = execSync(`node "${workerPath}" "${absolutePath}"`, { maxBuffer: 10 * 1024 * 1024 });
        const result = JSON.parse(out.toString());
        extractedText = result.text;
        console.log(`\n[DocIntelligence] Extracted OCR Text Length: ${extractedText.length} characters`);
        console.log(`[DocIntelligence] Preview: ${extractedText.substring(0, 200).replace(/\n/g, " ")}...\n`);
      } else if (mimeType.startsWith("image/")) {
        const workerPath = path.join(process.cwd(), "lib", "image-parser-worker.js");
        const out = execSync(`node "${workerPath}" "${absolutePath}"`, { maxBuffer: 10 * 1024 * 1024 });
        const result = JSON.parse(out.toString());
        extractedText = result.text;
        
        console.log(`\n[DocIntelligence] Processing Image with Local Tesseract OCR...`);
        console.log(`\n[DocIntelligence] Extracted Image Text Length: ${extractedText.length} characters`);
        console.log(`[DocIntelligence] Preview: ${extractedText.substring(0, 200).replace(/\n/g, " ")}...\n`);
      } else {
        return { ...fallback, validationMessage: "Document type not supported for AI validation." };
      }
    } catch (fileError: any) {
      console.error("[DocIntelligence] Failed to read/parse file:", fileError);
      if (fileError.stderr) console.error("[DocIntelligence] Worker stderr:", fileError.stderr.toString());
      if (fileError.stdout) console.error("[DocIntelligence] Worker stdout:", fileError.stdout.toString());
      return { ...fallback, validationMessage: "Could not extract text from document for validation." };
    }

    // Limit text to roughly 3000 tokens to fit in prompt easily
    const truncatedText = extractedText.substring(0, 15000);

    const prompt = `You are a document analysis expert for US restaurant compliance. 
Analyze the following extracted text from a document and extract the required information. Return ONLY valid JSON, no markdown, no other text.

Extracted Document Text:
"""
${truncatedText}
"""

Expected document type: "${expectedDocumentType}"
${businessName ? `Expected business name: "${businessName}"` : ""}

Extract:
{
  "documentTypeDetected": "What type of document is this? (e.g., Food Handler Certification, Liquor License, EIN Letter, Health Permit, etc.)",
  "businessName": "The business or person name on the document, or null",
  "documentNumber": "License/permit/certificate number, or null",
  "issueDate": "Issue date in ISO format YYYY-MM-DD, or null",
  "expiryDate": "Expiry/expiration date in ISO format YYYY-MM-DD, or null",
  "issuingAuthority": "The government agency or organization that issued this, or null",
  "state": "US state this was issued in (2-letter code), or null",
  "isCorrectDocumentType": true/false — does this document match the expected type "${expectedDocumentType}"?,
  "confidence": 0.0 to 1.0 — how confident are you in this extraction based on the text quality?,
  "validationNotes": "Any important notes about the document validity or mismatch"
}

Rules:
- If dates are unclear or missing, set to null rather than guessing
- If a field is not present in the text, set to null
- If the document appears to be the wrong type, set isCorrectDocumentType to false and explain in validationNotes`;

    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 1000,
      temperature: 0.1,
    });

    const text = completion.choices[0]?.message?.content || "";
    console.log(`\n[DocIntelligence] AI Raw Response:\n${text}\n`);

    // Parse JSON from response
    let parsed: any;
    try {
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("No JSON found in response");
      parsed = JSON.parse(jsonMatch[0]);
      console.log(`[DocIntelligence] AI Parsed JSON:\n`, JSON.stringify(parsed, null, 2));
    } catch (parseError) {
      console.error("[DocIntelligence] Failed to parse AI response:", text);
      return { ...fallback, validationMessage: "AI could not parse document structure. Please review manually." };
    }

    const extractedData: ExtractedDocData = {
      businessName: parsed.businessName || null,
      documentNumber: parsed.documentNumber || null,
      issueDate: parsed.issueDate ? new Date(parsed.issueDate) : null,
      expiryDate: parsed.expiryDate ? new Date(parsed.expiryDate) : null,
      issuingAuthority: parsed.issuingAuthority || null,
      state: parsed.state || null,
      documentTypeDetected: parsed.documentTypeDetected || null,
      confidence: typeof parsed.confidence === "number" ? Math.min(1, Math.max(0, parsed.confidence)) : 0.8,
    };

    const isCorrect = Boolean(parsed.isCorrectDocumentType);
    const confidence = extractedData.confidence;

    let validationStatus: "valid" | "invalid" | "review_needed";
    let validationMessage: string;

    if (!isCorrect) {
      validationStatus = "invalid";
      validationMessage = parsed.validationNotes
        ? `Wrong document type detected: ${parsed.validationNotes}`
        : `This appears to be a "${parsed.documentTypeDetected}" rather than a "${expectedDocumentType}". Please upload the correct document.`;
    } else if (confidence >= 0.75) {
      validationStatus = "valid";
      validationMessage = parsed.validationNotes || "Document successfully validated by AI.";
    } else {
      validationStatus = "review_needed";
      validationMessage = parsed.validationNotes || "Document accepted but some details are missing. Please verify.";
    }

    return {
      extractedData,
      validationStatus,
      validationMessage,
      isCorrectDocumentType: isCorrect,
    };
  } catch (error) {
    console.error("[DocIntelligence] AI error:", error);
    return { ...fallback, validationMessage: "AI validation temporarily unavailable. Document saved — please review." };
  }
}
