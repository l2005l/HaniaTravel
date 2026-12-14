// Server-rendered destination pages, so search engines have real text to read.
import { BUILTIN } from './builtin.js';

const SITE = 'https://travel.hania360.com';
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slugOf = (k) => BUILTIN[k].en.toLowerCase().replace(/[^a-z]+/g, '-');
export const PAGES = Object.fromEntries(Object.keys(BUILTIN).map((k) => [slugOf(k), k]));
// internal prices are in shekels; the pages show an approximate US dollar figure
const nis = (n) => '$' + Math.round(n * 0.28 / 5) * 5;
const who = { kids: 'For kids', all: 'For the whole family', adults: 'For adults and older kids' };

const CSS = `:root{--bg:#F1F4F9;--surface:#fff;--ink:#0E1E33;--muted:#5A6A80;--line:#DDE4EE;--sea:#1B4F8F;--sun:#FFB23F;--night:#0F2A4D}
@media (prefers-color-scheme:dark){:root{--bg:#0B1626;--surface:#13233A;--ink:#E6EDF8;--muted:#9DB0C8;--line:#24395A;--sea:#7FB0F0}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font-family:'Assistant','Arial Hebrew',Arial,sans-serif;font-size:17px;line-height:1.6}
.w{max-width:680px;margin:0 auto;padding:20px 16px 60px}h1{font-size:30px;line-height:1.2;margin:8px 0 12px}h2{font-size:22px;margin:28px 0 10px}h3{font-size:18px;margin:0 0 4px}
p{margin:0 0 12px}a{color:var(--sea)}.m{color:var(--muted);font-size:15px}.c{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:14px;margin:0 0 12px}
.t{display:inline-block;font-size:13px;font-weight:600;padding:2px 9px;border-radius:99px;background:var(--bg);margin-inline-end:6px}
.b{display:block;text-align:center;background:var(--sea);color:#fff;font-weight:700;font-size:18px;padding:14px;border-radius:14px;text-decoration:none;margin:20px 0}
@media (prefers-color-scheme:dark){.b{color:#0B1626}}ol{padding-inline-start:22px}li{margin-bottom:6px}.logo{font-weight:800;font-size:20px;text-decoration:none;color:var(--ink)}.logo span{color:var(--sun)}
.logo{display:inline-flex;align-items:center;gap:8px;direction:ltr;font-family:'Rubik','Assistant',Arial,sans-serif}
.logo::before{content:"";width:28px;height:28px;border-radius:8px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' rx='11' fill='%230F2A4D'/%3E%3Cpath d='M9 20.5 30 11l-6.5 19-4.2-7.6L9 20.5Z' fill='%23fff'/%3E%3Ccircle cx='29.5' cy='28.5' r='3.5' fill='%23FFB23F'/%3E%3C/svg%3E") center/cover}
h1,h2,h3{font-family:'Rubik','Assistant',Arial,sans-serif;letter-spacing:-.01em}
.c{box-shadow:0 1px 0 rgba(14,30,51,.04),0 8px 24px rgba(14,30,51,.06)}`;

function shell(title, desc, path, body) {
  return `<!doctype html><html lang="en" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0F2A4D"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${SITE}${path}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="article"><meta property="og:image" content="${SITE}/og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta property="og:url" content="${SITE}${path}"><link rel="icon" href="/favicon.ico"><link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Rubik:wght@600;700;800&family=Assistant:wght@400;600;700;800&display=swap" rel="stylesheet"><style>${CSS}</style></head><body><div class="w"><a class="logo" href="/">Hania<span>Travel</span></a>${body}<p class="m">Prices, ages and visit times on this page are planning estimates. Before you book, check opening hours and prices with the venue itself. · <a href="/d">All destinations</a> · <a href="/">Plan a trip with HaniaTravel</a></p></div></body></html>`;
}

/* a simple day plan: the days in the middle get two places each, close to each other */
export function sampleDays(d, nights) {
  const km = (a, b) => { const r = Math.PI / 180, x = (b.lo - a.lo) * r * Math.cos((a.la + b.la) / 2 * r), y = (b.la - a.la) * r; return Math.sqrt(x * x + y * y) * 6371; };
  const left = d.at.filter((x) => x.who !== 'adults').concat(d.at.filter((x) => x.who === 'adults')), days = [];
  for (let i = 0; i <= nights && left.length; i++) {
    const first = left.shift(), day = [first];
    if (i > 0 && i < nights && left.length) { let b = 0; left.forEach((x, j) => { if (km(first, x) < km(first, left[b])) b = j; }); day.push(left.splice(b, 1)[0]); }
    days.push(day);
  }
  return days;
}

