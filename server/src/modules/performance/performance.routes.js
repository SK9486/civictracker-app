import express from 'express';
import { getCityPerformance, getDepartmentPerformance } from './performance.controller.js';

const router = express.Router();

// Public / official read-only city performance metrics
router.get('/city', getCityPerformance);

// Department-level performance metrics
router.get('/departments', getDepartmentPerformance);

export default router;
