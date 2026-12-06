
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

const JWT_SECRET =
    process.env.JWT_SECRET || 'polytech_mern_2026_secret_key';

// Middleware de protection JWT
const protect = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            message: 'Non autorisé : token manquant'
        });
    }

    try {
        const token = authHeader.split(' ')[1];

        const decoded = jwt.verify(token, JWT_SECRET);

        req.user = await User.findById(decoded.id).select('-password');

        if (!req.user) {
            return res.status(401).json({
                message: 'Utilisateur non trouvé'
            });
        }

        next();

    } catch (err) {
        if (err.name === 'TokenExpiredError') {
            return res.status(401).json({
                message: 'Session expirée, veuillez vous reconnecter'
            });
        }

        return res.status(401).json({
            message: 'Token invalide'
        });
    }
};

// Middleware réservé aux administrateurs
const adminOnly = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        return next();
    }

    return res.status(403).json({
        message: 'Accès refusé : rôle admin requis'
    });
};

module.exports = {
    protect,
    adminOnly
};
