import express from 'express';
import {
    createBooking,
    deleteBooking,
    getBookedSeats,
    getBookingById,
    getBookings,
    updateBooking,
} from '../controllers/ykbookings.controller.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', requireAdmin, getBookings);
router.get('/seats/:scheduleID', getBookedSeats);
router.get('/:id', requireAdmin, getBookingById);
router.post('/', requireAuth, createBooking);
router.put('/:id', requireAdmin, updateBooking);
router.delete('/:id', requireAdmin, deleteBooking);

export default router;
