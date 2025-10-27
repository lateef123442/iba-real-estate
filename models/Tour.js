const connection = require('../config/database');

const Tour = {
    // Insert tour request
    insertRequest: (data, callback) => {
        const { name, email, phone, date, time } = data;
        const sql = 'INSERT INTO request_tour (name, email, phone, date, time) VALUES (?, ?, ?, ?, ?)';
        connection.query(sql, [name, email, phone, date, time], callback);
    },

    // Get all tour requests (with count)
    getAll: (callback) => {
        const sql = 'SELECT *, (SELECT COUNT(*) FROM request_tour) AS count FROM request_tour ORDER BY id DESC';
        connection.query(sql, callback);
    },

    // Get by ID
    getById: (id, callback) => {
        connection.query('SELECT * FROM request_tour WHERE id = ?', [id], callback);
    },

    // Approve/Decline: Send email and delete
    approveOrDecline: (id, status, callback) => {  // status: 'approve' or 'decline'
        Tour.getById(id, (err, results) => {
            if (err || results.length === 0) return callback(err || new Error('Not found'));
            const tour = results[0];

            // Email logic would be in controller; here just delete after "approval"
            const sql = 'DELETE FROM request_tour WHERE id = ?';
            connection.query(sql, [id], callback);
        });
    },

    // Insert home improvement request
    insertHomeImprovement: (data, callback) => {
        const { name, email, phone, message } = data;
        const sql = 'INSERT INTO homeImprovement (name, email, phone, message) VALUES (?, ?, ?, ?)';
        connection.query(sql, [name, email, phone, message], callback);
    }
};

module.exports = Tour;