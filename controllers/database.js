const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: process.env.DB_HOST,
    database: process.env.DB_DATABASE,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    port: Number(process.env.DB_PORT),
    multipleStatements: process.env.DB_MULTIPLE_STATEMENTS === 'true',
    queueLimit: Number(process.env.DB_QUEUE_LIMIT),
    acquireTimeout: Number(process.env.DB_ACQUIRE_TIMEOUT)
});

// Connect
connection.connect((error) => {
    if (error) {
        console.error('Database connection error:', error);
    } else {
        console.log('Database Connected!');
    }
});

module.exports = connection;