// index.json 과 .md 파일만 읽는 읽기 전용 뷰어.
// 원격 sync 로 바꿀 때는 BASE 만 교체하면 된다.
const BASE = 'content/';
const IMAGE = /\.(png|jpe?g|gif|webp|svg)$/i;
const view = document.getElementById('view');
const search = document.getElementById('search');
const cache = new Map();
let index;

const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const encodePath = p => p.split('/').map(encodeURIComponent).join('/');
const docHref = p => '#/doc/' + encodePath(p);
const dirHref = p => '#/dir/' + encodePath(p);
const dirname = p => p.slice(0, p.lastIndexOf('/'));
const basename = p => p.slice(p.lastIndexOf('/') + 1);
const decode = s => { try { return decodeURIComponent(s); } catch { return s; } };

function normalize(p) {
  const out = [];
  for (const part of p.split('/')) {
    if (part === '..') out.pop();
    else if (part && part !== '.') out.push(part);
  }
  return out.join('/');
}

async function load(path) {
  if (!cache.has(path)) {
    const res = await fetch(BASE + encodePath(path));
    if (!res.ok) throw new Error(path);
    cache.set(path, await res.text());
  }
  return cache.get(path);
}

// 상대 경로 → 루트 기준 경로 → 같은 파일명(같은 폴더 우선) 순으로 찾는다.
function resolve(ref, from, list) {
  const want = decode(ref).replace(/\\/g, '/');
  const exact = [normalize(dirname(from) + '/' + want), normalize(want)].find(p => list.includes(p));
  if (exact) return exact;
  const same = list.filter(p => basename(p) === basename(want));
  return same.find(p => dirname(p) === dirname(from)) ?? same[0];
}

function findDoc(name, from) {
  const file = /\.md$/i.test(name) ? name : name + '.md';
  return resolve(file, from, index.docs.map(d => d.path));
}

// Obsidian 의 [[문서|표시]] 와 ![[임베드]]
const wikilink = {
  name: 'wikilink',
  level: 'inline',
  start: src => src.match(/!?\[\[/)?.index,
  tokenizer(src) {
    const m = src.match(/^(!?)\[\[([^\]|\n]+)(?:\|([^\]\n]*))?\]\]/);
    if (m) return { type: 'wikilink', raw: m[0], embed: !!m[1], target: m[2].replace(/\\$/, '').trim(), label: m[3] };
  },
  renderer(t) {
    const [name, anchor] = t.target.split('#');
    if (t.embed && IMAGE.test(name)) {
      const width = /^\d+$/.test(t.label ?? '') ? ` width="${t.label}"` : '';
      return `<img src="${esc(encodePath(name))}" alt="${esc(basename(name))}"${width}>`;
    }
    const label = esc(t.label || (anchor && !name ? anchor : t.target));
    return `<a data-wiki="${esc(name)}"${t.embed ? ' class="embed"' : ''}>${label}</a>`;
  },
};
marked.use({ gfm: true, breaks: true, extensions: [wikilink] });

function render(text, from) {
  const body = text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');
  const box = document.createElement('div');
  box.innerHTML = DOMPurify.sanitize(marked.parse(body), { FORBID_TAGS: ['style', 'form'], FORBID_ATTR: ['style'] });

  for (const img of box.querySelectorAll('img')) {
    const src = img.getAttribute('src') ?? '';
    if (/^(https?|data):/i.test(src)) continue;
    const found = resolve(src, from, index.assets);
    if (found) img.setAttribute('src', BASE + encodePath(found));
    else img.replaceWith(Object.assign(document.createElement('span'), { className: 'missing', textContent: `[이미지 없음: ${decode(src)}]` }));
  }

  for (const a of box.querySelectorAll('a')) {
    const wiki = a.getAttribute('data-wiki');
    const href = a.getAttribute('href') ?? '';
    if (wiki === null && /^[a-z][a-z0-9+.-]*:/i.test(href)) { a.target = '_blank'; a.rel = 'noopener'; continue; }
    if (wiki === null && href.startsWith('#')) { a.removeAttribute('href'); continue; }
    const target = wiki !== null ? findDoc(wiki, from) : findDoc(href.split('#')[0], from);
    if (target) a.href = docHref(target);
    else { a.removeAttribute('href'); a.classList.add('missing'); a.title = '앱에 없는 문서'; }
  }

  for (const table of box.querySelectorAll('table')) {
    const wrap = document.createElement('div');
    wrap.className = 'scroll';
    table.replaceWith(wrap);
    wrap.append(table);
  }
  return box;
}

