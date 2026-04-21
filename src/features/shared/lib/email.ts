import nodemailer from "nodemailer";

let transporter: nodemailer.Transporter | null = null;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: parseInt(process.env.SMTP_PORT || "587"),
      secure: process.env.SMTP_SECURE === "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return transporter;
}

export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail({ to, subject, html, text }: SendEmailOptions) {
  try {
    const transport = getTransporter();
    await transport.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      html,
      text: text || html.replace(/<[^>]*>/g, ""),
    });
    return { success: true };
  } catch (error) {
    console.error("[Email] Failed to send email:", error);
    return { success: false, error };
  }
}

export function getEmailVerificationTemplate(otp: string, type: "email" | "email_change" | "reactivation" | "forgot_password") {
  const isChange = type === "email_change";
  const isReactivation = type === "reactivation";
  const isForgotPassword = type === "forgot_password";
  
  let title = "Verify Your Email Address";
  let message = "Enter the code below to verify your email address.";
  
  if (isChange) {
    title = "Verify Your New Email Address";
    message = "You requested to change your email address. Enter the code below to confirm the change.";
  } else if (isReactivation) {
    title = "Reactivate Your Account";
    message = "You requested to reactivate your account. Enter the code below to confirm.";
  } else if (isForgotPassword) {
    title = "Reset Your Password";
    message = "You requested to reset your password. Enter the code below to continue.";
  }

  let subject = "Verify Your Email - JNPK";
  if (isChange) subject = "Verify Your New Email - JNPK";
  else if (isReactivation) subject = "Reactivate Your Account - JNPK";
  else if (isForgotPassword) subject = "Reset Your Password - JNPK";

  return {
    subject,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f5f5f5;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 40px 0;">
      <tr>
        <td align="center">
          <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 480px; background-color: #ffffff; border-radius: 8px; overflow: hidden;">
            <tr>
              <td style="background-color: #2563eb; padding: 24px; text-align: center;">
                <h1 style="color: #ffffff; margin: 0; font-size: 24px;">JNPK</h1>
              </td>
            </tr>
            <tr>
              <td style="padding: 32px 24px;">
                <h2 style="color: #1f2937; margin: 0 0 16px 0; font-size: 20px;">${title}</h2>
                <p style="color: #6b7280; margin: 0 0 24px 0; font-size: 16px; line-height: 1.5;">${message}</p>
                <div style="background-color: #f3f4f6; border-radius: 8px; padding: 16px; text-align: center; margin-bottom: 24px;">
                  <span style="font-size: 32px; letter-spacing: 8px; font-weight: 600; color: #2563eb;">${otp}</span>
                </div>
                <p style="color: #9ca3af; font-size: 14px; margin: 0;">This code expires in 15 minutes.</p>
              </td>
            </tr>
            <tr>
              <td style="background-color: #f9fafb; padding: 16px 24px; text-align: center;">
                <p style="color: #9ca3af; font-size: 12px; margin: 0;">If you didn't request this, please ignore this email.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
</body>
</html>
`,
  };
}

export function getPhoneVerificationTemplate(otp: string, type: "phone" | "phone_change") {
  const isChange = type === "phone_change";
  const title = isChange
    ? "Verify Your New Phone Number"
    : "Verify Your Phone Number";
  const message = isChange
    ? "You requested to change your phone number. Enter the code below to confirm the change."
    : "Enter the code below to verify your phone number.";

  return {
    subject: isChange ? "Verify Your New Phone - JNPK" : "Verify Your Phone - JNPK",
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f5f5f5;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 40px 0;">
      <tr>
        <td align="center">
          <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 480px; background-color: #ffffff; border-radius: 8px; overflow: hidden;">
            <tr>
              <td style="background-color: #2563eb; padding: 24px; text-align: center;">
                <h1 style="color: #ffffff; margin: 0; font-size: 24px;">JNPK</h1>
              </td>
            </tr>
            <tr>
              <td style="padding: 32px 24px;">
                <h2 style="color: #1f2937; margin: 0 0 16px 0; font-size: 20px;">${title}</h2>
                <p style="color: #6b7280; margin: 0 0 24px 0; font-size: 16px; line-height: 1.5;">${message}</p>
                <div style="background-color: #f3f4f6; border-radius: 8px; padding: 16px; text-align: center; margin-bottom: 24px;">
                  <span style="font-size: 32px; letter-spacing: 8px; font-weight: 600; color: #2563eb;">${otp}</span>
                </div>
                <p style="color: #9ca3af; font-size: 14px; margin: 0;">This code expires in 15 minutes.</p>
              </td>
            </tr>
            <tr>
              <td style="background-color: #f9fafb; padding: 16px 24px; text-align: center;">
                <p style="color: #9ca3af; font-size: 12px; margin: 0;">If you didn't request this, please ignore this email.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
</body>
</html>
`,
  };
}

