import express from 'express';
import { authenticateToken, authorizeRole } from '../../middleware/auth.middleware.js';
import { submitCitizenReview } from './verification.controller.js';

const router = express.Router();

// Citizen verifies and rates resolution (1-5 stars)
router.post('/:id/review', authenticateToken, authorizeRole(['Citizen']), submitCitizenReview);

export default router;
