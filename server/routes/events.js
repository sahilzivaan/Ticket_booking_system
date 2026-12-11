import { Router } from 'express';
import { createEvent } from '../controllers/eventController.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';

const eventsRouter = Router();

eventsRouter.post('/', requireAuth, requireAdmin, createEvent);

export default eventsRouter;
