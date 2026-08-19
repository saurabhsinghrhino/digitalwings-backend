import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

dotenv.config();

// Load limits from environment variables with sensible production defaults
const maxLimit = parseInt(process.env.INQUIRY_RATE_LIMIT_MAX, 10) || 3;
const windowMsVal = parseInt(process.env.INQUIRY_RATE_LIMIT_WINDOW_MS, 10) || 3600000; // Default: 1 hour

const inquiryLimiter = rateLimit({
  windowMs: windowMsVal,
  max: maxLimit,
  standardHeaders: true, // Return standard RateLimit-* headers
  legacyHeaders: false,  // Disable older X-RateLimit-* headers
  
  // Clean implementation: do not count failed requests (validation errors status 400, server errors status 500, etc.)
  skipFailedRequests: true,

  // Custom responder for rate limit exceeded event
  handler: (req, res, next, options) => {
    // Explicitly compute and set Retry-After header if not already configured by the rate limiter core
    if (!res.getHeader('Retry-After') && req.rateLimit && req.rateLimit.resetTime) {
      const retryAfterSeconds = Math.ceil((req.rateLimit.resetTime.getTime() - Date.now()) / 1000);
      res.set('Retry-After', String(Math.max(0, retryAfterSeconds)));
    }

    res.status(options.statusCode).json({
      success: false,
      error: 'RATE_LIMIT_EXCEEDED',
      message: options.message,
    });
  },
  
  statusCode: 429,
  message: "You've reached the maximum number of inquiries allowed. Please try again later.",
});

export default inquiryLimiter;
