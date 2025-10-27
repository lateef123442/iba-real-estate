const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const contactController = require('../controllers/contactController');
const propertyController = require('../controllers/propertyController'); // <-- Ensure this is added
const { ensureAuthenticated } = require('../middleware/auth');

// Temporary debug logs (remove after fixing)
console.log('adminController:', Object.keys(adminController)); // List exported methods
console.log('propertyController methods:', Object.keys(propertyController)); // Should include 'getApprovals', 'approve', etc.
console.log('contactController methods:', Object.keys(contactController));
console.log('ensureAuthenticated type:', typeof ensureAuthenticated); // Should be 'function'

// GET '/api/admin/sales-approval.html' - Sales approvals
// Changed to propertyController.getApprovals (as your comment suggests—it exists there!)
router.get('/sales-approval.html', ensureAuthenticated, propertyController.getApprovals);

// GET '/api/admin/approve' - Approve property
router.get('/approve', ensureAuthenticated, propertyController.approve);

// GET '/api/admin/decline' - Decline property
router.get('/decline', ensureAuthenticated, propertyController.decline);

// GET '/api/admin/view' - View specific approval
router.get('/view', ensureAuthenticated, propertyController.viewApproval);

// GET '/api/admin/tour-requested.html' - Tour requests
router.get('/tour-requested.html', ensureAuthenticated, adminController.getTourRequested);

// GET '/api/admin/approve-tour' - Approve tour
router.get('/approve-tour', ensureAuthenticated, adminController.approveTour);

// GET '/api/admin/decline-tour' - Decline tour
router.get('/decline-tour', ensureAuthenticated, adminController.declineTour);

// GET '/api/admin/tour-approved-successfully' - Post-approve redirect
router.get('/tour-approved-successfully', ensureAuthenticated, adminController.getTourApprovedSuccessfully);

// GET '/api/admin/tour-declined-successfully' - Post-decline redirect
router.get('/tour-declined-successfully', ensureAuthenticated, adminController.getTourDeclinedSuccessfully);

// GET '/api/admin/view-customers.html' - View customers
router.get('/view-customers.html', ensureAuthenticated, adminController.getCustomers);

// POST '/api/admin/improvement-request-form' - Home improvement submission
router.post('/improvement-request-form', ensureAuthenticated, contactController.submitHomeImprovement);

// POST '/api/admin/message' - Send message
router.post('/message', ensureAuthenticated, contactController.sendMessage);

// GET '/api/admin/request-tour' - Request tour form (from property)
router.get('/request-tour', ensureAuthenticated, (req, res) => {
    const propertyId = req.query.id;
    if (!propertyId) return res.status(400).send('Property ID required');
    // Fetch property and render (reuse view logic)
    const connection = require('../config/database');
    connection.query('SELECT * FROM all_properties WHERE id = ?', [propertyId], (err, card) => {
        if (err || card.length === 0) return res.status(404).send('Property not found');
        const isAdmin = req.user.email === 'ibarealestate2023@gmail.com';
        res.render('request-tour', { property: card[0], isAdmin, userId: req.user.id, userEmail: req.user.email });
    });
});

module.exports = router;