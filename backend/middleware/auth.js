import jwt from 'jsonwebtoken';
import userModel from '../models/userModel.js';

// Customer auth: verifies JWT, expiry, and tokenVersion (logout/revocation).
// Sets req.body.userId from the token — client-supplied userId is never trusted.
const authMiddleware = async (req, res, next) => {
    const token = req.headers.token || (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    if (!token) {
        return res.json({ success: false, message: 'Not Authorized Login Again' });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        if (decoded.role === 'admin') {
            return res.json({ success: false, message: 'Not Authorized Login Again' });
        }
        const user = await userModel.findById(decoded.id).select('tokenVersion');
        if (!user || (decoded.tv || 0) !== (user.tokenVersion || 0)) {
            return res.json({ success: false, code: 'TOKEN_EXPIRED', message: 'Session expired. Please login again.' });
        }
        req.body = req.body || {};
        req.body.userId = decoded.id;
        next();
    } catch (error) {
        const code = error.name === 'TokenExpiredError' ? 'TOKEN_EXPIRED' : undefined;
        return res.json({ success: false, code, message: 'Not Authorized Login Again' });
    }
};

export default authMiddleware;
