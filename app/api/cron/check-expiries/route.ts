import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import dbConnect from "@/lib/mongodb";
import BusinessComplianceItem from "@/lib/models/BusinessComplianceItem";
import User from "@/lib/models/User";
import NotificationLog from "@/lib/models/NotificationLog";
import { sendExpiryAlertEmail } from "@/lib/email";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const MS_PER_DAY = 1000 * 60 * 60 * 24;

type Channel = "email" | "sms";
type AlertInterval = 90 | 30 | 7 | 1;

type CronSummary = {
  success: boolean;
  checkedItems: number;
  matchedItems: number;
  emailSent: number;
  smsSent: number;
  duplicateSkipped: number;
  preferenceSkipped: number;
  noUserSkipped: number;
  smsProviderSkipped: number;
  failed: number;
  errors: string[];
};

function isAuthorized(req: NextRequest) {
  const secret = process.env.CRON_SECRET;

  if (!secret && process.env.NODE_ENV !== "production") {
    return true;
  }

  const authorization = req.headers.get("authorization");
  const cronHeader = req.headers.get("x-cron-secret");

  return authorization === `Bearer ${secret}` || cronHeader === secret;
}

function utcStartOfDay(date: Date) {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}

function addUtcDays(date: Date, days: number) {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

function getUtcDayKey(date: Date) {
  return utcStartOfDay(date).toISOString().slice(0, 10);
}

function getDaysRemaining(dueDateValue: Date | string) {
  const today = utcStartOfDay(new Date());
  const dueDate = utcStartOfDay(new Date(dueDateValue));

  if (Number.isNaN(dueDate.getTime())) {
    return null;
  }

  return Math.ceil((dueDate.getTime() - today.getTime()) / MS_PER_DAY);
}

function getAlertInterval(daysRemaining: number): AlertInterval | null {
  if (daysRemaining < 0) return null;

  if (daysRemaining <= 1) return 1;
  if (daysRemaining <= 7) return 7;
  if (daysRemaining <= 30) return 30;
  if (daysRemaining <= 90) return 90;

  return null;
}

function isDuplicateKeyError(error: any) {
  return error?.code === 11000;
}

function getEmailPreference(user: any) {
  if (typeof user.emailNotifications === "boolean") {
    return user.emailNotifications;
  }

  if (typeof user.notificationPreferences?.email === "boolean") {
    return user.notificationPreferences.email;
  }

  return true;
}

function getSmsPreference(user: any) {
  if (typeof user.smsNotifications === "boolean") {
    return user.smsNotifications;
  }

  if (typeof user.notificationPreferences?.sms === "boolean") {
    return user.notificationPreferences.sms;
  }

  return false;
}

function buildSubject(itemTitle: string, daysRemaining: number) {
  const urgent = daysRemaining <= 7;
  const prefix = urgent ? "Urgent: " : "Compliance reminder: ";
  const dayText = `${daysRemaining} day${daysRemaining === 1 ? "" : "s"}`;

  return `${prefix}${itemTitle} expires in ${dayText}`;
}

function buildSmsMessage({
  businessName,
  itemTitle,
  daysRemaining,
}: {
  businessName: string;
  itemTitle: string;
  daysRemaining: number;
}) {
  const urgentPrefix = daysRemaining <= 7 ? "URGENT: " : "";

  return `${urgentPrefix}RegularIQ alert: ${itemTitle} for ${businessName} is due in ${daysRemaining} day${
    daysRemaining === 1 ? "" : "s"
  }. Open your dashboard to take action.`;
}

async function getBusinessNames(businessIds: string[]) {
  const map = new Map<string, string>();

  try {
    const db = mongoose.connection.db;

    if (!db) {
      return map;
    }

    const objectIds = businessIds
      .filter((id) => mongoose.Types.ObjectId.isValid(id))
      .map((id) => new mongoose.Types.ObjectId(id));

    if (objectIds.length === 0) {
      return map;
    }

    const businesses = await db
      .collection("businesses")
      .find(
        {
          _id: { $in: objectIds },
        },
        {
          projection: {
            name: 1,
            businessName: 1,
            legalName: 1,
            companyName: 1,
          },
        },
      )
      .toArray();

    for (const business of businesses) {
      map.set(
        String(business._id),
        String(
          business.businessName ||
            business.name ||
            business.legalName ||
            business.companyName ||
            "Your business",
        ),
      );
    }

    return map;
  } catch (error) {
    console.error("[Cron Expiry Alerts] Business name lookup failed:", error);
    return map;
  }
}

async function sendSmsAlert(to: string, message: string) {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const fromNumber = process.env.TWILIO_FROM_NUMBER;

  if (!accountSid || !authToken || !fromNumber) {
    return {
      skipped: true,
      reason: "SMS provider is not configured",
      providerMessageId: null,
    };
  }

  const credentials = Buffer.from(`${accountSid}:${authToken}`).toString(
    "base64",
  );

  const body = new URLSearchParams({
    To: to,
    From: fromNumber,
    Body: message,
  });

  const response = await fetch(
    `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
    {
      method: "POST",
      headers: {
        Authorization: `Basic ${credentials}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
    },
  );

  const data = await response.json();

  if (!response.ok) {
    console.error("[Cron Expiry Alerts] Twilio error:", data);
    throw new Error(data.message || "Failed to send SMS");
  }

  return {
    skipped: false,
    reason: null,
    providerMessageId: data.sid,
  };
}

