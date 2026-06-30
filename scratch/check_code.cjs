const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, '..', 'src');

function walk(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(fullPath));
    } else if (file.endsWith('.js') || file.endsWith('.jsx')) {
      results.push(fullPath);
    }
  });
  return results;
}

const files = walk(srcDir);
console.log(`Found ${files.length} source files.`);

const targets = ['T.navy', 'T.white'];
files.forEach(f => {
  const content = fs.readFileSync(f, 'utf8');
  targets.forEach(t => {
    let pos = 0;
    while ((pos = content.indexOf(t, pos)) !== -1) {
      const line = content.substring(0, pos).split('\n').length;
      console.log(`Match: ${t} in ${path.relative(srcDir, f)} at line ${line}`);
      pos += t.length;
    }
  });
});
