import express from 'express';
import { getBanner, setBanner } from '../controllers/settingsController.js';
import adminAuth from '../middleware/adminAuth.js';
import rateLimit from '../middleware/rateLimit.js';
import { uploadImage, verifyImageContent } from '../middleware/upload.js';

const settingsRouter = express.Router();
const uploadLimit = rateLimit({ windowMs: 60 * 1000, max: 20, key: 'banner-upload' });

settingsRouter.get("/banner", getBanner);
settingsRouter.post("/banner", adminAuth, uploadLimit, uploadImage, verifyImageContent, setBanner);

export default settingsRouter;
