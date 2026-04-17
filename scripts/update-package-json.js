const fs = require('fs');
const path = require('path');

const packageJsonPath = path.join(__dirname, '../package.json');

// Read the current package.json
const packageJson = require(packageJsonPath);

// Update scripts
packageJson.scripts = {
  ...packageJson.scripts,
  "analyze:deps": "node scripts/analyze-deps.js",
  "analyze:bundle": "npm run build && source-map-explorer 'build/static/js/*.js'",
  "analyze:bundle:html": "npm run build && source-map-explorer 'build/static/js/*.js' --html bundle-report.html",
  "prebuild": "node scripts/optimize-build.js",
  "postinstall": "node scripts/check-dependencies.js"
};

// Add browserlist for modern browsers
packageJson.browserslist = {
  "production": [
    ">0.2%",
    "not dead",
    "not op_mini all",
    "not ie > 0",
    "not ie_mob > 0"
  ],
  "development": [
    "last 1 chrome version",
    "last 1 firefox version",
    "last 1 safari version"
  ]
};

// Add resolutions to force specific versions if needed
packageJson.resolutions = {
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "@types/react": "^18.0.0",
  "@types/react-dom": "^18.0.0"
};

// Write the updated package.json back to disk
fs.writeFileSync(
  packageJsonPath,
  JSON.stringify(packageJson, null, 2) + '\n',
  'utf-8'
);

console.log('✅ package.json updated successfully!');
