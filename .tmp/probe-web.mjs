import fs from 'node:fs';
const p = process.argv[2];
const s = fs.readFileSync(p, 'utf8');
const needles = process.argv.slice(3);
for (const k of needles) {
  let i = s.indexOf(k);
  console.log('===', JSON.stringify(k), i);
  if (i > 0) console.log(JSON.stringify(s.slice(Math.max(0, i - 300), i + 300)));
}
