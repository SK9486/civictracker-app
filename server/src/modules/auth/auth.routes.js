import express from 'express';
import { registerCitizen, loginUser } from './auth.controller.js';
import { validate, schemas } from '../../middleware/validate.middleware.js';

const router = express.Router();

router.post('/register', validate(schemas.register), registerCitizen);
router.post('/login', validate(schemas.login), loginUser);

export default router;
