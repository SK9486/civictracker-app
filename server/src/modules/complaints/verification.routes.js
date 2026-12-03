import express from 'express';
import { authenticateToken, authorizeRole } from '../../middleware/auth.middleware.js';
import { submitCitizenReview } from './verification.controller.js';
import { validate, schemas } from '../../middleware/validate.middleware.js';

const router = express.Router();

// Citizen verifies and rates resolution (1-5 stars)
router.post('/:id/review', authenticateToken, authorizeRole(['Citizen']), validate(schemas.submitReview), submitCitizenReview);

export default router;
