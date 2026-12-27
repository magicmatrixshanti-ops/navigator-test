const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const files = ['index.html', 'group-dynamics/index.html'];
const contents = Object.fromEntries(
  files.map((file) => [file, fs.readFileSync(path.join(root, file), 'utf8')])
);
const authGuard = fs.readFileSync(path.join(root, 'auth-guard.js'), 'utf8');

const removedBypassMarkers = [
  'создатель',
  'matr_test_gate',
  'matr_test_master',
  'dailyTestAccessWord',
  'TEST_ACCESS',
  'masterData',
  'masterDataDate',
  'openMaster(',
  'prompt('
];

test('both pages fail closed until a server-verified session exists', () => {
  for (const [file, source] of Object.entries(contents)) {
    assert.match(source, /auth-pending/, `${file} has no fail-closed auth state`);
  }
  assert.match(authGuard, /auth\.getUser\(\)/, 'auth guard does not verify the session on the server');
  assert.match(authGuard, /signInWithOtp/, 'auth guard has no supported sign-in flow');
});

test('Supabase browser SDK stays pinned and integrity-protected', () => {
  for (const [file, source] of Object.entries(contents)) {
    assert.match(source, /@supabase\/supabase-js@2\.121\.0\//, `${file} has an unpinned SDK URL`);
    assert.match(source, /integrity="sha384-[^"]+"/, `${file} has no SRI hash`);
    assert.match(source, /crossorigin="anonymous"/, `${file} has no cross-origin policy`);
  }
});

test('known client-side bypasses and the hardcoded master password stay removed', () => {
  const source = Object.values(contents).join('\n').toLowerCase();
  for (const marker of removedBypassMarkers) {
    assert.equal(source.includes(marker.toLowerCase()), false, `Found removed marker: ${marker}`);
  }
});

test('local user data is escaped before it is rendered as HTML', () => {
  const source = contents['index.html'];
  assert.match(source, /function testEsc\(value\)/);
  assert.match(source, /testEsc\(person\.name\)/);
  assert.match(source, /testEsc\(event\.title\)/);
  assert.match(source, /testEsc\(event\.description\)/);
  assert.doesNotMatch(source, /<b>['"]\s*\+\s*person\.name\s*\+\s*['"]<\/b>/);
});
