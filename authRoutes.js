
const express = require('express');
const router = express.Router();

const authController = require('../controllers/authControllers');

// Halaman login
router.get('/login', (req, res) => {
    res.render('login');
});


router.post('/login', authController.login);

// Halaman register
router.get('/register', (req, res) => {
    res.render('register', { error: null });
});

// Proses register
router.post('/register', authController.register);

// Logout
router.post('/logout', authController.logout);

module.exports = router;
