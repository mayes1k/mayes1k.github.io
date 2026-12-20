'use strict';

/* ================= CONFIG — edit here ================= */
const CONFIG = {
  GH_USER: 'mayes1k',
  DISCORD_ID: '1526947200398131241',
  DISCORD_USERNAME: 'MAYES1k',            // shown + copied; change if your real username differs
  TELEGRAM: { handle: '@mayees7', url: 'https://t.me/mayees7' },
  EMAIL: 'mayes1k@proton.me',
  LOCATION: { name: 'Limassol, Cyprus', lat: 34.6841, lon: 33.0379 },
  // Optional visitor counter: URL returning JSON like {"count": 123} (also accepts "value"/"visits"/"total").
  // Leave empty to hide the counter (a localStorage count would not be a real visitor count).
  VISITOR_ENDPOINT: '',
  TYPED_WORDS: ['developer', 'web developer', 'bot developer', 'software enthusiast'],
  PRESENCE_REFRESH_MS: 30000,
  WEATHER_REFRESH_MS: 600000,
};
const U = CONFIG.GH_USER;
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ================= helpers ================= */
const $ = (s, r = document) => r.querySelector(s);
function h(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) e.append(kid.nodeType ? kid : document.createTextNode(kid));
  return e;
}
async function cached(key, ttl, fn) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) { const { t, v } = JSON.parse(raw); if (Date.now() - t < ttl) return v; }
  } catch {}
  const v = await fn();
  try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), v })); } catch {}
  return v;
}
async function gh(path) {
  const r = await fetch('https://api.github.com' + path, { headers: { Accept: 'application/vnd.github+json' } });
  if (!r.ok) { const e = new Error('GitHub ' + r.status); e.status = r.status; throw e; }
  return r.json();
}
const fmt = n => n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + 'K' : String(n);
function ago(iso) {
  const s = Math.max(0, (Date.now() - new Date(iso)) / 1000);
  if (s < 3600) return Math.max(1, Math.round(s / 60)) + 'm';
  if (s < 86400) return Math.round(s / 3600) + 'h';
  if (s < 86400 * 30) return Math.round(s / 86400) + 'd';
  if (s < 86400 * 365) return Math.round(s / 86400 / 30) + 'mo';
  return Math.round(s / 86400 / 365) + 'y';
}
const svg = (inner, vb = '0 0 24 24', stroke = true) =>
  `<svg viewBox="${vb}" aria-hidden="true" ${stroke ? 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"' : 'fill="currentColor"'}>${inner}</svg>`;

