const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Starting build optimization...');

// 1. Clean up build artifacts
console.log('🧹 Cleaning up old build artifacts...');
try {
  execSync('rm -rf build', { stdio: 'inherit' });
} catch (error) {
  console.log('No previous build directory found, continuing...');
}

// 2. Set environment variables for production build
process.env.NODE_ENV = 'production';
process.env.GENERATE_SOURCEMAP = 'false';
process.env.INLINE_RUNTIME_CHUNK = 'false';

console.log('⚙️  Environment configured for production build');

// 3. Create optimized CSS (example with postcss if you have it)
console.log('🎨 Optimizing CSS...');
try {
  execSync('npx postcss src/**/*.css --use autoprefixer -d build/static/css', { stdio: 'inherit' });
} catch (error) {
  console.log('PostCSS not configured, skipping CSS optimization');
}

// 4. Run the build
console.log('🏗️  Starting production build...');
execSync('react-scripts build', { stdio: 'inherit' });

console.log('✅ Build optimization complete!');
