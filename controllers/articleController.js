const Article = require("../models/articleModel");
const User = require("../models/userModel");

// 1. Récupérer tous les articles avec les données complètes de l'auteur
const getAllArticles = async (req, res) => {
  try {
    const articles = await Article.find().populate("author", "name email");
    res.status(200).json(articles);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 2. Créer un nouvel article lié à un auteur


const createArticle = async (req, res) => {
    try {
        const { title, content, category } = req.body;

        // Vérification des champs
        if (!title || !content || !category) {
            return res.status(400).json({
                message: "Le titre, le contenu et la catégorie sont obligatoires"
            });
        }

        // Récupérer l'auteur connecté grâce au JWT
        const authorId = req.user._id;

        // Créer l'article dans MongoDB
        const newArticle = await Article.create({
            title,
            content,
            category,
            author: authorId
        });

        // Récupérer les informations de l'auteur
        const populatedArticle = await newArticle.populate(
            "author",
            "name email"
        );

        return res.status(201).json({
            message: "Article créé avec succès",
            article: populatedArticle
        });

    } catch (err) {
        console.error("Erreur création article :", err);

        return res.status(500).json({
            message: err.message
        });
    }
};




const updateArticle = async (req, res) => {
    try {
        const article = await Article.findById(req.params.id);

        if (!article) {
            return res.status(404).json({
                message: "Article introuvable pour la mise à jour"
            });
        }

        // Vérifier que l'utilisateur est propriétaire ou admin
        if (
            article.author.toString() !== req.user._id.toString() &&
            req.user.role !== "admin"
        ) {
            return res.status(403).json({
                message: "Vous n'êtes pas l'auteur de cet article"
            });
        }

        article.title = req.body.title || article.title;
        article.content = req.body.content || article.content;

        const updatedArticle = await article.save();

        await updatedArticle.populate("author", "name email");

        return res.status(200).json(updatedArticle);

    } catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
};



// 3. Récupérer un article unique par son ID
const getArticleById = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id)
      .populate("author", "name email");

    if (!article) {
      return res.status(404).json({
        message: "Article non trouvé"
      });
    }

    return res.status(200).json(article);

  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({
        message: "Identifiant de ressource invalide (format ObjectId attendu)"
      });
    }

    return res.status(500).json({
      message: err.message
    });
  }
};

// 5. Supprimer un article (DELETE /api/articles/:id)
const deleteArticle = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);
    if (!article) {
      return res.status(404).json({
        message: "Article non trouvé pour la suppression"
      });
    }
    if (article.author.toString() !== req.user._id.toString() && req.user.role !== "admin") {
      return res.status(403).json({
        message: "Vous n'êtes pas l'auteur de cet article"
      });
    }

    await Article.findByIdAndDelete(req.params.id);

    res.status(200).json({
      message: "Article supprimé avec succès",
      id: req.params.id
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getMyArticles = async (req, res) => {
  try {
    const articles = await Article.find({
      author: req.user._id
    }).populate("author", "name email");

    return res.status(200).json(articles);
  } catch (err) {
    return res.status(500).json({
      message: err.message
    });
  }
};


module.exports = {
  getAllArticles,
  createArticle,
  getArticleById,
  updateArticle,
  deleteArticle,
  getMyArticles
};