/* ================= icons ================= */
const ICON = {
  github: svg('<path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>', '0 0 16 16', false),
  telegram: svg('<path d="M21.9 3.4 2.6 10.8c-1.3.5-1.3 1.3-.2 1.6l4.9 1.5 1.9 5.8c.2.6.1.8.7.8.5 0 .7-.2 1-.5l2.4-2.3 4.9 3.6c.9.5 1.5.2 1.7-.8l3.2-15.1c.3-1.3-.5-1.9-1.4-1.5z"/>', '0 0 24 24', false),
  discord: svg('<path d="M19.3 5.3A17 17 0 0 0 15.1 4l-.5 1a15.7 15.7 0 0 0-5.2 0L8.900 4A17 17 0 0 0 4.700 5.300C2 9.300 1.300 13.200 1.700 17c1.800 1.300 3.500 2.100 5.200 2.600l1.100-1.800c-.6-.2-1.200-.5-1.700-.9l.4-.3c3.300 1.500 6.900 1.500 10.200 0l.4.300c-.5.400-1.100.7-1.700.9l1.100 1.800c1.700-.5 3.400-1.300 5.200-2.600.5-4.400-.8-8.300-3.200-11.700zM9 14.500c-1 0-1.700-.9-1.700-2s.8-2 1.700-2 1.800.9 1.700 2c0 1.100-.7 2-1.700 2zm6 0c-1 0-1.700-.9-1.700-2s.8-2 1.700-2 1.800.9 1.700 2c0 1.100-.7 2-1.700 2z"/>', '0 0 24 24', false),
  mail: svg('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>'),
  repo: svg('<path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>', '0 0 16 16', false),
  star: svg('<path d="M12 2l3 6.5 7 .8-5.2 4.8 1.5 7L12 17.6 5.7 21.1l1.5-7L2 9.3l7-.8z"/>', '0 0 24 24', false),
  fork: svg('<circle cx="6" cy="5" r="2"/><circle cx="18" cy="5" r="2"/><circle cx="12" cy="19" r="2"/><path d="M6 7v2a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3V7M12 12v5"/>'),
  download: svg('<path d="M12 3v12m0 0l-4-4m4 4l4-4M4 20h16"/>'),
  laptop: svg('<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/>'),
  cpu: svg('<rect x="6" y="6" width="12" height="12" rx="1.5"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>'),
  gpu: svg('<rect x="2" y="7" width="20" height="10" rx="2"/><circle cx="9" cy="12" r="2.5"/><circle cx="16" cy="12" r="2.5"/>'),
  ram: svg('<rect x="2" y="8" width="20" height="8" rx="1"/><path d="M6 16v2M10 16v2M14 16v2M18 16v2M6 11h2M11 11h2M16 11h2"/>'),
  ssd: svg('<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 14h.01M10 14h4"/>'),
  display: svg('<rect x="3" y="4" width="18" height="13" rx="1.5"/><path d="M8 21h8M12 17v4"/>'),
  keyboard: svg('<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>'),
};
/* real brand icons (see icons.js) */
function brand(key) {
  const b = BRAND[key];
  return `<svg viewBox="${b.vb}" aria-hidden="true" focusable="false"><path d="${b.d}"/></svg>`;
}
const brandColor = key => '#e6e7eb'; // all icons black & white
const WX = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.7-9h1.8a4.500 4.500 0 1 1 0 9Z"/>',
  rain: '<path d="M17.5 14H9a6 6 0 1 1 5.7-8h2.8a3.500 3.500 0 1 1 0 8Z"/><path d="M8 17l-1 3M12 17l-1 3M16 17l-1 3"/>',
  snow: '<path d="M17.5 14H9a6 6 0 1 1 5.7-8h2.8a3.500 3.500 0 1 1 0 8Z"/><path d="M8 18h.01M12 18h.01M16 18h.01M10 21h.01M14 21h.01"/>',
  storm: '<path d="M17.5 14H9a6 6 0 1 1 5.7-8h2.8a3.500 3.500 0 1 1 0 8Z"/><path d="M13 14l-3 4h4l-3 4"/>',
  fog: '<path d="M4 8h16M3 12h18M5 16h14M8 20h8"/>',
};
function wmo(c) {
  if (c === 0) return ['Clear', 'sun'];
  if (c === 1) return ['Mostly clear', 'sun'];
  if (c === 2) return ['Partly cloudy', 'cloud'];
  if (c === 3) return ['Cloudy', 'cloud'];
  if (c === 45 || c === 48) return ['Fog', 'fog'];
  if (c >= 51 && c <= 57) return ['Drizzle', 'rain'];
  if (c >= 61 && c <= 67) return ['Rain', 'rain'];
  if ((c >= 71 && c <= 77) || c === 85 || c === 86) return ['Snow', 'snow'];
  if (c >= 80 && c <= 82) return ['Showers', 'rain'];
  if (c >= 95) return ['Thunderstorm', 'storm'];
  return ['Unknown', 'cloud'];
}

