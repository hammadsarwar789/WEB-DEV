// Starts the app on a port: npm start / npm run dev, or any host with a normal Node server
const { app, ready } = require('./app');
const config = require('./utils/config');

const PORT = config.has('port') ? config.get('port') : 5000;

ready()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