async function reserveNotificationLog({
  businessId,
  complianceItemId,
  userId,
  channel,
  intervalDays,
  daysRemaining,
  dueDate,
  dueDateKey,
  recipient,
  subject,
  businessName,
  itemTitle,
}: {
  businessId: any;
  complianceItemId: any;
  userId: any;
  channel: Channel;
  intervalDays: AlertInterval;
  daysRemaining: number;
  dueDate: Date;
  dueDateKey: string;
  recipient: string;
  subject: string;
  businessName: string;
  itemTitle: string;
}) {
  const existingLog = await NotificationLog.findOne({
    alertType: "expiry",
    businessId,
    complianceItemId,
    userId,
    channel,
    intervalDays,
    dueDateKey,
  });

  if (existingLog?.status === "sent") {
    return {
      log: null,
      skipped: true,
      reason: "already_sent",
    };
  }

  if (existingLog) {
    existingLog.status = "pending";
    existingLog.recipient = recipient;
    existingLog.subject = subject;
    existingLog.errorMessage = null;
    existingLog.providerMessageId = null;
    existingLog.sentAt = null;
    existingLog.metadata = {
      businessName,
      itemTitle,
      daysRemaining,
    };

    await existingLog.save();

    return {
      log: existingLog,
      skipped: false,
      reason: "retry_existing",
    };
  }

  const log = await NotificationLog.create({
    businessId,
    complianceItemId,
    userId,
    alertType: "expiry",
    channel,
    intervalDays,
    dueDate,
    dueDateKey,
    recipient,
    subject,
    status: "pending",
    metadata: {
      businessName,
      itemTitle,
      daysRemaining,
    },
  });

  return {
    log,
    skipped: false,
    reason: "created",
  };
}

async function markLogSent(logId: any, providerMessageId?: string | null) {
  await NotificationLog.findByIdAndUpdate(logId, {
    $set: {
      status: "sent",
      sentAt: new Date(),
      providerMessageId: providerMessageId || null,
      errorMessage: null,
    },
  });
}

async function markLogFailed(logId: any, error: unknown) {
  await NotificationLog.findByIdAndUpdate(logId, {
    $set: {
      status: "failed",
      errorMessage:
        error instanceof Error ? error.message : "Unknown notification error",
    },
  });
}

