// The last two middleware in app.js.

// No route answered the request -> 404 page
function notFound(req, res) {
  res.status(404).render('error', {
    title: 'Page not found',
    message: 'The page you are looking for does not exist.'
  });
}

// Express knows this is the error handler because it has four parameters
function errorHandler(err, req, res, next) {
  console.error(err); // details stay on the server
  if (res.headersSent) return next(err);

  // The browser sent something unreadable (e.g. /products/%E0) -> 4xx, anything else -> 500
  const status = err.status >= 400 && err.status < 500 ? err.status : 500;
  res.status(status).render('error', {
    title: 'Something went wrong',
    message: 'Please go back or try again in a moment.'
  });
}

module.exports = { notFound, errorHandler };