export function getPasswordChangeNotificationTemplate() {
  return {
    subject: "Your password has been changed - JNPK",
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Password Changed</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f5f5f5;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 40px 0;">
      <tr>
        <td align="center">
          <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 480px; background-color: #ffffff; border-radius: 8px; overflow: hidden;">
            <tr>
              <td style="background-color: #dc2626; padding: 24px; text-align: center;">
                <h1 style="color: #ffffff; margin: 0; font-size: 24px;">JNPK</h1>
              </td>
            </tr>
            <tr>
              <td style="padding: 32px 24px;">
                <h2 style="color: #1f2937; margin: 0 0 16px 0; font-size: 20px;">Password Changed</h2>
                <p style="color: #6b7280; margin: 0 0 24px 0; font-size: 16px; line-height: 1.5;">
                  Your password has been changed successfully. If you didn't make this change, please contact support immediately.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
</body>
</html>
`,
  };
}

export function getEmailChangeNotificationTemplate(oldEmail: string, newEmail: string) {
  return {
    subject: "Your email has been changed - JNPK",
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Email Changed</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f5f5f5;">
    <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; padding: 40px 0;">
      <tr>
        <td align="center">
          <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 480px; background-color: #ffffff; border-radius: 8px; overflow: hidden;">
            <tr>
              <td style="background-color: #dc2626; padding: 24px; text-align: center;">
                <h1 style="color: #ffffff; margin: 0; font-size: 24px;">JNPK</h1>
              </td>
            </tr>
            <tr>
              <td style="padding: 32px 24px;">
                <h2 style="color: #1f2937; margin: 0 0 16px 0; font-size: 20px;">Email Address Changed</h2>
                <p style="color: #6b7280; margin: 0 0 24px 0; font-size: 16px; line-height: 1.5;">
                  Your email address has been changed from <strong>${oldEmail}</strong> to <strong>${newEmail}</strong>.
                </p>
                <p style="color: #9ca3af; font-size: 14px; margin: 0;">If you didn't make this change, please contact support immediately.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
</body>
</html>
`,
  };
}

/* ================= SMS ================= */

import twilio from "twilio";

let twilioClient: twilio.Twilio | null = null;

function getTwilioClient() {
  if (!twilioClient && process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    twilioClient = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
  }
  return twilioClient;
}

export interface SendSmsOptions {
  to: string;
  message: string;
}

export async function sendSms({ to, message }: SendSmsOptions) {
  const client = getTwilioClient();
  if (!client) {
    console.log("[SMS] Twilio not configured, skipping SMS");
    return { success: false, error: "SMS not configured" };
  }

  console.log("[SMS] Calling Twilio to:", to, "from:", process.env.TWILIO_PHONE_NUMBER);

  try {
    await client.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: to,
    });
    console.log("[SMS] Success!");
    return { success: true };
  } catch (error: any) {
    console.error("[SMS] Failed:", error.message || error);
    // Log for testing - in production you won't see this
    console.log("=== OTP DEBUG ===");
    console.log("To:", to);
    console.log("Code:", message.match(/\d{6}/)?.[0] || "N/A");
    console.log("================");
    return { success: false, error: error.message || error };
  }
}

export function getSmsVerificationTemplate(otp: string, type: "phone" | "phone_change") {
  const isChange = type === "phone_change";
  const title = isChange ? "New Phone Verification" : "Phone Verification";
  
  return {
    message: `JNPK: ${title}. Your verification code is ${otp}. This code expires in 15 minutes.`,
  };
}