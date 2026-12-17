// Custom middleware: logs method, path, status and time of every request.
// Never logs headers or bodies, because they can hold passwords and tokens.
module.exports = function logger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    console.log(`${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - start} ms)`);
  });
  next();
};
