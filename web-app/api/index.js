// Vercel serverless function: every page and API request that is not a static file in public/
// comes here (see vercel.json) and is handled by the same Express app as server.js.
const { app, ready } = require('../app');

module.exports = async (req, res) => {
  try {
    await ready(); // connects to MongoDB on a cold start, reuses the connection afterwards
  } catch (err) {
    console.error('MongoDB connection error:', err);
    res.statusCode = 503;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    return res.end('The store cannot reach its database right now. Please try again in a minute.');
  }
  return app(req, res);
};
