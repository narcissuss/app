import type { VideoStoryboard } from "../types";

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function buildStandaloneReelHtml(storyboard: VideoStoryboard, agencyName: string): string {
  const safeJson = JSON.stringify(storyboard.scenes).replace(/</g, "\\u003c");
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(storyboard.title)} · ${escapeHtml(agencyName)}</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{min-height:100vh;display:grid;place-items:center;background:#111015;font-family:system-ui,-apple-system,sans-serif;color:#fff;padding:16px}
  .frame{position:relative;width:min(380px,92vw);aspect-ratio:9/16;border-radius:26px;overflow:hidden;box-shadow:0 24px 64px rgba(0,0,0,.5);display:flex;flex-direction:column;justify-content:space-between;padding:22px;transition:background 600ms ease}
  .bars{display:flex;gap:4px;position:relative;z-index:2}
  .bar{flex:1;height:3px;background:rgba(255,255,255,.28);border-radius:99px;overflow:hidden}
  .bar i{display:block;height:100%;width:0;background:#fff;transition:width .1s linear}
  .meta{position:relative;z-index:2;font-size:12px;letter-spacing:.06em;opacity:.85;margin-top:14px}
  .main{position:relative;z-index:2;margin:auto 0}
  h1{font-size:32px;line-height:1.12;font-weight:800;text-wrap:balance;margin-bottom:14px}
  .vo{font-size:14px;line-height:1.45;background:rgba(0,0,0,.38);backdrop-filter:blur(8px);padding:12px 14px;border-radius:14px}
  .foot{position:relative;z-index:2;display:flex;justify-content:space-between;align-items:center;font-size:12px}
  .cta{padding:8px 14px;border-radius:99px;font-weight:700;color:#111}
  button{background:rgba(255,255,255,.16);color:#fff;border:0;border-radius:99px;padding:7px 14px;cursor:pointer;font:inherit;font-size:12px}
</style>
</head>
<body>
<div class="frame" id="frame">
  <div>
    <div class="bars" id="bars"></div>
    <div class="meta" id="label"></div>
  </div>
  <div class="main">
    <h1 id="headline"></h1>
    <div class="vo" id="vo"></div>
  </div>
  <div class="foot">
    <button id="toggle">Pausar</button>
    <span class="cta" id="cta">${escapeHtml(storyboard.cta)}</span>
  </div>
</div>
<script>
const scenes = ${safeJson};
let idx = 0, elapsed = 0, playing = true;
const frame = document.getElementById('frame');
const barsEl = document.getElementById('bars');
const labelEl = document.getElementById('label');
const headEl = document.getElementById('headline');
const voEl = document.getElementById('vo');
const ctaEl = document.getElementById('cta');
const toggle = document.getElementById('toggle');
barsEl.innerHTML = scenes.map(() => '<div class="bar"><i></i></div>').join('');
const fills = [...barsEl.querySelectorAll('i')];
function renderScene() {
  const s = scenes[idx];
  frame.style.background = 'linear-gradient(155deg,' + s.bgFrom + ',' + s.bgTo + ')';
  labelEl.textContent = (idx + 1) + '/' + scenes.length + ' · ' + s.label;
  headEl.textContent = s.headline;
  voEl.textContent = '“' + s.voiceover + '”';
  ctaEl.style.background = s.accent || '#fff';
}
toggle.onclick = () => { playing = !playing; toggle.textContent = playing ? 'Pausar' : 'Reproducir'; };
renderScene();
setInterval(() => {
  if (!playing) return;
  const s = scenes[idx];
  elapsed += 0.1;
  fills.forEach((f, i) => {
    f.style.width = i < idx ? '100%' : i > idx ? '0%' : Math.min(100, (elapsed / Math.max(2, s.durationSec)) * 100) + '%';
  });
  if (elapsed >= Math.max(2, s.durationSec)) {
    elapsed = 0;
    idx = (idx + 1) % scenes.length;
    renderScene();
  }
}, 100);
</script>
</body>
</html>`;
}
