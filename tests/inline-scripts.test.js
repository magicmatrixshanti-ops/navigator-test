const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const htmlFiles = ['index.html', 'group-dynamics/index.html'];

function inlineScripts(html) {
  const scripts = [];
  const pattern = /<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = pattern.exec(html))) scripts.push(match[1]);
  return scripts;
}

for (const relativeFile of htmlFiles) {
  test(`${relativeFile} inline scripts are syntactically valid`, () => {
    const file = path.join(root, relativeFile);
    const scripts = inlineScripts(fs.readFileSync(file, 'utf8'));
    assert.ok(scripts.length > 0, `${relativeFile} has no inline scripts`);

    scripts.forEach((source, index) => {
      assert.doesNotThrow(
        () => new vm.Script(source, { filename: `${relativeFile}#script-${index + 1}` }),
        `${relativeFile} inline script ${index + 1} has invalid syntax`
      );
    });
  });
}
