const bcrypt = require('bcrypt');
const validator = require('validator');
const User = require('../models/User');
const Property = require('../models/Property');
const transporter = require('../config/mailer');

const authController = {
    // Render login page
    getLogin: (req, res) => {
        res.render('login');
    },

    // Render register page
    getRegister: (req, res) => {
        res.render('signin-page');
    },

    // Render forgot password
    getForgotPassword: (req, res) => {
        res.render('forgotten-password');
    },

    // Render profile
    getProfile: (req, res) => {
        if (!req.user) return res.redirect('/api/auth/login');
        User.findById(req.user.id, (err, results) => {
            if (err || results.length === 0) return res.status(404).send('User not found');
            const user = results[0];
            const isAdmin = req.user.email === 'ibarealestate2023@gmail.com';
            res.render('profile-page', {
                ...user,
                isAdmin
            });
        });
    },

    // Render edit profile
    getEditProfile: (req, res) => {
        if (!req.user) return res.redirect('/api/auth/login');
        const isAdmin = req.user.email === 'ibarealestate2023@gmail.com';
        res.render('setting-page', { isAdmin });
    },

    // Register user
    register: (req, res) => {
        const { firstName, middleName, lastName, email, phone, confirmPassword } = req.body;

        if (!validator.isEmail(email)) {
            return res.status(400).render('invalid-email', { error: 'Please provide a valid email address' });
        }

        User.countByEmail(email, (err, results) => {
            if (err) return res.status(500).send('Server error');
            if (results[0].count > 0) {
                return res.render('invalid-email', { error: 'This email is already registered' });
            }

            const hashedPassword = bcrypt.hashSync(confirmPassword, 10);

            User.register({ firstName, middleName, lastName, email, phone, hashedPassword }, (err) => {
                if (err) return res.status(500).send('Server error');

                // Send welcome email
                const mailOptions = {
                    from: process.env.EMAIL_USER,
                    to: email,
                    subject: 'Welcome to Iba Real Estate',
                    html: `<h1>Welcome to Iba Real Estate!</h1><p>Dear ${firstName} ${lastName},</p><p>Thank you for creating an account...</p>`
                };
                transporter.sendMail(mailOptions, (error) => {
                    if (error) console.error('Email error:', error);
                });

                res.render('valid-email');
            });
        });
    },

    // Login
    login: (req, res) => {
        const { email, password } = req.body;

        User.findByEmail(email, (err, results) => {
            if (err) return res.status(500).send('Server error');

            Property.getAll({ limit: 3 }, (err, cardResults) => {  // Fetch 3 properties
                if (err) return res.status(500).send('Server error');
                const card = cardResults;

                if (results.length > 0) {
                    const user = results[0];
                    if (bcrypt.compareSync(password, user.confirmPassword)) {
                        req.login(user, (loginErr) => {
                            if (loginErr) return res.status(500).send('Login error');
                            const isAdmin = email === 'ibarealestate2023@gmail.com';
                            req.session.isAdmin = isAdmin;
                            if (isAdmin) {
                                return res.render('valid-login', { username: user.firstName, surname: user.lastName, isAdmin });
                            }
                            res.render('website', { card });
                        });
                    } else {
                        res.render('invalid-login');
                    }
                } else {
                    res.render('invalid-login');
                }
            });
        });
    },

    // Update profile
    updateProfile: (req, res) => {
        const { firstName, middleName, lastName, email, phone, currentPassword } = req.body;
        const userId = req.user.id;

        User.findById(userId, (err, results) => {
            if (err || results.length === 0) return res.status(404).send('User not found');
            const hashedPassword = results[0].confirmPassword;

            if (!bcrypt.compareSync(currentPassword, hashedPassword)) {
                return res.status(401).send('Current password is incorrect');
            }

            User.update(userId, { firstName, middleName, lastName, email, phone }, (err) => {
                if (err) return res.status(500).send('Error updating profile');
                res.redirect('/api/auth/profile');
            });
        });
    },

    // Logout
    logout: (req, res) => {
        req.session.destroy((err) => {
            if (err) console.error('Logout error:', err);
            res.clearCookie('connect.sid');
            res.redirect('/');
        });
    },

    // Check login status (API)
    checkLogin: (req, res) => {
        if (req.user) {
            res.json({ loggedIn: true, username: req.user.firstName });
        } else {
            res.json({ loggedIn: false });
        }
    }
};

module.exports = authController;