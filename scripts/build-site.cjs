// Builds the website (GitHub Pages, served from docs/ on main) at https://keralagames.world:
//   docs/index.html       the full offline game (Three.js, sounds bundled in one file)
//   docs/missions.html    mission catalogue
//   docs/mission-*.html   playable missions
//   docs/vehicle-gallery.html  standalone vehicle previews
//   docs/CNAME            custom domain
//   docs/img, favicon.ico, manifest.webmanifest, robots.txt, sitemap.xml  logo + SEO
// docs/privacy.html (store privacy policy) is left untouched.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
require('./bundle-game.cjs');

const loadModule = file => {
  const src = fs.readFileSync(path.join(root, 'src', file), 'utf8');
  const exports = {};
  new Function('exports', src.replace(/export default /, 'exports.default = ').replace(/export function (\w+)/g, 'exports.$1 = function $1'))(exports);
  return exports;
};
const game = loadModule('game.generated.js').default;
const missionBuilders = loadModule('missions.generated.js');
const catalogue = require('../src/mission-catalogue.json').map(mission => {
  const build = missionBuilders['buildMission' + mission.number];
  return {...mission, build, href: build ? 'mission-' + mission.number + '.html' : null};
});

const SITE = 'https://keralagames.world/';
const esc = t => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const pages = {
  'index.html': {
    title: 'Highland Trails – Off-Road Driving Game | Play Free Online',
    description: 'Drive a Jeep Rubicon or a TRX pickup through mud, rocks, rivers and mountain trails. Realistic 4x4 off-road physics with 4L, lockers and a winch. Free to play in your browser, no download.',
    heading: 'Highland Trails – realistic off-road 4x4 driving game',
  },
};
for (const mission of catalogue) {
  if (!mission.href) continue;
  pages[mission.href] = {
    title: mission.world ? mission.title + ' – Open-World Off-Road Map | Highland Trails' : 'Mission ' + mission.number + ' · ' + mission.title + ' | Highland Trails',
    description: mission.blurb,
    heading: 'Highland Trails Mission ' + mission.number + ' · ' + mission.title,
  };
}
const head = (file, page) => {
  const url = SITE + (file === 'index.html' ? '' : file);
  const ld = {
    '@context': 'https://schema.org', '@type': 'VideoGame', name: 'Highland Trails', url: SITE,
    description: pages['index.html'].description, image: SITE + 'img/og-image.jpg',
    genre: ['Driving', 'Simulation', 'Off-road'], gamePlatform: ['Web browser', 'Android'], applicationCategory: 'Game',
    operatingSystem: 'Any', playMode: 'SinglePlayer', author: {'@type': 'Person', name: 'Alan Joseph Monichan'},
    offers: {'@type': 'Offer', price: '0', priceCurrency: 'USD'},
  };
  return `<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}">
<meta name="keywords" content="off-road game, 4x4 driving game, jeep game, mud driving, offroad simulator, browser game, free online game, Kerala games, Highland Trails">
<meta name="author" content="Alan Joseph Monichan">
<meta name="robots" content="index,follow,max-image-preview:large">
<link rel="canonical" href="${url}">
<meta name="theme-color" content="#172521">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="/img/favicon-32.png">
<link rel="icon" type="image/png" sizes="192x192" href="/img/icon-192.png">
<link rel="apple-touch-icon" href="/img/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Kerala Games">
<meta property="og:title" content="${esc(page.title)}">
<meta property="og:description" content="${esc(page.description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE}img/og-image.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Blue off-road truck on a mountain trail beside a wooden bridge – Highland Trails">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(page.title)}">
<meta name="twitter:description" content="${esc(page.description)}">
<meta name="twitter:image" content="${SITE}img/og-image.jpg">
<script type="application/ld+json">${JSON.stringify(ld)}</script>`;
};
const intro = page => `<h1 style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap">${esc(page.heading)}</h1>` +
  `<noscript><p style="padding:20px">${esc(page.description)} Please enable JavaScript to play.</p></noscript>`;
const withSite = (html, file) => {
  const page = pages[file];
  let out = html.replace(/<title>[^<]*<\/title>/, () => head(file, page));
  if (out === html) throw Error('Game page has no <title>');
  out = out.replace('<head>', () => '<head><script>window.__HT_SITE=true;</script>');
  return out.replace(/<body([^>]*)>/, (m) => m + intro(page));
};
const docs = path.join(root, 'docs');
fs.mkdirSync(path.join(docs, 'img'), {recursive: true});
fs.copyFileSync(path.join(root, 'assets', 'loading-highlands.jpg'), path.join(docs, 'img', 'loading-highlands.jpg'));
fs.mkdirSync(path.join(docs, 'sounds'), {recursive: true});
for (const f of fs.readdirSync(path.join(root, 'sounds'))) {
  if (f.endsWith('.mp3')) fs.copyFileSync(path.join(root, 'sounds', f), path.join(docs, 'sounds', f));
}
fs.writeFileSync(path.join(docs, 'index.html'), withSite(game, 'index.html'));
for (const {href, build} of catalogue) {
  if (href) fs.writeFileSync(path.join(docs, href), withSite(build(game), href));
}
fs.writeFileSync(path.join(docs, 'missions.html'), require('./build-mission-cards.cjs')(catalogue.filter(m => !m.world)));
fs.writeFileSync(path.join(docs, 'CNAME'), 'keralagames.world\n');
fs.writeFileSync(path.join(docs, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + SITE + 'sitemap.xml\n');
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(path.join(docs, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  ['', 'missions.html', ...catalogue.flatMap(mission => mission.href ? [mission.href] : []), 'privacy.html'].map((f, i) => `  <url><loc>${SITE}${f}</loc><lastmod>${today}</lastmod><priority>${i ? '0.6' : '1.0'}</priority></url>\n`).join('') + '</urlset>\n');
fs.writeFileSync(path.join(docs, 'manifest.webmanifest'), JSON.stringify({
  name: 'Highland Trails – Off-Road', short_name: 'Highland Trails', start_url: '/', display: 'fullscreen', orientation: 'landscape',
  background_color: '#101a16', theme_color: '#172521',
  icons: [{src: '/img/icon-192.png', sizes: '192x192', type: 'image/png'}, {src: '/img/icon-512.png', sizes: '512x512', type: 'image/png'}],
}, null, 2) + '\n');
console.log('Website and mission catalogue written to docs/.');
