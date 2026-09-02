import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import inquiryRoutes from './routes/inquiryRoutes.js';
import './services/emailService.js'; // Trigger SMTP configuration check

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Configure trust proxy conditionally if deployed behind a reverse proxy (Render, Nginx, etc.)
if (process.env.TRUST_PROXY === 'true' || process.env.TRUST_PROXY === '1') {
  app.set('trust proxy', 1);
  console.log('Express trust proxy enabled (1 hop).');
}

// Enable CORS for frontend requests
const allowedOrigins = [
  'https://digital-wingss.netlify.app',
  'http://localhost:5173',
  'http://localhost:3000',
];

if (process.env.FRONTEND_URL) {
  allowedOrigins.push(process.env.FRONTEND_URL);
}

app.use(
  cors({
    origin: allowedOrigins,
    methods: ['GET', 'POST'],
    credentials: true,
  }),
);

app.use(express.json());

// Mount Inquiry Routes
app.use('/', inquiryRoutes);

// Simple health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', time: new Date() });
});

app.listen(PORT, () => {
  console.log(`\n==================================================`);
  console.log(`DigitalWings Backend Server running on port ${PORT}`);
  console.log(`--------------------------------------------------`);
  console.log(`Email Provider: Nodemailer (SMTP)`);
  console.log(`SMTP Host:      ${process.env.SMTP_HOST || 'Not configured'}`);
  console.log(`SMTP Port:      ${process.env.SMTP_PORT || '587'}`);
  console.log(`SMTP User:      ${process.env.SMTP_USER ? 'Configured' : 'Missing'}`);
  console.log(`Owner Email:    ${process.env.OWNER_EMAIL || 'Not configured'}`);
  console.log(`==================================================\n`);
});
