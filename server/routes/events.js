import { Router } from 'express';
import {
  addSeats,
  bookEvent,
  createEvent,
  deleteEvent,
  listEvents,
  searchEvents,
  updateEvent,
} from '../controllers/eventController.js';
import { optionalAuth, requireAdmin, requireAuth } from '../middleware/auth.js';

const eventsRouter = Router();

eventsRouter.get('/', listEvents);
eventsRouter.get('/search', searchEvents);
eventsRouter.post('/', requireAuth, requireAdmin, createEvent);
eventsRouter.post('/:id/add-seats', requireAuth, requireAdmin, addSeats);
eventsRouter.post('/:id/book', optionalAuth, bookEvent);
eventsRouter.put('/:id', requireAuth, requireAdmin, updateEvent);
eventsRouter.delete('/:id', requireAuth, requireAdmin, deleteEvent);

export default eventsRouter;
