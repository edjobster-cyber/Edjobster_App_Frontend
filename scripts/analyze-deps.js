const fs = require('fs');
const { execSync } = require('child_process');
const path = require('path');

// Analyze package.json dependencies
function analyzeDependencies() {
  try {
    console.log('🔍 Analyzing dependencies...');
    
    // Run depcheck to find unused dependencies
    console.log('\n🚀 Running depcheck...');
    const depcheck = execSync('npx depcheck', { stdio: 'inherit' });
    
    // Check for large dependencies
    console.log('\n📦 Checking for large dependencies...');
    const du = execSync('du -sh node_modules/* | sort -hr | head -n 10', { encoding: 'utf8' });
    console.log('\n📊 Largest dependencies:');
    console.log(du);
    
    console.log('\n✅ Dependency analysis complete!');
    console.log('💡 Tip: Consider removing unused dependencies and replacing large ones with lighter alternatives.');
    
  } catch (error) {
    console.error('❌ Error analyzing dependencies:', error.message);
    process.exit(1);
  }
}

// Run the analysis
analyzeDependencies();
