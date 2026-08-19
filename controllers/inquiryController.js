import { validationResult } from "express-validator";
import transporter from "../config/mail.js";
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

  const ownerEmail =
    process.env.OWNER_EMAIL || "officiallydigitalwings@gmail.com";
  const senderEmail =
    process.env.SMTP_USER || "officiallydigitalwings@gmail.com";

  // 1. Compile HTML template for the Agency Owner Notification
  const ownerHtmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #0f172a; margin: 0; padding: 40px 20px; }
          .container { max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
          .header { background-color: #0A192F; padding: 30px; text-align: center; border-bottom: 3px solid #0EA5E9; }
          .header h1 { color: #ffffff; font-size: 20px; font-weight: 800; letter-spacing: 2px; margin: 0; text-transform: uppercase; }
          .content { padding: 40px; }
          .section-title { font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 1.5px; color: #0EA5E9; margin-bottom: 20px; border-bottom: 1px solid #f1f5f9; padding-bottom: 8px; }
          .info-grid { display: table; width: 100%; margin-bottom: 30px; }
          .info-row { display: table-row; }
          .info-label { display: table-cell; font-weight: bold; color: #475569; width: 35%; padding: 10px 0; border-bottom: 1px solid #f8fafc; font-size: 14px; }
          .info-val { display: table-cell; color: #0f172a; padding: 10px 0; border-bottom: 1px solid #f8fafc; font-size: 14px; }
          .message-box { background-color: #F0F9FF; border-left: 4px solid #0EA5E9; padding: 20px; font-size: 14px; line-height: 1.6; color: #1e293b; margin-top: 10px; }
          .footer { background-color: #f8fafc; padding: 20px; text-align: center; font-size: 11px; color: #94a3b8; border-top: 1px solid #e2e8f0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>DigitalWings</h1>
          </div>
          <div class="content">
            <div class="section-title">New Inquiry Notification</div>
            <div class="info-grid">
              <div class="info-row">
                <div class="info-label">Customer Name</div>
                <div class="info-val">${safeName}</div>
              </div>
              <div class="info-row">
                <div class="info-label">Email Address</div>
                <div class="info-val">${safeEmail}</div>
              </div>
              <div class="info-row">
                <div class="info-label">Phone Number</div>
                <div class="info-val">${safePhone}</div>
              </div>
              <div class="info-row">
                <div class="info-label">Company Name</div>
                <div class="info-val">${safeCompany}</div>
              </div>
              <div class="info-row">
                <div class="info-label">Requested Service</div>
                <div class="info-val" style="font-weight: bold; color: #0EA5E9;">${safeService}</div>
              </div>
              <div class="info-row">
                <div class="info-label">Project Budget</div>
                <div class="info-val">${safeBudget}</div>
              </div>
            </div>
            
            <div class="section-title">Project Requirements</div>
            <div class="message-box">
              ${safeMessage}
            </div>
          </div>
          <div class="footer">
            Sent securely via DigitalWings Inquiries Module &middot; Noida Studio HQ
          </div>
        </div>
      </body>
    </html>
  `;

  // 2. Compile HTML template for the Customer Auto-Confirmation
  const customerHtmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #0f172a; margin: 0; padding: 40px 20px; }
          .container { max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; }
          .header { background-color: #0A192F; padding: 25px; text-align: center; }
          .header h1 { color: #ffffff; font-size: 18px; font-weight: 800; letter-spacing: 2px; margin: 0; text-transform: uppercase; }
          .content { padding: 40px; line-height: 1.6; font-size: 14px; color: #334155; }
          .salutation { font-weight: bold; font-size: 16px; color: #0f172a; margin-bottom: 15px; }
          .cta-box { margin: 30px 0; background: #f8fafc; padding: 20px; border: 1px dashed #cbd5e1; font-size: 13px; }
          .sign-off { margin-top: 30px; border-t: 1px solid #f1f5f9; padding-top: 15px; font-size: 13px; }
          .footer { background-color: #0A192F; padding: 15px; text-align: center; font-size: 10px; color: #64748b; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>DigitalWings</h1>
          </div>
          <div class="content">
            <div class="salutation">Hi ${safeName},</div>
            <p>Thank you for reaching out to DigitalWings.</p>
            <p>We have successfully received your inquiry for <strong>${safeService}</strong>. Our solutions team is currently analyzing your project details and requirements. We will draft an initial roadmap and get back to you shortly.</p>
            
            <div class="cta-box">
              <strong>Your Selected Budget:</strong> ${safeBudget}<br />
              <strong>We will review your requirements:</strong><br />
              <em>"${message.length > 80 ? message.trim().substring(0, 80) + "..." : message.trim()}"</em>
            </div>
            
            <p>If you have any supplementary documents, feel free to reply directly to this email.</p>
            
            <div class="sign-off">
              Best regards,<br />
              <strong>Team DigitalWings</strong>
            </div>
          </div>
          <div class="footer">
            &copy; ${new Date().getFullYear()} DigitalWings. Noida, UP, India.
          </div>
        </div>
      </body>
    </html>
  `;

  try {
    // Dispatch core inquiry notification to the Owner
    await transporter.sendMail({
      from: `"DigitalWings Inquiries" <${senderEmail}>`,
      to: ownerEmail,
      replyTo: email.trim(), // Allows owner to directly reply to customer email
      subject: `New Inquiry — ${safeService} | DigitalWings`,
      html: ownerHtmlContent,
    });

    console.log(
      `[EMAIL SUCCESS] Inquiry sent successfully to owner inbox: ${ownerEmail}`,
    );

    // Asynchronously dispatch confirmation back to customer in a non-blocking try/catch
    try {
      await transporter.sendMail({
        from: `"DigitalWings" <${senderEmail}>`,
        to: email.trim(),
        subject: `We've Received Your Inquiry — DigitalWings`,
        html: customerHtmlContent,
      });
      console.log(
        `[EMAIL SUCCESS] Auto-confirmation dispatched to client: ${email}`,
      );
    } catch (custError) {
      // Log warning but DO NOT fail primary API flow if customer auto-reply fails
      console.warn(
        `[EMAIL WARNING] Customer confirmation failed: ${custError.message}`,
      );
    }

    return res.status(200).json({
      success: true,
      message:
        "Thank you for contacting DigitalWings. We've received your requirements and our team will get back to you shortly.",
    });
  } catch (error) {
    console.error(
      "[EMAIL ERROR] Nodemailer failed to dispatch owner notification:",
      error,
    );

    // Return a safe generic error response to client, hiding internal stack traces
    return res.status(500).json({
      success: false,
      message:
        "We couldn't send your inquiry right now. Please try again or contact us directly on WhatsApp.",
    });
  }
};
