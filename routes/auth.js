const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { ensureAuthenticated } = require('../middleware/auth');
const User = require('../models/User');
const bcrypt = require('bcrypt');
const validator = require('validator');

// GET '/api/auth/login' - Render login
router.get('/login', authController.getLogin);

// POST '/api/auth/signin' - Login (original /signin)
router.post('/signin', authController.login);

// GET '/api/auth/register.html' - Render register (original /register.html)
router.get('/register.html', authController.getRegister);

// POST '/api/auth/submit' - Register (original /submit)
router.post('/submit', authController.register);

// GET '/api/auth/forgot-password.html' - Render forgot password
router.get('/forgot-password.html', authController.getForgotPassword);

// GET '/api/auth/invalid-login' - Invalid login redirect
router.get('/invalid-login', (req, res) => {
    res.render('login');  // Or 'invalid-login.ejs'
});

// GET '/api/auth/valid-login' - Valid login (authenticated index)
router.get('/valid-login', ensureAuthenticated, (req, res) => {
    const isAdmin = req.user.email === 'ibarealestate2023@gmail.com';
    // Fetch properties and render index
    const connection = require('../config/database');
    connection.query('SELECT * FROM all_properties', (err, card) => {
        if (err) return res.status(500).send('Server error');
        res.render('index', { card, isAdmin, userId: req.user.id, userEmail: req.user.email });
    });
});

// GET '/api/auth/profile-page.html' - Profile page
router.get('/profile-page.html', ensureAuthenticated, authController.getProfile);

// GET '/api/auth/edit-profile' - Edit profile form
router.get('/edit-profile', ensureAuthenticated, authController.getEditProfile);

// POST '/api/auth/update-profile' - Update profile
router.post('/update-profile', ensureAuthenticated, authController.updateProfile);

// GET '/api/auth/already-have-acct' - Redirect to login
router.get('/already-have-acct', (req, res) => {
    res.redirect('/api/auth/login');
});

// GET '/api/auth/invalid-reg-details' - Invalid register redirect
router.get('/invalid-reg-details', (req, res) => {
    res.render('signin-page');
});

// GET '/api/auth/valid-reg-details' - Valid register redirect to login
router.get('/valid-reg-details', (req, res) => {
    res.redirect('/api/auth/login');
});

// GET '/api/auth/check-login' - API check status
router.get('/check-login', authController.checkLogin);

// GET/POST '/api/auth/logout'
router.get('/logout', authController.logout);
router.post('/logout', authController.logout);

module.exports = router;