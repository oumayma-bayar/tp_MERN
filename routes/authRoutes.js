
const express = require('express');
const userController = require('../controllers/userController');

const router = express.Router();

// Connexion avec MongoDB
router.post('/login', userController.loginUser);

// Inscription avec MongoDB
router.post('/register', userController.RegisterUser);

module.exports = router;
