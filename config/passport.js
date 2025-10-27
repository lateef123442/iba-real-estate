const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const bcrypt = require('bcrypt');
const connection = require('./database');

module.exports = function(app) {
    // Serialize user
    passport.serializeUser((user, done) => {
        done(null, user.id);
    });

    // Deserialize user
    passport.deserializeUser((id, done) => {
        connection.query('SELECT * FROM signin WHERE id = ?', [id], (err, results) => {
            if (err) return done(err);
            done(null, results[0]);
        });
    });

    // Local strategy for login (if using form-based auth; your code uses custom login, so this is optional)
    passport.use(new LocalStrategy(
        { usernameField: 'email', passwordField: 'password' },
        (email, password, done) => {
            connection.query('SELECT * FROM signin WHERE email = ?', [email], (err, results) => {
                if (err) return done(err);
                if (results.length === 0) return done(null, false, { message: 'Incorrect email' });
                const user = results[0];
                if (!bcrypt.compareSync(password, user.confirmPassword)) {
                    return done(null, false, { message: 'Incorrect password' });
                }
                return done(null, user);
            });
        }
    ));
};