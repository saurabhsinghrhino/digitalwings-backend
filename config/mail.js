import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const smtpHost = process.env.SMTP_HOST;
const smtpPort = parseInt(process.env.SMTP_PORT) || 465;
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;

// Determine secure connection option based on SMTP port
// Port 465 is standard secure SMTP, other ports (like 587 or 2525) use STARTTLS (non-secure connection upgrade)
const isSecure = smtpPort === 465;

const transporter = nodemailer.createTransport({
  host: smtpHost,
  port: smtpPort,
  secure: isSecure,
  family: 4,
  auth: {
    user: smtpUser,
    pass: smtpPass,
  },
  // Set reasonable connection timeouts (5 seconds) to prevent server hangs
  connectionTimeout: 5000,
  greetingTimeout: 5000,
  socketTimeout: 5000,
});

// Run non-blocking SMTP diagnostic checks at startup
if (smtpUser && smtpUser !== "mock_user") {
  transporter.verify((error) => {
    if (error) {
      console.warn("\x1b[33m%s\x1b[0m", "--- EMAIL SYSTEM DIAGNOSTIC ---");
      console.warn(
        "\x1b[33m%s\x1b[0m",
        `Warning: Nodemailer failed to verify SMTP settings: ${error.message}`,
      );
      console.warn(
        "\x1b[33m%s\x1b[0m",
        "Emails cannot be sent. Verify credentials in server/.env.",
      );
      console.warn("\x1b[33m%s\x1b[0m", "--------------------------------");
    } else {
      console.log(
        "Email transporter connection verified. Ready to send inquiries.",
      );
    }
  });
} else {
  console.log(
    "\x1b[36m%s\x1b[0m",
    "Notice: Email transporter is currently using fallback placeholder credentials.",
  );
}

export default transporter;