export function destPage(slug) {
  const k = PAGES[slug]; if (!k) return null;
  const d = BUILTIN[k], nights = d.abroad ? 4 : 2, free = d.at.filter((x) => !x.a && !x.c), small = d.at.filter((x) => x.min <= 3 && x.who !== 'adults');
  const title = `${d.n} with kids: what to do and a ${nights + 1}-day route`;
  const desc = `${d.at.length} places in ${d.n} that suit families, with a recommended age, a tip for each place, ${free.length} free places, and a suggested route for every day.`;
  const item = (x) => `<div class="c"><h3>${esc(x.n)}</h3><p><span class="t">${who[x.who]}</span>${x.min ? `<span class="t">From age ${x.min}</span>` : ''}<span class="t">${x.a || x.c ? `Adult ${nis(x.a)}, child ${x.c ? nis(x.c) : 'free'}` : 'Free entry'}</span></p><p>${esc(x.rec)}.${x.note ? ` Good to know: ${esc(x.note)}.` : ''}</p></div>`;
  const days = sampleDays(d, nights);
  const body = `<h1>${esc(title)}</h1>
<p>${d.abroad ? `A direct flight to ${esc(d.n)} from the Middle East takes about ${Math.floor(d.dur / 60)} hours${d.dur % 60 ? ` ${d.dur % 60} minutes` : ''}; flight times from your airport will differ.` : `${esc(d.n)} suits a short holiday close to home, no flight needed.`} Here are ${d.at.length} places that suit families, with the age to start from, a practical tip for each place and an approximate entry price.</p>
<a class="b" href="/?from=page&dest=${k}">Plan a trip to ${esc(d.n)} for your ages</a>
<h2>Suggested ${nights + 1}-day route</h2>
<ol>${days.map((day, i) => `<li><strong>Day ${i + 1}${i === 0 ? ' (arrival)' : i === nights ? ' (departure)' : ''}:</strong> ${day.map((x) => esc(x.n)).join(', then ')}.</li>`).join('')}</ol>
<p class="m">This is a starting point. In HaniaTravel the route is adapted to each child’s age, and every day has travel times, costs and ready navigation.</p>
${small.length ? `<h2>For little ones</h2><p>${small.map((x) => esc(x.n)).join(', ')} also suit toddlers and preschoolers.</p>` : ''}
${free.length ? `<h2>Free things to do in ${esc(d.n)}</h2><p>${free.map((x) => esc(x.n)).join(', ')}.</p>` : ''}
<h2>All the places</h2>${d.at.map(item).join('')}
<h2>What it costs</h2><p>${d.abroad ? `A round-trip flight usually costs around ${nis(d.fl)} per person, and a family hotel in the center around ${nis(d.hotelP)} a night.` : `A family hotel costs around ${nis(d.hotelP)} a night.`} Entry to all the paid places on this page, for two adults and two children, comes to about ${nis(d.at.reduce((t, x) => t + x.a * 2 + x.c * 2, 0))}.</p>
<a class="b" href="/?from=page&dest=${k}">Build your route for ${esc(d.n)}</a>`;
  return shell(title, desc, '/d/' + slug, body);
}

export function indexPage() {
  const body = `<h1>Family trip destinations</h1><p>For every destination: places that suit kids, a recommended age, free things to do, and a suggested route for every day.</p>${Object.entries(PAGES).map(([slug, k]) => `<div class="c"><h3><a href="/d/${slug}">${esc(BUILTIN[k].n)} with kids</a></h3><p class="m">${BUILTIN[k].at.length} places · ${BUILTIN[k].abroad ? 'Abroad' : 'Domestic'}</p></div>`).join('')}<a class="b" href="/?from=page">Plan a trip to any other destination</a>`;
  return shell('Family trip destinations with kids | HaniaTravel', 'Routes and places for a family trip, matched to your children’s ages.', '/d', body);
}

export function sitemap() {
  const urls = ['/', '/d'].concat(Object.keys(PAGES).map((s) => '/d/' + s));
  return '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls.map((u) => `<url><loc>${SITE}${u}</loc></url>`).join('') + '</urlset>';
}