/* ================= static content ================= */
function renderSocials() {
  const links = [
    ['GitHub', `https://github.com/${U}`, 'github'],
    ['Telegram', CONFIG.TELEGRAM.url, 'telegram'],
    ['Email', 'mailto:' + CONFIG.EMAIL, 'mail'],
  ];
  $('#socials').append(...links.map(([n, url, k]) =>
    h('a', { href: url, target: url.startsWith('http') ? '_blank' : null, rel: 'noopener noreferrer', 'aria-label': n, title: n, style: `--ic:${brandColor(k)}`, html: brand(k) })));
}
function renderBadges() {
  const items = [['HTML', 'html'], ['CSS', 'css'], ['JavaScript', 'js'], ['Python', 'python'], ['Node.js', 'node'], ['Java', 'java'], ['Lua', 'lua'], ['Haxe', 'haxe']];
  $('#about-badges').append(...items.map(([t, k]) => h('li', { style: `--ic:${brandColor(k)}` }, h('span', { html: brand(k), style: 'display:inline-flex' }), t)));
}
function renderUse() {
  const row = (key, name, role, href) => {
    const inner = [h('span', { class: 'ic', html: brand(key) }), h('span', { class: 'n' }, name), h('span', { class: 'r' }, role)];
    return h('li', { style: `--ic:${brandColor(key)}`, class: href ? 'has-link' : null },
      href ? h('a', { class: 'row-link', href, target: '_blank', rel: 'noopener noreferrer', 'aria-label': `${name} — official site` }, inner, h('span', { class: 'ext', 'aria-hidden': 'true' }, '↗')) : inner);
  };
  const sw = [
    ['telegram', 'Telegram', 'chat', 'https://telegram.org'],
    ['vscode', 'Visual Studio Code', 'editor', 'https://code.visualstudio.com'],
    ['claude', 'Claude', 'ai', 'https://claude.ai'],
    ['steam', 'Steam', 'gaming', 'https://store.steampowered.com'],
    ['arch', 'Arch Linux', 'os', 'https://archlinux.org'],
    ['zed', 'Zed Editor', 'editor', 'https://zed.dev'],
    ['photoshop', 'Photoshop', 'design', 'https://github.com/LinSoftWin/Photoshop-CC2022-Linux'],
    ['spotify', 'Spotify', 'music', 'https://open.spotify.com/'],
  ];
  const lg = [['html', 'HTML', 'markup'], ['css', 'CSS', 'styling'], ['js', 'JavaScript', 'web'], ['python', 'Python', 'scripts'], ['node', 'Node.js', 'runtime'], ['java', 'Java', 'backend'], ['lua', 'Lua', 'scripting'], ['haxe', 'Haxe', 'cross-platform'], ['rust', 'Rust', 'systems']];
  $('#use-software').append(...sw.map(r => row(...r)));
  $('#use-languages').append(...lg.map(r => row(...r)));
}
function renderContact() {
  const wrap = $('#contact-grid');
  const card = (key, label, value, href, extra) =>
    h('div', { class: 'contact', style: `--ic:${brandColor(key)}` }, h('span', { class: 'c-ic', html: brand(key) }),
      h('div', { class: 'c-text' }, h('span', { class: 'k' }, label), h('span', { class: 'v' }, value)),
      h('a', { class: 'cover', href, target: href.startsWith('http') ? '_blank' : null, rel: 'noopener noreferrer', 'aria-label': `${label}: ${value}` }), extra);
  wrap.append(
    card('telegram', 'Telegram', CONFIG.TELEGRAM.handle, CONFIG.TELEGRAM.url),
    card('mail', 'Email', CONFIG.EMAIL, 'mailto:' + CONFIG.EMAIL));
}
async function loadVisitors() {
  if (!CONFIG.VISITOR_ENDPOINT) return;   // honest: no service configured -> hidden
  try {
    const r = await fetch(CONFIG.VISITOR_ENDPOINT);
    if (!r.ok) throw 0;
    const j = await r.json();
    const n = j.count ?? j.value ?? j.visits ?? j.total;
    if (typeof n !== 'number') throw 0;
    const el = $('#visitors'); el.textContent = `${n.toLocaleString('en-US')} visitors`; el.hidden = false;
  } catch { /* leave hidden */ }
}


