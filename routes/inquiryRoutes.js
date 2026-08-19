import express from 'express';
import { body } from 'express-validator';
import { submitInquiry } from '../controllers/inquiryController.js';
import inquiryLimiter from '../config/inquiryLimiter.js';

const router = express.Router();

// Define validation criteria for customer inquiries
const validateInquiry = [
  body('name')
    .trim()
    .notEmpty().withMessage('Please provide your name.')
    .isLength({ min: 2 }).withMessage('Name must be at least 2 characters long.')
    .isLength({ max: 100 }).withMessage('Name cannot exceed 100 characters.'),
  
  body('email')
    .trim()
    .notEmpty().withMessage('Please provide your email address.')
    .isEmail().withMessage('Please provide a valid email address.')
    .isLength({ max: 150 }).withMessage('Email address cannot exceed 150 characters.'),
  
  body('phone')
    .trim()
    .notEmpty().withMessage('Please provide your phone number.')
    .matches(/^[\d\s\-\+\(\)]+$/).withMessage('Please provide a valid phone number.')
    .isLength({ max: 25 }).withMessage('Phone number cannot exceed 25 characters.'),
  
  body('service')
    .trim()
    .notEmpty().withMessage('Please select the service required.'),
  
  body('budget')
    .trim()
    .notEmpty().withMessage('Please select your project budget range.'),
  
  body('message')
    .trim()
    .notEmpty().withMessage('Please describe your project details and requirements.')
    .isLength({ min: 10 }).withMessage('Project details must be at least 10 characters long.')
    .isLength({ max: 3000 }).withMessage('Project details cannot exceed 3000 characters.')
];

// Mount inquiry handler
router.post('/api/inquiries', inquiryLimiter, validateInquiry, submitInquiry);

export default router;
