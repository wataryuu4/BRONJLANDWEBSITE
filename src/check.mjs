import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const pages = fs.readdirSync(root).filter(file => file.endsWith('.html'));
const htmlByPage = new Map(pages.map(file => [file, fs.readFileSync(path.join(root, file), 'utf8')]));
const idsByPage = new Map([...htmlByPage].map(([file, html]) => [
  file,
  new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id)),
]));

let links = 0;
let anchors = 0;
const errors = [];
for (const [file, html] of htmlByPage) {
  if (!idsByPage.get(file).has('main')) errors.push(`${file} missing main`);
  for (const [, href] of html.matchAll(/\shref="([^"]+)"/g)) {
    if (/^(?:[\w+.-]+:|\/\/)/.test(href)) continue;
    const [urlPath, fragment] = href.split('#', 2);
    const target = urlPath ? path.posix.normalize(urlPath.split('?')[0]) : file;
    links++;
    if (!fs.existsSync(path.join(root, target))) {
      errors.push(`${file} -> ${href} (missing target)`);
    } else if (fragment && idsByPage.has(target)) {
      anchors++;
      if (!idsByPage.get(target).has(fragment)) errors.push(`${file} -> ${href} (missing anchor)`);
    }
  }
}
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`PASS: ${pages.length} pages, ${links} local href checks including ${anchors} anchors.`);
}
