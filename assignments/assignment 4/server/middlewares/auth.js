// Session checks for the server-rendered pages
module.exports = {
  ensureAuthenticated: function (req, res, next) {
    if (req.session.user) {
      return next();
    }
    req.flash('error', 'Please log in to continue');
    res.redirect('/auth/login?next=' + encodeURIComponent(req.originalUrl));
  },
  ensureAdmin: function (req, res, next) {
    if (req.session.user && req.session.user.role === 'admin') {
      return next();
    }
    if (!req.session.user) {
      req.flash('error', 'Please log in with an admin account');
      return res.redirect('/auth/login?next=' + encodeURIComponent(req.originalUrl));
    }
    req.flash('error', 'Access denied. Admin only.');
    res.redirect('/');
  }
};
