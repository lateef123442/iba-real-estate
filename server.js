const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const session = require('express-session');
const passport = require('passport');
const multer = require('multer');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session middleware
app.use(session({
    secret: process.env.SESSION_SECRET || 'lateef.2008',
    resave: false,
    saveUninitialized: true
}));

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());
require('./config/passport')(app);  // Pass app if needed for local strategy

// Multer setup for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = 'uploads/';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// View engine and static files
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use('/img', express.static(path.join(__dirname, 'public', 'img')));
app.use('/css', express.static(path.join(__dirname, 'public', 'css')));
app.use('/plugins', express.static(path.join(__dirname, 'public', 'plugins')));
app.use('/dist', express.static(path.join(__dirname, 'public', 'dist')));
app.use('/js', express.static(path.join(__dirname, 'public', 'js')));
app.use('/data', express.static(path.join(__dirname, 'public', 'data')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Body parser (for large payloads)
const bodyParser = require('body-parser');
app.use(bodyParser.json({ limit: '50mb' }));
app.use(bodyParser.urlencoded({ limit: '50mb', extended: true, parameterLimit: 1000000 }));

// Import and mount routes
app.use('/', require('./routes/index'));       // Home/website
app.use('/', require('./routes/auth')); // Auth routes (prefixed for API feel)
app.use('/', require('./routes/properties')); // Property routes
app.use('/', require('./routes/admin')); // Admin routes

/*app.use('/', require('./routes/index'));       // Home/website
app.use('/api/auth', require('./routes/auth')); // Auth routes (prefixed for API feel)
app.use('/api/properties', require('./routes/properties')); // Property routes
app.use('/api/admin', require('./routes/admin')); // Admin routes
*/

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send('Something broke!');
});

// Start server
const PORT = 8000;
app.listen(PORT, () => {
    app.timeout = 0;
    console.log(`IBA Real Estate Server is running at port ${PORT}`);
});