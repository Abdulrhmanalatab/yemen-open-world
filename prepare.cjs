const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const encoded = fs.readFileSync(path.join(__dirname, 'bundle.b64'), 'utf8').trim();
const files = JSON.parse(zlib.gunzipSync(Buffer.from(encoded, 'base64')).toString('utf8'));
for (const [name, content] of Object.entries(files)) {
  const target = path.join(__dirname, name);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content, 'utf8');
}
console.log('Restored ' + Object.keys(files).length + ' game source files.');
