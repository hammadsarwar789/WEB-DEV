// Lets the request continue only if the admin has logged in
module.exports = (req, res, next) => {
  if (req.session.isAdmin) return next();
  req.flash('error', 'Please log in first');
  res.redirect('/admin/login');
};
