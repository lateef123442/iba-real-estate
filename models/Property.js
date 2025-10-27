const connection = require('../config/database');

const Property = {
    // Get all properties (with optional filters)
    getAll: (filters = {}, callback) => {
        let sql = 'SELECT * FROM all_properties WHERE 1=1';
        let values = [];
        if (filters.rentSell) {
            sql += ' AND rentSell = ?';
            values.push(filters.rentSell);
        }
        if (filters.propertyType) {
            sql += ' AND `property-type` = ?';
            values.push(filters.propertyType);
        }
        if (filters.location) {
            sql += ' AND propertyAddress LIKE ?';
            values.push(`%${filters.location}%`);
        }
        if (filters.min_price) {
            sql += ' AND amount >= ?';
            values.push(filters.min_price);
        }
        if (filters.max_price) {
            sql += ' AND amount <= ?';
            values.push(filters.max_price);
        }
        if (filters.min_beds) {
            sql += ' AND bedrooms >= ?';
            values.push(filters.min_beds);
        }
        if (filters.min_baths) {
            sql += ' AND bathrooms >= ?';
            values.push(filters.min_baths);
        }
        sql += ' ORDER BY id DESC';
        connection.query(sql, values, callback);
    },

    // Get property by ID
    getById: (id, callback) => {
        connection.query('SELECT * FROM all_properties WHERE id = ?', [id], callback);
    },

    // Insert into sales_approval (for uploads)
    insertApproval: (data, callback) => {
        const { ownerName, ownerEmail, ownerPhone, propertyAddress, bedrooms, bathrooms, sqft, imagePaths, videoPaths, description, title, rentSell, amount, property_type } = data;
        const sql = `INSERT INTO sales_approval (ownerName, ownerEmail, ownerPhone, propertyAddress, bedrooms, bathrooms, sqft, image_data, video, description, title, rentSell, amount, \`property-type\`) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
        connection.query(sql, [ownerName, ownerEmail, ownerPhone, propertyAddress, bedrooms, bathrooms, sqft, imagePaths, videoPaths, description, title, rentSell, amount, property_type], callback);
    },

    // Approve: Move from sales_approval to all_properties
    approve: (id, callback) => {
        connection.query('SELECT * FROM sales_approval WHERE id = ?', [id], (err, results) => {
            if (err || results.length === 0) return callback(err || new Error('Property not found'));
            const property = results[0];

            const insertSql = `INSERT INTO all_properties (ownerName, ownerEmail, ownerPhone, propertyAddress, bedrooms, bathrooms, sqft, image_data, video, description, title, rentSell, amount, \`property-type\`) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
            connection.query(insertSql, [
                property.ownerName, property.ownerEmail, property.ownerPhone, property.propertyAddress,
                property.bedrooms, property.bathrooms, property.sqft, property.image_data, property.video,
                property.description, property.title, property.rentSell, property.amount, property.property_type
            ], (insertErr) => {
                if (insertErr) return callback(insertErr);

                // Insert amount into total_amount
                connection.query('INSERT INTO total_amount (amount) VALUES (?)', [property.amount], (amountErr) => {
                    if (amountErr) console.error('Amount insert error:', amountErr);  // Non-fatal

                    // Delete from sales_approval
                    connection.query('DELETE FROM sales_approval WHERE id = ?', [id], callback);
                });
            });
        });
    },

    // Decline: Delete from sales_approval
    decline: (id, callback) => {
        connection.query('DELETE FROM sales_approval WHERE id = ?', [id], callback);
    },

    // Mark as sold: Move from all_properties to sold_properties
    markSold: (id, callback) => {
        connection.query('SELECT * FROM all_properties WHERE id = ?', [id], (err, results) => {
            if (err || results.length === 0) return callback(err || new Error('Property not found'));
            const property = results[0];

            const insertSql = `INSERT INTO sold_properties (ownerName, ownerEmail, ownerPhone, propertyAddress, bedrooms, bathrooms, sqft, image_data, video, description, title, rentSell, amount, \`property-type\`) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
            connection.query(insertSql, [
                property.ownerName, property.ownerEmail, property.ownerPhone, property.propertyAddress,
                property.bedrooms, property.bathrooms, property.sqft, property.image_data, property.video,
                property.description, property.title, property.rentSell, property.amount, property['property-type']
            ], (insertErr) => {
                if (insertErr) return callback(insertErr);

                // Delete from all_properties
                connection.query('DELETE FROM all_properties WHERE id = ?', [id], callback);
            });
        });
    },

    // Get all sold properties
    getSold: (callback) => {
        connection.query('SELECT * FROM sold_properties ORDER BY id DESC', callback);
    },

    // Update sold property
    updateSold: (id, updates, callback) => {
        const setClause = Object.keys(updates).map(key => `${key} = ?`).join(', ');
        const values = Object.values(updates).concat(id);
        connection.query(`UPDATE sold_properties SET ${setClause} WHERE id = ?`, values, callback);
    },

    // Unsold: Move from sold_properties back to all_properties (FIXED: No duplication)
    unsold: (id, callback) => {
        connection.query('SELECT * FROM sold_properties WHERE id = ?', [id], (err, results) => {
            if (err || results.length === 0) return callback(err || new Error('Property not found'));
            const property = results[0];

            const insertSql = `INSERT INTO all_properties (ownerName, ownerEmail, ownerPhone, propertyAddress, bedrooms, bathrooms, sqft, image_data, video, description, title, rentSell, amount, \`property-type\`) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
            connection.query(insertSql, [
                property.ownerName, property.ownerEmail, property.ownerPhone, property.propertyAddress,
                property.bedrooms, property.bathrooms, property.sqft, property.image_data, property.video,
                property.description, property.title, property.rentSell, property.amount, property['property-type']
            ], (insertErr) => {
                if (insertErr) return callback(insertErr);

                // Delete from sold_properties (single line, no duplication)
                connection.query('DELETE FROM sold_properties WHERE id = ?', [id], callback);
            });
        });
    },

    // Delete sold property
    deleteSold: (id, callback) => {
        connection.query('DELETE FROM sold_properties WHERE id = ?', [id], callback);
    },

    // Get pending approvals
    getApprovals: (callback) => {
        connection.query('SELECT * FROM sales_approval ORDER BY id DESC', callback);
    },

    // Get approval by ID
    getApprovalById: (id, callback) => {
        connection.query('SELECT * FROM sales_approval WHERE id = ?', [id], callback);
    }
};

module.exports = Property;