import express from 'express';
import { loginUser, registerUser, refreshUser, logoutUser, getProfile } from '../controllers/userController.js';
import authMiddleware from '../middleware/auth.js';
import rateLimit from '../middleware/rateLimit.js';

const userRouter = express.Router();
const authLimit = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, key: 'auth' });

userRouter.post("/register", authLimit, registerUser);
userRouter.post("/login", authLimit, loginUser);
userRouter.post("/refresh", authLimit, refreshUser);
userRouter.post("/logout", authMiddleware, logoutUser);
userRouter.post("/profile", authMiddleware, getProfile);

export default userRouter;
