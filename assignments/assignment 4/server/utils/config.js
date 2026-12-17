// Reads the settings in config/ the same way the `config` npm package does:
//   default.json, then <NODE_ENV>.json, then local.json (if present), then the
//   environment variables named in custom-environment-variables.json.
// Kept small and dependency-free because config v5 loads an ES module that Vercel's runtime cannot require().
const fs = require('fs');
const path = require('path');

const DIR = path.join(__dirname, '..', 'config');

function readJson(name) {
  const file = path.join(DIR, name);
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
}

const settings = {
  ...readJson('default.json'),
  ...readJson(`${process.env.NODE_ENV || 'development'}.json`),
  ...readJson('local.json')
};

const envNames = readJson('custom-environment-variables.json');
for (const [key, spec] of Object.entries(envNames)) {
  const name = typeof spec === 'string' ? spec : spec.__name;
  const raw = process.env[name];
  if (raw === undefined || raw === '') continue;
  settings[key] = typeof spec === 'object' && spec.__format === 'json' ? JSON.parse(raw) : raw;
}

module.exports = {
  has: (key) => settings[key] !== undefined,
  get: (key) => {
    if (settings[key] === undefined) throw new Error(`Configuration property "${key}" is not defined`);
    return settings[key];
  }
};
