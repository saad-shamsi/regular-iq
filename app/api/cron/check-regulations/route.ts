import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import dbConnect from "@/lib/mongodb";
import Business from "@/lib/models/Business";
import AlertSent from "@/lib/models/AlertSent";
import User from "@/lib/models/User";
import { Employee } from "@/lib/models/Employee";
import BusinessComplianceItem from "@/lib/models/BusinessComplianceItem";

const MS_PER_DAY = 1000 * 60 * 60 * 24;

function daysUntil(dateValue: Date | string) {
  const target = new Date(dateValue);
  const now = new Date();
  return Math.ceil((target.getTime() - now.getTime()) / MS_PER_DAY);
}

async function createAlertOncePerDay(payload: {
  businessId: any;
  complianceItemId?: any;
  employeeId?: any;
  certificationName?: string | null;
  title: string;
  message: string;
  recipientEmail: string;
  daysBeforeExpiry: number;
}) {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const query: Record<string, any> = {
    businessId: payload.businessId,
    complianceItemId: payload.complianceItemId || null,
    employeeId: payload.employeeId || null,
    certificationName: payload.certificationName || null,
    title: payload.title,
    sentAt: { $gte: startOfDay },
  };

  const existing = await AlertSent.findOne(query).lean();
  if (existing) {
    return false;
  }

  await AlertSent.create({
    businessId: payload.businessId,
    complianceItemId: payload.complianceItemId || null,
    employeeId: payload.employeeId || null,
    certificationName: payload.certificationName || null,
    title: payload.title,
    message: payload.message,
    recipientEmail: payload.recipientEmail,
    channel: "email",
    daysBeforeExpiry: payload.daysBeforeExpiry,
    status: "sent",
  });

  return true;
}

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await dbConnect();

    const businesses = await Business.find({ onboardingCompleted: true }).lean();
    let createdCount = 0;

    for (const biz of businesses) {
      const owner = await User.findById(biz.ownerId).select("email").lean();
      const ownerDoc = Array.isArray(owner) ? owner[0] : owner;
      const recipientEmail = biz.companyAlertEmail || ownerDoc?.email || "";

      if (!recipientEmail) {
        continue;
      }

      const [complianceItems, employees] = await Promise.all([
        BusinessComplianceItem.find({ businessId: biz._id }).lean(),
        Employee.find({ businessId: biz._id }).lean(),
      ]);

      for (const item of complianceItems) {
        const title = String(item.title || "Compliance item");
        const status = String(item.status || "pending");

        const isMissing = !item.documentId || status === "pending";
        if (isMissing) {
          const created = await createAlertOncePerDay({
            businessId: biz._id,
            complianceItemId: item._id,
            title: `${title}: document missing`,
            message: `Upload a document for \"${title}\" to keep your compliance checklist current.`,
            recipientEmail,
            daysBeforeExpiry: 0,
          });

          if (created) {
            createdCount += 1;
          }
        }

        if (item.dueDate) {
          const daysLeft = daysUntil(item.dueDate);

          if (daysLeft <= 30) {
            const created = await createAlertOncePerDay({
              businessId: biz._id,
              complianceItemId: item._id,
              title:
                daysLeft < 0
                  ? `${title}: overdue`
                  : `${title}: due in ${daysLeft} day${daysLeft === 1 ? "" : "s"}`,
              message:
                daysLeft < 0
                  ? `\"${title}\" is overdue. Please review and complete this item immediately.`
                  : `\"${title}\" is due in ${daysLeft} day${daysLeft === 1 ? "" : "s"}.`,
              recipientEmail,
              daysBeforeExpiry: Math.max(daysLeft, 0),
            });

            if (created) {
              createdCount += 1;
            }
          }
        }
      }

      for (const employee of employees) {
        const employeeName = String((employee as any).name || "Employee");
        const certifications = (employee as any).certifications || [];

        for (const cert of certifications) {
          const certName = String(cert.certificationName || "Certification");
          const certStatus = String(cert.status || "missing");

          const isMissing = !cert.documentId || certStatus === "missing";
          if (isMissing) {
            const created = await createAlertOncePerDay({
              businessId: biz._id,
              employeeId: (employee as any)._id,
              certificationName: certName,
              title: `${employeeName}: ${certName} missing document`,
              message: `${employeeName} is missing a document for \"${certName}\".`,
              recipientEmail,
              daysBeforeExpiry: 0,
            });

            if (created) {
              createdCount += 1;
            }
          }

          if (cert.expiryDate) {
            const daysLeft = daysUntil(cert.expiryDate);
            if (daysLeft <= 30) {
              const created = await createAlertOncePerDay({
                businessId: biz._id,
                employeeId: (employee as any)._id,
                certificationName: certName,
                title:
                  daysLeft < 0
                    ? `${employeeName}: ${certName} expired`
                    : `${employeeName}: ${certName} expires in ${daysLeft} day${daysLeft === 1 ? "" : "s"}`,
                message:
                  daysLeft < 0
                    ? `${employeeName}'s certification \"${certName}\" is expired.`
                    : `${employeeName}'s certification \"${certName}\" expires in ${daysLeft} day${daysLeft === 1 ? "" : "s"}.`,
                recipientEmail,
                daysBeforeExpiry: Math.max(daysLeft, 0),
              });

              if (created) {
                createdCount += 1;
              }
            }
          }
        }
      }

      const geminiKey = process.env.GEMINI_API_KEY?.trim();
      if (geminiKey) {
        try {
          const genAI = new GoogleGenerativeAI(geminiKey);
          const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
          const prompt = `Check if any restaurant compliance regulations have changed in ${biz.state} since last week. Return a brief summary of changes or "No changes".`;
          const result = await model.generateContent(prompt);
          const text = result.response.text();

          if (!text.includes("No changes")) {
            const created = await createAlertOncePerDay({
              businessId: biz._id,
              title: "Regulation updates detected",
              message: text,
              recipientEmail,
              daysBeforeExpiry: 0,
            });

            if (created) {
              createdCount += 1;
            }
          }
        } catch (geminiError) {
          console.error("[CRON][check-regulations] Gemini check failed", {
            businessId: String(biz._id),
            error: geminiError,
          });
        }
      }
    }

    return NextResponse.json({ success: true, createdCount });
  } catch (error) {
    console.error("Cron job error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}