const { mkdir, writeFile, cp } = await import('node:fs/promises');
const { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } = process.env;
if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) throw Error('Missing blog configuration');
const endpoint = new URL('/rest/v1/blog_posts', SUPABASE_URL);
endpoint.search = new URLSearchParams({
  select: 'slug,title,summary,sections', published: 'eq.true', order: 'position.asc,slug.asc'
});
const response = await fetch(endpoint, {
  headers: { apikey: SUPABASE_PUBLISHABLE_KEY }, signal: AbortSignal.timeout(15000)
});
if (!response.ok) throw Error(`Supabase blog request failed (${response.status})`);
const posts = await response.json();
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const base = 'https://websitecoach-alpha.vercel.app/';
const tutorials = {
  'market-structure': 'market-structure-in-trading',
  'liquidity-sweeps': 'ict-liquidity-sweep-vs-liquidity-run',
  'fair-value-gaps': 'fair-value-gap-trading-strategy'
};
const diagrams = {
  'market-structure': `<path d="M20 150L91 82L157 132L245 32L310 101L360 55" fill="none" stroke="#eee" stroke-width="3"/>
    <g fill="#9debd0">${[[91,82,102],[157,132,99],[245,32,105],[310,101,101]].map(([x,y,n],i)=>`<circle cx="${x}" cy="${y}" r="5"/><text x="${x}" y="${y+(i%2 ? 24 : -13)}">${n}</text>`).join('')}</g>`,
  'liquidity-sweeps': `<path d="M18 138L67 72L99 114L139 72L171 128L211 102" stroke="#aaa" stroke-width="2" fill="none"/>
    <path d="M25 72H350" stroke="#9debd0" stroke-dasharray="5 5"/><text x="64" y="57">1.0850</text>
    <path d="M235 23V154" stroke="#fff" stroke-width="2"/><rect x="224" y="92" width="22" height="34" fill="#eee"/>
    <text x="304" y="32">1.0858</text><text x="305" y="101">1.0846</text><path d="M246 92L270 95M235 23L270 25" stroke="#ddd"/>`,
  'fair-value-gaps': `<rect x="34" y="70" width="307" height="39" fill="#9debd0" opacity=".16"/>
    <path d="M34 70H341M34 109H341" stroke="#9debd0" stroke-dasharray="5 5"/>
    <path d="M70 109V165M145 34V139M220 15V70" stroke="#fff" stroke-width="2"/>
    <rect x="57" y="120" width="26" height="31"/><rect x="132" y="46" width="26" height="82"/><rect x="207" y="28" width="26" height="29"/>
    <text x="307" y="58">1.1032</text><text x="307" y="130">1.1020</text><text x="277" y="95" fill="#9debd0">12 pips</text>`
};
function figure(slug) {
  if (!Object.hasOwn(diagrams,slug)) return '';
  return `<svg class="chart" aria-hidden="true" viewBox="0 0 380 180" fill="#eee" text-anchor="middle">${diagrams[slug]}</svg>`;
}
function page(title, summary, content, slug='') {
  const home=slug ? '../../' : '../';
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(title)} | Smart Money Institute</title>
  <meta name="description" content="${esc(summary)}">
  <link rel="canonical" href="${base}blog/${slug ? slug+'/' : ''}">
  <link rel="icon" href="${home}assets/favicon.svg">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400..700&amp;family=Geist+Mono:wght@400..600&amp;display=swap">
  <link rel="stylesheet" href="${home}css/style.css">
  <link rel="stylesheet" href="${home}css/blog.css">
</head>
<body>
  <header class="container">
    <nav class="nav glass" aria-label="Main">
      <a href="${home}" class="brand"><img src="${home}assets/favicon.svg" alt="" width="34" height="34"><span class="brand-name">Smart Money <span>Institute</span></span></a>
      <a href="${home}#programs" class="btn btn-primary btn-sm">Mentorship ↗</a>
    </nav>
  </header>
  <main class="container journal">
    ${content}
    <aside class="study">
      <h2>Learn with a mentor</h2>
      <p>Join a 30-day online batch for ₹5,999. Live classes run on alternate days and include recordings.</p>
      <div class="hero-ctas"><a class="btn btn-primary" href="https://wa.me/918368125752?text=Hi%2C%20I%27d%20like%20to%20apply%20for%20the%2030-day%20Online%20Mentorship%20(%E2%82%B95%2C999).%20When%20does%20the%20next%20batch%20start%3F">Apply on WhatsApp ↗</a><a class="btn btn-glass" href="${home}#demo">Watch demo</a></div>
    </aside>
  </main>
  <footer class="container"><a href="${home}">← Smart Money Institute</a><p>Illustrative examples for education only. Trading involves risk of loss.</p></footer>
</body>
</html>
`;
}
const intro='Learn Smart Money Concepts with short guides, annotated charts and exercises you can try on historical data.';
const index = page('Smart Money Concepts Blog', intro, `
  <span class="chip">SMC blog &nbsp; / &nbsp; Beginner series</span>
  <h1>Smart Money Concepts</h1>
  <p class="intro">${intro}</p>
  <div class="guides">
  ${posts.map(({slug,title,summary},i)=>`
    <a class="guide glass" href="${esc(slug)}/">
      ${figure(slug)}
      <div><small>LESSON ${String(i+1).padStart(2,'0')}</small>
      <h2>${esc(title)}</h2>
      <p>${esc(summary)}</p></div>
      <strong>Read guide ↗</strong>
    </a>`).join('\n')}
  </div>`);
const files = new Map([['', index]]);
for (const [i,{slug,title,summary,sections}] of posts.entries()) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw Error('Invalid article path');
  const next = posts[i+1];
  files.set(slug,page(title,summary,`
  <article>
    <a href="../" class="back">← All guides</a>
    <h1>${esc(title)}</h1>
    <p class="intro">${esc(summary)}</p>
    ${figure(slug)}
    ${sections.map(([heading,body])=>`<h2>${esc(heading)}</h2>\n    <p>${esc(body)}</p>`).join('\n    ')}
    ${Object.hasOwn(tutorials,slug) ? `<p class="source">Further reading on <a href="https://innercircletrader.net/tutorials/${tutorials[slug]}/">Inner Circle Trader ↗</a></p>` : ''}
    <a class="next" href="${next ? '../'+esc(next.slug)+'/' : '../'}">${next ? 'Next · '+esc(next.title)+' →' : '← All guides'}</a>
  </article>`,slug));
}
const snapshot = process.argv.includes('--snapshot');
const root = snapshot ? 'website' : 'dist';
if (!snapshot) await cp('website','dist',{recursive:true, filter: path=> !/^website[\\/]blog$/.test(path)});
for (const [slug,html] of files) {
  const dir = `${root}/blog/${slug}`;
  await mkdir(dir,{recursive:true});
  await writeFile(`${dir}/index.html`,html.replace(/[ \t]+$/gm,''));
}
console.log(`Built ${posts.length} published guides from Supabase.`);
