import express from 'express';
import {
  registerCitizen,
  loginUser,
  getProfile,
  updateProfile,
} from './auth.controller.js';
import {
  authenticateToken,
} from '../../middleware/auth.middleware.js';
import { validate, schemas } from '../../middleware/validate.middleware.js';

const router = express.Router();

router.post('/register', validate(schemas.register), registerCitizen);
router.post('/login', validate(schemas.login), loginUser);

// Signed-in user profile
router.get('/me', authenticateToken, getProfile);
router.patch(
  '/me',
  authenticateToken,
  validate(schemas.updateProfile),
  updateProfile
);

export default router;
