import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const data=JSON.parse(fs.readFileSync(path.join(root,'content/site.json'),'utf8'));
const out=path.join(root,'dist'); fs.mkdirSync(out,{recursive:true});
// Remove obsolete generated HTML while preserving the existing image assets.
for(const f of fs.readdirSync(out)) if(/^(index|works|universe|archive|journal|about|dcd|dcd-series|projects|404|project-[a-z0-9-]+|work-[a-z0-9-]+|world-[a-z0-9-]+|archive-[a-z0-9-]+|journal-[a-z0-9-]+)\.html$/.test(f)) fs.unlinkSync(path.join(out,f));
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const id=v=>{if(!/^[a-z0-9-]+$/.test(v))throw Error('Invalid id: '+v);return v};
const nav=[['index.html','首页'],['works.html','作品系列'],['projects.html','游戏企划'],['journal.html','资讯中心'],['about.html','关于我们']];
const publicItems=items=>items.filter(x=>!x.draft);
const works=publicItems(data.works),worlds=publicItems(data.worlds),projects=publicItems(data.projects),series=publicItems(data.series),journal=publicItems(data.journal).sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned)||(b.date||'').localeCompare(a.date||''));
const routes={works:x=>x.id==='dcd'?'dcd.html':`work-${id(x.id)}.html`,worlds:x=>`world-${id(x.id)}.html`,projects:x=>`project-${id(x.id)}.html`,journal:x=>`journal-${id(x.id)}.html`};
const asset=(name)=>{if(!/^[a-zA-Z0-9_.-]+$/.test(name))throw Error('Invalid asset: '+name);return `assets/${name}`};
const img=(name,alt,cls='',lazy=true)=>`<img class="${e(cls)}" src="${asset(name)}" data-original="${e(name)}" alt="${e(alt)}" ${lazy?'loading="lazy"':'fetchpriority="high"'} decoding="async">`;
const ext=(url,label,cls='')=>{if(!/^https:\/\//.test(url))throw Error('Only HTTPS external URLs allowed');return `<a class="${e(cls)}" href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(label)}</a>`};
const heading=(k,t,desc='')=>`<div class="heading"><p class="eyebrow">${e(k)}</p><h1>${e(t)}</h1>${desc?`<p class="lead">${e(desc)}</p>`:''}</div>`;
const socialLinks=()=>data.social.map(s=>ext(s.url,s.name)).join('');
const links=()=>socialLinks()+ext(data.cngal.circle,'CnGal');
const email=()=>data.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)?`<a href="mailto:${e(data.email)}">${e(data.email)}</a>`:'';
function layout(file, title, desc, active, body) {
  const sectionStyles = {
    'index.html': 'home.css',
    'dcd.html': 'dcd.css',
    'dcd-series.html': 'dcd.css',
  };
  const style = sectionStyles[file];
  const theme = style === 'dcd.css' ? ' class="dcd-theme"' : '';
  const navLinks = nav.map(([href, label]) => {
    const current = href === active ? ` aria-current="${href === file ? 'page' : 'location'}"` : '';
    return `<a href="${href}"${current}>${label}</a>`;
  }).join('');

  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#102d38">
  <meta name="description" content="${e(desc)}">
  <meta property="og:title" content="${e(title)} · 彼界岛">
  <meta property="og:description" content="${e(desc)}">
  <title>${e(title)} · 彼界岛 Bronjland</title>
  <link rel="icon" href="assets/mark.png">
  <link rel="stylesheet" href="assets/portal.css">${style ? `\n  <link rel="stylesheet" href="assets/${style}">` : ''}
  <script src="assets/portal.js" defer></script>
</head>
<body${theme}>
  <a class="skip" href="#main">跳至正文</a>
  <header class="top">
    <div class="nav-wrap">
      <a class="brand" href="index.html" aria-label="彼界岛首页"><img class="brand-img" src="assets/brand.png" data-original="brand.png" alt="" width="1000" height="231" decoding="async"><span class="brand-text">彼界岛 <small>BRONJLAND</small></span></a>
      <button class="menu" type="button" aria-expanded="false" aria-controls="nav" hidden>菜单</button>
      <nav id="nav" aria-label="主导航">${navLinks}${ext(data.steam,'Steam 试玩','nav-cta')}</nav>
    </div>
  </header>
  <main id="main" tabindex="-1">${body}</main>
  <footer id="connect" class="footer">
    <div class="wrap footer-grid">
      <div><h2>${e(data.name)}</h2><p>${e(data.description)}</p></div>
      <div><h3>探索</h3>${nav.slice(1).map(([url,label])=>`<a href="${url}">${label}</a>`).join('')}</div>
      <div><h3>关注与交流</h3>${ext(data.steam,'Steam')}${links()}${email()}<button class="copy" data-copy="${e(data.qq)}">QQ ${e(data.qq)} · 复制</button><span class="copy-status" aria-live="polite"></span></div>
    </div>
    <div class="wrap footnote">© 彼界岛 Bronjland · 创作内容及相关素材归其权利人所有。</div>
  </footer>
  <dialog id="lightbox" aria-label="图片预览"><button class="close" aria-label="关闭图片预览">×</button><img alt=""><p></p></dialog>
</body>
</html>
`;
}

function write(file, title, desc, active, body) {
  fs.writeFileSync(path.join(out, file), layout(file, title, desc, active, body));
}

function sections(x){return (x.sections||[]).map((s,i)=>`<section id="${x.id==='dcd'&&i===0?'story':x.id==='dcd'&&i===1?'memory':'section-'+(i+1)}"><h2>${e(s.title)}</h2><p>${e(s.text)}</p>${s.image?`<figure class="inline-art">${img(s.image,s.caption||s.title)}${s.caption?`<figcaption>${e(s.caption)}</figcaption>`:''}</figure>`:''}</section>`).join('')}
function detail(x,back,extra=''){return `<div class="wrap detail"><a class="back" href="${back}">← 返回栏目</a>${heading(x.subtitle||x.category,x.title,x.description)}<p class="meta">${e(x.category)}${x.status?' · '+e(x.status):''}${x.date?' · '+e(x.date):''}</p>${x.image?`<figure class="detail-art">${img(x.image,x.title,'',false)}</figure>`:''}<div class="article-body">${sections(x)}${extra}</div></div>`}
function seriesPanels(level = 'h2') {
  return `<div class="series-grid">${series.map(x => `
    <article class="series-panel" data-series="${e(x.id)}">
      <div class="series-art">${img(x.image, '')}</div>
      <div class="series-content">
        <p class="series-label">${e(x.subtitle)} <span>${e(x.status)}</span></p>
        <${level}>${e(x.title)}</${level}>
        <p>${e(x.description)}</p>
        <a class="card-link" href="${e(x.url)}" aria-label="浏览系列 · ${e(x.title)}">浏览系列</a>
      </div>
    </article>`).join('')}</div>`;
}

function projectPanels(level = 'h2') {
  return `<div class="project-grid">${projects.map(x => `
    <article class="project-panel">
      <p class="project-label">${e(x.subtitle)}</p>
      <${level}>${e(x.title)}</${level}>${x.status && x.status !== '企划' ? `\n      <p class="meta">${e(x.status)}</p>` : ''}
      <p>${e(x.description)}</p>
      <a class="card-link" href="${routes.projects(x)}" aria-label="了解企划 · ${e(x.title)}">了解企划</a>
    </article>`).join('')}</div>`;
}

const tags=x=>[...new Set([x.category,...(x.tags||[])].filter(Boolean))];
function newsRow(x, level) {
  const href = x.url || routes.journal(x);
  const search = [x.title, x.description, x.category, ...(x.tags || []),
    ...(x.sections || []).map(s => `${s.title} ${s.text}`), x.date, x.source].join(' ').toLowerCase();
  const meta = [
    x.pinned ? '<span class="pin">置顶</span>' : '',
    x.date ? `<time datetime="${e(x.date)}">${e(x.date)}</time>` : '',
    x.source ? `<span>${e(x.source)}</span>` : '',
  ].join('');
  return `<article class="tile news-row" data-tags="${e(JSON.stringify(tags(x)))}" data-search="${e(search)}">${meta ? `\n    <div class="news-meta">${meta}</div>` : ''}
    <div class="news-main">
      <${level}>${x.url ? ext(href, x.title) : `<a href="${href}">${e(x.title)}</a>`}</${level}>
      <p>${e(x.description)}</p>
      <div class="news-tags">${tags(x).map(t => `<span>${e(t)}</span>`).join('')}</div>
    </div>
  </article>`;
}

function newsList(items, { filters = false, level = 'h2' } = {}) {
  const all = [...new Set(items.flatMap(tags))];
  return `${filters && items.length ? `
    <div class="filterbar" hidden>
      <div class="chips" role="group" aria-label="按标签筛选">
        <button type="button" class="chip active" data-category="" aria-pressed="true">全部标签</button>
        ${all.map(t => `<button type="button" class="chip" data-category="${e(t)}" aria-pressed="false">${e(t)}</button>`).join('')}
      </div>
      <label class="search"><span>搜索资讯</span><input type="search" placeholder="标题、标签、正文"></label>
      <p class="filter-hint">可同时选择多个标签，显示包含全部所选标签的资讯。</p>
    </div>
    <div class="news-feedback" hidden>
      <p class="results" role="status">共 ${items.length} 条资讯</p>
      <button type="button" class="clear-filters" hidden>清除筛选</button>
    </div>` : ''}
    <div class="news-list">${items.map(x => newsRow(x, level)).join('')}</div>
    <p class="empty"${items.length ? ' hidden' : ''}>${items.length ? '没有符合条件的资讯。' : '暂时没有站内资讯，可浏览外部平台。'}</p>`;
}

function externalNews(){return `<aside class="external-news"><div><p class="eyebrow">ELSEWHERE</p><h2>其他平台的动态</h2><p>重要公告将在官网保留，更多日常创作动态及历史资讯可在以下平台浏览。</p></div><div class="actions">${ext(data.cngal.circle,'CnGal 社团资讯','btn outline')}${ext(data.cngal.dcd,'CnGal DCD 资料','btn outline')}${socialLinks()}</div></aside>`}
const featuredWork = works.find(x => x.id === 'dcd');
write('index.html', '首页', data.description, 'index.html', `
  <section class="home-hero" aria-labelledby="home-title">
    <div class="home-sky">${img('sea.webp', '', 'home-sky-image', false)}</div>
    <div class="wrap home-intro">
      <p class="home-kicker">彼界岛创作社团</p>
      <h1 id="home-title">${e(data.tagline).replace('，', '，<br>')}</h1>
      <p class="home-lead">从岛上的秘仪到以太世界，探索彼界岛的原创故事与游戏。</p>
      <div class="actions">
        <a class="btn home-primary" href="#series">探索作品</a>${featuredWork ? `\n        <a class="btn home-secondary" href="${routes.works(featuredWork)}">《祀学日记》作品专题</a>` : ''}
      </div>
    </div>
  </section>
  <section id="series" class="wrap section home-section" aria-labelledby="series-title">
    <div class="home-heading"><h2 id="series-title">作品系列</h2><a href="works.html">查看系列总览</a></div>
    ${seriesPanels('h3')}
  </section>
  <section class="home-projects" aria-labelledby="projects-title">
    <div class="wrap section home-section">
      <div class="home-heading"><h2 id="projects-title">游戏企划</h2><a href="projects.html">查看全部企划</a></div>
      ${projectPanels('h3')}
    </div>
  </section>
  <section class="wrap section home-section home-updates" aria-labelledby="updates-title">
    <div>
      <div class="home-heading"><h2 id="updates-title">资讯中心</h2><a href="journal.html">查看全部资讯</a></div>${newsList(journal.slice(0, 3), { level: 'h3' })}
    </div>
    <aside class="home-community" aria-labelledby="community-title">
      <h2 id="community-title">关注彼界岛</h2>
      <p>在 CnGal 浏览社团资料，在哔哩哔哩关注创作动态。</p>
      <div class="actions">${ext(data.cngal.circle, 'CnGal 社团')}${data.social.filter(s => s.name === '哔哩哔哩').map(s => ext(s.url, s.name)).join('')}</div>
      <a class="contact-link" href="about.html#contact">更多联络方式</a>
    </aside>
  </section>`);

write('works.html','作品系列','探索彼界岛的两个独立创作系列。','works.html',`<section class="wrap section">${heading('OUR SERIES','作品系列','不同的创作世界，各自展开的故事。')}${seriesPanels()}<section class="series-note"><h2>关于两个世界的关系</h2><p>DCD 与此界岛系列拥有独立的叙事世界观。DCD 中的以太世界是作品中的作品，并非 DCD 故事所在的世界。此界岛系列以以太世界为创作背景。</p></section></section>`);
write('projects.html','游戏企划','TRPG 与 TCG 计划。','projects.html',`<section class="wrap section">${heading('GAME PROJECTS','游戏企划','探索桌面角色扮演与集换式卡牌游戏的创作计划。')}${projectPanels()}</section>`);
for(const x of projects)write(routes.projects(x),x.title,x.description,'projects.html',detail(x,'projects.html',`<div class="actions"><a class="btn outline" href="journal.html">查看公开资讯</a><a class="btn outline" href="about.html#contact">联系彼界岛</a></div>`));
write('universe.html','此界岛系列','以太世界导览。','works.html',`<section class="hero series-hero"><div class="hero-visual">${img('world.webp','','hero-img',false)}</div><div class="wrap hero-inner"><p class="eyebrow">ETHER WORLD</p><h1>此界岛系列</h1><p class="lead">由许多叙事空间组成的以太世界。</p><div class="actions"><a class="btn ghost" href="world-ether.html">认识以太世界 →</a></div></div></section><section class="wrap section"><div class="section-head"><div><p class="eyebrow">WORLD GUIDE</p><h2>世界导览</h2></div></div><div class="world-list">${worlds.map(x=>`<article><p class="eyebrow">${e(x.subtitle)}</p><h2><a href="${routes.worlds(x)}">${e(x.title)}</a></h2><p>${e(x.description)}</p><a class="arrow" href="${routes.worlds(x)}">阅读导览 →</a></article>`).join('')}</div></section>`);
for(const x of worlds)write(routes.worlds(x),x.title,x.description,'works.html',detail(x,'universe.html',`<section><h2>继续探索此界岛系列</h2><div class="related">${worlds.filter(w=>w.id!==x.id).map(w=>`<a href="${routes.worlds(w)}">${e(w.title)} →</a>`).join('')}</div></section>`));
const dcdWorks=works.filter(x=>x.series==='dcd');
const dcdNav=()=>`<nav class="dcd-nav" aria-label="DCD 专题导航"><div class="dcd-nav-inner"><a class="dcd-nav-brand" href="dcd-series.html">DeCoDiary <small>祀学日记</small></a><div class="dcd-nav-links"><a href="dcd.html#story">故事 <small>Story</small></a><a href="dcd.html#characters">人物 <small>Character</small></a><a href="dcd.html#memory">系统 <small>System</small></a><a href="dcd.html#media">影像 <small>Movie</small></a><a href="dcd.html#information">作品信息 <small>Information</small></a></div></div></nav>`;
write('dcd-series.html','DCD 系列','DeCoDiary 祀学日记系列。','works.html',`<section class="dcd-series-intro"><div class="dcd-series-art">${img('sea.webp','','',false)}</div><div class="dcd-shell"><a class="dcd-back" href="works.html">← 返回作品系列</a><p class="dcd-label">BRONJLAND / SERIES 01</p><h1>DeCoDiary<span>祀学日记</span></h1><p>孤岛、秘仪与记忆。<br>从不同的故事，认识这个世界。</p></div></section><section class="dcd-shell dcd-section"><div class="dcd-section-heading"><p>01 / TITLES</p><h2>系列作品</h2></div>${dcdWorks.map(x=>`<article class="dcd-series-work"><a href="${routes.works(x)}" class="dcd-series-cover">${img(x.image,x.title)}</a><div><p class="dcd-label">${e(x.subtitle)}</p><h3>${e(x.title)}</h3><p>${e(x.description)}</p><p class="dcd-status">${e(x.status)}</p><a class="dcd-link" href="${routes.works(x)}">进入作品专题 <span>→</span></a></div></article>`).join('')}</section><section class="dcd-shell dcd-section dcd-series-note"><div class="dcd-section-heading"><p>02 / WORLD</p><h2>关于 DCD 的世界</h2></div><p>祀学日记拥有独立的叙事世界。在 DCD 的故事里，以太世界作为作品中的作品出现，并非 DCD 故事发生的世界。</p><a class="dcd-link" href="universe.html">了解此界岛系列 →</a></section>`);
function dcdPage(x){const story=x.sections[0],memory=x.sections[1];const news=journal.filter(n=>tags(n).includes('DCD'));return `<div class="dcd-page">${dcdNav()}<section class="dcd-hero"><div class="dcd-hero-art">${img(x.image,'DCD 作品主视觉','',false)}</div><div class="dcd-shell dcd-hero-text"><a class="dcd-back" href="dcd-series.html">← DCD 系列</a><p class="dcd-label">DE CODIARY · VOLUME 1</p>${img('dcd-logo.png','DeCoDiary','dcd-logo',false)}<h1>${e(x.title)}</h1><p class="dcd-hero-line">用“回忆”的力量，决定命运。</p><p class="dcd-status">悬疑 × 百合视觉小说 · ${e(x.status)}</p><div class="actions">${ext(data.steam,'Steam 试玩','dcd-button')}<a class="dcd-button secondary" href="#story">阅读故事 ↓</a></div></div><span class="dcd-hero-index">01 — ATHEOHOOD</span></section><section class="dcd-shell dcd-section dcd-news"><div class="dcd-section-heading"><p>01 / NEWS</p><h2>作品资讯</h2></div><div>${newsList(news.slice(0,3), { level: 'h3' })}<a class="dcd-link" href="journal.html">全部资讯 →</a> ${ext(data.cngal.dcd,'CnGal 作品动态','dcd-link')}</div></section><section id="story" class="dcd-section dcd-story"><div class="dcd-shell dcd-editorial"><div class="dcd-text"><div class="dcd-section-heading"><p>02 / STORY</p><h2>「仪式」，究竟是什么？</h2></div><p class="dcd-lead">陌生的岛屿，新结识的朋友，<br>以及日常之下，尚未解开的秘密。</p><p>${e(story.text)}</p><p>森林、火光、奇异的歌声与装束……我们用「仪式」称呼这些情景，但它们为什么存在，又拥有怎样的力量？</p></div><figure>${img(story.image,story.caption||'学院场景')}<figcaption>${e(story.caption||'')}</figcaption></figure></div></section><section id="characters" class="dcd-shell dcd-section"><div class="dcd-section-heading"><p>03 / CHARACTER</p><h2>故事中的她们</h2></div><div class="dcd-characters">${(x.characters||[]).map((c,i)=>`<article class="dcd-character"><figure>${img(c.image,c.name)}</figure><div><p class="dcd-label">CHARACTER ${String(i+1).padStart(2,'0')}</p><h3>${e(c.name)}</h3><p>${e(c.description)}</p></div></article>`).join('')}</div></section><section id="memory" class="dcd-memory dcd-section"><div class="dcd-shell dcd-editorial"><figure>${img('trio.webp','DCD 角色宣传插画')}</figure><div class="dcd-text"><div class="dcd-section-heading"><p>04 / SYSTEM</p><h2>回忆系统</h2></div><p class="dcd-lead">你如何回忆，<br>也将影响故事。</p><p>${e(memory.text)}</p>${ext(data.steam,'在 Demo 中体验','dcd-link')}</div></div></section><section id="media" class="dcd-shell dcd-section"><div class="dcd-section-heading"><p>05 / MOVIE</p><h2>宣传影像</h2></div><div class="dcd-media">${(x.media||[]).map(m=>`<article><p class="dcd-label">PROMOTIONAL VIDEO</p><h3>${e(m.title)}</h3><p>${e(m.description)}</p>${ext(m.url,'查看影像资讯','dcd-link')}</article>`).join('')}</div></section><section id="information" class="dcd-information dcd-section"><div class="dcd-shell dcd-editorial"><div><div class="dcd-section-heading"><p>06 / INFORMATION</p><h2>作品信息</h2></div><dl class="dcd-spec"><dt>作品</dt><dd>${e(x.title)}</dd><dt>英文名称</dt><dd>${e(x.subtitle)}</dd><dt>类型</dt><dd>悬疑 × 百合视觉小说</dd><dt>制作</dt><dd>彼界岛 Bronjland</dd><dt>发行状态</dt><dd>${e(x.status)}</dd></dl></div><div class="dcd-purchase"><p class="dcd-label">YOUR JOURNEY STARTS HERE</p><h3>下一站，岛上的故事。</h3><p>正式版发售日期与价格以 Steam 商店及正式公告为准。</p>${ext(data.steam,'前往 Steam 体验 Demo','dcd-button')}<a class="dcd-link" href="about.html#contact">交流与反馈 →</a></div></div></section><section class="dcd-shell dcd-faq dcd-section"><div class="dcd-section-heading"><p>07 / FAQ</p><h2>启程之前</h2></div><details><summary>在哪里体验 Demo？</summary><p>${ext(data.steam,'前往 Steam 商店')}，在页面的 Demo 下载区域体验。</p></details><details><summary>正式版什么时候推出？</summary><p>正式版正在开发中，具体日期以正式公告及 Steam 商店为准。</p></details><details><summary>如何交流与反馈？</summary><p>欢迎加入 QQ 游戏交流群 ${e(data.qq)}。讨论关键剧情时请标记剧透。</p></details></section></div>`}
for(const x of works)write(routes.works(x),x.title,x.description,'works.html',x.id==='dcd'?dcdPage(x):detail(x,'works.html'));
write('journal.html','资讯中心','重要公告、开发日志与外部资讯。','journal.html',`<section class="wrap section listing">${heading('NEWS & UPDATES','资讯中心','重要公告、开发日志、活动与各平台公开动态。')}${newsList(journal, { filters: true })}${externalNews()}</section>`);
for(const x of journal.filter(x=>!x.url))write(routes.journal(x),x.title,x.description,'journal.html',detail(x,'journal.html',`<div class="news-tags">${tags(x).map(t=>`<span>${e(t)}</span>`).join('')}</div>`));
write('about.html','关于彼界岛',data.description,'about.html',`<section class="wrap section">${heading('ABOUT BRONJLAND','你好，这里是彼界岛。','原创故事、游戏与世界观创作。')}<div class="about-layout"><div class="article-body"><section><h2>我们的创作</h2><p>彼界岛是进行原创创作的社团。DCD 与此界岛是不同的作品系列，我们也在开展 TRPG 和 TCG 相关企划。</p></section><section><h2>作品与世界</h2><p>不同系列拥有各自的世界观。DCD 中的以太世界作为作品中的作品出现，此界岛系列则以以太世界为创作背景。</p></section>${data.members.filter(m=>!m.draft).length?`<section><h2>创作者</h2><div class="members">${data.members.filter(m=>!m.draft).map(m=>`<article><h3>${e(m.name)}</h3><p>${e(m.role)}</p><p>${e(m.bio)}</p></article>`).join('')}</div></section>`:''}</div><div>${img('sea.webp','海洋与岛屿','about-art')}</div></div><section id="contact" class="contact"><p class="eyebrow">KEEP IN TOUCH</p><h2>关注与交流</h2><div class="contact-links">${ext(data.steam,'Steam 商店与 Demo','btn outline')}${links()}<button class="btn outline copy" data-copy="${e(data.qq)}">QQ群 ${e(data.qq)} · 复制群号</button><span class="copy-status" aria-live="polite"></span></div><div class="contact-mail"><h3>联系邮箱</h3>${email()||'<p>邮箱地址待公布。</p>'}</div></section></section>`);
write('404.html','页面未找到','返回彼界岛首页。','',`<div class="wrap section">${heading('404','这座岛屿暂时无法抵达。')}<a class="btn outline" href="index.html">返回首页</a></div>`);
fs.mkdirSync(path.join(out,'assets'),{recursive:true});for(const f of ['portal.css','portal.js','home.css','dcd.css'])fs.copyFileSync(path.join(root,'src',f),path.join(out,'assets',f));fs.writeFileSync(path.join(out,'.nojekyll'),'');console.log('Generated '+fs.readdirSync(out).filter(x=>x.endsWith('.html')).length+' pages.');

// Preserve local image assets when building from the existing Pages repository.
const imageSource=path.join(root,"assets");
if(fs.existsSync(imageSource))for(const name of fs.readdirSync(imageSource)){if(/\.(png|webp|jpe?g|svg)$/i.test(name))fs.copyFileSync(path.join(imageSource,name),path.join(out,"assets",name));}
