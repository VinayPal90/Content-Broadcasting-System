import jwt from 'jsonwebtoken';

// 1. Check if user is logged in (Token Verification)
export const authenticateToken = (req, res, next) => {
    // Postman ya frontend se token 'Authorization: Bearer <token>' format mein aayega
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: "Access denied. No token provided." });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // User ki details (id, role) ab req.user mein save ho gayi
        next(); // Sab theek hai, aage badho
    } catch (error) {
        res.status(403).json({ error: "Invalid token." });
    }
};

// 2. Role-Based Access Control (RBAC)
export const authorizeRole = (role) => {
    return (req, res, next) => {
        // req.user pichle middleware (authenticateToken) se aayega
        if (!req.user || req.user.role !== role) {
            return res.status(403).json({ error: `Access denied. Requires ${role} role.` });
        }
        next(); // Role match ho gaya, aage badho
    };
};