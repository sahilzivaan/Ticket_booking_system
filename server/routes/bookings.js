import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { cancelBooking, getMyBookings } from '../controllers/bookingController.js';

const router = express.Router();

router.get('/me', requireAuth, getMyBookings);
router.post('/:id/cancel', requireAuth, cancelBooking);

export default router;
