import express from 'express';
import {
    addSchedules,
    deleteSchedule,
    getAvailableSchedules,
    getRoutes,
    getSchedules,
    updateSchedule,
} from '../controllers/ykschedules.controller.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getSchedules);
router.get('/routes', getRoutes);
router.get('/available', getAvailableSchedules);
router.post('/', requireAdmin, addSchedules);
router.put('/:scheduleID', requireAdmin, updateSchedule);
router.delete('/:scheduleID', requireAdmin, deleteSchedule);

export default router;
