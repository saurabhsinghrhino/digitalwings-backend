import { Resend } from "resend";
import dotenv from "dotenv";

dotenv.config();

const apiKey = process.env.RESEND_API_KEY;
const fromEmail = process.env.RESEND_FROM_EMAIL;
const ownerEmail = process.env.OWNER_EMAIL;

// Perform safe Resend API Key diagnostics verification
if (!apiKey) {
  console.error("[RESEND] RESEND_API_KEY is missing");
} else {
  console.log("[RESEND] API key detected");
}

// Initialize Resend Client if real credentials are provided
const resend =
  apiKey && apiKey !== "re_your_local_test_key" ? new Resend(apiKey) : null;

if (!resend) {
  console.warn("\x1b[33m%s\x1b[0m", "--- EMAIL SERVICE DIAGNOSTIC ---");
  console.warn(
    "\x1b[33m%s\x1b[0m",
    "Warning: Resend is using mock local developer mode.",
  );
  console.warn(
    "\x1b[33m%s\x1b[0m",
    "Inquiry email deliveries will write mock logs to console.",
  );
  console.warn("\x1b[33m%s\x1b[0m", "--------------------------------");
}

/**
 * Dispatches an inquiry details notification to the business owner
 */
export const sendOwnerInquiryEmail = async ({
  name,
  email,
  phone,
  company,
  service,
  budget,
  message,
  html,
}) => {
  const to = ownerEmail || "officiallydigitalwings@gmail.com";
  const from = fromEmail || "DigitalWings <hello@yourverifieddomain.com>";

  if (!resend) {
    console.log("\x1b[36m%s\x1b[0m", "--- MOCK EMAIL TO OWNER ---");
    console.log(`To: ${to}`);
    console.log(`From: ${from}`);
    console.log(`Reply-To: ${email}`);
    console.log(`Subject: New Inquiry — ${service} | DigitalWings`);
    console.log("---------------------------");
    return { id: "mock_owner_id", success: true };
  }

  const { data, error } = await resend.emails.send({
    from,
    to,
    replyTo: email.trim(),
    subject: `New Inquiry — ${service} | DigitalWings`,
    html,
  });

  if (error) {
    throw new Error(`Resend Owner Email error: ${error.message}`);
  }

  return data;
};

/**
 * Dispatches an inquiry receipt auto-confirmation back to the client
 */
export const sendCustomerConfirmationEmail = async ({ name, email, html }) => {
  const from = fromEmail || "DigitalWings <hello@digitalwingss.com>";
  const replyTo = ownerEmail || "officiallydigitalwings@gmail.com";

  if (!resend) {
    console.log("\x1b[36m%s\x1b[0m", "--- MOCK EMAIL TO CUSTOMER ---");
    console.log(`To: ${email}`);
    console.log(`From: ${from}`);
    console.log(`Reply-To: ${replyTo}`);
    console.log(`Subject: We've Received Your Inquiry — DigitalWings`);
    console.log("------------------------------");
    return { id: "mock_customer_id", success: true };
  }

  const { data, error } = await resend.emails.send({
    from,
    to: email.trim(),
    replyTo,
    subject: "We've Received Your Inquiry — DigitalWings",
    html,
  });

  if (error) {
    throw new Error(`Resend Customer Email error: ${error.message}`);
  }

  return data;
};