/* ================= language (EN <-> Darija algérienne) ================= */
const I18N = {
  en: {
    typed: null,
    about_lead: "Hey, I'm Bouktit Mayass, a self-taught developer. I learned to code at 11, in the middle of the COVID-19 lockdown, when staying home gave me the time to figure out how computers really work.",
    about_p2: "I started with FNF modding, then fell in love with web development, system architecture and building products from scratch. Over the years I've made plenty of small projects, and each one taught me something new, from clean code to shipping something people can actually use.",
    about_p3: "Today I'm ready for the next step: launching my own project, called REVLO.",
    about_stack: "My main stack includes HTML, Python, JavaScript, Node.js and Java, and I also build Discord and Telegram bots.",
    age_label: 'Age', age_unit: 'years',
    h_about: 'about', h_projects: 'projects', h_use: 'what i use', h_contact: 'get in touch',
    tagline: 'building websites, applications, bots, and other cool things',
    doing: 'Currently doing', software: 'Software', languages: 'Languages',
    st_repos: 'repos', st_stars: 'stars', st_dl: 'downloads', st_langs: 'languages',
    m_list: 'list', m_carousel: 'carousel',
    toggle: 'EN', toggle_label: 'Change language to Algerian Darija',
  },
  dz: {
    typed: ['مطوّر', 'مطوّر مواقع', 'مطوّر بوتات', 'عاشق البرمجيات'],
    about_lead: 'سلام، أنا بوكتيت مياس، مطوّر تعلمت وحدي. تعلمت البرمجة كي كان عمري 11 سنة، في وقت كوفيد-19 كي كنا قاعدين في الدار، وكانت عندي الفرصة نفهم كيفاش تخدم الكمبيوترات بالصح.',
    about_p2: 'بديت بالموديفيكاسيون تاع FNF، وبعدها حبيت تطوير المواقع، وهندسة الأنظمة، وصنع المنتجات من الصفر. درت برشا مشاريع صغار في هاد السنين، وكل مشروع علمني حاجة جديدة، من كتابة الكود النقي حتى تخرج حاجة الناس تقدر تستعملها بصح.',
    about_p3: 'دوك راني واجد للخطوة الجاية: نطلق مشروعي الخاص، اللي سميتو REVLO.',
    about_stack: 'الستاك تاعي الأساسي فيه HTML و Python و JavaScript و Node.js و Java، ونصنع زادة بوتات Discord و Telegram.',
    age_label: 'عمري', age_unit: 'سنة',
    h_about: 'عليّا', h_projects: 'المشاريع', h_use: 'واش نستعمل', h_contact: 'تواصل معايا',
    tagline: 'نصنع مواقع، تطبيقات، بوتات وحوايج أخرى مليحة',
    doing: 'واش راني نخدم دوك', software: 'البرامج', languages: 'اللغات',
    st_repos: 'مستودعات', st_stars: 'نجوم', st_dl: 'تحميلات', st_langs: 'لغات',
    m_list: 'قائمة', m_carousel: 'عرض دوّار',
    toggle: 'DZ', toggle_label: 'Passer en anglais / Switch to English',
  },
};
let lang = 'en';
try { if (localStorage.getItem('mayes:lang') === 'dz') lang = 'dz'; } catch {}
function applyLang() {
  const t = I18N[lang];
  document.documentElement.lang = lang === 'dz' ? 'ar-DZ' : 'en';
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const v = t[el.dataset.i18n]; if (v == null) return;
    el.textContent = v;
    if (lang === 'dz') el.setAttribute('dir', 'auto'); else el.removeAttribute('dir');
  });
  const b = $('#lang-toggle'); b.textContent = t.toggle; b.setAttribute('aria-label', t.toggle_label);
}
function initLang() {
  applyLang();
  $('#lang-toggle').addEventListener('click', () => {
    lang = lang === 'en' ? 'dz' : 'en';
    try { localStorage.setItem('mayes:lang', lang); } catch {}
    applyLang();
  });
}

/* ================= live age (born 12 Feb 2009) ================= */
const BIRTH = new Date(2009, 1, 12, 0, 0, 0, 0);
function initAge() {
  const el = $('#age'); if (!el) return;
  const YEAR_MS = 365.2425 * 864e5;
  const tick = () => { el.textContent = ((Date.now() - BIRTH.getTime()) / YEAR_MS).toFixed(9); requestAnimationFrame(tick); };
  tick();
}

/* ================= typing ================= */
function typing() {
  const el = $('#typed'); const W = () => (I18N[lang].typed || CONFIG.TYPED_WORDS); let words = W();
  if (REDUCED) { el.textContent = words[0]; return; }
  let w = 0, i = 0, del = false;
  (function tick() {
    words = W(); const word = words[w % words.length];
    el.textContent = word.slice(0, i);
    let delay = del ? 45 : 90;
    if (!del && i === word.length) { del = true; delay = 1400; }
    else if (del && i === 0) { del = false; w = (w + 1) % words.length; delay = 350; }
    else i += del ? -1 : 1;
    setTimeout(tick, delay);
  })();
}

