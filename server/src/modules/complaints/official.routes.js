import express from 'express';
import { authenticateToken, authorizeRole } from '../../middleware/auth.middleware.js';
import { updateComplaintStatus, forwardComplaint } from './official.controller.js';

const router = express.Router();

// Officials update complaint status (e.g. Under Review, In Progress, Resolved)
router.patch('/:id/status', authenticateToken, authorizeRole(['Ward Representative', 'Department Officer', 'Department Head', 'System Administrator']), updateComplaintStatus);

// Officials forward complaint (Upward, Downward, Sideways)
router.post('/:id/forward', authenticateToken, authorizeRole(['Ward Representative', 'Department Head', 'System Administrator']), forwardComplaint);

export default router;
