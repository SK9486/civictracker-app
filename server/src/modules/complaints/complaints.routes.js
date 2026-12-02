import express from 'express';
import { authenticateToken, authorizeRole } from '../../middleware/auth.middleware.js';
import { submitComplaint, getMyComplaints, getComplaintDetails } from './complaints.controller.js';

const router = express.Router();

// Citizen submits a complaint
router.post('/', authenticateToken, authorizeRole(['Citizen']), submitComplaint);

// Citizen tracks their own complaints
router.get('/mine', authenticateToken, authorizeRole(['Citizen']), getMyComplaints);

// Get complaint details and activity timeline
router.get('/:id', authenticateToken, getComplaintDetails);

export default router;
