const express = require("express");
const  userController = require("../controllers/userController");
const routes = express.Router();

routes.get("/", userController.getAllUsers);
routes.get("/:id", userController.getUserById);
routes.post('/', userController.createUser);
routes.delete('/:id', userController.deleteUser);


module.exports = routes;