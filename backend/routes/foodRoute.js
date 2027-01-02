import express from 'express';
import { addFood, listFood, removeFood } from '../controllers/foodController.js';
import adminAuth from '../middleware/adminAuth.js';
import rateLimit from '../middleware/rateLimit.js';
import { uploadImage, verifyImageContent } from '../middleware/upload.js';

const foodRouter = express.Router();
const uploadLimit = rateLimit({ windowMs: 60 * 1000, max: 30, key: 'food-upload' });

foodRouter.get("/list", listFood);
foodRouter.post("/add", adminAuth, uploadLimit, uploadImage, verifyImageContent, addFood);
foodRouter.post("/remove", adminAuth, removeFood);

export default foodRouter;
