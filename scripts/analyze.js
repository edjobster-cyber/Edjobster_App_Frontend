const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('Building the application for analysis...');

// Run the build
process.env.GENERATE_SOURCEMAP = 'false';
execSync('npm run build', { stdio: 'inherit' });

console.log('\nAnalyzing the bundle...');

// Run source-map-explorer
const buildDir = path.join(__dirname, '../build/static/js');
const files = fs.readdirSync(buildDir).filter(file => file.endsWith('.js'));

console.log('\nBundle analysis complete!');
console.log('For a detailed interactive visualization, run:');
console.log('npx source-map-explorer build/static/js/*.js');

// Generate a simple report
const report = files.map(file => {
  const stats = fs.statSync(path.join(buildDir, file));
  return {
    file,
    size: (stats.size / 1024 / 1024).toFixed(2) + ' MB'
  };
});

console.log('\nBundle size report:');
console.table(report);
