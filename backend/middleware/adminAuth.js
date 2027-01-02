import jwt from 'jsonwebtoken';

// Admins are bootstrapped from env (ADMIN_EMAIL / ADMIN_PASSWORD) — see
// adminController.login. A valid admin token carries role:'admin' and the
// admin email; both are re-checked here on every request.
const adminAuth = async (req, res, next) => {
    const auth = req.headers.authorization || "";
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : req.headers.token;
    if (!token) {
        return res.status(401).json({ success: false, message: 'Not Authorized' });
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const adminEmail = (process.env.ADMIN_EMAIL || '').toLowerCase();
        if (decoded.role !== 'admin' || !adminEmail || (decoded.email || '').toLowerCase() !== adminEmail) {
            return res.status(403).json({ success: false, message: 'Forbidden' });
        }
        req.adminEmail = decoded.email;
        next();
    } catch (error) {
        return res.status(401).json({ success: false, code: error.name === 'TokenExpiredError' ? 'TOKEN_EXPIRED' : undefined, message: 'Not Authorized' });
    }
};

export default adminAuth;
