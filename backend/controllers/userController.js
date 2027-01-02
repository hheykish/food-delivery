import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import validator from "validator";
import crypto from "crypto";
import userModel from "../models/userModel.js";

const ACCESS_TTL = '7d';
const REFRESH_TTL = '30d';

const hashToken = (t) => crypto.createHash('sha256').update(t).digest('hex');

const issueTokens = async (user) => {
    const tv = user.tokenVersion || 0;
    const token = jwt.sign({ id: user._id, tv, role: 'user' }, process.env.JWT_SECRET, { expiresIn: ACCESS_TTL });
    const refreshToken = jwt.sign({ id: user._id, tv, type: 'refresh', jti: crypto.randomUUID() }, process.env.JWT_SECRET, { expiresIn: REFRESH_TTL });
    user.refreshTokenHash = hashToken(refreshToken);
    await user.save();
    return { token, refreshToken };
};

const isValidEmail = (e) => typeof e === 'string' && validator.isEmail(e);
const isStrongPassword = (p) => typeof p === 'string' && p.length >= 8 && /[a-zA-Z]/.test(p) && /\d/.test(p);

//login user — generic errors, no account enumeration
const loginUser = async (req, res) => {
    const { email, password } = req.body || {};
    try {
        if (!isValidEmail(email) || typeof password !== 'string') {
            return res.json({ success: false, message: "Invalid email or password" });
        }
        const user = await userModel.findOne({ email: email.toLowerCase() });
        const hash = user?.password || '$2b$10$invalidinvalidinvalidinvalidinvalidinvalidinv';
        const isMatch = await bcrypt.compare(password, hash);
        if (!user || !isMatch) {
            return res.json({ success: false, message: "Invalid email or password" });
        }
        const { token, refreshToken } = await issueTokens(user);
        res.json({ success: true, token, refreshToken });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: "Error" });
    }
};

//register user
const registerUser = async (req, res) => {
    const { name, email, password } = req.body || {};
    try {
        if (typeof name !== 'string' || !name.trim() || name.length > 80) {
            return res.json({ success: false, message: "Please enter your name" });
        }
        if (!isValidEmail(email)) {
            return res.json({ success: false, message: "Please enter a valid email" });
        }
        if (!isStrongPassword(password)) {
            return res.json({ success: false, message: "Password must be at least 8 characters and include a letter and a number" });
        }
        const normalizedEmail = email.toLowerCase();
        const exists = await userModel.findOne({ email: normalizedEmail });
        if (exists) {
            return res.json({ success: false, message: "Could not create account with these details" });
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const newUser = new userModel({ name: name.trim(), email: normalizedEmail, password: hashedPassword });
        await newUser.save();
        const { token, refreshToken } = await issueTokens(newUser);
        res.json({ success: true, token, refreshToken });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: "Error" });
    }
};

// POST /api/user/refresh — rotate refresh token, issue a fresh pair
const refreshUser = async (req, res) => {
    const { refreshToken } = req.body || {};
    try {
        if (typeof refreshToken !== 'string') {
            return res.json({ success: false, code: 'TOKEN_EXPIRED', message: 'Session expired. Please login again.' });
        }
        const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
        if (decoded.type !== 'refresh') throw new Error('wrong token type');
        const user = await userModel.findById(decoded.id);
        if (!user || !user.refreshTokenHash || user.refreshTokenHash !== hashToken(refreshToken) || (decoded.tv || 0) !== (user.tokenVersion || 0)) {
            return res.json({ success: false, code: 'TOKEN_EXPIRED', message: 'Session expired. Please login again.' });
        }
        const tokens = await issueTokens(user);
        res.json({ success: true, ...tokens });
    } catch (error) {
        return res.json({ success: false, code: 'TOKEN_EXPIRED', message: 'Session expired. Please login again.' });
    }
};

// POST /api/user/logout (auth) — revoke all tokens for this user
const logoutUser = async (req, res) => {
    try {
        await userModel.findByIdAndUpdate(req.body.userId, { $inc: { tokenVersion: 1 }, refreshTokenHash: "" });
        res.json({ success: true, message: "Logged out" });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: "Error" });
    }
};

// POST /api/user/profile (auth)
const getProfile = async (req, res) => {
    try {
        const user = await userModel.findById(req.body.userId).select("-password -refreshTokenHash -tokenVersion");
        if (!user) return res.json({ success: false, message: "User not found" });
        res.json({ success: true, data: user });
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: "Error" });
    }
};

export { loginUser, registerUser, refreshUser, logoutUser, getProfile };
