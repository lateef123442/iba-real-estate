// config/mailer.js
const nodemailer = require('nodemailer');
require('dotenv').config(); // If not already loaded globally

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST, // e.g., 'smtp.gmail.com'
  port: process.env.SMTP_PORT, // e.g., 587
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER, // Your email
    pass: process.env.SMTP_PASS, // Your app password
  },
});

// Optional: Test the connection
transporter.verify((error, success) => {
  if (error) {
    console.error('Mailer setup error:', error);
  } else {
    console.log('Mailer ready!');
  }
});

module.exports = transporter;