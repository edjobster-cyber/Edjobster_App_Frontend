const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔍 Checking for outdated dependencies...');

try {
  // Check for outdated packages
  console.log('\n📦 Checking for outdated packages...');
  execSync('npm outdated --json', { stdio: 'inherit' });
  
  // Check for security vulnerabilities
  console.log('\n🔒 Checking for security vulnerabilities...');
  const audit = JSON.parse(execSync('npm audit --json').toString() || '{}');
  
  if (audit.metadata && audit.metadata.vulnerabilities) {
    const { critical, high, moderate, low } = audit.metadata.vulnerabilities;
    console.log(`\n⚠️  Security vulnerabilities found:`);
    console.log(`   - Critical: ${critical || 0}`);
    console.log(`   - High: ${high || 0}`);
    console.log(`   - Moderate: ${moderate || 0}`);
    console.log(`   - Low: ${low || 0}`);
    
    if (critical > 0 || high > 0) {
      console.log('\n🚨 Critical or High severity vulnerabilities found! Run `npm audit fix` to fix them.');
    }
  } else {
    console.log('✅ No security vulnerabilities found!');
  }
  
  // Check for unused dependencies
  console.log('\n🧹 Checking for unused dependencies...');
  try {
    const depcheck = JSON.parse(execSync('npx depcheck --json').toString());
    
    if (depcheck.dependencies && depcheck.dependencies.length > 0) {
      console.log('\n❌ Unused dependencies found:');
      console.log(depcheck.dependencies.join('\n'));
      console.log('\n💡 Consider removing them with: npm uninstall ' + depcheck.dependencies.join(' '));
    } else {
      console.log('✅ No unused dependencies found!');
    }
  } catch (error) {
    console.log('⚠️ Could not check for unused dependencies. Make sure depcheck is installed.');
  }
  
} catch (error) {
  console.error('❌ Error checking dependencies:', error.message);
  process.exit(1);
}
