import jwt from "jsonwebtoken";
import crypto from "crypto";

// Admin bootstrap: credentials live ONLY in env (ADMIN_EMAIL/ADMIN_PASSWORD),
// never in code or the database. Login issues a role-scoped JWT.
const sha = (s) => crypto.createHash('sha256').update(String(s)).digest();

const loginAdmin = async (req, res) => {
    const { email, password } = req.body || {};
    const adminEmail = (process.env.ADMIN_EMAIL || '').toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || '';
    if (!adminEmail || !adminPassword) {
        return res.status(503).json({ success: false, message: 'Admin login is not configured' });
    }
    const emailOk = typeof email === 'string' && crypto.timingSafeEqual(sha(email.toLowerCase()), sha(adminEmail));
    const passOk = typeof password === 'string' && crypto.timingSafeEqual(sha(password), sha(adminPassword));
    if (!emailOk || !passOk) {
        return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    const token = jwt.sign({ role: 'admin', email: adminEmail }, process.env.JWT_SECRET, { expiresIn: '12h' });
    res.json({ success: true, token });
};

export { loginAdmin };
