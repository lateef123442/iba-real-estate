const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    database: process.env.DB_DATABASE || 'your_db_name',  // Replace with your DB name
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    port: Number(process.env.DB_PORT) || 3306,
    multipleStatements: process.env.DB_MULTIPLE_STATEMENTS === 'true' || true,
    queueLimit: Number(process.env.DB_QUEUE_LIMIT) || 30
    // Removed acquireTimeout (deprecated); add connectTimeout: 10000 if needed for connection timeout
});

// Connect to the database
connection.connect((error) => {
    if (error) {
        console.error('Database connection error:', error);
        return;
    }
    console.log('Database Connected!');
});

module.exports = connection;