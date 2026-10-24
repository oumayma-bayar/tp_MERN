
const express = require("express");
const userController = require("../controllers/userController");
const { protect, adminOnly } = require("../middlewares/authMiddleware");

const routes = express.Router();

routes.get("/profile", protect, userController.getUserProfile);
routes.post("/login", userController.loginUser);
routes.post("/register", userController.RegisterUser);

routes.get("/", protect, adminOnly, userController.getUsers);


routes.put("/:id/role", protect, adminOnly, userController.updateUserRole);

routes.delete("/:id", protect, adminOnly, userController.deleteUser);
routes.get("/:id", protect, adminOnly, userController.getUserById);

routes.put("/update-password", protect, userController.updatePassword);

module.exports = routes;
