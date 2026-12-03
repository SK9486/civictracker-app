import express from 'express';
import { authenticateToken, authorizeRole } from '../../middleware/auth.middleware.js';
import {
  listComplaints,
  updateComplaint,
  listUsers,
  updateUser,
  getPerformance,
} from './admin.controller.js';
import { validate, schemas } from '../../middleware/validate.middleware.js';

const router = express.Router();

// Every admin route requires a valid System Administrator token.
router.use(authenticateToken, authorizeRole(['System Administrator']));

router.get('/complaints', listComplaints);
router.patch(
  '/complaints/:id',
  validate(schemas.adminUpdateComplaint),
  updateComplaint
);

router.get('/users', listUsers);
router.patch('/users/:id', validate(schemas.adminUpdateUser), updateUser);

router.get('/performance', getPerformance);

export default router;