async function runExpiryCheck(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json(
      { error: "Unauthorized cron request" },
      { status: 401 },
    );
  }

  const summary: CronSummary = {
    success: true,
    checkedItems: 0,
    matchedItems: 0,
    emailSent: 0,
    smsSent: 0,
    duplicateSkipped: 0,
    preferenceSkipped: 0,
    noUserSkipped: 0,
    smsProviderSkipped: 0,
    failed: 0,
    errors: [],
  };

  try {
    await dbConnect();

    const today = utcStartOfDay(new Date());
    const upperBound = addUtcDays(today, 91);

    const items = await BusinessComplianceItem.find({
      status: { $ne: "completed" },
      dueDate: {
        $ne: null,
        $gte: today,
        $lt: upperBound,
      },
    })
      .select("businessId title status dueDate")
      .lean();

    summary.checkedItems = items.length;

    const matchedItems = (items as any[])
      .map((item) => {
        const daysRemaining = getDaysRemaining(item.dueDate);

        if (daysRemaining === null) {
          return null;
        }

        const alertInterval = getAlertInterval(daysRemaining);

        if (!alertInterval) {
          return null;
        }

        return {
          ...item,
          daysRemaining,
          alertInterval,
          dueDateObject: new Date(item.dueDate),
          dueDateKey: getUtcDayKey(new Date(item.dueDate)),
        };
      })
      .filter(Boolean) as any[];

    summary.matchedItems = matchedItems.length;

    if (matchedItems.length === 0) {
      return NextResponse.json(summary, {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      });
    }

    const businessIds = Array.from(
      new Set(matchedItems.map((item) => String(item.businessId))),
    );

    const [users, businessNames] = await Promise.all([
      User.find({
        businessId: { $in: businessIds },
        status: "active",
      })
        .select(
          "businessId fullName email phone role status emailNotifications smsNotifications notificationPreferences",
        )
        .lean(),
      getBusinessNames(businessIds),
    ]);

    const usersByBusinessId = new Map<string, any[]>();

    for (const user of users as any[]) {
      const businessId = String(user.businessId);
      const existing = usersByBusinessId.get(businessId) || [];
      existing.push(user);
      usersByBusinessId.set(businessId, existing);
    }

    const appUrl = (
      process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
    ).replace(/\/$/, "");
    const dashboardUrl = `${appUrl}/dashboard`;

    for (const item of matchedItems) {
      const businessId = String(item.businessId);
      const businessUsers = usersByBusinessId.get(businessId) || [];
      const businessName = businessNames.get(businessId) || "Your business";
      const itemTitle = String(item.title || "Compliance item");
      const subject = buildSubject(itemTitle, item.daysRemaining);

      if (businessUsers.length === 0) {
        summary.noUserSkipped += 1;
        continue;
      }

      for (const user of businessUsers) {
        const emailEnabled = getEmailPreference(user);
        const smsEnabled = getSmsPreference(user);

        if (emailEnabled && user.email) {
          try {
            const reservation = await reserveNotificationLog({
              businessId: item.businessId,
              complianceItemId: item._id,
              userId: user._id,
              channel: "email",
              intervalDays: item.alertInterval,
              daysRemaining: item.daysRemaining,
              dueDate: item.dueDateObject,
              dueDateKey: item.dueDateKey,
              recipient: user.email,
              subject,
              businessName,
              itemTitle,
            });

            if (reservation.skipped || !reservation.log) {
              summary.duplicateSkipped += 1;
            } else {
              try {
                const result = await sendExpiryAlertEmail({
                  to: user.email,
                  fullName: user.fullName || "there",
                  businessName,
                  itemName: itemTitle,
                  daysRemaining: item.daysRemaining,
                  dueDate: item.dueDateObject,
                  dashboardUrl,
                });

                await markLogSent(
                  reservation.log._id,
                  result.messageId || null,
                );
                summary.emailSent += 1;
              } catch (error) {
                await markLogFailed(reservation.log._id, error);
                summary.failed += 1;
                summary.errors.push(
                  `Email failed for ${itemTitle}: ${
                    error instanceof Error ? error.message : "Unknown error"
                  }`,
                );
              }
            }
          } catch (error) {
            if (isDuplicateKeyError(error)) {
              summary.duplicateSkipped += 1;
            } else {
              summary.failed += 1;
              summary.errors.push(
                `Email log failed for ${itemTitle}: ${
                  error instanceof Error ? error.message : "Unknown error"
                }`,
              );
            }
          }
        } else {
          summary.preferenceSkipped += 1;
        }

        if (smsEnabled && user.phone) {
          const smsMessage = buildSmsMessage({
            businessName,
            itemTitle,
            daysRemaining: item.daysRemaining,
          });

          if (
            !process.env.TWILIO_ACCOUNT_SID ||
            !process.env.TWILIO_AUTH_TOKEN ||
            !process.env.TWILIO_FROM_NUMBER
          ) {
            summary.smsProviderSkipped += 1;
            continue;
          }

          try {
            const reservation = await reserveNotificationLog({
              businessId: item.businessId,
              complianceItemId: item._id,
              userId: user._id,
              channel: "sms",
              intervalDays: item.alertInterval,
              daysRemaining: item.daysRemaining,
              dueDate: item.dueDateObject,
              dueDateKey: item.dueDateKey,
              recipient: user.phone,
              subject: smsMessage,
              businessName,
              itemTitle,
            });

            if (reservation.skipped || !reservation.log) {
              summary.duplicateSkipped += 1;
            } else {
              try {
                const result = await sendSmsAlert(user.phone, smsMessage);

                if (result.skipped) {
                  summary.smsProviderSkipped += 1;
                } else {
                  await markLogSent(
                    reservation.log._id,
                    result.providerMessageId || null,
                  );
                  summary.smsSent += 1;
                }
              } catch (error) {
                await markLogFailed(reservation.log._id, error);
                summary.failed += 1;
                summary.errors.push(
                  `SMS failed for ${itemTitle}: ${
                    error instanceof Error ? error.message : "Unknown error"
                  }`,
                );
              }
            }
          } catch (error) {
            if (isDuplicateKeyError(error)) {
              summary.duplicateSkipped += 1;
            } else {
              summary.failed += 1;
              summary.errors.push(
                `SMS log failed for ${itemTitle}: ${
                  error instanceof Error ? error.message : "Unknown error"
                }`,
              );
            }
          }
        } else if (smsEnabled && !user.phone) {
          summary.preferenceSkipped += 1;
        }
      }
    }

    return NextResponse.json(summary, {
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
      },
    });
  } catch (error) {
    console.error("GET /api/cron/check-expiries error:", error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 },
    );
  }
}

export async function GET(req: NextRequest) {
  return runExpiryCheck(req);
}

export async function POST(req: NextRequest) {
  return runExpiryCheck(req);
}
