const connection = require('../config/database');

const User = {
    // Register user
    register: (userData, callback) => {
        const { firstName, middleName, lastName, email, phone, hashedPassword } = userData;
        const sql = 'INSERT INTO signin (firstName, middleName, lastName, email, phone, confirmPassword) VALUES (?, ?, ?, ?, ?, ?)';
        connection.query(sql, [firstName, middleName, lastName, email, phone, hashedPassword], callback);
    },

    // Find by email
    findByEmail: (email, callback) => {
        connection.query('SELECT * FROM signin WHERE email = ?', [email], callback);
    },

    // Count by email
    countByEmail: (email, callback) => {
        connection.query('SELECT COUNT(*) AS count FROM signin WHERE email = ?', [email], callback);
    },

    // Find by ID
    findById: (id, callback) => {
        connection.query('SELECT * FROM signin WHERE id = ?', [id], callback);
    },

    // Update profile
    update: (id, updates, callback) => {
        const { firstName, middleName, lastName, email, phone } = updates;
        const sql = 'UPDATE signin SET firstName = ?, middleName = ?, lastName = ?, email = ?, phone = ? WHERE id = ?';
        connection.query(sql, [firstName, middleName, lastName, email, phone, id], callback);
    },

    // Get all customers
    getAll: (callback) => {
        connection.query('SELECT id, firstName, middleName, lastName, email, phone FROM signin', callback);
    },

    // Count customers
    countAll: (callback) => {
        connection.query('SELECT COUNT(DISTINCT email) as count FROM signin', callback);
    }
};

module.exports = User;