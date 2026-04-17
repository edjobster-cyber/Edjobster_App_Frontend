#!/usr/bin/env node
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { promisify } = require('util');
const readdir = promisify(fs.readdir);
const stat = promisify(fs.stat);

console.log('🚀 Starting automatic cleanup and optimization...');

// 1. Remove unused packages
async function removeUnusedPackages() {
  console.log('\n🔍 Finding unused packages...');
  try {
    // Remove unused packages
    const packagesToRemove = [
      '@pdftron/webviewer',
      '@react-querybuilder/material',
      'country-state-city',
      'dotenv',
      'history',
      'material-ui-search-bar',
      'pspdfkit',
      'razorpay',
      'react-hook-form',
      'react-select'
    ].join(' ');

    console.log('\n🧹 Removing unused packages...');
    execSync(`npm uninstall ${packagesToRemove}`, { stdio: 'inherit' });

    // Remove unused dev dependencies
    const devPackagesToRemove = [
      'depcheck',
      'eslint-config-react-app',
      'eslint-plugin-flowtype',
      'source-map-explorer'
    ].join(' ');

    execSync(`npm uninstall -D ${devPackagesToRemove}`, { stdio: 'inherit' });
    
    console.log('✅ Successfully removed unused packages');
  } catch (error) {
    console.warn('⚠️ Could not remove some packages:', error.message);
  }
}

// 2. Clean up empty directories
async function cleanEmptyDirectories(dir) {
  const files = await readdir(dir);
  
  for (const file of files) {
    const filePath = path.join(dir, file);
    const fileStat = await stat(filePath);
    
    if (fileStat.isDirectory()) {
      await cleanEmptyDirectories(filePath);
      const filesInDir = await readdir(filePath);
      if (filesInDir.length === 0) {
        console.log(`🗑️  Removing empty directory: ${filePath}`);
        fs.rmdirSync(filePath);
      }
    }
  }
}

// 3. Find and log large files
function findLargeFiles() {
  console.log('\n📊 Finding large files...');
  try {
    execSync('find src -type f \( -name "*.js" -o -name "*.jsx" \) -not -path "*/node_modules/*" -not -path "*/build/*" -exec wc -l {} \; | sort -nr | head -20', 
      { stdio: 'inherit' });
  } catch (error) {
    console.warn('⚠️ Could not find large files:', error.message);
  }
}

// 4. Update package.json scripts
function updatePackageJson() {
  console.log('\n🔄 Updating package.json...');
  try {
    const packageJsonPath = path.join(process.cwd(), 'package.json');
    const packageJson = require(packageJsonPath);
    
    // Add or update scripts
    packageJson.scripts = {
      ...packageJson.scripts,
      "clean": "node scripts/cleanup.js",
      "analyze:deps": "node scripts/analyze-deps.js",
      "analyze:bundle": "npm run build && source-map-explorer 'build/static/js/*.js'",
      "prebuild": "node scripts/optimize-build.js",
      "postinstall": "node scripts/check-dependencies.js"
    };

    // Write back to package.json
    fs.writeFileSync(
      packageJsonPath,
      JSON.stringify(packageJson, null, 2) + '\n',
      'utf-8'
    );
    
    console.log('✅ package.json updated successfully');
  } catch (error) {
    console.error('❌ Error updating package.json:', error.message);
  }
}

// 5. Install required dependencies
function installRequiredDeps() {
  console.log('\n📦 Installing required dependencies...');
  try {
    const deps = [
      'lodash',
      'react-window',
      '@mui/system',
      'react-router',
      'react-virtualized',
      'customize-cra',
      'depcheck',
      'source-map-explorer',
      'jscpd',
      'unimported'
    ].join(' ');
    
    execSync(`npm install --save ${deps}`, { stdio: 'inherit' });
    console.log('✅ Dependencies installed successfully');
  } catch (error) {
    console.error('❌ Error installing dependencies:', error.message);
  }
}

// Main function
async function main() {
  try {
    await removeUnusedPackages();
    await cleanEmptyDirectories(path.join(process.cwd(), 'src'));
    findLargeFiles();
    updatePackageJson();
    installRequiredDeps();
    
    console.log('\n✨ Cleanup and optimization complete! ✨');
    console.log('\nNext steps:');
    console.log('1. Review the large files listed above for potential optimization');
    console.log('2. Run `npm run build` to verify everything works');
    console.log('3. Run `npm run analyze:deps` to check for any remaining issues');
    
  } catch (error) {
    console.error('❌ Error during cleanup:', error);
    process.exit(1);
  }
}

// Run the script
main();
