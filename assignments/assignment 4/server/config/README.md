# config/

Settings are read by [`utils/config.js`](../utils/config.js), which follows the rules of the [`config`](https://www.npmjs.com/package/config) package (default.json → <NODE_ENV>.json → local.json → environment variables) without depending on it.

- `default.json` – safe defaults for running on your own computer (committed).
- `custom-environment-variables.json` – which environment variable overrides which key.

| Environment variable | Key | Purpose |
|---|---|---|
| `PORT` | `port` | HTTP port (hosts usually set this for you) |
| `LAMA_MONGO_URI` | `mongoURI` | MongoDB connection string (MongoDB Atlas when hosted) |
| `LAMA_JWT_SECRET` | `jwtSecret` | Signs REST API tokens |
| `LAMA_SESSION_SECRET` | `sessionSecret` | Signs the session cookie |
| `LAMA_ADMIN_EMAIL` / `LAMA_ADMIN_PASSWORD` | `adminEmail` / `adminPassword` | On start-up, creates this admin account if no admin exists yet |

Never commit real secrets: set them as environment variables (or in a git-ignored `config/local.json`).
