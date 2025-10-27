const transporter = require('../config/mailer');
const Tour = require('../models/Tour');
const validator = require('validator');

const contactController = {
    // Submit home improvement request
    submitHomeImprovement: (req, res) => {
        const { name, email, phone, message } = req.body;
        Tour.insertHomeImprovement({ name, email, phone, message }, (err) => {
            if (err) return res.status(500).send('Error submitting request');
            res.render('tour-submitted');  // Reuse success template
        });
    },

    // Send message (from message page)
    sendMessage: (req, res) => {
        const { message } = req.body;
        if (!message || typeof message !== 'string') {
            return res.status(400).json({ error: 'Invalid message format' });
        }

        const userId = req.user.id;
        // Fetch user details
        connection.query('SELECT firstName, email FROM signin WHERE id = ?', [userId], (err, results) => {  // Direct query for simplicity
            if (err || results.length === 0) return res.status(500).json({ error: 'User not found' });
            const user = results[0];

            const mailOptions = {
                from: user.email,
                to: 'ibarealestate2023@gmail.com',
                subject: `New Message from ${user.firstName}`,
                html: `<p><strong>From:</strong> ${user.firstName} (${user.email})</p><p><strong>Message:</strong> ${message}</p>`
            };

            transporter.sendMail(mailOptions, (emailErr) => {
                if (emailErr) return res.status(500).json({ error: 'Failed to send message' });
                res.json({ success: true, message: 'Message sent successfully' });
            });
        });
    },

    // General contact form
    submitContact: (req, res) => {
        const { name, email, phone, subject, message } = req.body;

        if (!name || !email || !phone || !message) {
            return res.status(400).json({ success: false, message: 'All fields are required' });
        }

        if (!validator.isEmail(email)) {
            return res.status(400).json({ success: false, message: 'Invalid email' });
        }

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: 'admin@ibarealestate.com',  // Your admin email
            subject: `Contact Form: ${subject || 'New Inquiry'}`,
            html: `
                <h2>New Contact from IBA Real Estate</h2>
                <p><strong>Name:</strong> ${name}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Phone:</strong> ${phone}</p>
                <p><strong>Subject:</strong> ${subject || 'N/A'}</p>
                <p><strong>Message:</strong> ${message.replace(/\n/g, '<br>')}</p>
            `
        };

        transporter.sendMail(mailOptions, (emailErr) => {
            if (emailErr) return res.status(500).json({ success: false, message: 'Failed to send' });
            res.json({ success: true, message: 'Message sent successfully!' });
        });
    },

    // Property detail contact
    submitDetailContact: (req, res) => {
        const { name, email, phone, message } = req.body;
        const subject = 'Property Enquiry';

        if (!name || !email || !phone || !message) {
            return res.status(400).json({ success: false, message: 'All fields are required' });
        }

        if (!validator.isEmail(email)) {
            return res.status(400).json({ success: false, message: 'Invalid email' });
        }

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: 'admin@ibarealestate.com',
            subject: `Property Enquiry: ${subject}`,
            html: `
                <h2>New Property Enquiry</h2>
                <p><strong>Name:</strong> ${name}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Phone:</strong> ${phone}</p>
                <p><strong>Message:</strong> ${message.replace(/\n/g, '<br>')}</p>
            `
        };

        transporter.sendMail(mailOptions, (emailErr, info) => {
            if (emailErr) {
                console.error('Email error:', emailErr);
                return res.status(500).json({ success: false, message: 'Failed to send enquiry' });
            }
            console.log('Enquiry sent:', info.response);
            res.json({ success: true, message: 'Enquiry sent successfully!' });        });
    }
};

module.exports = contactController;