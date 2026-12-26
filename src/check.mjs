import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
let count = 0;
const errors = [];

const collectHtml = (dir) => {
  const results = [];
  for (const entry of fs.readdirSync(dir, {withFileTypes: true})) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...collectHtml(full));
    else if (entry.name.endsWith('.html')) results.push(full);
  }
  return results;
};

const nfcConfigPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../content/nfc-characters.json');
const nfcConfig = fs.existsSync(nfcConfigPath) ? JSON.parse(fs.readFileSync(nfcConfigPath, 'utf8')) : null;
const nfcBase = (nfcConfig?.nfcBasePath || 'nfc').replace(/\/+$/, '');
const nfcPrefix = path.join(root, nfcBase) + path.sep;
const slugs = (nfcConfig?.characters || []).map((c) => c.slug).filter(Boolean);

const pages = collectHtml(root);
for (const filePath of pages) {
  const rel = path.relative(root, filePath).replace(/\\/g, '/');
  const html = fs.readFileSync(filePath, 'utf8');
  const dir = path.dirname(filePath);
  const isNfc = filePath.startsWith(nfcPrefix);

  for (const [, rawUrl] of html.matchAll(/\b(?:href|src)="([^"#?]+)(?:[?#][^"]*)?"/g)) {
    if (/^(https?:|mailto:|data:|tel:)/.test(rawUrl)) continue;
    count++;
    const resolved = path.resolve(dir, rawUrl);
    if (!resolved.startsWith(root)) {
      errors.push(`${rel} escapes dist -> ${rawUrl}`);
      continue;
    }
    const existsAsFile = fs.existsSync(resolved) && fs.statSync(resolved).isFile();
    const existsAsDirIndex = fs.existsSync(path.join(resolved, 'index.html'));
    if (!existsAsFile && !existsAsDirIndex) {
      errors.push(`${rel} -> ${rawUrl}`);
    }
  }

  if (!html.includes('id="main"')) errors.push(`${rel} missing id="main"`);

  if (isNfc) {
    if (!/name="robots"\s+content="noindex,\s*nofollow"/.test(html)) {
      errors.push(`${rel} missing noindex, nofollow robots meta`);
    }
  } else {
    for (const [, rawHref] of html.matchAll(/\bhref="([^"]+)"/g)) {
      if (new RegExp(`(^|/)${nfcBase}(/|$)`).test(rawHref)) {
        errors.push(`${rel} leaks NFC route -> ${rawHref}`);
      }
    }
  }

  if (rel === `${nfcBase}/index.html`) {
    for (const slug of slugs) {
      if (html.includes(slug)) {
        errors.push(`${rel} leaks character slug -> ${slug}`);
      }
    }
  }
}

if (errors.length) {
  console.error(errors);
  process.exitCode = 1;
} else {
  console.log(`PASS: ${pages.length} pages, ${count} local href/src checks (including NFC secrecy checks).`);
}
