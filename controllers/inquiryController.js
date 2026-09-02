import { validationResult } from 'express-validator';
import {
  sendOwnerInquiryEmail,
  sendCustomerConfirmationEmail,
} from '../services/emailService.js';
import dotenv from 'dotenv';

dotenv.config();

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

  // Resolve client IP and Frontend URL redirects safely
  const safeIp = req.ip || 'N/A';
  const frontendUrl =
    process.env.FRONTEND_URL || 'https://digital-wingss.netlify.app';

  // Format submission date and time (Kolkata standard time)
  const now = new Date();
  const submittedDate = now.toLocaleDateString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const submittedTime = now.toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
  });

  let ownerEmailSuccess = false;
  let customerEmailSuccess = false;

  // 1. Dispatch notification email to Owner (Failure blocks response)
  try {
    await sendOwnerInquiryEmail({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      company: company ? company.trim() : 'N/A',
      service,
      budget,
      message: message.trim(),
      submittedDate,
      submittedTime,
      safeIp,
    });
    ownerEmailSuccess = true;
  } catch (err) {
    // Technical error logged on backend only
    console.error(`[EMAIL ERROR] Owner inquiry dispatch error: ${err.message}`);
  }

  // 2. If owner email fails, return HTTP 500 without exposing internal server/SMTP errors
  if (!ownerEmailSuccess) {
    return res.status(500).json({
      success: false,
      message: 'Unable to send your inquiry right now. Please try again later.',
    });
  }

  // 3. Dispatch receipt confirmation email to Customer (Failure logged without blocking primary inquiry)
  try {
    await sendCustomerConfirmationEmail({
      name: name.trim(),
      email: email.trim(),
      service,
      budget,
      message: message.trim(),
      submittedDate,
      submittedTime,
      frontendUrl,
    });
    customerEmailSuccess = true;
  } catch (err) {
    console.error(`[EMAIL ERROR] Customer confirmation dispatch error: ${err.message}`);
  }

  // 4. Return success response to the client
  return res.status(200).json({
    success: true,
    message:
      "Thank you for contacting DigitalWings. We've received your requirements and our team will get back to you shortly.",
    customerConfirmationSent: customerEmailSuccess,
  });
};
