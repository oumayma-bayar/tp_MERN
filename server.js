
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const mongoose = require('mongoose');

// Charger les variables d'environnement (.env)
dotenv.config();

// Importer la connexion MongoDB
const connect_db = require('./config/db');

// Importer les routes
const articleRoutes = require('./routes/articleRoutes');
const userRoutes = require('./routes/userRoutes');
const authRoutes = require('./routes/authRoutes');
const aiRoutes = require('./routes/aiRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// ==========================================
// 1. CORS dynamique : liste blanche
// ==========================================

const allowedOrigins = (
    process.env.CORS_ORIGINS || 'http://localhost:5173'
)
    .split(',')
    .map((o) => o.trim());

app.use(cors({
    origin: (origin, cb) => {
        // Autoriser les requêtes sans origine (Postman, serveur à serveur)
        if (!origin || allowedOrigins.includes(origin)) {
            return cb(null, true);
        }

        cb(new Error('Origine bloquée par CORS_ORIGINS'));
    }
}));

// Middleware JSON
app.use(express.json());

// ==========================================
// 2. Route de vérification de disponibilité
// ==========================================

app.get('/api/health', (req, res) => {
    res.status(200).json({
        status: 'OK',

        database: process.env.MONGODB_URI
            ? (
                mongoose.connection.readyState === 1
                    ? 'connected'
                    : 'connecting'
            )
            : 'memory-demo',

        uptimeSeconds: Math.floor(process.uptime())
    });
});

// ==========================================
// 3. Route d'accueil
// ==========================================

app.get('/', (req, res) => {
    res.json({
        message: 'Hello, World!'
    });
});

// ==========================================
// 4. Routes API
// ==========================================

app.use('/api/articles', articleRoutes);
app.use('/api/users', userRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/ai', aiRoutes);

// ==========================================
// 5. Route About
// ==========================================

app.get('/about', (req, res) => {
    res.json({
        application: 'Mon API',
        name: 'Oumayma Bayar',
        version: '1.0.0'
    });
});

// ==========================================
// 6. Route Contact
// ==========================================

app.post('/contact', (req, res) => {
    const { email, message } = req.body;

    if (!email || !message) {
        return res.status(400).json({
            message: 'Les champs email et message sont obligatoires'
        });
    }

    res.status(200).json({
        message: 'Merci, votre message a bien été reçu'
    });
});

// ==========================================
// 7. Démarrer le serveur après connexion MongoDB
// ==========================================

async function startServer() {
    try {
        await connect_db(process.env.MONGODB_URI);

        app.listen(PORT, () => {
            console.log(`Serveur MERN en écoute sur http://localhost:${PORT}`);
            console.log('Origines CORS autorisées :', allowedOrigins);
        });

    } catch (err) {
        console.error('Erreur critique du serveur :', err.message);
        process.exit(1);
    }
}

startServer();
