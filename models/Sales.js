const connection = require('../config/database');

const Sales = {
    // Insert total amount (from approval)
    insertTotalAmount: (amount, callback) => {
        const sql = 'INSERT INTO total_amount (amount) VALUES (?)';
        connection.query(sql, [amount], callback);
    },

    // Get dashboard stats (run multiple queries)
    getStats: (callback) => {
        const stats = {};

        // Helper to run sequential queries
        function runQueries(queryIndex) {
            const queries = [
                // 1. Pending sales
                () => connection.query('SELECT COUNT(*) as count FROM sales_approval', (err, res) => {
                    stats.pendingSales = res[0]?.count || 0;
                    nextQuery();
                }),
                // 2. All properties (active sales)
                () => connection.query('SELECT COUNT(*) as count FROM all_properties', (err, res) => {
                    stats.allSales = res[0]?.count || 0;
                    nextQuery();
                }),
                // 3. Sold properties
                () => connection.query('SELECT COUNT(*) as count FROM sold_properties', (err, res) => {
                    stats.soldProperties = res[0]?.count || 0;
                    nextQuery();
                }),
                // 4. Customers
                () => connection.query('SELECT COUNT(DISTINCT email) as count FROM signin', (err, res) => {
                    stats.customers = res[0]?.count || 0;
                    nextQuery();
                }),
                // 5. Sold this month
                () => connection.query(
                    'SELECT COUNT(*) as count FROM sold_properties WHERE MONTH(created_at) = MONTH(CURDATE()) AND YEAR(created_at) = YEAR(CURDATE())',
                    (err, res) => {
                        stats.soldThisMonth = res[0]?.count || 0;
                        nextQuery();
                    }
                ),
                // 6. Property types
                () => connection.query(
                    "SELECT `property-type` as type, COUNT(*) as count FROM all_properties WHERE `property-type` IN ('Plots of Land', 'Duplex/Bangalow/Storey building', 'Self Contain') GROUP BY `property-type`",
                    (err, res) => {
                        stats.propertyTypes = res || [];
                        nextQuery();
                    }
                ),
                // 7. Monthly sold (last 12 months)
                () => connection.query(
                    "SELECT DATE_FORMAT(created_at, '%b %Y') as month, COUNT(*) as count " +
                    "FROM sold_properties " +
                    "WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 12 MONTH) " +
                    "GROUP BY DATE_FORMAT(created_at, '%Y-%m') " +
                    "ORDER BY DATE_FORMAT(created_at, '%Y-%m') ASC",
                    (err, res) => {
                        stats.monthlySold = res.map(row => ({
                            month: row.month,
                            count: parseInt(row.count) || 0
                        })) || [];
                        nextQuery();
                    }
                )
            ];

            function nextQuery() {
                if (queryIndex < queries.length) {
                    queries[queryIndex]();
                } else {
                    callback(null, stats);
                }
            }
            nextQuery();
        }

        runQueries(0);
    }
};

module.exports = Sales;