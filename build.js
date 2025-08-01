const fs = require('fs');
const path = require('path');

/**
 * Build script for creating the NovelHi plugin distribution
 */

const BUILD_DIR = 'dist';
const PLUGIN_FILE = 'novelhi-plugin.js';

console.log('Building NovelHi plugin...');

// Ensure build directory exists
if (!fs.existsSync(BUILD_DIR)) {
  fs.mkdirSync(BUILD_DIR);
}

// Read plugin files
const indexJs = fs.readFileSync(path.join('src', 'index.js'), 'utf8');
const parserJs = fs.readFileSync(path.join('src', 'utils', 'parser.js'), 'utf8');
const networkJs = fs.readFileSync(path.join('src', 'utils', 'network.js'), 'utf8');
const helpersJs = fs.readFileSync(path.join('src', 'utils', 'helpers.js'), 'utf8');
const pluginJson = fs.readFileSync(path.join('src', 'plugin.json'), 'utf8');

// Create bundled plugin file
const bundledPlugin = `
/**
 * NovelHi Plugin for LNreader
 * Generated: ${new Date().toISOString()}
 */

// Plugin metadata
const PLUGIN_INFO = ${pluginJson};

// Utility modules
${helpersJs.replace('module.exports =', 'const helpers =')}

${parserJs.replace('module.exports =', 'const NovelHiParser =')}

${networkJs.replace('module.exports =', 'const NetworkManager =')}

// Main plugin class
${indexJs}

// Export for LNreader
if (typeof module !== 'undefined' && module.exports) {
  module.exports = NovelHiPlugin;
} else if (typeof window !== 'undefined') {
  window.NovelHiPlugin = NovelHiPlugin;
}
`;

// Write bundled plugin
fs.writeFileSync(path.join(BUILD_DIR, PLUGIN_FILE), bundledPlugin);

// Copy plugin.json
fs.copyFileSync(path.join('src', 'plugin.json'), path.join(BUILD_DIR, 'plugin.json'));

// Create plugin info file
const pluginInfo = {
  name: 'NovelHi',
  id: 'novelhi',
  version: '1.0.0',
  description: 'Plugin for reading light novels from novelhi.com',
  author: 'Alex',
  buildDate: new Date().toISOString(),
  files: [
    PLUGIN_FILE,
    'plugin.json'
  ]
};

fs.writeFileSync(path.join(BUILD_DIR, 'info.json'), JSON.stringify(pluginInfo, null, 2));

console.log(`Plugin built successfully!`);
console.log(`Files created in ${BUILD_DIR}:`);
console.log(`- ${PLUGIN_FILE}`);
console.log(`- plugin.json`);
console.log(`- info.json`);