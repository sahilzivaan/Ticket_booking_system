import { Router } from 'express';
import {
  createEvent,
  deleteEvent,
  listEvents,
  searchEvents,
  updateEvent,
} from '../controllers/eventController.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const eventsRouter = Router();

eventsRouter.get('/', listEvents);
eventsRouter.get('/search', searchEvents);
eventsRouter.post('/', requireAuth, requireAdmin, createEvent);
eventsRouter.put('/:id', requireAuth, requireAdmin, updateEvent);
eventsRouter.delete('/:id', requireAuth, requireAdmin, deleteEvent);

export default eventsRouter;
