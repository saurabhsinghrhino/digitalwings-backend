import { validationResult } from "express-validator";
import {
  sendOwnerInquiryEmail,
  sendCustomerConfirmationEmail,
} from "../services/emailService.js";
import dotenv from "dotenv";

dotenv.config();

// Helper to escape HTML characters and prevent HTML/XSS injection in emails
const escapeHtml = (text) => {
  if (!text) return "";
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

export const submitInquiry = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // Return the first validation error message in a clean response format
    const firstError = errors.array()[0];
    return res.status(400).json({
      success: false,
      message: firstError.msg,
      errors: errors
        .array()
        .map((err) => ({ field: err.path, message: err.msg })),
    });
  }

  const { name, email, phone, company, service, budget, message } = req.body;

  // Escape inputs for safe HTML insertion
  const safeName = escapeHtml(name.trim());
  const safeEmail = escapeHtml(email.trim());
  const safePhone = escapeHtml(phone.trim());
  const safeCompany = company ? escapeHtml(company.trim()) : "N/A";
  const safeService = escapeHtml(service);
  const safeBudget = escapeHtml(budget);
  const safeMessage = escapeHtml(message.trim()).replace(/\n/g, "<br />");

  // Resolve client IP and Frontend URL redirects safely
  const safeIp = req.ip || "N/A";
  const frontendUrl = process.env.FRONTEND_URL || "localhost:5173";

  // Format submission date and time (Kolkata standard time)
  const now = new Date();
  const submittedDate = now.toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const submittedTime = now.toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
  });

  const ownerEmail =
    process.env.OWNER_EMAIL || "officiallydigitalwings@gmail.com";

  // 1. Compile HTML template for the Agency Owner Notification (Clean responsive HTML table)
  const ownerHtmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>New Customer Inquiry</title>
      </head>
      <body style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #ffffff; color: #0f172a; margin: 0; padding: 20px; -webkit-font-smoothing: antialiased;">
        <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
          <!-- Header -->
          <div style="background-color: #0A192F; padding: 30px; text-align: center; border-bottom: 3px solid #0EA5E9;">
            <h1 style="color: #ffffff; font-size: 20px; font-weight: 800; letter-spacing: 2px; margin: 0; text-transform: uppercase;">DigitalWings</h1>
            <p style="color: #0EA5E9; font-size: 11px; font-weight: 800; letter-spacing: 1.5px; text-transform: uppercase; margin: 5px 0 0 0;">New Customer Inquiry</p>
          </div>
          <!-- Content -->
          <div style="padding: 30px;">
            <p style="font-size: 14px; line-height: 1.5; color: #475569; margin-bottom: 20px;">
              A new customer inquiry has been submitted through the DigitalWings website.
            </p>
            <h2 style="font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #0A192F; margin-bottom: 12px; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px;">Customer Information</h2>
            
            <!-- CRM details formatted in a real HTML table with inline styles -->
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 25px; font-size: 14px; border: 1px solid #e2e8f0;">
              <tr>
                <td style="padding: 10px 12px; border: 1px solid #e2e8f0; font-weight: bold; color: #475569; width: 35%; background-color: #f8fafc;">Name</td>
                <td style="padding: 10px 12px; border: 1px solid #e2e8f0; color: #0f172a;">${safeName}</td>
              </tr>
              <tr>
                <td style="padding: 10px 12px; border: 1px solid #e2e8f0; font-weight: bold; color: #475569; background-color: #f8fafc;">Email</td>
                <td style="padding: 10px 12px; border: 1px solid #e2e8f0; color: #0f172a;">${safeEmail}</td>
              </tr>
              <tr>
                <td style="padding: 10px 12px; border: 1px solid #e2e8f0; font-weight: bold; color: #475569; background-color: #f8fafc;">Phone</td>
                <td style="padding: 10px 12px; border: 1px solid #e2e8f0; color: #0f172a;">${safePhone}</td>
              </tr>
              <tr>
                <td style="padding: 10px 12px; border: 1px solid #e2e8f0; font-weight: bold; color: #475569; background-color: #f8fafc;">Company</td>
                <td style="padding: 10px 12px; border: 1px solid #e2e8f0; color: #0f172a;">${safeCompany}</td>
              </tr>
              <tr>
                <td style="padding: 10px 12px; border: 1px solid #e2e8f0; font-weight: bold; color: #475569; background-color: #f8fafc;">Service</td>
                <td style="padding: 10px 12px; border: 1px solid #e2e8f0; color: #0EA5E9; font-weight: bold;">${safeService}</td>
              </tr>
              <tr>
                <td style="padding: 10px 12px; border: 1px solid #e2e8f0; font-weight: bold; color: #475569; background-color: #f8fafc;">Budget</td>
                <td style="padding: 10px 12px; border: 1px solid #e2e8f0; color: #0f172a;">${safeBudget}</td>
              </tr>
              <tr>
                <td style="padding: 10px 12px; border: 1px solid #e2e8f0; font-weight: bold; color: #475569; background-color: #f8fafc;">Submitted</td>
                <td style="padding: 10px 12px; border: 1px solid #e2e8f0; color: #0f172a;">${submittedDate}, ${submittedTime}</td>
              </tr>
              <tr>
                <td style="padding: 10px 12px; border: 1px solid #e2e8f0; font-weight: bold; color: #475569; background-color: #f8fafc;">IP Address</td>
                <td style="padding: 10px 12px; border: 1px solid #e2e8f0; color: #0f172a; font-family: monospace; font-size: 12px;">${safeIp}</td>
              </tr>
            </table>

            <h2 style="font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #0A192F; margin-bottom: 12px; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px;">Customer Message</h2>
            <div style="background-color: #F0F9FF; border-left: 4px solid #0EA5E9; padding: 15px 20px; font-size: 14px; line-height: 1.6; color: #1e293b;">
              ${safeMessage}
            </div>
            
            <!-- Call To Action: Reply directly to customer -->
            <div style="margin-top: 30px; text-align: center;">
              <a href="mailto:${safeEmail}" style="display: inline-block; padding: 12px 24px; background-color: #0A192F; color: #ffffff; text-decoration: none; font-size: 13px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Reply to Customer</a>
            </div>
          </div>
          <div style="background-color: #f8fafc; padding: 20px; text-align: center; font-size: 11px; color: #94a3b8; border-top: 1px solid #e2e8f0;">
            Submitted through the DigitalWings website.
          </div>
        </div>
      </body>
    </html>
  `;

  // 2. Compile HTML template for the Customer Auto-Confirmation (Branded HTML)
  const customerHtmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Inquiry Received</title>
      </head>
      <body style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #ffffff; color: #0f172a; margin: 0; padding: 20px; -webkit-font-smoothing: antialiased;">
        <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0;">
          <!-- Header -->
          <div style="background-color: #0A192F; padding: 25px; text-align: center;">
            <h1 style="color: #ffffff; font-size: 18px; font-weight: 800; letter-spacing: 2px; margin: 0; text-transform: uppercase;">DigitalWings</h1>
          </div>
          <!-- Content -->
          <div style="padding: 40px; line-height: 1.6; font-size: 14px; color: #334155;">
            <div style="font-weight: bold; font-size: 16px; color: #0f172a; margin-bottom: 15px;">Hi ${safeName},</div>
            <p>Thank you for contacting DigitalWings.</p>
            <p>We've successfully received your inquiry and our team will review your requirements. Someone from our solutions team will contact you shortly to discuss your project roadmap.</p>
            
            <h3 style="font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #0A192F; margin-top: 25px; margin-bottom: 10px; border-bottom: 1px solid #f1f5f9; padding-bottom: 5px;">Inquiry Summary</h3>
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px;">
              <tr>
                <td style="padding: 8px 0; font-weight: bold; color: #475569; width: 30%; border-bottom: 1px solid #f8fafc;">Service</td>
                <td style="padding: 8px 0; color: #0EA5E9; border-bottom: 1px solid #f8fafc; font-weight: bold;">${safeService}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; font-weight: bold; color: #475569; border-bottom: 1px solid #f8fafc;">Submitted</td>
                <td style="padding: 8px 0; color: #334155; border-bottom: 1px solid #f8fafc;">${submittedDate}, ${submittedTime}</td>
              </tr>
            </table>
            
            <div style="font-weight: bold; color: #475569; font-size: 13px; margin-bottom: 6px;">Your Message:</div>
            <div style="background-color: #f8fafc; border-left: 3px solid #cbd5e1; padding: 12px 15px; font-size: 13px; color: #475569; font-style: italic;">
              ${safeMessage}
            </div>

            <!-- Call To Action: Link to actual production website URL -->
            <div style="margin-top: 30px; text-align: center;">
              <a href="${frontendUrl}" style="display: inline-block; padding: 12px 24px; background-color: #0A192F; color: #ffffff; text-decoration: none; font-size: 12px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">Visit DigitalWings</a>
            </div>
            
            <div style="margin-top: 40px; border-top: 1px solid #f1f5f9; padding-top: 15px; font-size: 13px;">
              Regards,<br>
              <strong>DigitalWings Team</strong>
            </div>
          </div>
          <!-- Footer -->
          <div style="background-color: #0A192F; padding: 15px; text-align: center; font-size: 10px; color: #64748b;">
            &copy; ${now.getFullYear()} DigitalWings. Noida, UP, India.
          </div>
        </div>
      </body>
    </html>
  `;

  let ownerEmailSuccess = false;
  let customerEmailSuccess = false;
  let ownerErrorMsg = "";
  let customerErrorMsg = "";

  // 1. Dispatch core notification email to Owner (Failure blocks response)
  try {
    console.log("[RESEND] Sending owner inquiry email...");
    const ownerData = await sendOwnerInquiryEmail({
      name: safeName,
      email: safeEmail,
      phone: safePhone,
      company: safeCompany,
      service: safeService,
      budget: safeBudget,
      message,
      html: ownerHtmlContent,
    });
    console.log(`[RESEND] Owner email accepted. ID: ${ownerData.id}`);
    ownerEmailSuccess = true;
  } catch (err) {
    ownerErrorMsg = err.message;
    console.error(`[RESEND ERROR] Owner notification failed: ${err.message}`);
  }

  // 2. Dispatch receipt confirmation email to Customer (Failure logged but doesn't block client response)
  if (ownerEmailSuccess) {
    try {
      console.log("[RESEND] Sending customer confirmation...");
      const customerData = await sendCustomerConfirmationEmail({
        name: safeName,
        email: safeEmail,
        html: customerHtmlContent,
      });
      console.log(`[RESEND] Customer email accepted. ID: ${customerData.id}`);
      customerEmailSuccess = true;
    } catch (err) {
      customerErrorMsg = err.message;
      console.error(
        `[RESEND ERROR] Customer confirmation failed: ${err.message}`,
      );
    }
  }

  // Determine API status response based on execution results
  if (!ownerEmailSuccess) {
    // Return appropriate server error if Resend request failed completely to notify the owner
    return res.status(500).json({
      success: false,
      error: "EMAIL_DELIVERY_FAILED",
      message:
        "We couldn't send your inquiry right now. Please try again later.",
      details: ownerErrorMsg,
    });
  }

  // Return success response to the client
  return res.status(200).json({
    success: true,
    message:
      "Thank you for contacting DigitalWings. We've received your requirements and our team will get back to you shortly.",
    customerConfirmationSent: customerEmailSuccess,
    customerConfirmationError: customerErrorMsg || null,
  });
};
