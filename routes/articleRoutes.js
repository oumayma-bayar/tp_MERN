
const express = require("express");
const articleController = require("../controllers/articleController");
const { protect } = require("../middlewares/authMiddleware");

const routes = express.Router();


routes.get("/my-articles", protect, articleController.getMyArticles);

routes.get("/", articleController.getAllArticles);
routes.get("/:id", articleController.getArticleById);

routes.put("/:id", protect, articleController.updateArticle);
routes.post("/", protect, articleController.createArticle);
routes.delete("/:id", protect, articleController.deleteArticle);

module.exports = routes;
