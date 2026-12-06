
const express = require('express');

const { protect } = require('../middlewares/authMiddleware');

const {
    genererBrouillon,
    resumerArticle
} = require('../services/geminiService');

const router = express.Router();

// 1. POST /api/ai/draft
// Générer un brouillon (route protégée par JWT)
router.post('/draft', protect, async (req, res) => {
    const { titre } = req.body;

    if (!titre || titre.trim().length < 3) {
        return res.status(400).json({
            message: 'Titre requis (3 caractères minimum).'
        });
    }

    try {
        const brouillon = await genererBrouillon(titre.trim());

        return res.status(200).json({
            brouillon
        });

    } catch (err) {
        console.error('Erreur Gemini draft :', err);

        return res.status(502).json({
            message: 'Erreur lors de la génération Gemini.'
        });
    }
});

// 2. POST /api/ai/summarize
// Résumer un article en 3 points clés
router.post('/summarize', async (req, res) => {
    const { titre, contenu } = req.body;

    if (!contenu || contenu.trim().length < 30) {
        return res.status(400).json({
            message: 'Contenu trop court pour un résumé.'
        });
    }

    try {
        const synthese = await resumerArticle(
            titre || 'Article MERN',
            contenu.trim()
        );

        return res.status(200).json(synthese);

    } catch (err) {
        console.error('Erreur Gemini summarize :', err);

        return res.status(502).json({
            message: 'Erreur lors de la synthèse Gemini.'
        });
    }
});

module.exports = router;
