const BREVO_API_KEY = process.env.BREVO_API_KEY!;
const FROM_EMAIL = process.env.BREVO_FROM_EMAIL || "muhammadarham979@gmail.com";

interface EmailResponse {
  messageId?: string;
}

async function sendBrevoEmail(
  to: string,
  subject: string,
  htmlContent: string,
  senderName: string = "RegularIQ"
): Promise<EmailResponse> {
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": BREVO_API_KEY,
    },
    body: JSON.stringify({
      sender: { email: FROM_EMAIL, name: senderName },
      to: [{ email: to }],
      subject,
      htmlContent,
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    console.error("Brevo API error:", data);
    throw new Error(data.message || "Failed to send email");
  }
  return { messageId: data.messageId };
}

export async function sendOtpEmail(to: string, otp: string, fullName: string) {
  const html = `
    <div style="font-family: 'Inter', Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 40px 20px;">
      <div style="text-align: center; margin-bottom: 32px;">
        <div style="display: inline-block; width: 48px; height: 48px; background: #2563EB; border-radius: 12px; line-height: 48px; color: white; font-weight: bold; font-size: 20px;">R</div>
        <h1 style="margin: 16px 0 0; font-size: 24px; color: #111827;">RegularIQ</h1>
      </div>
      <p style="color: #374151; font-size: 16px; line-height: 1.5;">Hi ${fullName},</p>
      <p style="color: #374151; font-size: 16px; line-height: 1.5;">Here's your verification code:</p>
      <div style="text-align: center; margin: 32px 0;">
        <div style="display: inline-block; background: #F3F4F6; border: 2px solid #E5E7EB; border-radius: 12px; padding: 16px 32px; letter-spacing: 8px; font-size: 32px; font-weight: 700; color: #111827;">${otp}</div>
      </div>
      <p style="color: #6B7280; font-size: 14px; line-height: 1.5;">This code expires in <strong>15 minutes</strong>.</p>
      <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 32px 0;" />
      <p style="color: #9CA3AF; font-size: 12px; text-align: center;">RegularIQ — Compliance Management for Small Business</p>
    </div>
  `;
  return sendBrevoEmail(to, "Your RegularIQ Verification Code", html, "RegularIQ");
}

export async function sendAlertEmail(
  to: string,
  subject: string,
  itemName: string,
  daysRemaining: number,
  businessName: string
) {
  const urgencyColor = daysRemaining <= 7 ? '#DC2626' : daysRemaining <= 30 ? '#D97706' : '#2563EB';
  const html = `
    <div style="font-family: 'Inter', Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 40px 20px;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="font-size: 20px; color: #111827;">⚠️ Compliance Alert</h1>
      </div>
      <div style="background: #FFF; border: 1px solid #E5E7EB; border-left: 4px solid ${urgencyColor}; border-radius: 8px; padding: 20px; margin-bottom: 24px;">
        <h2 style="margin: 0 0 8px; font-size: 16px; color: #111827;">${itemName}</h2>
        <p style="margin: 0; color: #6B7280; font-size: 14px;">Business: ${businessName}</p>
        <p style="margin: 8px 0 0; font-size: 14px;"><strong style="color: ${urgencyColor};">${daysRemaining} days remaining</strong> until expiry</p>
      </div>
      <p style="color: #374151; font-size: 14px;">Log in to your RegularIQ dashboard to take action.</p>
      <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 32px 0;" />
      <p style="color: #9CA3AF; font-size: 12px; text-align: center;">RegularIQ — Compliance Management for Small Business</p>
    </div>
  `;
  return sendBrevoEmail(to, subject, html, "RegularIQ Alerts");
}

export async function sendTeamInviteEmail(
  to: string,
  inviteeName: string,
  businessName: string,
  role: string,
  otp: string
) {
  const html = `
    <div style="font-family: 'Inter', Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 40px 20px;">
      <h1 style="font-size: 20px; color: #111827; text-align: center;">Team Invitation</h1>
      <p style="color: #374151; font-size: 16px;">Hello ${inviteeName},</p>
      <p style="color: #374151; font-size: 16px;">You've been invited to join <strong>${businessName}</strong> as a <strong>${role}</strong>.</p>
      <p style="color: #374151; font-size: 16px;">Use the following code to set up your account password:</p>
      <div style="text-align: center; margin: 32px 0;">
        <div style="display: inline-block; background: #F3F4F6; border: 2px solid #E5E7EB; border-radius: 12px; padding: 16px 32px; letter-spacing: 8px; font-size: 32px; font-weight: 700; color: #111827;">${otp}</div>
      </div>
      <p style="color: #374151; font-size: 16px;">This code expires in 15 minutes. After setting your password, you'll be able to access the dashboard.</p>
      <div style="text-align: center; margin: 32px 0;">
        <a href="http://localhost:3000/set-password?email=${encodeURIComponent(to)}" style="display: inline-block; background: #2563EB; color: white; padding: 12px 32px; border-radius: 8px; text-decoration: none; font-weight: 600;">Set Up Password</a>
      </div>
      <hr style="border: none; border-top: 1px solid #E5E7EB; margin: 32px 0;" />
      <p style="color: #9CA3AF; font-size: 12px; text-align: center;">RegularIQ — Compliance Management for Small Business</p>
    </div>
  `;
  return sendBrevoEmail(to, `You've been invited to ${businessName} on RegularIQ`, html, "RegularIQ");
}