/* ================= weather (Open-Meteo) ================= */
async function loadWeather() {
  const el = $('#weather');
  try {
    const { lat, lon } = CONFIG.LOCATION;
    const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code`);
    if (!r.ok) throw 0;
    const c = (await r.json()).current;
    const [label, icon] = wmo(c.weather_code);
    el.replaceChildren(h('span', { html: svg(WX[icon]) }), `${Math.round(c.temperature_2m)}°C · ${label}`);
  } catch { el.textContent = 'Weather unavailable'; }
}

/* ================= Discord presence (Lanyard) ================= */
const STATUS = { online: ['#3ba55d', 'Online'], idle: ['#faa61a', 'Idle'], dnd: ['#ed4245', 'Do not disturb'], offline: ['#747f8d', 'Offline'] };
function setHeroStatus(s) {
  const [color, label] = STATUS[s] || STATUS.offline;
  const d = $('#hero-status');
  d.style.background = color; d.title = d.ariaLabel = 'Discord status: ' + (s ? label : 'unknown');
  d.setAttribute('aria-label', d.title);
}
function actImage(a, data) {
  if (a.name === 'Spotify' && data.spotify) return data.spotify.album_art_url;
  const li = a.assets && a.assets.large_image;
  if (!li) return null;
  if (li.startsWith('mp:external/')) { const p = li.split(/\/https?\//)[1]; return p ? 'https://' + p : null; }
  if (li.startsWith('mp:')) return 'https://media.discordapp.net/' + li.slice(3);
  if (li.startsWith('spotify:')) return 'https://i.scdn.co/image/' + li.slice(8);
  return a.application_id ? `https://cdn.discordapp.com/app-assets/${a.application_id}/${li}.png` : null;
}
function presenceCard(art, title, l1, l2, color) {
  return [art, h('div', { class: 'txt' }, h('strong', {}, title), l1 && h('span', { class: 'line' }, l1), l2 && h('span', { class: 'line' }, l2)),
    h('span', { class: 'dot', style: `background:${color}` })];
}
async function loadPresence() {
  const box = $('#presence');
  try {
    const r = await fetch(`https://api.lanyard.rest/v1/users/${CONFIG.DISCORD_ID}`);
    const j = await r.json();
    if (!j.success) throw new Error(j.error && j.error.message || 'not monitored');
    const d = j.data, status = d.discord_status || 'offline';
    const [color, label] = STATUS[status] || STATUS.offline;
    setHeroStatus(status);
    const a = d.activities.find(x => x.type !== 4);
    const custom = d.activities.find(x => x.type === 4);
    if (!a) {
      box.replaceChildren(...presenceCard(null, label, custom && custom.state ? custom.state : 'No activity right now', null, color).filter(Boolean));
      return;
    }
    const img = actImage(a, d);
    const art = img ? h('img', { class: 'art', src: img, alt: '', loading: 'lazy', width: 60, height: 60 }) : h('div', { class: 'art' }, (a.name || '?')[0]);
    const nodes = presenceCard(art, a.name, a.details, a.state, color).filter(Boolean);
    box.replaceChildren(...nodes);
  } catch {
    setHeroStatus(null);
    box.replaceChildren(h('p', { class: 'hint' }, 'Presence unavailable. To enable it, join the ',
      h('a', { href: 'https://discord.gg/lanyard', target: '_blank', rel: 'noopener noreferrer' }, 'Lanyard Discord server'), ' with this account.'));
  }
}

/* ================= GitHub: repos / stats / projects ================= */
const LANG_COLORS = {};
async function fetchRepoData() {
  let all = [];
  for (let p = 1; p <= 5; p++) {
    const page = await gh(`/users/${U}/repos?per_page=100&sort=pushed&page=${p}`);
    all = all.concat(page);
    if (page.length < 100) break;
  }
  const repos = all.map(r => ({ name: r.name, full: r.full_name, url: r.html_url, desc: r.description, lang: r.language, stars: r.stargazers_count, forks: r.forks_count, fork: r.fork, pushed: r.pushed_at }));
  const own = repos.filter(r => !r.fork);
  let complete = own.length <= 40;
  const dl = {};
  await Promise.all(own.slice(0, 40).map(async r => {
    try {
      const rel = await gh(`/repos/${r.full}/releases?per_page=100`);
      dl[r.name] = rel.reduce((s, x) => s + x.assets.reduce((a, b) => a + b.download_count, 0), 0);
    } catch { complete = false; }
  }));
  return { repos, dl, complete };
}
const reposPromise = cached('mayes1k:repos:v1', 15 * 60 * 1000, fetchRepoData);

function renderStats(d) {
  const sum = d.repos.reduce((s, r) => s + r.stars, 0);
  const total = Object.values(d.dl).reduce((a, b) => a + b, 0);
  countUp($('#st-repos'), d.repos.length);
  countUp($('#st-stars'), sum);
  countUp($('#st-langs'), new Set(d.repos.map(r => r.lang).filter(Boolean)).size);
  if (d.complete) countUp($('#st-dl'), total, fmt); else $('#st-dl').textContent = '—';
  if (!d.complete) $('#st-dl').title = 'Release download data could not be fully loaded (GitHub rate limit).';
}
function makeCard(r, dl, clone) {
  const card = h('article', { class: 'card' + (clone ? ' clone' : '') },
    h('div', { class: 'card-head' },
      h('img', { src: `https://github.com/${U}.png?size=80`, alt: '', loading: 'lazy', width: 30, height: 30 }),
      h('div', { class: 't' },
        h('a', { class: 'name', href: r.url, target: '_blank', rel: 'noopener noreferrer', tabindex: clone ? '-1' : null }, r.name),
        r.lang && h('span', { class: 'lang', style: `--c:${'#b4b4bd'}` }, h('i'), r.lang))),
    h('p', { class: 'desc' + (r.desc ? '' : ' none') }, r.desc || 'No description'),
    h('div', { class: 'card-foot' },
      r.stars > 0 && h('span', {}, h('span', { class: 'star-ico', html: ICON.star }), r.stars),
      r.forks > 0 && h('span', { class: 'fk', html: ICON.fork + '' }, ' ' + r.forks),
      dl > 0 && h('span', { class: 'dl', html: ICON.download }, ' ' + dl.toLocaleString('en-US')),
      h('a', { class: 'btn-gh', href: r.url, target: '_blank', rel: 'noopener noreferrer', tabindex: clone ? '-1' : null, 'aria-label': `View ${r.name} on GitHub` },
        h('span', { html: brand('github'), style: 'display:inline-flex' }), 'View on GitHub', h('span', { class: 'arr', 'aria-hidden': 'true' }, '↗'))));
  if (clone) card.setAttribute('aria-hidden', 'true');
  return card;
}
function renderCards(d) {
  const view = $('#projects-view'), state = $('#proj-state');
  if (!d.repos.length) { state.textContent = 'No public repositories yet.'; return; }
  // list view
  $('#cards').replaceChildren(...d.repos.map(r => makeCard(r, d.dl[r.name])));
  // carousel view: two rows, even/odd repos, each looped seamlessly (second half is a clone of the first)
  const rows = [[], []];
  d.repos.forEach((r, i) => rows[i % 2].push(r));
  if (!rows[1].length) rows[1] = rows[0].slice().reverse();
  document.querySelectorAll('#marquee .marquee-track').forEach((track, i) => {
    const base = rows[i], reps = Math.max(1, Math.ceil(7 / base.length));
    const half = []; for (let k = 0; k < reps; k++) half.push(...base);
    track.replaceChildren(...half.map(r => makeCard(r, d.dl[r.name])), ...half.map(r => makeCard(r, d.dl[r.name], true)));
    track.style.setProperty('--dur', Math.max(18, half.length * 3) + 's');
  });
  state.hidden = true; view.classList.add('ready');
  revealNow($('#projects-view'));
}
function errorMessage(e) {
  return e && (e.status === 403 || e.status === 429) ? 'GitHub API rate limit reached. Try again in a while.' : 'Could not load data from GitHub.';
}
async function loadProjects() {
  try {
    const d = await reposPromise;
    renderStats(d); renderCards(d);
  } catch (e) {
    const st = $('#proj-state');
    st.replaceChildren(errorMessage(e),
      h('button', { type: 'button', class: 'retry', onclick: () => { try { localStorage.removeItem('mayes1k:repos:v1'); } catch {} location.reload(); } }, 'retry'));
  }
}
function setupModes() {
  const view = $('#projects-view'), sw = $('.switch'), pill = $('.switch .pill');
  const buttons = [...sw.querySelectorAll('button')];
  const place = () => {
    const on = buttons.find(b => b.getAttribute('aria-pressed') === 'true');
    if (!on) return;
    pill.style.width = on.offsetWidth + 'px';
    pill.style.transform = `translateX(${on.offsetLeft}px)`;
  };
  buttons.forEach(b => b.addEventListener('click', () => {
    view.dataset.mode = b.dataset.mode;
    buttons.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    place();
  }));
  place(); addEventListener('resize', place);
  document.fonts && document.fonts.ready.then(place);
  const mq = $('#marquee'), tg = $('#marquee-toggle');
  tg.addEventListener('click', () => {
    const p = mq.classList.toggle('paused');
    tg.setAttribute('aria-pressed', String(p));
    tg.textContent = p ? '▶ play' : '❚❚ pause';
  });
}

/* ================= GitHub: activity ================= */
const level = c => c === 0 ? 0 : c <= 2 ? 1 : c <= 5 ? 2 : c <= 9 ? 3 : 4;
function renderHeat(days) {
  const slice = days.slice(-19 * 7);
  const pad = new Date(slice[0].date + 'T00:00:00').getDay();
  const cells = Array.from({ length: pad }, () => h('span', { class: 'cell', style: 'visibility:hidden' }));
  slice.forEach((d, n) => cells.push(h('span', { class: 'cell l' + d.level, style: `--n:${Math.min(n, 120)}`, title: `${d.count} contribution${d.count === 1 ? '' : 's'} on ${d.date}` })));
  $('#heatmap').replaceChildren(...cells);
}
async function fetchContribs() {
  const r = await fetch(`https://github-contributions-api.jogruber.de/v4/${U}?y=last`);
  if (!r.ok) throw new Error('contrib ' + r.status);
  const j = await r.json();
  const days = (j.contributions || []).filter(d => d.date <= new Date().toISOString().slice(0, 10));
  if (!days.length) throw new Error('empty');
  return { total: Object.values(j.total || {})[0], days };
}
async function fetchFeed() {
  const events = await cached('mayes1k:events:v1', 5 * 60 * 1000, () => gh(`/users/${U}/events/public?per_page=100`));
  const pushes = events.filter(e => e.type === 'PushEvent');
  const items = [];
  for (const e of pushes) {
    const commits = e.payload.commits;
    if (Array.isArray(commits) && commits.length) {
      for (const c of [...commits].reverse()) items.push({ msg: c.message.split('\n')[0], repo: e.repo.name, sha: c.sha, date: e.created_at });
    } else if (e.payload.head) {
      items.push({ msg: null, repo: e.repo.name, sha: e.payload.head, date: e.created_at, size: e.payload.size });
    }
    if (items.length >= 6) break;
  }
  const top = items.slice(0, 6);
  await Promise.all(top.filter(i => !i.msg).map(async i => {
    try { const c = await cached('mayes1k:c:' + i.sha, 864e5 * 30, () => gh(`/repos/${i.repo}/commits/${i.sha}`)); i.msg = c.commit.message.split('\n')[0]; } catch { i.msg = 'Pushed commits'; }
  }));
  return { events, pushes, items: top };
}
function renderFeed(items) {
  const ul = $('#feed');
  if (!items.length) { ul.replaceChildren(h('li', { class: 'empty' }, 'No recent public commits found.')); return; }
  ul.replaceChildren(...items.map(i => h('li', {},
    h('span', { class: 'arr', 'aria-hidden': 'true' }, '↑'),
    h('a', { class: 'msg', href: `https://github.com/${i.repo}/commit/${i.sha}`, target: '_blank', rel: 'noopener noreferrer', title: i.msg }, i.msg),
    h('a', { class: 'repo', href: `https://github.com/${i.repo}`, target: '_blank', rel: 'noopener noreferrer' }, i.repo.split('/')[1]),
    h('span', { class: 'when' }, ago(i.date)))));
}
async function loadActivity() {
  const stats = $('#activity-stats'), note = $('#activity-note');
  const [feedR, contribR, repoR] = await Promise.allSettled([fetchFeed(), cached('mayes1k:contrib:v1', 30 * 60 * 1000, fetchContribs), reposPromise]);
  let top = null;
  if (repoR.status === 'fulfilled' && repoR.value.repos.length) {
    top = repoR.value.repos.reduce((a, b) => (b.stars > a.stars ? b : a));
  }
  const bits = [];
  const topEl = () => top && h('span', {}, 'top: ', h('a', { class: 'g', href: top.url, target: '_blank', rel: 'noopener noreferrer' }, top.name), ' ★' + top.stars);
  if (feedR.status === 'fulfilled') renderFeed(feedR.value.items);
  else $('#feed').replaceChildren(h('li', { class: 'empty' }, errorMessage(feedR.reason)));

  if (contribR.status === 'fulfilled') {
    const { total, days } = contribR.value;
    renderHeat(days);
    const week = days.slice(-7).reduce((s, d) => s + d.count, 0);
    stats.replaceChildren(h('span', {}, h('b', {}, total ?? days.reduce((s, d) => s + d.count, 0)), ' contributions in the last year'), h('span', {}, h('b', { class: 'g' }, week), ' this week'), topEl());
  } else if (feedR.status === 'fulfilled') {
    // Fallback: partial data derived from GitHub's public events (roughly the last 90 days, max 300 events).
    const counts = {};
    feedR.value.pushes.forEach(e => { const k = e.created_at.slice(0, 10); counts[k] = (counts[k] || 0) + (e.payload.size ?? (e.payload.commits || []).length ?? 1); });
    const days = [];
    for (let i = 19 * 7 - 1; i >= 0; i--) { const k = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10); const c = counts[k] || 0; days.push({ date: k, count: c, level: level(c) }); }
    renderHeat(days);
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    stats.replaceChildren(h('span', {}, h('b', {}, total), ' commits in recent public events'), topEl());
    note.hidden = false;
    note.textContent = 'Full contribution history is unavailable right now. This heatmap only reflects GitHub’s recent public push events, not your whole history.';
  } else {
    stats.textContent = 'GitHub activity is unavailable right now.';
    $('#heatmap').replaceChildren();
  }
}

