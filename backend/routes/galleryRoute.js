import express from 'express';
import { listGallery, addGallery, removeGallery } from '../controllers/galleryController.js';
import adminAuth from '../middleware/adminAuth.js';
import rateLimit from '../middleware/rateLimit.js';
import { uploadImage, verifyImageContent } from '../middleware/upload.js';

const galleryRouter = express.Router();
const uploadLimit = rateLimit({ windowMs: 60 * 1000, max: 30, key: 'gallery-upload' });

galleryRouter.get("/list", listGallery);
galleryRouter.post("/add", adminAuth, uploadLimit, uploadImage, verifyImageContent, addGallery);
galleryRouter.post("/remove", adminAuth, removeGallery);

export default galleryRouter;
