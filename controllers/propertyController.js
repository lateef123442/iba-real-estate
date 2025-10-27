const Property = require('../models/Property');  // Optional; using direct queries for now
const connection = require('../config/database');  // For direct DB access


const propertyController = {
    // Home/Website (3 properties)
    getHome: (req, res) => {
        connection.query("SELECT * FROM all_properties LIMIT 3", (err, card) => {
            if (err) {
                console.error(err.message);
                return res.status(500).send('Server error');
            }
            res.render('website', { card });
        });
    },

    // Buy page (sell properties)
    getBuyPage: (req, res) => {
        const isAdmin = req.user?.email === 'ibarealestate2023@gmail.com';
        connection.query("SELECT * FROM all_properties WHERE rentSell = 'sell'", (err, card) => {
            if (err) {
                console.error(err.message);
                return res.status(500).send('Server error');
            }
            res.render('buy-page', { card, isAdmin });
        });
    },

    // Rent page
    getRentPage: (req, res) => {
        const isAdmin = req.user?.email === 'ibarealestate2023@gmail.com';
        connection.query("SELECT * FROM all_properties WHERE rentSell = 'rent'", (err, card) => {
            if (err) {
                console.error(err.message);
                return res.status(500).send('Server error');
            }
            res.render('rent-page', { card, isAdmin });
        });
    },

    // Sell page (all properties)
    getSellPage: (req, res) => {
        const isAdmin = req.user?.email === 'ibarealestate2023@gmail.com';
        connection.query("SELECT * FROM all_properties", (err, card) => {
            if (err) {
                console.error(err.message);
                return res.status(500).send('Server error');
            }
            res.render('sell-page', { card, isAdmin });
        });
    },

    // Customer buy/rent/sell pages (with property_type filter)
    getCustomerBuy: (req, res) => {
        let query = "SELECT * FROM all_properties WHERE rentSell = 'sell'";
        let params = [];
        if (req.query.property_type && req.query.property_type !== 'all') {
            query += " AND `property-type` = ?";
            params.push(req.query.property_type);
        }
        connection.query(query, params, (err, card) => {
            if (err) {
                console.error(err.message);
                return res.status(500).send('Server error');
            }
            res.render('customer-buy-page', { card });
        });
    },

    getCustomerRent: (req, res) => {
        let query = "SELECT * FROM all_properties WHERE rentSell = 'rent'";
        let params = [];
        if (req.query.property_type && req.query.property_type !== 'all') {
            query += " AND `property-type` = ?";
            params.push(req.query.property_type);
        }
        connection.query(query, params, (err, card) => {
            if (err) {
                console.error(err.message);
                return res.status(500).send('Server error');
            }
            res.render('customer-rent-page', { card });
        });
    },

    getCustomerSell: (req, res) => {
        let query = "SELECT * FROM all_properties WHERE rentSell = 'rent'";  // Original logic; adjust if needed
        let params = [];
        if (req.query.property_type && req.query.property_type !== 'all') {
            query += " AND `property-type` = ?";
            params.push(req.query.property_type);
        }
        connection.query(query, params, (err, card) => {
            if (err) {
                console.error(err.message);
                return res.status(500).send('Server error');
            }
            res.render('costumer-sell-page', { card });
        });
    },

    // Search (general)
    search: (req, res) => {
        const isAdmin = req.user?.email === 'ibarealestate2023@gmail.com';
        const { location, min_price, max_price, min_beds, min_baths } = req.query;
        let sql = "SELECT * FROM all_properties WHERE 1=1";
        let values = [];
        if (location) {
            sql += " AND propertyAddress LIKE ?";
            values.push(`%${location}%`);
        }
        if (min_price) {
            sql += " AND amount >= ?";
            values.push(min_price);
        }
        if (max_price) {
            sql += " AND amount <= ?";
            values.push(max_price);
        }
        if (min_beds) {
            sql += " AND bedrooms >= ?";
            values.push(min_beds);
        }
        if (min_baths) {
            sql += " AND bathrooms >= ?";
            values.push(min_baths);
        }
        connection.query(sql, values, (err, card) => {
            if (err) {
                console.error(err.message);
                return res.status(500).send('Server error');
            }
            res.render('index', { card, isAdmin });
        });
    },

    // Buy search
    buySearch: (req, res) => {
        const isAdmin = req.user?.email === 'ibarealestate2023@gmail.com';
        const { location, min_price, max_price, min_beds, min_baths } = req.query;
        let sql = "SELECT * FROM all_properties WHERE rentSell = 'sell'";
        let values = [];
        if (location) {
            sql += " AND propertyAddress LIKE ?";
            values.push(`%${location}%`);
        }
        if (min_price) {
            sql += " AND amount >= ?";
            values.push(parseInt(min_price));
        }
        if (max_price) {
            sql += " AND amount <= ?";
            values.push(parseInt(max_price));
        }
        if (min_beds) {
            sql += " AND bedrooms >= ?";
            values.push(parseInt(min_beds));
        }
        if (min_baths) {
            sql += " AND bathrooms >= ?";
            values.push(parseInt(min_baths));
        }
        connection.query(sql, values, (err, card) => {
            if (err) {
                console.error(err.message);
                return res.status(500).send('Server error');
            }
            res.render('buy-page', { card, isAdmin });
        });
    },

    // Property details
    getPropertyDetail: (req, res) => {
        const propertyId = req.query.id;
        if (!propertyId) return res.status(400).send('Property ID is required.');
        const isAdmin = req.user?.email === 'ibarealestate2023@gmail.com';
        connection.query("SELECT * FROM all_properties WHERE id = ?", [propertyId], (err, results) => {
            if (err) {
                console.error(err.message);
                return res.status(500).send('Database query error.');
            }
            if (results.length === 0) return res.status(404).send('No property found with that ID.');
            res.render('view-details', {
                property: results[0],
                isAdmin,
                userId: req.user?.id,
                userEmail: req.user?.email
            });
        });
    },

    // Upload property (plain function—Multer applied in route)
    uploadProperty: (req, res) => {
        const {
            ownerName, ownerEmail, ownerPhone, propertyAddress,
            bedrooms, bathrooms, sqft, description, title,
            rentSell, amount, property_type
        } = req.body;

        // Handle files from Multer
        const imagePaths = req.files?.image ? req.files.image.map(file => file.path).join(',') : '';
        const videoPaths = req.files?.video ? req.files.video.map(file => file.path).join(',') : '';

        const sql = `
            INSERT INTO sales_approval 
            (ownerName, ownerEmail, ownerPhone, propertyAddress, bedrooms, bathrooms, sqft, image_data, video, description, title, rentSell, amount, property_type) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const values = [
            ownerName, ownerEmail, ownerPhone, propertyAddress,
            bedrooms, bathrooms, sqft, imagePaths, videoPaths,
            description, title, rentSell, amount, property_type
        ];

        connection.query(sql, values, (err) => {
            if (err) {
                console.error('Error inserting data:', err);
                return res.status(500).send('Error inserting data: ' + err.message);
            }
            res.render('sell-uploaded-successfully');
        });
    },

    // Mark as sold
    markSold: (req, res) => {
        const propertyId = req.query.id;
        if (!propertyId || isNaN(propertyId)) {
            return res.redirect('/sell-page.html?error=Invalid property ID. Please try again.');
        }

        connection.query('SELECT * FROM all_properties WHERE id = ?', [propertyId], (err, results) => {
            if (err) {
                console.error('DB fetch error:', err);
                return res.redirect('/sell-page.html?error=Database error. Please contact support.');
            }
            if (results.length === 0) {
                return res.redirect('/sell-page.html?error=Property not found.');
            }
            const property = results[0];

            const insertQuery = `
                INSERT INTO sold_properties (
                    ownerName, ownerEmail, ownerPhone, propertyAddress, 
                    bedrooms, bathrooms, description, sqft, 
                    image_data, video, amount, title, rentSell, \`property-type\`
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;
            
            const insertValues = [
                property.ownerName || '',
                property.ownerEmail || '',
                property.ownerPhone || '',
                property.propertyAddress || '',
                property.bedrooms || '0',
                property.bathrooms || '0',
                property.description || '',
                property.sqft || '0',
                property.image_data,
                property.video,
                property.amount || null,
                property.title || null,
                property.rentSell || null,
                property['property-type'] || null
            ];
            
            connection.query(insertQuery, insertValues, (insertErr) => {
                if (insertErr) {
                    console.error('DB insert error:', insertErr);
                    return res.redirect('/sell-page.html?error=Failed to mark property as sold. Please try again.');
                }

                connection.query('DELETE FROM all_properties WHERE id = ?', [propertyId], (deleteErr) => {
                    if (deleteErr) {
                        console.error('DB delete error:', deleteErr);
                    }
                    res.redirect(`/index.html?success=sold&title=${encodeURIComponent(property.title || 'Property')}`);
                });
            });
        });
    },

    // View sold properties
    getSoldProperties: (req, res) => {
        const isAdmin = req.user?.email === 'ibarealestate2023@gmail.com';
        connection.query('SELECT * FROM sold_properties ORDER BY id DESC', (err, results) => {
            if (err) {
                console.error('DB fetch sold properties error:', err);
                return res.status(500).send('Server error');
            }
            res.render('sold-properties', { soldProperties: results, isAdmin });
        });
    },

    // Edit sold (render form)
    getEditSold: (req, res) => {
        const propertyId = req.query.id;
        if (!propertyId || isNaN(propertyId)) {
            return res.redirect('/sold-properties?error=Invalid property ID.');
        }
        connection.query('SELECT * FROM sold_properties WHERE id = ?', [propertyId], (err, results) => {
            if (err) {
                console.error('DB fetch for edit error:', err);
                return res.status(500).send('Server error');
            }
            if (results.length === 0) {
                return res.redirect('/sold-properties?error=Property not found.');
            }
            const isAdmin = req.user?.email === 'ibarealestate2023@gmail.com';
            res.render('edit-sold', { property: results[0], isAdmin });
        });
    },

    // Update sold
    updateSold: (req, res) => {
        const propertyId = req.body.id;
        if (!propertyId || isNaN(propertyId)) {
            return res.redirect('/sold-properties?error=Invalid property ID.');
        }
        const updates = {
            title: req.body.title || null,
            description: req.body.description || '',
            amount: req.body.amount || null,
            propertyAddress: req.body.propertyAddress || '',
            bedrooms: req.body.bedrooms || '0',
            bathrooms: req.body.bathrooms || '0',
            sqft: req.body.sqft || '0',
            ownerName: req.body.ownerName || '',
            ownerEmail: req.body.ownerEmail || '',
            ownerPhone: req.body.ownerPhone || '',
            rentSell: req.body.rentSell || null,
            'property-type': req.body['property-type'] || null
        };

        const setClause = Object.keys(updates).map(key => `${key} = ?`).join(', ');
        const values = Object.values(updates).concat(propertyId);
        connection.query(`UPDATE sold_properties SET ${setClause} WHERE id = ?`, values, (updateErr) => {
            if (updateErr) {
                console.error('DB update error:', updateErr);
                return res.redirect('/sold-properties?error=Failed to update property.');
            }
            res.redirect('/sold-properties?success=Property updated successfully!');
        });
    },

    // Unsold (move back to active)
    unsold: (req, res) => {
        const propertyId = req.body.id;
        if (!propertyId || isNaN(propertyId)) {
            return res.redirect('/sold-properties?error=Invalid property ID.');
        }

        connection.query('SELECT * FROM sold_properties WHERE id = ?', [propertyId], (err, results) => {
            if (err) {
                console.error('DB fetch for unsold error:', err);
                return res.redirect('/sold-properties?error=Database error.');
            }
            if (results.length === 0) {
                return res.redirect('/sold-properties?error=Property not found.');
            }
            const property = results[0];

            const insertQuery = `
                INSERT INTO all_properties (
                    ownerName, ownerEmail, ownerPhone, propertyAddress, 
                    bedrooms, bathrooms, description, sqft, 
                    image_data, video, amount, title, rentSell, \`property-type\`
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;

            const insertValues = [
                property.ownerName || '',
                property.ownerEmail || '',
                property.ownerPhone || '',
                property.propertyAddress || '',
                property.bedrooms || '0',
                property.bathrooms || '0',
                property.description || '',
                property.sqft || '0',
                property.image_data,
                property.video,
                property.amount || null,
                property.title || null,
                property.rentSell || null,
                property['property-type'] || null
            ];

            connection.query(insertQuery, insertValues, (insertErr) => {
                if (insertErr) {
                    console.error('DB insert to all_properties error:', insertErr);
                    return res.redirect('/sold-properties?error=Failed to move property back to sales.');
                }

                connection.query('DELETE FROM sold_properties WHERE id = ?', [propertyId], (deleteErr) => {
                    if (deleteErr) {
                        console.error('DB delete from sold_properties error:', deleteErr);
                        return res.redirect('/sold-properties?error=Failed to remove from sold list.');
                    }
                    res.redirect('/sold-properties?success=Property moved back to active sales!');
                });
            });
        });
    },

    // Delete sold
    deleteSold: (req, res) => {
        const propertyId = req.body.id;
        if (!propertyId || isNaN(propertyId)) {
            return res.redirect('/sold-properties?error=Invalid property ID.');
        }
        connection.query('DELETE FROM sold_properties WHERE id = ?', [propertyId], (deleteErr, result) => {
            if (deleteErr) {
                console.error('DB delete error:', deleteErr);
                return res.redirect('/sold-properties?error=Failed to delete property.');
            }
            if (result.affectedRows === 0) {
                return res.redirect('/sold-properties?error=Property not found.');
            }
            res.redirect('/sold-properties?success=Property deleted successfully!');
        });
    },

    // Get approvals (for admin)
    getApprovals: (req, res) => {
        const isAdmin = req.user?.email === 'ibarealestate2023@gmail.com';
        if (!isAdmin) return res.redirect('/?error=Admin access required');
        connection.query("SELECT * FROM sales_approval", (err, card) => {
            if (err) {
                console.error(err.message);
                return res.status(500).send('Server error');
            }
            res.render('sales-approval', { card, isAdmin });
        });
    },

    // Approve property
    approve: (req, res) => {
        const propertyId = req.query.id;
        if (!propertyId) return res.status(400).send('Property ID is required.');

        connection.query("SELECT * FROM sales_approval WHERE id = ?", [propertyId], (err, results) => {
            if (err) {
                console.error(err.message);
                return res.status(500).send('Database query error.');
            }
            if (results.length === 0) return res.status(404).send('No property found with that ID.');

            const property = results[0];

            const sqlInsertSell = `
                INSERT INTO all_properties 
                (ownerName, ownerEmail, ownerPhone, propertyAddress, bedrooms, bathrooms, sqft, image_data, video, description, title, rentSell, amount, \`property-type\`) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;
            connection.query(sqlInsertSell, [
                property.ownerName,
                property.ownerEmail,
                property.ownerPhone,
                property.propertyAddress,
                property.bedrooms,
                             property.bathrooms,
                property.sqft,
                property.image_data,
                property.video,
                property.description,
                property.title,
                property.rentSell,
                property.amount,
                property.property_type
            ], (insertErr) => {
                if (insertErr) {
                    console.error(insertErr.message);
                    return res.status(500).send('Error inserting into all_properties.');
                }

                // Insert the amount into the total_amount table
                const sqlInsertTotal = `INSERT INTO total_amount (amount) VALUES (?)`;
                connection.query(sqlInsertTotal, [property.amount], (amountErr) => {
                    if (amountErr) {
                        console.error(amountErr.message);
                        return res.status(500).send('Error inserting into total_amount.');
                    }

                    // Now delete the property from the sales_approval table
                    const sqlDelete = `DELETE FROM sales_approval WHERE id = ?`;
                    connection.query(sqlDelete, [propertyId], (deleteErr) => {
                        if (deleteErr) {
                            console.error(deleteErr.message);
                            return res.status(500).send('Error deleting from sales_approval.');
                        }

                        return res.render('sales-approved-successfully');
                    });
                });
            });
        });
    },

    // Decline property
    decline: (req, res) => {
        const propertyId = req.query.id; // Get the ID from the request body
        
        // Check if the ID is provided
        if (!propertyId) {
            return res.status(400).send('Property ID is required.');
        }

        // Query the database for the specific property
        connection.query("SELECT * FROM sales_approval WHERE id = ?", [propertyId], (err, results) => {
            if (err) {
                console.error(err.message);
                return res.status(500).send('Database query error.');
            }

            // Check if any property was found
            if (results.length > 0) {
                const property = results[0];
                
                // Now delete the property from the sales_approval table
                const sqlDelete = `DELETE FROM sales_approval WHERE id = ?`;
                connection.query(sqlDelete, [propertyId], (err, deleteResults) => {
                    if (err) {
                        console.error(err.message);
                        return res.status(500).send('Error deleting from sales_approval.');
                    }

                    return res.render('sales-declined-successfully');
                });
            } else {
                return res.status(404).send('No property found with that ID.');
            }
        });
    },

    // View specific approval (for details)
    viewApproval: (req, res) => {
        // Get the ID from the query parameters
        // Check if the user is logged in
        if (!req.user) {
            return res.status(401).send('Unauthorized: Please log in first.');
        }

        const userId = req.user.id; // Get the user ID from the session
        const userEmail = req.user.email; // Get the user email from the session
        
        // Query to get the user's details from the signin database
        const sqlSelect = `SELECT * FROM signin WHERE id = ?`;
        connection.query(sqlSelect, [userId], (err, results) => {
            if (err) {
                console.error(err.message);
                return res.status(500).send('Server error');
            }

            if (results.length > 0) {
                const user = results[0]; // Get the user details

                // Determine if the user is an admin based on their email
                const isAdmin = userEmail === 'ibarealestate2023@gmail.com';
                const propertyId = req.query.id;
                // Query the database for the specific property
                connection.query("SELECT * FROM sales_approval WHERE id = ?", [propertyId], (err, card) => {
                    if (err) {
                        console.error(err.message);
                        return res.status(500).send('Database query error.');
                    } else {
                        if (card.length > 0) {
                            // Render the request-tour page with the property data
                            res.render('request-tour', {
                                property: card[0],
                                isAdmin, // Pass the isAdmin flag
                                userId: user.id,
                                userEmail: user.email
                            });
                        } else {
                            res.status(404).send('No property found with that ID.');
                        }
                    }
                });
            } else {
                return res.status(404).send('User not found');
            }
        });
    }
};

module.exports = propertyController;