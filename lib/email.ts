const BREVO_API_KEY = process.env.BREVO_API_KEY;
const FROM_EMAIL = process.env.BREVO_FROM_EMAIL || "muhammadarham979@gmail.com";

interface EmailResponse {
  messageId?: string;
}

function requireBrevoApiKey() {
  if (!BREVO_API_KEY) {
    throw new Error("BREVO_API_KEY is missing in environment variables");
  }

  return BREVO_API_KEY;
}

function escapeHtml(value: string) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatDate(value: Date) {
  return value.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export async function sendBrevoEmail(
  to: string,
  subject: string,
  htmlContent: string,
  senderName: string = "RegularIQ",
): Promise<EmailResponse> {
  const apiKey = requireBrevoApiKey();

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": apiKey,
    },
    body: JSON.stringify({
      sender: {
        email: FROM_EMAIL,
        name: senderName,
      },
      to: [
        {
          email: to,
        },
      ],
      subject,
      htmlContent,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    console.error("Brevo API error:", data);
    throw new Error(data.message || "Failed to send email");
  }

  return {
    messageId: data.messageId,
  };
}

export async function sendOtpEmail(to: string, otp: string, fullName: string) {
  const safeFullName = escapeHtml(fullName || "there");
  const safeOtp = escapeHtml(otp);

  const html = `
    <div style="font-family: Inter, Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 40px 20px;">
      <div style="text-align: center; margin-bottom: 32px;">
        <div style="display: inline-block; width: 48px; height: 48px; background: #2563EB; border-radius: 12px; line-height: 48px; color: white; font-weight: bold; font-size: 20px;">
          R
        </div>
        <h1 style="margin: 16px 0 0; font-size: 24px; color: #111827;">
          RegularIQ
        </h1>
      </div>

      <p style="color: #374151; font-size: 16px; line-height: 1.5;">
        Hi ${safeFullName},
      </p>

      <p style="color: #374151; font-size: 16px; line-height: 1.5;">
        Here's your verification code:
      </p>

      <div style="text-align: center; margin: 32px 0;">
        <div style="display: inline-block; background: #F3F4F6; border: 2px solid #E5E7EB; border-radius: 12px; padding: 16px 32px; letter-spacing: 8px; font-size: 32px; font-weight: 700; color: #111827;">
          ${safeOtp}
        </div>
      </div>

      <p style="color: #6B7280; font-size: 14px; line-height: 1.5;">
        This code expires in <strong>15 minutes</strong>.
      </p>

      <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 32px 0;" />

      <p style="color: #9CA3AF; font-size: 12px; text-align: center;">
        RegularIQ — Compliance Management for Small Business
      </p>
    </div>
  `;

  return sendBrevoEmail(
    to,
    "Your RegularIQ Verification Code",
    html,
    "RegularIQ",
  );
}

export async function sendAlertEmail(
  to: string,
  subject: string,
  itemName: string,
  daysRemaining: number,
  businessName: string,
) {
  const safeItemName = escapeHtml(itemName || "Compliance item");
  const safeBusinessName = escapeHtml(businessName || "Your business");

  const urgencyColor =
    daysRemaining <= 7
      ? "#DC2626"
      : daysRemaining <= 30
        ? "#D97706"
        : "#2563EB";

  const html = `
    <div style="font-family: Inter, Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 40px 20px;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="font-size: 20px; color: #111827;">
          Compliance Alert
        </h1>
      </div>

      <div style="background: #FFFFFF; border: 1px solid #E5E7EB; border-left: 4px solid ${urgencyColor}; border-radius: 8px; padding: 20px; margin-bottom: 24px;">
        <h2 style="margin: 0 0 8px; font-size: 16px; color: #111827;">
          ${safeItemName}
        </h2>

        <p style="margin: 0; color: #6B7280; font-size: 14px;">
          Business: ${safeBusinessName}
        </p>

        <p style="margin: 8px 0 0; font-size: 14px;">
          <strong style="color: ${urgencyColor};">
            ${daysRemaining} day${daysRemaining === 1 ? "" : "s"} remaining
          </strong>
          until expiry
        </p>
      </div>

      <p style="color: #374151; font-size: 14px;">
        Log in to your RegularIQ dashboard to take action.
      </p>

      <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 32px 0;" />

      <p style="color: #9CA3AF; font-size: 12px; text-align: center;">
        RegularIQ — Compliance Management for Small Business
      </p>
    </div>
  `;

  return sendBrevoEmail(to, subject, html, "RegularIQ Alerts");
}

export async function sendTeamInviteEmail(
  to: string,
  inviteeName: string,
  businessName: string,
  role: string,
  otp: string,
) {
  const safeInviteeName = escapeHtml(inviteeName || "there");
  const safeBusinessName = escapeHtml(businessName || "your business");
  const safeRole = escapeHtml(role || "team member");
  const safeOtp = escapeHtml(otp);

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const setPasswordUrl = `${appUrl.replace(
    /\/$/,
    "",
  )}/set-password?email=${encodeURIComponent(to)}`;

  const html = `
    <div style="font-family: Inter, Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 40px 20px;">
      <h1 style="font-size: 20px; color: #111827; text-align: center;">
        Team Invitation
      </h1>

      <p style="color: #374151; font-size: 16px;">
        Hello ${safeInviteeName},
      </p>

      <p style="color: #374151; font-size: 16px;">
        You've been invited to join <strong>${safeBusinessName}</strong> as a <strong>${safeRole}</strong>.
      </p>

      <p style="color: #374151; font-size: 16px;">
        Use the following code to set up your account password:
      </p>

      <div style="text-align: center; margin: 32px 0;">
        <div style="display: inline-block; background: #F3F4F6; border: 2px solid #E5E7EB; border-radius: 12px; padding: 16px 32px; letter-spacing: 8px; font-size: 32px; font-weight: 700; color: #111827;">
          ${safeOtp}
        </div>
      </div>

      <p style="color: #374151; font-size: 16px;">
        This code expires in 15 minutes. After setting your password, you'll be able to access the dashboard.
      </p>

      <div style="text-align: center; margin: 32px 0;">
        <a href="${setPasswordUrl}" style="display: inline-block; background: #2563EB; color: white; padding: 12px 32px; border-radius: 8px; text-decoration: none; font-weight: 600;">
          Set Up Password
        </a>
      </div>

      <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 32px 0;" />

      <p style="color: #9CA3AF; font-size: 12px; text-align: center;">
        RegularIQ — Compliance Management for Small Business
      </p>
    </div>
  `;

  return sendBrevoEmail(
    to,
    `You've been invited to ${safeBusinessName} on RegularIQ`,
    html,
    "RegularIQ",
  );
}

export async function sendExpiryAlertEmail({
  to,
  fullName,
  businessName,
  itemName,
  daysRemaining,
  dueDate,
  dashboardUrl,
}: {
  to: string;
  fullName: string;
  businessName: string;
  itemName: string;
  daysRemaining: number;
  dueDate: Date;
  dashboardUrl?: string;
}) {
  const isUrgent = daysRemaining <= 7;

  const brandColor =
    daysRemaining <= 7
      ? "#DC2626"
      : daysRemaining <= 30
        ? "#D97706"
        : "#2563EB";

  const softBg =
    daysRemaining <= 7
      ? "#FEF2F2"
      : daysRemaining <= 30
        ? "#FFFBEB"
        : "#EFF6FF";

  const borderColor =
    daysRemaining <= 7
      ? "#FCA5A5"
      : daysRemaining <= 30
        ? "#FCD34D"
        : "#93C5FD";

  const safeFullName = escapeHtml(fullName || "there");
  const safeBusinessName = escapeHtml(businessName || "Your business");
  const safeItemName = escapeHtml(itemName || "Compliance item");

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const safeDashboardUrl =
    dashboardUrl || `${appUrl.replace(/\/$/, "")}/dashboard`;

  const subject = isUrgent
    ? `Urgent: ${safeItemName} expires in ${daysRemaining} day${
        daysRemaining === 1 ? "" : "s"
      }`
    : `Compliance reminder: ${safeItemName} expires in ${daysRemaining} days`;

  const html = `
    <div style="margin:0;padding:0;background:#F8FAFC;font-family:Inter,Arial,sans-serif;">
      <div style="max-width:640px;margin:0 auto;padding:32px 16px;">
        <div style="background:#FFFFFF;border:1px solid #E5E7EB;border-radius:20px;overflow:hidden;box-shadow:0 16px 40px rgba(15,23,42,0.08);">
          
          <div style="padding:28px 32px;background:linear-gradient(135deg,#FFFFFF 0%,${softBg} 100%);border-bottom:1px solid #E5E7EB;">
            <div style="display:inline-block;background:${softBg};border:1px solid ${borderColor};color:${brandColor};font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;border-radius:999px;padding:8px 12px;">
              ${isUrgent ? "Urgent compliance action required" : "Compliance expiry reminder"}
            </div>

            <h1 style="margin:18px 0 0;color:#111827;font-size:26px;line-height:1.25;font-weight:800;">
              ${safeItemName}
            </h1>

            <p style="margin:10px 0 0;color:#475569;font-size:15px;line-height:1.6;">
              This compliance item for <strong>${safeBusinessName}</strong> is approaching its due date.
            </p>
          </div>

          <div style="padding:30px 32px;">
            <p style="margin:0 0 18px;color:#334155;font-size:15px;line-height:1.7;">
              Hi ${safeFullName},
            </p>

            <p style="margin:0 0 22px;color:#334155;font-size:15px;line-height:1.7;">
              RegularIQ detected that this compliance requirement needs attention soon. Please review it and upload or renew the required document before the due date.
            </p>

            <div style="border:1px solid ${borderColor};background:${softBg};border-radius:16px;padding:22px;margin:24px 0;">
              <table style="width:100%;border-collapse:collapse;">
                <tr>
                  <td style="padding:8px 0;color:#64748B;font-size:13px;font-weight:600;">
                    Business
                  </td>
                  <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:700;text-align:right;">
                    ${safeBusinessName}
                  </td>
                </tr>

                <tr>
                  <td style="padding:8px 0;color:#64748B;font-size:13px;font-weight:600;">
                    Document
                  </td>
                  <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:700;text-align:right;">
                    ${safeItemName}
                  </td>
                </tr>

                <tr>
                  <td style="padding:8px 0;color:#64748B;font-size:13px;font-weight:600;">
                    Due Date
                  </td>
                  <td style="padding:8px 0;color:#111827;font-size:14px;font-weight:700;text-align:right;">
                    ${formatDate(dueDate)}
                  </td>
                </tr>

                <tr>
                  <td style="padding:8px 0;color:#64748B;font-size:13px;font-weight:600;">
                    Time Remaining
                  </td>
                  <td style="padding:8px 0;color:${brandColor};font-size:20px;font-weight:900;text-align:right;">
                    ${daysRemaining} day${daysRemaining === 1 ? "" : "s"}
                  </td>
                </tr>
              </table>
            </div>

            ${
              isUrgent
                ? `
                  <div style="border-left:4px solid #DC2626;background:#FEF2F2;padding:14px 16px;border-radius:12px;margin-bottom:24px;">
                    <p style="margin:0;color:#7F1D1D;font-size:14px;line-height:1.6;font-weight:700;">
                      This is an urgent alert. Missing this deadline may create compliance risk for your business.
                    </p>
                  </div>
                `
                : ""
            }

            <div style="text-align:center;margin:30px 0;">
              <a href="${safeDashboardUrl}" style="display:inline-block;background:${brandColor};color:#FFFFFF;text-decoration:none;font-weight:800;font-size:14px;padding:14px 26px;border-radius:12px;">
                Open Compliance Dashboard
              </a>
            </div>

            <p style="margin:24px 0 0;color:#64748B;font-size:13px;line-height:1.6;">
              This alert was sent based on your RegularIQ notification preferences.
            </p>
          </div>

          <div style="padding:20px 32px;background:#F8FAFC;border-top:1px solid #E5E7EB;text-align:center;">
            <p style="margin:0;color:#94A3B8;font-size:12px;">
              RegularIQ — Compliance Management for Small Business
            </p>
          </div>
        </div>
      </div>
    </div>
  `;

  return sendBrevoEmail(
    to,
    subject,
    html,
    isUrgent ? "RegularIQ Urgent Alerts" : "RegularIQ Alerts",
  );
}
export async function sendSubscriptionConfirmedEmail({
  to,
  fullName,
  businessName,
  planName,
  dashboardUrl,
}: {
  to: string;
  fullName: string;
  businessName: string;
  planName: string;
  dashboardUrl: string;
}) {
  const safeFullName = escapeHtml(fullName || "there");
  const safeBusinessName = escapeHtml(businessName || "Your business");
  const safePlanName = escapeHtml(planName || "Starter");

  const subject = `Thank you — your RegularIQ ${safePlanName} subscription is confirmed`;

  const html = `
    <div style="margin:0;padding:0;background:#F8FAFC;font-family:Inter,Arial,sans-serif;">
      <div style="max-width:680px;margin:0 auto;padding:34px 16px;">
        <div style="background:#FFFFFF;border:1px solid #E5E7EB;border-radius:24px;overflow:hidden;box-shadow:0 20px 50px rgba(15,23,42,0.10);">
          
          <div style="padding:34px 36px;background:linear-gradient(135deg,#EFF6FF 0%,#FFFFFF 48%,#F5F3FF 100%);border-bottom:1px solid #E5E7EB;">
            <div style="display:inline-block;background:#DBEAFE;color:#1D4ED8;border:1px solid #BFDBFE;font-size:12px;font-weight:800;letter-spacing:0.08em;text-transform:uppercase;border-radius:999px;padding:8px 12px;">
              Subscription Confirmed
            </div>

            <h1 style="margin:20px 0 0;color:#0F172A;font-size:30px;line-height:1.2;font-weight:900;">
              Thank you for choosing RegularIQ
            </h1>

            <p style="margin:12px 0 0;color:#475569;font-size:16px;line-height:1.7;">
              Hi ${safeFullName}, your subscription is active and your compliance workspace is ready.
            </p>
          </div>

          <div style="padding:32px 36px;">
            <div style="border:1px solid #DBEAFE;background:#EFF6FF;border-radius:18px;padding:22px;margin-bottom:26px;">
              <table style="width:100%;border-collapse:collapse;">
                <tr>
                  <td style="padding:8px 0;color:#64748B;font-size:13px;font-weight:700;">Business</td>
                  <td style="padding:8px 0;color:#0F172A;font-size:14px;font-weight:800;text-align:right;">${safeBusinessName}</td>
                </tr>

                <tr>
                  <td style="padding:8px 0;color:#64748B;font-size:13px;font-weight:700;">Plan</td>
                  <td style="padding:8px 0;color:#2563EB;font-size:16px;font-weight:900;text-align:right;">${safePlanName}</td>
                </tr>

                <tr>
                  <td style="padding:8px 0;color:#64748B;font-size:13px;font-weight:700;">Status</td>
                  <td style="padding:8px 0;color:#16A34A;font-size:14px;font-weight:900;text-align:right;">Active</td>
                </tr>
              </table>
            </div>

            <p style="margin:0 0 16px;color:#334155;font-size:15px;line-height:1.7;">
              You can now access your dashboard, review required compliance documents, track expiry dates, and use the AI Assistant based on your business records.
            </p>

            <div style="text-align:center;margin:32px 0;">
              <a href="${dashboardUrl}" style="display:inline-block;background:linear-gradient(135deg,#2563EB,#7C3AED);color:#FFFFFF;text-decoration:none;font-weight:900;font-size:14px;padding:15px 28px;border-radius:14px;box-shadow:0 16px 30px rgba(37,99,235,0.25);">
                Open Dashboard
              </a>
            </div>

            <div style="border-left:4px solid #2563EB;background:#F8FAFC;border-radius:12px;padding:15px 16px;">
              <p style="margin:0;color:#475569;font-size:13px;line-height:1.6;">
                Tip: Start by checking your required documents and upcoming expiry alerts so your business stays ahead of compliance deadlines.
              </p>
            </div>
          </div>

          <div style="padding:22px 36px;background:#F8FAFC;border-top:1px solid #E5E7EB;text-align:center;">
            <p style="margin:0;color:#94A3B8;font-size:12px;">
              RegularIQ — Compliance Management for Small Business
            </p>
          </div>

        </div>
      </div>
    </div>
  `;

  return sendBrevoEmail(to, subject, html, "RegularIQ Billing");
}
