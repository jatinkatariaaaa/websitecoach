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
  'break-of-structure': 'break-of-structure-bos',
  'change-of-character': 'change-of-character-choch-in-trading',
  'buy-side-sell-side-liquidity': 'liquidity-in-forex-trading',
  'internal-external-liquidity': 'ict-internal-external-liquidity',
  'displacement': 'ict-displacement-move',
  'order-blocks': 'ict-order-block',
  'premium-and-discount': 'ict-premium-and-discount-zone-identification',
  'previous-day-high-low': 'ict-liquidity-pool',
  'multiple-timeframes': 'ict-top-down-analysis',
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
const mint = '#9debd0';
const line = (d, color='#eee', dash=false) =>
  `<path d="${d}" stroke="${color}" stroke-width="${dash?1.4:2.3}" fill="none" ${dash?'stroke-dasharray="5 4"':''}/>`;
const level = (y,x1=24,x2=356) => line(`M${x1} ${y}H${x2}`,mint,true);
const label = (x,y,text,fill=mint) => `<text x="${x}" y="${y}" fill="${fill}">${text}</text>`;
const band = (x,y,w,h,fill=mint) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" opacity=".12"/>`;
const candle = (x,top,open,close,bottom,width=18) => {
  const c = open>close ? mint : '#bbbcc8';
  return line(`M${x} ${top}V${bottom}`,c)+
    `<rect x="${x-width/2}" y="${Math.min(open,close)}" width="${width}" height="${Math.abs(close-open)}" fill="${c}"/>`;
};
const extra = {
  'break-of-structure': [
    line('M18 150L78 90L130 114L185 54L221 78'),
    level(54,170,350),label(143,49,'106'),
    candle(256,42,78,60,95),candle(305,20,60,30,72),
    label(256,118,'Wick'),label(343,33,'108')
  ],
  'change-of-character': [
    line('M22 24L88 104L148 64L215 144L309 44'),
    level(64,148,355),label(150,49,'112'),label(215,165,'104'),
    label(315,32,'114'),label(57,26,'116'),label(88,126,'108')
  ],
  'buy-side-sell-side-liquidity': [
    band(20,14,340,32),band(20,134,340,32),
    line('M26 100L72 46L123 134L184 46L241 134L302 81L351 106'),
    level(46),level(134),label(190,35,'Buy stops?'),label(190,155,'Sell stops?'),
    label(318,65,'1.0920','#eee'),label(318,124,'1.0880','#eee')
  ],
  'internal-external-liquidity': [
    band(25,84,330,18),level(30),level(150),
    line('M27 150L71 111L105 125L163 30L207 66L234 50L274 90L316 56'),
    label(193,21,'External'),label(190,170,'External'),
    label(64,98,'98–101'),label(337,49,'110'),label(339,141,'90')
  ],
  displacement: [
    level(34),level(126),candle(97,34,126,44,135,35),candle(273,34,126,116,135,35),
    label(190,23,'1.2018'),label(190,120,'1.2000'),label(97,159,'A · 16 pips'),label(273,159,'B · 2 pips')
  ],
  'order-blocks': [
    band(94,108,258,42),candle(42,70,86,107,118),candle(76,88,107,120,137),
    candle(109,108,120,138,150),candle(141,71,138,75,145),candle(173,25,75,40,88),
    candle(205,17,40,60,71),candle(237,47,60,93,114),candle(269,40,93,58,100),
    label(178,139,'Block'),label(319,103,'1.2524'),label(319,166,'1.2510'),label(238,28,'Revisit')
  ],
  'premium-and-discount': [
    band(24,24,238,66,'#c9bbff'),band(24,90,238,66),level(90,24,262),
    label(143,61,'Premium','#e0d4ff'),label(143,129,'Discount'),
    label(312,31,'1.1000','#eee'),label(312,95,'1.0900'),label(312,159,'1.0800','#eee')
  ],
  'previous-day-high-low': [
    level(51),level(146),candle(94,51,120,75,146,45),
    line('M154 107L184 83L207 104L251 67'),candle(271,43,67,63,78),
    label(94,33,'Mon'),label(230,33,'Tue'),label(317,40,'1.2750'),label(313,136,'1.2680'),
    label(287,109,'Close inside')
  ],
  'multiple-timeframes': [
    candle(42,67,129,84,144),candle(88,80,84,114,119),candle(134,47,114,54,123),
    candle(180,39,54,69,80),line('M220 90H252M242 81L252 90L242 99'),
    candle(310,39,129,69,144,42),label(110,27,'4 × 15 min'),label(309,27,'1 hour'),
    label(111,164,'103  101  105  104'),label(309,164,'104')
  ],
  'smc-practice-journal': [
    label(190,32,'10 days in replay','#eee'),
    ...Array.from({length:10},(_,i)=>`<rect x="${31+i*32}" y="53" width="26" height="48" rx="5" fill="${i<4?mint:i<7?'#cabaf8':'#797c86'}"/>`),
    label(91,126,'4 below'),label(187,150,'3 above','#d6c8ff'),label(300,126,'3 missed','#eee')
  ]
};
for (const [slug,parts] of Object.entries(extra)) diagrams[slug] = parts.join('');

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
  <span class="chip">SMC blog &nbsp; / &nbsp; ${posts.length} beginner guides</span>
  <h1>Smart Money Concepts</h1>
  <p class="intro">${intro}</p>
  <div class="guides">
  ${posts.map(({slug,title,summary},i)=>`
    <a class="guide glass" id="${esc(slug)}" href="${esc(slug)}/">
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
    <a href="../#${slug}" class="back">← All guides</a> · Lesson ${i+1} of ${posts.length}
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
