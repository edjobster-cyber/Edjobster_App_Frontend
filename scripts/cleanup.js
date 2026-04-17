#!/usr/bin/env node
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🧹 Starting cleanup process...');

// 1. Remove node_modules and package-lock.json
console.log('\n🗑️  Removing node_modules and package-lock.json...');
try {
  if (fs.existsSync('node_modules')) {
    execSync('rm -rf node_modules', { stdio: 'inherit' });
  }
  
  if (fs.existsSync('package-lock.json')) {
    fs.unlinkSync('package-lock.json');
  }
  
  if (fs.existsSync('yarn.lock')) {
    fs.unlinkSync('yarn.lock');
  }
  
  console.log('✅ Cleaned up node_modules and lock files');
} catch (error) {
  console.warn('⚠️ Could not clean up node_modules:', error.message);
}

// 2. Clean build directory
console.log('\n🏗️  Cleaning build directory...');
try {
  if (fs.existsSync('build')) {
    execSync('rm -rf build', { stdio: 'inherit' });
    console.log('✅ Cleaned up build directory');
  }
} catch (error) {
  console.warn('⚠️ Could not clean build directory:', error.message);
}

// 3. Clear npm cache
console.log('\n♻️  Clearing npm cache...');
try {
  execSync('npm cache clean --force', { stdio: 'inherit' });
  console.log('✅ Cleared npm cache');
} catch (error) {
  console.warn('⚠️ Could not clear npm cache:', error.message);
}

// 4. Reinstall dependencies
console.log('\n📦 Reinstalling dependencies...');
try {
  execSync('npm install', { stdio: 'inherit' });
  console.log('✅ Dependencies reinstalled successfully');
} catch (error) {
  console.error('❌ Error reinstalling dependencies:', error.message);
  process.exit(1);
}

console.log('\n✨ Cleanup complete! ✨');
console.log('\nYou can now run your application with:');
console.log('  npm start');
