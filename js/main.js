// Boot, then one loop for everything.
import { view, renderFrame, resize, autoScale, warm, fit, input } from './core.js';
import { initGemEnv, gemEnv } from './gems.js';
import { S, start } from './state.js';
import { City } from './city.js';
import { initThumbs, thumbTick, hud, placeTitle, toast } from './ui.js';
import { startAudio, musicTick } from './audio.js';
import { G, tick, applySet, useCity } from './game.js';
import { initCloud } from './cloud.js';
import { initSync, linkIn, accept } from './sync.js';
import { initDevices, linkUp } from './devices.js';
import { loadTex } from './tex.js';
import { loadProps } from './props.js';
import { loadGreen } from './green.js';
import { loadLand } from './land.js';
import { loadFolk } from './people.js';
import { fetchPictures } from './loadscreen.js';
import { initTouch, touchTick, upright, needsHome, homeGate } from './touch.js';

const msg = document.getElementById('bootmsg'), bar = document.getElementById('bootbar'); const LINES = ['Lighting the furnace', 'Laying the cobbles', 'Waking the baker', 'Sharpening the gravers', 'Counting the coins', 'Filling the lamps', 'Weighing the scales', 'Polishing the brass'];
const step = (k, t) => new Promise(r => { if (t) msg.textContent = t; bar.style.width = Math.round(k * 100) + '%'; setTimeout(r, 24); });
async function boot() {
  initTouch(); const code = linkIn(location.hash); if (needsHome()) { if (code) document.querySelector('link[rel=manifest]')?.remove(); /* so that the icon opens this very link */ document.getElementById('boot').remove(); homeGate(); return; } applySet(); start(null); const playing = n => G.mode !== 'title' && G.mode !== 'none' && S.slot === n; initCloud(playing, () => G.menuNews?.()); initSync(playing, f => G.syncNews?.(f)); initDevices(G); const met = code && accept(code); met?.catch(() => { }); if (code) history.replaceState(null, '', location.pathname + location.search); await step(.04, LINES[0]); try { await Promise.race([Promise.all(['500 40px "Alegreya SC"', '700 40px "Alegreya SC"', '400 20px "Alegreya"', '500 20px "Alegreya"', '400 18px "Alegreya Sans"', '700 18px "Alegreya Sans"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 3500))]); } catch { }
  await Promise.all([loadTex(f => { bar.style.width = Math.round(4 + f * 26) + '%'; }), loadProps(), loadGreen(), loadLand(), loadFolk()]);
  const env = initGemEnv(); gemEnv.pm = env.pmrem; initThumbs(env.pmrem); resize(); await step(.32, LINES[1]); G.city = new City({ use: useCity, lid: () => G.lidLabel(), shore: () => G.shoreLabel(), zone: z => { if (G.mode === 'city' && !G.busy) { hud.sub(''); if (!G.seen?.[z]) { (G.seen ||= {})[z] = 1; placeTitle(z); } } } }); let n = 0; await step(.4, LINES[2]); await G.city.people(async () => { n++; await step(.4 + .58 * Math.min(1, n / 29), LINES[Math.min(LINES.length - 1, 2 + Math.floor(n / 4))]); });
  await step(1, 'Opening the shutters'); view.scene = G.city.scene; view.camera = G.city.camera; await G.title(); await warm(G.city.scene, G.city.camera, true); fit('title'); window.__ok = true; if (code) linkUp(code, met); try { sessionStorage.removeItem('precious.heal'); } catch { } document.getElementById('boot').classList.add('off'); fetchPictures(); setTimeout(() => document.getElementById('boot').remove(), 1000);
  let last = performance.now(), T = 0; const loop = now => { requestAnimationFrame(loop); const raw = Math.max(0, (now - last) / 1000), dt = Math.min(.05, raw); last = now; if (window.__pause || window.__lost || (upright() && T > .5)) return; T += dt; try { tick(dt); touchTick(G); hud.tick(dt); thumbTick(); musicTick(dt); if (!view.hold) { renderFrame(T); autoScale(raw); } } catch (e) { if (!loop.err || now - loop.err > 4000) { loop.err = now; console.error(e); } } }; requestAnimationFrame(loop);
}
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => startAudio(), { capture: true }); addEventListener('beforeunload', e => { G.save(); if (window.__ok && G.mode !== 'title' && !window.__go) { e.preventDefault(); if (performance.now() - (input.rAt ?? -1e9) < 6000) setTimeout(gesture, 400); } }); // a stray click or gesture must not close a game in play: the browser asks first
document.addEventListener('visibilitychange', () => { if (document.hidden && window.__ok) G.save(); });
// The public page says which build it is (build-site.ps1 writes it). A tab that has been open since before an update says so, once.
{ const mine = window.__build; let told = 0, asked = Date.now(); const ask = async () => { if (!mine || told || document.hidden || Date.now() - asked < 300000) return; asked = Date.now(); try { const v = (await (await fetch('version.txt?' + asked, { cache: 'no-store' })).text()).trim(); if (/^[0-9a-f]{12}$/.test(v) && v !== mine) { told = 1; G.save(); toast('There is a new version of the game. Your game is saved. Reload the page to get it.', 'good', 20000); } } catch { } }; setInterval(ask, 60000); addEventListener('visibilitychange', ask); }
// Still here after a drag with the right button tried to close the tab: say what did it, and where to turn it off. A page cannot stop it.
function gesture() { toast(/OPR\//.test(navigator.userAgent) ? 'That was one of Opera\u2019s own shortcuts: hold the right button, move down and then right, and it closes the tab. To turn it off, open Opera\u2019s Settings, then Features, then Shortcuts, and switch off \u201cEnable mouse gestures\u201d.' : 'Your browser closes a tab when you drag with the right button. Look for \u201cmouse gestures\u201d in its settings to turn that off.', '', 20000); }
window.__G = G; boot().catch(e => { console.error(e); if (window.__heal?.()) return; msg.textContent = window.__why ? window.__why(e.message) : 'The game could not start: ' + e.message; });
