function ensureLogin(req, res, next) {
    if (!req.session.user) {
        return res.redirect('/login');
    }

    next();
}

function ensureRole(role) {
    return (req, res, next) => {
        if (!req.session.user) {
            return res.redirect('/login');
        }

        if (req.session.user.role !== role) {
            return res.status(403).send('Akses ditolak!');
        }

        next();
    };
}

module.exports = {
    ensureLogin,
    ensureRole
};