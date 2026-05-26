import express from 'express';
import { addBus, deleteBus, getBuses, updateBus } from '../controllers/ykbuses.controller.js';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getBuses);
router.post('/', requireAdmin, addBus);
router.put('/:BusId', requireAdmin, updateBus);
router.delete('/:BusId', requireAdmin, deleteBus);

export default router;
