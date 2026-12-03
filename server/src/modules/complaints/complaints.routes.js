import express from 'express';
import { authenticateToken, authorizeRole } from '../../middleware/auth.middleware.js';
import {
  submitComplaint,
  getMyComplaints,
  getComplaintDetails,
  getPublicComplaints,
  getPublicComplaint,
} from './complaints.controller.js';
import { validate, schemas } from '../../middleware/validate.middleware.js';

const router = express.Router();

// Public grievance board — no authentication required.
router.get('/public', getPublicComplaints);
router.get('/public/:id', getPublicComplaint);

// Citizen submits a complaint
router.post('/', authenticateToken, authorizeRole(['Citizen']), validate(schemas.createComplaint), submitComplaint);

// Track complaints (Citizens see their own, Officials/Admins see all assigned/system complaints)
router.get('/mine', authenticateToken, authorizeRole(['Citizen', 'Ward Representative', 'Department Officer', 'Department Head', 'System Administrator']), getMyComplaints);

// Get complaint details and activity timeline
router.get('/:id', authenticateToken, getComplaintDetails);

export default router;
