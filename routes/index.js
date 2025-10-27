const express = require('express');
const router = express.Router();
const propertyController = require('../controllers/propertyController');
const { ensureAuthenticated } = require('../middleware/auth');

// GET '/' - Home/Website (3 properties)
router.get('/', propertyController.getHome);

// GET '/website' - Full website page
router.get('/website', propertyController.getHome);  // Reuse home logic; adjust if different

// GET '/index.html' - Authenticated index (all properties)
router.get('/index.html', ensureAuthenticated, (req, res) => {
    const isAdmin = req.user?.email === 'ibarealestate2023@gmail.com';
    // Fetch all properties (reuse from propertyController)
    propertyController.getSellPage(req, res);  // Or customize: res.render('index', { card: [], isAdmin });
});

// GET '/track-sales.html' - Sales tracker (admin only)
router.get('/track-sales.html', ensureAuthenticated, require('../controllers/adminController').getSalesTracker);

// GET '/home-improvemet-page.html' - Home improvement page
router.get('/home-improvemet-page.html', ensureAuthenticated, require('../controllers/adminController').getHomeImprovement);

// GET '/message-page.html' - Messages page
router.get('/message-page.html', ensureAuthenticated, require('../controllers/adminController').getMessages);

// GET '/notification-page.html' - Notifications page
router.get('/notificatin-page.html', ensureAuthenticated, require('../controllers/adminController').getNotifications);

// GET '/setting-page.html' - Settings page
router.get('/setting-page.html', ensureAuthenticated, require('../controllers/adminController').getSettings);

// GET '/sales-completed' - Post-upload success (redirect to sell page)
router.get('/sales-completed', ensureAuthenticated, (req, res) => {
    propertyController.getSellPage(req, res);
});

// GET '/sales-approved' - Post-approval redirect
router.get('/sales-approved', ensureAuthenticated, (req, res) => {
    res.redirect('/api/admin/sales-approval');  // Redirect to approvals page
});

// GET '/sales-declined' - Post-decline redirect
router.get('/sales-declined', ensureAuthenticated, (req, res) => {
    res.redirect('/api/admin/sales-approval');  // Redirect to approvals page
});

// GET '/tour-submitted' - Post-tour submission success
router.get('/tour-submitted', ensureAuthenticated, (req, res) => {
    // Redirect to index with properties
    propertyController.getSellPage(req, res);  // Or res.render('index', { ... });
});

// GET '/property-detail.html' - Fallback to login if not authenticated
router.get('/property-detail.html', (req, res) => {
    if (!req.user) return res.redirect('/api/auth/login');
    res.redirect('/api/properties/detail');  // Or render a default
});

module.exports = router;