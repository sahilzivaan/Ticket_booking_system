import express from 'express';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { cancelBooking, getAllBookings, getMyBookings } from '../controllers/bookingController.js';

const router = express.Router();

router.get('/', requireAuth, requireAdmin, getAllBookings);
router.get('/me', requireAuth, getMyBookings);
router.post('/:id/cancel', requireAuth, cancelBooking);

export default router;
