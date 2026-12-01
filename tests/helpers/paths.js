const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const indexFile = path.resolve(root, process.env.INDEX_FILE || 'index.html');
const fixtures = process.env.FIXTURE_DIR || path.join(root, 'tests', 'fixtures');
const qualifyingTimes = process.env.FIXTURE_DIR || root;

module.exports = { root, indexFile, fixtures, qualifyingTimes };
