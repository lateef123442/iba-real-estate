// Ensure authenticated
function ensureAuthenticated(req, res, next) {
    if (req.isAuthenticated()) {
        return next();
    }
    res.redirect('/api/auth/login');
}

// Require login (session-based)
function requireLogin(req, res, next) {
    if (!req.session.user) {
        return res.redirect('/api/auth/login');
    }
    next();
}

// Check admin (email-based)
function isAdmin(req, res, next) {
    const isAdminUser = req.user && req.user.email === 'ibarealestate2023@gmail.com';
    req.isAdmin = isAdminUser;
    next();
}

module.exports = { ensureAuthenticated, requireLogin, isAdmin };