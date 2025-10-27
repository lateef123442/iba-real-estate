const express = require('express');
const router = express.Router();
const propertyController = require('../controllers/propertyController');
const contactController = require('../controllers/contactController');
const { ensureAuthenticated } = require('../middleware/auth');

// Import upload middleware (assume exported from server.js; alternatively, define here)
const multer = require('multer');
const upload = multer({ dest: 'uploads/' });  // Redefine if not exported

// GET '/api/properties/buy-page.html' - Buy page
router.get('/buy-page.html', ensureAuthenticated, propertyController.getBuyPage);

// GET '/api/properties/rent-page.html' - Rent page
router.get('/rent-page.html', ensureAuthenticated, propertyController.getRentPage);

// GET '/api/properties/sell-page.html' - Sell page
router.get('/sell-page.html', ensureAuthenticated, propertyController.getSellPage);

// GET '/api/properties/customer-buy-page.html' - Customer buy (with filter)
router.get('/customer-buy-page.html', propertyController.getCustomerBuy);

// GET '/api/properties/customer-rent-page.html' - Customer rent
router.get('/customer-rent-page.html', propertyController.getCustomerRent);

// GET '/api/properties/costumer-sell-page.html' - Customer sell (original spelling)
router.get('/costumer-sell-page.html', propertyController.getCustomerSell);

// GET '/api/properties/search' - General search
router.get('/search', ensureAuthenticated, propertyController.search);

// GET '/api/properties/buy-search-form' - Buy-specific search
router.get('/buy-search-form', ensureAuthenticated, propertyController.buySearch);

// GET '/api/properties/property-detail' - Property details
router.get('/property-detail', ensureAuthenticated, propertyController.getPropertyDetail);

// POST '/api/properties/upload' - Upload property to approval (with Multer)
router.post('/upload', ensureAuthenticated, upload.fields([
    { name: 'image', maxCount: 10 },
    { name: 'video', maxCount: 5 }
]), propertyController.uploadProperty);

// GET '/api/properties/sold' - Mark as sold
router.get('/sold', ensureAuthenticated, propertyController.markSold);

// GET '/api/properties/sold-properties' - View sold properties
router.get('/sold-properties', ensureAuthenticated, propertyController.getSoldProperties);

// GET '/api/properties/edit-sold' - Edit sold form
router.get('/edit-sold', ensureAuthenticated, propertyController.getEditSold);

// POST '/api/properties/update-sold' - Update sold
router.post('/update-sold', ensureAuthenticated, propertyController.updateSold);

// POST '/api/properties/unsold' - Move back to active
router.post('/unsold', ensureAuthenticated, propertyController.unsold);

// POST '/api/properties/delete-sold' - Delete sold
router.post('/delete-sold', ensureAuthenticated, propertyController.deleteSold);

// POST '/api/properties/contact' - General contact form
router.post('/contact', ensureAuthenticated, contactController.submitContact);

// POST '/api/properties/detail-contact' - Property detail contact
router.post('/detail-contact', ensureAuthenticated, contactController.submitDetailContact);

// POST '/api/properties/submit-tour' - Submit tour request
router.post('/submit-tour', ensureAuthenticated, require('../controllers/adminController').submitTour);

module.exports = router;