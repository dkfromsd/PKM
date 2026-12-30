// Docs/, spaces/ 를 app/dist/ 정적 사이트로 만든다.
//   node app/build.mjs           빌드
//   node app/build.mjs --serve   빌드 후 http://localhost:8080 에서 미리보기
import { cp, mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = path.dirname(fileURLToPath(import.meta.url));
const root = path.dirname(app);
const dist = path.join(app, 'dist');
const content = path.join(dist, 'content');
const SOURCES = ['Docs', 'spaces'];
const IMAGE = /\.(png|jpe?g|gif|webp|svg)$/i;

async function walk(dir) {
  const out = [];
  for (const e of await readdir(path.join(root, dir), { withFileTypes: true }).catch(() => [])) {
    if (e.name.startsWith('.')) continue;
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) out.push(...await walk(rel));
    else if (e.isFile()) out.push(rel);
  }
  return out;
}

async function copy(rel) {
  const to = path.join(content, rel);
  await mkdir(path.dirname(to), { recursive: true });
  await cp(path.join(root, rel), to);
}

function titleOf(rel, text) {
  const front = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const title = front?.[1].match(/^title:\s*(.+)$/m)?.[1].trim().replace(/^["']|["']$/g, '');
  if (title) return title;
  const name = path.posix.basename(rel, '.md');
  return name === 'README' ? `${path.posix.basename(path.posix.dirname(rel))} 개요` : name;
}

async function build() {
  await rm(dist, { recursive: true, force: true });
  await cp(path.join(app, 'viewer'), dist, { recursive: true });

  const files = (await Promise.all(SOURCES.map(walk))).flat();
  const docs = [];
  const assets = new Set(files.filter(f => IMAGE.test(f)));
  const attachments = await walk('Attachments');
  const missing = [];

  for (const rel of files.filter(f => f.endsWith('.md'))) {
    const text = await readFile(path.join(root, rel), 'utf8');
    docs.push({ path: rel, title: titleOf(rel, text), modified: (await stat(path.join(root, rel))).mtime.toISOString() });
    await copy(rel);

    // 문서가 참조하는 Attachments 이미지만 앱에 담는다.
    const refs = [
      ...text.matchAll(/!\[\[([^\]|]+)/g),
      ...text.matchAll(/!\[[^\]]*\]\(<?([^)>]+?)>?(?:\s+"[^"]*")?\)/g),
      ...text.matchAll(/<img[^>]+src=["']([^"']+)["']/gi),
    ].map(m => m[1].trim()).filter(r => IMAGE.test(r) && !/^https?:/i.test(r));

    for (const ref of refs) {
      let name = ref;
      try { name = decodeURIComponent(ref); } catch { /* 그대로 사용 */ }
      name = path.posix.basename(name);
      const found = attachments.find(a => path.posix.basename(a) === name)
        ?? files.find(f => path.posix.basename(f) === name);
      if (found) assets.add(found);
      else missing.push(`${rel} -> ${ref}`);
    }
  }

  for (const rel of assets) await copy(rel);
  docs.sort((a, b) => a.path.localeCompare(b.path, 'ko'));
  await writeFile(path.join(content, 'index.json'),
    JSON.stringify({ generatedAt: new Date().toISOString(), sources: SOURCES, docs, assets: [...assets] }, null, 1));

  console.log(`app/dist: 문서 ${docs.length}개, 이미지 ${assets.size}개`);
  if (missing.length) console.warn(`찾지 못한 이미지:\n  ${missing.join('\n  ')}`);
}

function serve(port) {
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
    '.md': 'text/markdown', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
    '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
  createServer(async (req, res) => {
    try {
      let url = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
      if (url.endsWith('/')) url += 'index.html';
      const file = path.join(dist, url);
      if (!file.startsWith(dist + path.sep)) throw new Error('outside dist');
      const body = await readFile(file);
      res.writeHead(200, { 'Content-Type': `${types[path.extname(file).toLowerCase()] ?? 'application/octet-stream'}; charset=utf-8` });
      res.end(body);
    } catch {
      res.writeHead(404).end('Not found');
    }
  }).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
}

await build();
if (process.argv.includes('--serve')) serve(Number(process.env.PORT) || 8080);