const docItem = (d, note = '') =>
  `<li><a href="${docHref(d.path)}">${esc(d.title)}</a>${note ? `<small>${esc(note)}</small>` : ''}</li>`;

function showDir(dir) {
  const prefix = dir ? dir + '/' : '';
  const folders = new Map(dir ? [] : index.sources.map(s => [s, 0]));
  const files = [];
  for (const d of index.docs) {
    if (!d.path.startsWith(prefix)) continue;
    const rest = d.path.slice(prefix.length);
    const cut = rest.indexOf('/');
    if (cut < 0) files.push(d);
    else folders.set(rest.slice(0, cut), (folders.get(rest.slice(0, cut)) ?? 0) + 1);
  }
  const recent = dir ? [] : [...index.docs].sort((a, b) => b.modified.localeCompare(a.modified)).slice(0, 5);
  view.innerHTML = crumbs(dir)
    + `<ul class="list folders">${[...folders].map(([name, n]) =>
        `<li><a href="${dirHref(prefix + name)}">📁 ${esc(name)}</a><small>${n}</small></li>`).join('')}</ul>`
    + `<ul class="list">${files.map(d => docItem(d)).join('')}</ul>`
    + (recent.length ? `<h2>최근 문서</h2><ul class="list">${recent.map(d => docItem(d, dirname(d.path))).join('')}</ul>` : '');
}

function crumbs(dir) {
  if (!dir) return '';
  const parts = dir.split('/');
  return `<nav class="crumbs">${['<a href="#/">홈</a>', ...parts.map((p, i) =>
    `<a href="${dirHref(parts.slice(0, i + 1).join('/'))}">${esc(p)}</a>`)].join(' / ')}</nav>`;
}

async function showDoc(path) {
  const doc = index.docs.find(d => d.path === path);
  if (!doc) { view.textContent = '문서를 찾을 수 없습니다.'; return; }
  const box = render(await load(path), path);
  // 임베드는 한 단계만 펼친다.
  for (const a of box.querySelectorAll('a.embed[href]')) {
    const target = decode(a.getAttribute('href').slice('#/doc/'.length));
    const inner = render(await load(target), target);
    const section = document.createElement('section');
    section.className = 'embedded';
    section.append(a.cloneNode(true), inner);
    a.replaceWith(section);
  }
  view.innerHTML = crumbs(dirname(path));
  const article = document.createElement('article');
  article.append(...box.childNodes);
  if (article.firstElementChild?.tagName !== 'H1') {
    article.prepend(Object.assign(document.createElement('h1'), { textContent: doc.title }));
  }
  view.append(article);
}

async function showSearch(query) {
  const q = query.toLowerCase();
  const hits = [];
  for (const d of index.docs) {
    const text = await load(d.path);
    const at = text.toLowerCase().indexOf(q);
    if (d.title.toLowerCase().includes(q) || at >= 0) {
      hits.push(docItem(d, at >= 0 ? text.slice(Math.max(0, at - 30), at + 60).replace(/\s+/g, ' ') : dirname(d.path)));
    }
  }
  if (search.value.trim() !== query) return; // 입력이 바뀌었으면 버린다.
  view.innerHTML = `<h2>검색 결과 ${hits.length}건</h2><ul class="list search">${hits.join('')}</ul>`;
}

async function route() {
  const [, kind, ...rest] = location.hash.split('/');
  const path = decode(rest.join('/'));
  search.value = '';
  try {
    if (kind === 'doc') await showDoc(path);
    else showDir(kind === 'dir' ? path : '');
  } catch {
    view.textContent = '문서를 불러오지 못했습니다.';
  }
  window.scrollTo(0, 0);
}

search.addEventListener('input', () => {
  const q = search.value.trim();
  if (q) showSearch(q).catch(() => { view.textContent = '검색에 실패했습니다.'; });
  else route();
});

fetch(BASE + 'index.json')
  .then(res => { if (!res.ok) throw new Error(); return res.json(); })
  .then(data => { index = data; window.addEventListener('hashchange', route); route(); })
  .catch(() => { view.textContent = 'index.json 이 없습니다. node app/build.mjs --serve 로 실행하세요.'; });
