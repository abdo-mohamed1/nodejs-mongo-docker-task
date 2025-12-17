module.exports = {
  ensureAuthenticated: (req, res, next) => {
    if (req.session && req.session.user) {
      return next();
    }
    req.flash('error', 'You must be logged in to view that page.');
    return res.redirect('/auth/login');
  },
  ensureGuest: (req, res, next) => {
    if (!req.session || !req.session.user) return next();
    return res.redirect('/products');
  }
};
