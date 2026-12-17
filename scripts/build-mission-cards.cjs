function escapeHtml(value) {
  return value.replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}

function buildMissionCards(missions) {
  const cards = missions.filter(m => !m.world && !!m.href).map(({number, title, blurb, tags, difficulty, href}) => {
    const name = escapeHtml(title);
    return `<article class="card${href ? '' : ' upcoming'}">
      <div class="meta"><span>Mission ${escapeHtml(number)}</span><span>${href ? escapeHtml(difficulty) : 'Coming soon'}</span></div>
      <h2>${name}</h2>
      <p>${escapeHtml(blurb)}</p>
      <ul class="tags">${tags.map(tag => `<li>${escapeHtml(tag)}</li>`).join('')}</ul>
      ${href ? `<a class="play" href="${escapeHtml(href)}" aria-label="Play ${name}">Play</a>` : ''}
    </article>`;
  }).join('\n');
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#172521">
<title>Missions | Highland Trails</title>
<style>
:root{color-scheme:dark;--gold:#f0be72;--ink:#101d17;--line:#819187}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;background-color:#101e26;background-image:linear-gradient(180deg,rgba(6,18,24,.46),rgba(6,18,24,.82)),url('img/loading-highlands.jpg');background-size:cover;background-position:center;background-attachment:fixed;background-repeat:no-repeat;color:#f4f3eb;font:1rem/1.5 system-ui,sans-serif}
main{max-width:1100px;margin:auto;padding:clamp(16px,5vw,56px)}
header{margin-bottom:24px}
h1{font-size:clamp(2rem,5vw,3.75rem);line-height:1.08;margin:14px 0 0;color:#fff2d9;text-shadow:0 2px 10px rgba(0,0,0,.75)}
.back{display:inline-flex;align-items:center;min-height:44px;color:var(--gold);text-shadow:0 1px 6px rgba(0,0,0,.75)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:14px}
.card{display:flex;flex-direction:column;align-items:stretch;border:1px solid #f0be7255;border-radius:12px;background:rgba(16,30,38,.82);backdrop-filter:blur(8px);padding:16px}
.card.upcoming{border-color:#59645d;background:rgba(16,30,38,.72)}
.meta{display:flex;justify-content:space-between;gap:8px;color:var(--gold);font-size:.875rem;font-weight:700}
.upcoming .meta{color:#d1d7cf}
h2{margin:8px 0 4px;font-size:1.2rem}
p{margin:0;color:#d2ddd4;flex:1}
.tags{display:flex;flex-wrap:wrap;gap:5px;list-style:none;padding:0;margin:14px 0}
.tags li{padding:2px 8px;border:1px solid var(--line);border-radius:12px;font-size:.875rem}
.play{display:grid;place-items:center;min-height:44px;font-weight:800;color:var(--ink);background:var(--gold);border-radius:7px;text-decoration:none}
.play:hover{background:#ffcf87}
a:focus-visible{outline:2px solid white;outline-offset:3px}
</style>
</head><body>
<main><header><a class="back" href="./">Back to garage</a><h1>Missions</h1></header>
<div class="grid">${cards}</div>
</main></body></html>\n`;
}

module.exports = buildMissionCards;
