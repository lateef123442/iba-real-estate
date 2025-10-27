const Sales = require('../models/Sales');
const Tour = require('../models/Tour');
const Property = require('../models/Property');
const User = require('../models/User');
const transporter = require('../config/mailer');

const adminController = {
    // Sales tracker dashboard
    getSalesTracker: (req, res) => {
        const isAdmin = req.user?.email === 'ibarealestate2023@gmail.com';
        if (!isAdmin) return res.redirect('/?error=Admin access required');
        Sales.getStats((err, stats) => {
            if (err) return res.status(500).send('Server error');
            res.render('sales-tracker', { stats, isAdmin });
        });
    },

    // Tour requested page
    getTourRequested: (req, res) => {
        const isAdmin = req.user?.email === 'ibarealestate2023@gmail.com';
        if (!isAdmin) return res.redirect('/?error=Admin access required');
        Tour.getAll((err, results) => {
            if (err) return res.status(500).send('Server error');
            const rowCount = results[0]?.count || 0;
            res.render('requested-tour', { card: results, rowCount, isAdmin });
        });
    },

    // Approve tour
    approveTour: (req, res) => {
        const tourId = req.query.id;
        if (!tourId) return res.status(400).send('Tour ID required');
        Tour.getById(tourId, (err, results) => {
            if (err || results.length === 0) return res.status(404).send('Tour not found');
            const tour = results[0];

            const mailOptions = {
                from: process.env.EMAIL_USER,
                to: tour.email,
                subject: 'Tour Request Approved',
                html: `<p>Dear ${tour.name},</p><p>Your tour request has been approved.</p><p>Best regards,<br>Iba Real Estate</p>`
            };
            transporter.sendMail(mailOptions, (emailErr) => {
                if (emailErr) console.error('Email error:', emailErr);
                Tour.approveOrDecline(tourId, 'approve', (deleteErr) => {
                    if (deleteErr) return res.status(500).send('Error approving tour');
                    res.render('tour-approved-successfully');
                });
            });
        });
    },

    // Decline tour
    declineTour: (req, res) => {
        const tourId = req.query.id;
        if (!tourId) return res.status(400).send('Tour ID required');
        Tour.getById(tourId, (err, results) => {
            if (err || results.length === 0) return res.status(404).send('Tour not found');
            const tour = results[0];

            const mailOptions = {
                from: process.env.EMAIL_USER,
                to: tour.email,
                subject: 'Tour Request Declined',
                html: `<p>Dear ${tour.name},</p><p>Your tour request has been declined.</p><p>Best regards,<br>Iba Real Estate</p>`
            };
            transporter.sendMail(mailOptions, (emailErr) => {
                if (emailErr) console.error('Email error:', emailErr);
                Tour.approveOrDecline(tourId, 'decline', (deleteErr) => {
                    if (deleteErr) return res.status(500).send('Error declining tour');
                    res.render('tour-declined-successfully');
                });
            });
        });
    },

    // Post-approval/decline redirects (with data refresh)
    getTourApprovedSuccessfully: (req, res) => {
        const isAdmin = req.user?.email === 'ibarealestate2023@gmail.com';
        Tour.getAll((err, results) => {
            if (err) return res.status(500).send('Server error');
            const rowCount = results[0]?.count || 0;
            res.render('requested-tour', { card: results, rowCount, isAdmin });
        });
    },

    getTourDeclinedSuccessfully: (req, res) => {
        const isAdmin = req.user?.email === 'ibarealestate2023@gmail.com';
        Tour.getAll((err, results) => {
            if (err) return res.status(500).send('Server error');
            const rowCount = results[0]?.count || 0;
            res.render('requested-tour', { card: results, rowCount, isAdmin });
        });
    },

    // View customers
    getCustomers: (req, res) => {
        const isAdmin = req.user?.email === 'ibarealestate2023@gmail.com';
        if (!isAdmin) return res.redirect('/?error=Admin access required');
        User.getAll((err, customers) => {
            if (err) return res.status(500).send('Server error');
            User.countAll((countErr, countResults) => {
                const rowCount = countResults[0]?.count || 0;
                res.render('customers', { customers, rowCount, isAdmin });
            });
        });
    },

    // Other admin pages (e.g., notifications, settings, messages - render only, no DB)
    getNotifications: (req, res) => {
        const isAdmin = req.user?.email === 'ibarealestate2023@gmail.com';
        res.render('notification-page', { isAdmin });
    },

    getMessages: (req, res) => {
        const isAdmin = req.user?.email === 'ibarealestate2023@gmail.com';
        res.render('message-page', { isAdmin });
    },

    getSettings: (req, res) => {
        const isAdmin = req.user?.email === 'ibarealestate2023@gmail.com';
        res.render('setting-page', { isAdmin });
    },

    getHomeImprovement: (req, res) => {
        const isAdmin = req.user?.email === 'ibarealestate2023@gmail.com';
        res.render('home-improvemet-page', { isAdmin });
    },

    // Submit tour request (from property detail)
    submitTour: (req, res) => {
        const { name, email, phone, date, time } = req.body;
        Tour.insertRequest({ name, email, phone, date, time }, (err) => {
            if (err) return res.status(500).send('Error submitting tour');
            res.render('tour-submitted');
        });
    }
};

module.exports = adminController;