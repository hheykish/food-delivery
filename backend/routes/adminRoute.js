import express from 'express';
import { loginAdmin } from '../controllers/adminController.js';
import rateLimit from '../middleware/rateLimit.js';

const adminRouter = express.Router();

adminRouter.post("/login", rateLimit({ windowMs: 15 * 60 * 1000, max: 10, key: 'admin-login' }), loginAdmin);

export default adminRouter;
