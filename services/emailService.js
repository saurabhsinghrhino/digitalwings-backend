import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Sanitize header values to prevent email header injection (\r, \n)
 */
export const sanitizeHeader = (str) => {
  if (!str) return '';
  return String(str).replace(/[\r\n]+/g, ' ').trim();
};

/**
 * Helper to escape HTML characters and prevent HTML/XSS injection in emails
 */
export const escapeHtml = (text) => {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

const smtpPort = Number(process.env.SMTP_PORT) || 587;
const isSecure = process.env.SMTP_SECURE === 'true' || smtpPort === 465;

// Initialize Nodemailer SMTP Transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: smtpPort,
  secure: isSecure,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  pool: true,
  maxConnections: 5,
  maxMessages: 100,
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 20000,
});

// Safe startup SMTP verification mechanism (non-blocking)
if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
  console.log('[EMAIL] SMTP configuration detected');
  transporter.verify((error) => {
    if (error) {
      console.warn(`[EMAIL] SMTP verification failed: ${error.message}`);
    } else {
      console.log('[EMAIL] SMTP connection verified');
    }
  });
} else {
  console.warn('[EMAIL] SMTP configuration incomplete. Please configure SMTP_HOST, SMTP_USER, and SMTP_PASS.');
}

/**
 * Generates responsive HTML email template for the business owner
 */
const generateOwnerEmailHtml = ({
  name,
  email,
  phone,
  company,
  service,
  budget,
  message,
  submittedDate,
  submittedTime,
  safeIp,
}) => {
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safePhone = escapeHtml(phone);
  const safeCompany = escapeHtml(company);
  const safeService = escapeHtml(service);
  const safeBudget = escapeHtml(budget);
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br />');

  return `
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
            <p style="color: #0EA5E9; font-size: 11px; font-weight: 800; letter-spacing: 1.5px; text-transform: uppercase; margin: 5px 0 0 0;">New Project Inquiry</p>
          </div>
          <!-- Content -->
          <div style="padding: 30px;">
            <p style="font-size: 14px; line-height: 1.5; color: #475569; margin-bottom: 20px;">
              A new customer inquiry has been submitted through the DigitalWings website.
            </p>
            <h2 style="font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #0A192F; margin-bottom: 12px; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px;">Customer Information</h2>
            
            <!-- CRM details formatted in a responsive HTML table with inline styles -->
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

            <h2 style="font-size: 13px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #0A192F; margin-bottom: 12px; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px;">Project Details / Message</h2>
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
};

/**
 * Generates responsive HTML email template for the customer confirmation
 */
const generateCustomerEmailHtml = ({
  name,
  service,
  budget,
  message,
  submittedDate,
  submittedTime,
  frontendUrl,
}) => {
  const safeName = escapeHtml(name);
  const safeService = escapeHtml(service);
  const safeBudget = escapeHtml(budget);
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br />');
  const nowYear = new Date().getFullYear();

  return `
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
            <p>We've successfully received your project inquiry and our solutions team will review your requirements. We will get back to you shortly to discuss your project roadmap.</p>
            
            <h3 style="font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px; color: #0A192F; margin-top: 25px; margin-bottom: 10px; border-bottom: 1px solid #f1f5f9; padding-bottom: 5px;">Inquiry Summary</h3>
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px;">
              <tr>
                <td style="padding: 8px 0; font-weight: bold; color: #475569; width: 30%; border-bottom: 1px solid #f8fafc;">Service</td>
                <td style="padding: 8px 0; color: #0EA5E9; border-bottom: 1px solid #f8fafc; font-weight: bold;">${safeService}</td>
              </tr>
              <tr>
                <td style="padding: 8px 0; font-weight: bold; color: #475569; border-bottom: 1px solid #f8fafc;">Budget Range</td>
                <td style="padding: 8px 0; color: #334155; border-bottom: 1px solid #f8fafc;">${safeBudget}</td>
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
            &copy; ${nowYear} DigitalWings. Noida, UP, India.
          </div>
        </div>
      </body>
    </html>
  `;
};

/**
 * Dispatches an inquiry details notification to the business owner via Nodemailer SMTP
 */
export const sendOwnerInquiryEmail = async ({
  name,
  email,
  phone,
  company,
  service,
  budget,
  message,
  submittedDate,
  submittedTime,
  safeIp,
}) => {
  const to = process.env.OWNER_EMAIL || 'officiallydigitalwings@gmail.com';
  const from = `"DigitalWings" <${process.env.SMTP_USER || 'no-reply@digitalwings.com'}>`;
  const sanitizedEmail = sanitizeHeader(email);
  const sanitizedService = sanitizeHeader(service);

  const html = generateOwnerEmailHtml({
    name,
    email: sanitizedEmail,
    phone,
    company,
    service: sanitizedService,
    budget,
    message,
    submittedDate,
    submittedTime,
    safeIp,
  });

  const text = `
DIGITALWINGS - NEW PROJECT INQUIRY

Customer Information:
Name: ${name}
Email: ${sanitizedEmail}
Phone: ${phone}
Company: ${company || 'N/A'}
Service: ${sanitizedService}
Budget: ${budget}
Submitted: ${submittedDate}, ${submittedTime}
IP Address: ${safeIp}

Message:
${message}
  `.trim();

  console.log('[EMAIL] Sending owner inquiry...');

  try {
    const info = await transporter.sendMail({
      from,
      to,
      replyTo: sanitizedEmail,
      subject: `New Inquiry — ${sanitizedService} | DigitalWings`,
      html,
      text,
    });
    console.log('[EMAIL] Owner inquiry sent successfully');
    return info;
  } catch (error) {
    console.error(`[EMAIL ERROR] Owner inquiry failed: ${error.message}`);
    throw error;
  }
};

/**
 * Dispatches an inquiry receipt auto-confirmation back to the client via Nodemailer SMTP
 */
export const sendCustomerConfirmationEmail = async ({
  name,
  email,
  service,
  budget,
  message,
  submittedDate,
  submittedTime,
  frontendUrl,
}) => {
  const from = `"DigitalWings" <${process.env.SMTP_USER || 'no-reply@digitalwings.com'}>`;
  const replyTo = process.env.OWNER_EMAIL || 'officiallydigitalwings@gmail.com';
  const sanitizedEmail = sanitizeHeader(email);
  const sanitizedService = sanitizeHeader(service);

  const html = generateCustomerEmailHtml({
    name,
    email: sanitizedEmail,
    service: sanitizedService,
    budget,
    message,
    submittedDate,
    submittedTime,
    frontendUrl,
  });

  const text = `
Hi ${name},

Thank you for contacting DigitalWings.

We've successfully received your project inquiry and our solutions team will review your requirements. We will get back to you shortly to discuss your project roadmap.

Inquiry Summary:
Service: ${sanitizedService}
Budget: ${budget}
Submitted: ${submittedDate}, ${submittedTime}

Your Message:
${message}

Regards,
DigitalWings Team
  `.trim();

  console.log('[EMAIL] Sending customer confirmation...');

  try {
    const info = await transporter.sendMail({
      from,
      to: sanitizedEmail,
      replyTo,
      subject: "We've Received Your Inquiry — DigitalWings",
      html,
      text,
    });
    console.log('[EMAIL] Customer confirmation sent successfully');
    return info;
  } catch (error) {
    console.error(`[EMAIL ERROR] Customer confirmation failed: ${error.message}`);
    throw error;
  }
};

export default transporter;
