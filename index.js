const path = require('path');

// Ensure relative paths (uploads/, .env) resolve inside backend/ when started from repo root
process.chdir(path.join(__dirname, 'backend'));
require('./backend/index.js');
