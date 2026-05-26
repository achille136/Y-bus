import express from 'express';
import { getPassengerReport } from '../controllers/ykreports.controller.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/passengers', requireAdmin, getPassengerReport);

export default router;
