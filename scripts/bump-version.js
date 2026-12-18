/**
 * Auto-increment app version across:
 *   1. package.json ("version")
 *   2. android/app/build.gradle (versionCode & versionName)
 *   3. www/js/update-service.js (CURRENT_VERSION)
 *   4. www/service-worker.js (CACHE_NAME version)
 *
 * Usage:
 *   node scripts/bump-version.js          (patch: 1.0.0 -> 1.0.1)
 *   node scripts/bump-version.js minor    (minor: 1.0.0 -> 1.1.0)
 *   node scripts/bump-version.js major    (major: 1.0.0 -> 2.0.0)
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const bumpType = (process.argv[2] || 'patch').toLowerCase();

function bumpSemver(ver, type) {
  const parts = String(ver || '1.0.0').replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
  while (parts.length < 3) parts.push(0);
  if (type === 'major') {
    return `${parts[0] + 1}.0.0`;
  }
  if (type === 'minor') {
    return `${parts[0]}.${parts[1] + 1}.0`;
  }
  return `${parts[0]}.${parts[1]}.${parts[2] + 1}`;
}

// 1. Update package.json
const pkgPath = path.join(ROOT, 'package.json');
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
const oldVersion = pkg.version || '1.0.0';
const newVersion = bumpSemver(oldVersion, bumpType);
pkg.version = newVersion;
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n', 'utf8');
console.log(`[bump-version] package.json: ${oldVersion} -> ${newVersion}`);

// 2. Update android/app/build.gradle
const gradlePath = path.join(ROOT, 'android', 'app', 'build.gradle');
let gradle = fs.readFileSync(gradlePath, 'utf8');
let oldCode = 1;
let newCode = 2;

gradle = gradle.replace(/versionCode\s+(\d+)/, (_, code) => {
  oldCode = parseInt(code, 10);
  newCode = oldCode + 1;
  return `versionCode ${newCode}`;
});

gradle = gradle.replace(/versionName\s+"[^"]+"/, () => `versionName "${newVersion}"`);
fs.writeFileSync(gradlePath, gradle, 'utf8');
console.log(`[bump-version] android/app/build.gradle: versionCode ${oldCode} -> ${newCode}, versionName "${newVersion}"`);

// 3. Update www/js/update-service.js
const updateServicePath = path.join(ROOT, 'www', 'js', 'update-service.js');
if (fs.existsSync(updateServicePath)) {
  let svc = fs.readFileSync(updateServicePath, 'utf8');
  svc = svc.replace(
    /const CURRENT_VERSION = '[^']+';/,
    `const CURRENT_VERSION = '${newVersion}';`
  );
  fs.writeFileSync(updateServicePath, svc, 'utf8');
  console.log(`[bump-version] www/js/update-service.js: CURRENT_VERSION -> '${newVersion}'`);
}

// 4. Bump Service Worker cache name
const swPath = path.join(ROOT, 'www', 'service-worker.js');
if (fs.existsSync(swPath)) {
  let sw = fs.readFileSync(swPath, 'utf8');
  sw = sw.replace(/const CACHE_NAME = 'cbt-app-cache-v(\d+)';/, (_, v) => {
    const nextCache = parseInt(v, 10) + 1;
    console.log(`[bump-version] www/service-worker.js: cbt-app-cache-v${v} -> cbt-app-cache-v${nextCache}`);
    return `const CACHE_NAME = 'cbt-app-cache-v${nextCache}';`;
  });
  fs.writeFileSync(swPath, sw, 'utf8');
}

console.log(`[bump-version] Done! Ready to release v${newVersion} (build ${newCode}).`);
