const express = require("express");
const  userController = require("../controllers/userController");
const routes = express.Router();

routes.get("/", userController.getUsers);
routes.get("/:id", userController.getUserById);
routes.post('/', userController.createUser);



module.exports = routes;