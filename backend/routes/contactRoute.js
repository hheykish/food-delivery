import express from 'express';
import { submitMessage, subscribe } from '../controllers/contactController.js';
import rateLimit from '../middleware/rateLimit.js';

const contactRouter = express.Router();
const contactLimit = rateLimit({ windowMs: 60 * 1000, max: 10, key: 'contact' });

contactRouter.post("/message", contactLimit, submitMessage);
contactRouter.post("/subscribe", contactLimit, subscribe);

export default contactRouter;