/* ================= motion helpers ================= */
function countUp(el, n, format = String) {
  if (REDUCED || n < 2) { el.textContent = format(n); return; }
  const t0 = performance.now(), dur = 1100;
  (function step(t) {
    const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
    el.textContent = format(Math.round(n * e));
    if (k < 1) requestAnimationFrame(step);
  })(t0);
}
let revealIO = null;
// once an element has faded in, drop the reveal class so hover transitions/delays are not affected
function revealNow(el) {
  if (!el) return;
  el.classList.add('in');
  const delay = (parseFloat(el.style.getPropertyValue('--d')) || 0) * 70;
  setTimeout(() => el.classList.remove('reveal'), 1000 + delay);
}
function initReveal() {
  const groups = [
    ['.section > h2, .section-head', 0],
    ['.about-text > *', 1], ['.about-grid aside', 3],
    ['.stats .stat', 1], ['#projects-view', 2],
    ['.use-grid > div', 1], ['.rows li', 0.5],
    ['.contact', 1], ['.visitors', 0],
  ];
  const seen = new Set();
  groups.forEach(([sel, step]) => document.querySelectorAll(sel).forEach((el, i) => {
    if (seen.has(el)) return; seen.add(el);
    el.classList.add('reveal');
    el.style.setProperty('--d', String(Math.round(i * step * 10) / 10));
  }));
  if (REDUCED || !('IntersectionObserver' in window)) { document.querySelectorAll('.reveal').forEach(el => el.classList.add('in')); return; }
  revealIO = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { revealNow(e.target); revealIO.unobserve(e.target); }
  }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.reveal').forEach(el => revealIO.observe(el));
}
function initHero() {
  [...$('#top').children].forEach((el, i) => el.style.setProperty('--i', i));
}
function initProgress() {
  const bar = $('#progress'); let tick = false;
  const upd = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`; tick = false;
  };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(upd); } }, { passive: true });
  upd();
}
function initSpotlight() {
  document.addEventListener('pointermove', e => {
    const el = e.target.closest && e.target.closest('.card, .stat, .contact, .presence');
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    el.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
}
// favicon = GitHub profile picture (rounded, drawn on a canvas; falls back to the plain image URL)
function initFavicon() {
  const link = $('#favicon'); if (!link) return;
  const img = new Image(); img.crossOrigin = 'anonymous';
  img.onload = () => {
    try {
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const x = c.getContext('2d'); x.beginPath(); x.roundRect(0, 0, 64, 64, 14); x.clip(); x.drawImage(img, 0, 0, 64, 64);
      link.type = 'image/png'; link.href = c.toDataURL('image/png');
    } catch { /* keep the direct GitHub URL */ }
  };
  img.src = `https://github.com/${U}.png?size=64`;
}

/* ================= init ================= */
$('#year').textContent = new Date().getFullYear();
renderSocials(); renderBadges(); renderUse(); renderContact(); setupModes();
initHero(); initReveal(); initProgress(); initSpotlight(); initFavicon();
initLang(); initAge();
typing();
loadWeather(); setInterval(loadWeather, CONFIG.WEATHER_REFRESH_MS);
{ const lbl = $('#presence').previousElementSibling; if (lbl) lbl.append(h('span', { class: 'lbl-ico', title: 'Discord activity', 'aria-label': 'Discord activity', html: brand('discord') })); }
loadPresence(); setInterval(loadPresence, CONFIG.PRESENCE_REFRESH_MS);
loadProjects(); loadActivity(); loadVisitors();