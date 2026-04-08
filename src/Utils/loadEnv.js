const fs = require('fs');

function loadEnvFromFile() {
  try {
    if (!fs.existsSync('.env')) return;
    const res = fs.readFileSync('.env', 'utf8');
    res.split(/\?\
/).forEach((line) => {
      if (!line.trim() || line.trim().startsWith('#')) return;
      const idx = line.indexOf('=');
      if (idx === -1) return;
      const key = line.slice(0, idx).trim();
      const val = line.slice(idx + 1).trim();
      if (!key) return;
      let parsed = val;
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        parsed = val.slice(1, -1);
      }
      process.env[key] = parsed;
    });
  } catch (e) {
    console.error('Failed to load .env:', e);
  }
}

module.exports = { loadEnvFromFile };
