import { Router } from 'express';
import { createEvent, listEvents, searchEvents } from '../controllers/eventController.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const eventsRouter = Router();

eventsRouter.get('/', listEvents);
eventsRouter.get('/search', searchEvents);
eventsRouter.post('/', requireAuth, requireAdmin, createEvent);

export default eventsRouter;
