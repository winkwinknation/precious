// "Phone and computer": linking devices so that they share their games, and moving one game by hand.
import { S, load, save } from './state.js';
import { el, btn, crowns, panel, close, modal, toast } from './ui.js';
import { sheet } from './panels.js';
import { input } from './core.js';
import { canInstall, install } from './touch.js';

import { sync, run, link, unlink, invite, accept, linkIn, settle, spare, pack, unpack, bring, KEYPAGE } from './sync.js';

// ---- qr.js
const $qr = (() => {
// A small QR code maker: plain text, medium error correction, up to 213 bytes (versions 1 to 10).
const EC = [null, [10, 1, 16], [16, 1, 28], [26, 1, 44], [18, 2, 32], [24, 2, 43], [16, 4, 27], [18, 4, 31], [22, 2, 38, 2, 39], [22, 3, 36, 2, 37], [26, 4, 43, 1, 44]]; // check bytes in each block, then blocks and data bytes
const AL = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
const EXP = [], LOG = []; for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x > 255) x ^= 0x11d; }
const mul = (a, b) => a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0;
function check(data, n) { let g = [1]; for (let i = 0; i < n; i++) { const q = [...g, 0]; for (let k = 0; k < g.length; k++) q[k + 1] ^= mul(g[k], EXP[i]); g = q; } const r = Array(n).fill(0); for (const d of data) { const f = d ^ r.shift(); r.push(0); for (let k = 0; k < n; k++) r[k] ^= mul(g[k + 1], f); } return r; }
const MASK = [(x, y) => (x + y) % 2, (x, y) => y % 2, (x, y) => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];

function qr(text) {
  const src = [...new TextEncoder().encode(text)], room = v => EC[v][1] * EC[v][2] + (EC[v][3] || 0) * (EC[v][4] || 0) - (v < 10 ? 2 : 3); let v = 1; while (v < 11 && (v > 10 || src.length > room(v))) v++; if (v > 10) return null;
  const [ec, n1, d1, n2 = 0, d2 = 0] = EC[v], total = n1 * d1 + n2 * d2, bits = [], put = (n, len) => { for (let i = len - 1; i >= 0; i--) bits.push(n >> i & 1); };
  put(4, 4); put(src.length, v < 10 ? 8 : 16); src.forEach(b => put(b, 8)); put(0, Math.min(4, total * 8 - bits.length)); while (bits.length % 8) bits.push(0); const data = []; for (let i = 0; i < bits.length; i += 8) data.push(parseInt(bits.slice(i, i + 8).join(''), 2)); for (let p = 0xec; data.length < total; p ^= 0xec ^ 0x11) data.push(p);
  const D = [], E = []; let at = 0; for (let i = 0; i < n1 + n2; i++) { const d = data.slice(at, at += i < n1 ? d1 : d2); D.push(d); E.push(check(d, ec)); } const out = []; for (let i = 0; i < Math.max(d1, d2); i++) for (const d of D) if (i < d.length) out.push(d[i]); for (let i = 0; i < ec; i++) for (const e of E) out.push(e[i]);
  const N = 17 + v * 4, M = Array.from({ length: N }, () => Array(N).fill(false)), fix = Array.from({ length: N }, () => Array(N).fill(false)), set = (x, y, b) => { if (x < 0 || y < 0 || x >= N || y >= N) return; M[y][x] = !!b; fix[y][x] = true; };
  for (let i = 0; i < N; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [N - 4, 3], [3, N - 4]]) for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); set(cx + x, cy + y, d !== 2 && d !== 4); }
  const A = AL[v], z = A.length - 1; A.forEach((cy, j) => A.forEach((cx, i) => { if ((i === 0 && j === 0) || (i === 0 && j === z) || (i === z && j === 0)) return; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) set(cx + x, cy + y, Math.max(Math.abs(x), Math.abs(y)) !== 1); }));
  const form = m => { let r = m; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >> 9) * 0x537); const b = (m << 10 | r) ^ 0x5412, g = i => b >> i & 1; for (let i = 0; i < 6; i++) set(8, i, g(i)); set(8, 7, g(6)); set(8, 8, g(7)); set(7, 8, g(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, g(i)); for (let i = 0; i < 8; i++) set(N - 1 - i, 8, g(i)); for (let i = 8; i < 15; i++) set(8, N - 15 + i, g(i)); set(8, N - 8, 1); };
  form(0); if (v > 6) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >> 11) * 0x1f25); const b = v << 12 | r; for (let i = 0; i < 18; i++) { const p = N - 11 + i % 3, q = Math.floor(i / 3); set(p, q, b >> i & 1); set(q, p, b >> i & 1); } }
  let i = 0; for (let right = N - 1; right >= 1; right -= 2) { if (right === 6) right = 5; for (let k = 0; k < N; k++) for (let j = 0; j < 2; j++) { const x = right - j, y = (right + 1 & 2) === 0 ? N - 1 - k : k; if (!fix[y][x] && i < out.length * 8) { M[y][x] = !!(out[i >> 3] >> (7 - (i & 7)) & 1); i++; } } }
  const flip = m => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!fix[y][x] && !MASK[m](x, y)) M[y][x] = !M[y][x]; };
  const bad = () => { let s = 0, dark = 0; for (let y = 0; y < N; y++) for (const row of [M[y], M.map(r => r[y])]) { let run = 0, was = null; for (const c of row) { if (c === was) { run++; if (run === 5) s += 3; else if (run > 5) s++; } else { was = c; run = 1; } } const t = row.map(c => c ? 1 : 0).join(''); for (const p of ['10111010000', '00001011101']) for (let k = t.indexOf(p); k >= 0; k = t.indexOf(p, k + 1)) s += 40; }
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (M[y][x]) dark++; if (x && y && M[y][x] === M[y - 1][x] && M[y][x] === M[y][x - 1] && M[y][x] === M[y - 1][x - 1]) s += 3; } return s + Math.floor(Math.abs(dark / N / N - .5) * 20) * 10; };
  let best = 0, low = Infinity; for (let m = 0; m < 8; m++) { flip(m); form(m); const s = bad(); if (s < low) { low = s; best = m; } flip(m); } flip(best); form(best); return M;
}
// Dark squares on white, with the empty border that a camera needs.
function drawQr(text, px = 6) { const M = qr(text); if (!M) return null; const N = M.length + 8, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = N * px; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#000'; M.forEach((r, j) => r.forEach((d, i) => { if (d) x.fillRect((i + 4) * px, (j + 4) * px, px, px); })); c.className = 'qr'; return c; }
return { check, MASK, qr, drawQr };
})();
const { drawQr } = $qr;

let G = null, redraw = null; const IDS = ['1', '2', '3'], WALK = { city: 1, shop: 1, mine: 1 };
const h4 = t => el('h4', '', t), note = (...t) => el('p', 'note', ...t), acts = (...b) => el('div', 'acts', ...b);
const ago = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : m < 2880 ? 'yesterday' : `${Math.round(m / 1440)} days ago`; };
const desc = s => `Day ${s.day}, ${crowns(s.money)}. Played for ${G.playedFor(s.played)}`;
export const statusLine = () => ({ wait: 'Looking for your games on GitHub.', ready: `Shared with your other devices. Up to date ${ago(sync.at)}.`, away: 'GitHub cannot be reached. Your games are safe here, and will be shared later.', bad: 'GitHub does not accept your key any more. Your games are safe here. Make a new key under Phone and computer.' })[sync.state] || '';
const field = (hint, cls = '') => { const i = el('input', 'txt ' + cls); i.type = 'text'; i.placeholder = hint; i.autocomplete = 'off'; i.spellcheck = false; i.setAttribute('autocapitalize', 'off'); i.setAttribute('aria-label', hint); return i; };
const row = (n, s, ...b) => el('div', 'row', el('div', '', el('b', '', n), el('small', '', s)), el('div', 'rb', ...b), el('span'));
async function copy(t, done) { try { await navigator.clipboard.writeText(t); toast(done, 'good'); } catch { const i = field('Copy this', 'wide'); i.value = t; i.readOnly = true; panel('Copy this', 'Select it all, then copy', el('div', '', i), { size: 'small' }); i.focus(); i.select(); } }

export function devices(back) {
  let err = '', wait = '', code = null, poll = 0, made = false; const key = field('Paste the key here', 'wide secret'), game = field('Paste a game here', 'wide'), open = u => window.open(u, '_blank', 'noopener');
  const drop = () => { clearInterval(poll); const c = code; code = null; if (c) setTimeout(c.end, 90000); }; // whoever has just scanned it still gets in
  const doing = async (t, f) => { err = ''; wait = t; draw(); try { await f(); } catch (e) { err = e.message; } wait = ''; draw(); };
  const show = () => doing('Making the code', async () => { drop(); made = false; const c = code = await invite(); poll = setInterval(async () => { if (code !== c) return; if (Date.now() > c.until) { drop(); draw(); return; } if (await c.used() && code === c) { clearInterval(poll); code = null; made = true; draw(); } }, 4000); });
  const take = async t => { try { where(await unpack(t), back); } catch (e) { err = e.message; draw(); } };
  key.onkeydown = e => { if (e.code === 'Enter') go(); }; game.onkeydown = e => { if (e.code === 'Enter') take(game.value); };
  const go = () => { const m = linkIn(key.value); if (m) return linkUp(m); doing('Asking GitHub', async () => { await link(key.value); key.value = ''; if (!input.touch) await show(); }); };
  const pick = () => { const f = el('input'); f.type = 'file'; f.accept = '.txt,text/plain'; f.onchange = async () => { if (f.files[0]) take(await f.files[0].text()); }; f.click(); };
  const draw = sheet('Phone and computer', 'Your games on every device', () => {
    const out = [], say = wait ? el('p', 'note now2', wait + '\u2026') : err ? el('p', 'warn', err) : null, bad = sync.state === 'bad';
    if (sync.can && (!sync.on || bad)) out.push(
      input.touch && !bad ? [h4('Is your computer linked already?'), note('Open \u201cPhone and computer\u201d in the game there, press \u201cShow the code\u201d, and point this phone\u2019s camera at it. If it is not linked yet, start on the computer: it is easier with a keyboard.')] : null,
      h4(bad ? 'Make a new key' : 'Share your games automatically'), bad ? el('p', 'warn', statusLine()) : note('Your games are kept on your own GitHub account, for free, and every device you link has the same ones. You do this once.'),
      el('div', 'steps2', el('div', '', el('b', '', '1'), el('div', '', btn('Open GitHub', () => open(KEYPAGE), { pri: !wait, data: 'keep' }), note('Everything is filled in already. Go to the bottom, press \u201cGenerate token\u201d, and copy the key it shows you.'))), el('div', '', el('b', '', '2'), el('div', '', el('div', 'field', key, btn('Link', go, { off: !!wait, data: 'keep' })), say, note('The key can only write gists, which are small text files. It opens nothing else on your account, and it is kept in this browser and on the devices you link.')))),
      note('The gist is unlisted, not locked: somebody who had its exact address could read it. There is nothing in it but the game.'));
    else if (sync.can) out.push(h4(sync.who ? `Linked to ${sync.who} on GitHub` : 'Linked to GitHub'), note(statusLine()), acts(btn('Check now', () => doing('Checking', run), { off: !!wait, data: 'keep' }), btn('Unlink this device', () => panel('Unlink this device?', '', el('div', '', note('Your games stay on this device, on GitHub and on your other devices. This one stops sharing.'), acts(btn('Stay linked', () => devices(back), { pri: 1 }), btn('Unlink', () => { unlink(); devices(back); }))), { size: 'small' }))),
      h4('Add a device'), made ? el('p', 'note okay', 'That device is linked. It has your games now.') : null,
      code ? el('div', 'code', drawQr(code.url), el('div', '', el('p', '', 'Point your phone\u2019s camera at this, and open the link it finds.'), note('Open it in the browser you want to play in. The code works once, for 15 minutes.'), acts(btn('Copy the link instead', () => copy(code.url, 'Copied. It works once, for 15 minutes.'), { data: 'keep' })))) : [note('Shows a code for the camera of your phone.'), say, acts(btn(made ? 'Add another device' : 'Show the code', show, { pri: !made, off: !!wait, data: 'keep' }))]);
    else out.push(h4('Shared already'), note('On this page your games are kept with your Claude account, so they follow you by themselves. The game\u2019s public page keeps its own.'));
    const L = IDS.map(n => ({ n, s: load(n) })).filter(q => q.s), share = !!navigator.share && input.touch;
    out.push(h4('Or move one game by hand'), L.length ? el('div', 'rows', L.map(q => row(`Game ${q.n}`, desc(q.s), btn('Copy', async () => { fresh(q.n); copy(await pack(q.n), 'Copied. On the other device, paste it on this same page.'); }, { data: 'keep' }), btn(share ? 'Send' : 'Save as a file', () => send(q, share), { data: 'keep' })))) : note('There is no saved game on this device yet.'),
      el('div', 'field top', game, btn('Bring it in', () => take(game.value), { data: 'keep' }), btn('Open a file', pick, { data: 'keep' })), sync.can && (sync.on || bad) && !wait && err && !code ? el('p', 'warn', err) : null);
    if (canInstall()) out.push(h4('Home screen'), note('Opens like an app, without the browser around it.'), acts(btn('Put it on your home screen', install, { data: 'keep' })));
    if (back) out.push(acts(btn('Back', back))); return out;
  }, { size: 'mid', onClose: () => { drop(); redraw = null; } }); redraw = draw;
}
const fresh = n => { if (S.slot === n) G.save(); };
async function send(q, share) { fresh(q.n); const t = await pack(q.n), name = `precious-game-${q.n}-day-${q.s.day}.txt`; if (share) { try { const f = new File([t], name, { type: 'text/plain' }); await navigator.share(navigator.canShare?.({ files: [f] }) ? { files: [f] } : { text: t }); } catch (e) { if (e.name !== 'AbortError') copy(t, 'Copied.'); } return; } const a = el('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/plain' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); }
function where(s, back) { // which of the three places a game that was brought in goes to
  const put = n => { bring(n, s); toast(`It is game ${n} now.`, 'good'); if (G.mode === 'title') { close(true); G.menuNews(); } else devices(back); };
  panel('Where should it go?', desc(s), el('div', 'mb', IDS.map(n => { const h = load(n), now = S.slot === n && G.mode !== 'title'; return btn(h || now ? `Write over game ${n}` : `Game ${n}`, () => h ? panel('Write over it?', `Game ${n}, ${desc(h)}, will be gone for good`, acts(btn('Keep it', () => where(s, back), { pri: 1 }), btn('Write over it', () => put(n))), { size: 'small' }) : put(n), { off: now, note: now ? 'You are playing this one' : h ? desc(h) : 'Empty' }); })), { size: 'small' });
}

// ---------- a code was scanned ----------
export function linkUp(m, early) {
  const q = early || accept(m); panel('One moment', '', note('Looking up the code.'), { size: 'small' });
  q.then(a => panel('Link this device?', '', el('div', '', el('p', 'big2', `It will share its games with ${a.who || 'your account'} on GitHub, and every device you link will have the same ones.`), note('Only do this with a code that you made yourself.'), acts(btn('Link it', async b => { b.disabled = true; b.textContent = 'Linking\u2026'; await a.yes(); close(true); G.menuNews(); toast(sync.state === 'ready' ? 'Linked. Your games are here.' : statusLine(), sync.state === 'ready' ? 'good' : '', 7000); }, { pri: 1 }), btn('No', () => close()))), { size: 'small' }), e => panel('That did not work', '', el('div', '', note(e.message), acts(btn('All right', () => close(), { pri: 1 }))), { size: 'small' }));
}

// ---------- the same game went on in two places ----------
function ask() {
  const c = sync.clash, now = G.mode !== 'title', mine = now ? S : c.h, k = spare(), pick = async far => { if (now && far) { if (c.here) G.save(); S.slot = ''; } close(true); const n = c.n; settle(far); if (now && far) { await G.title(); G.playSlot(n); } else G.menuNews(); };
  const kept = k ? `The other one is kept as game ${k}` : 'All three places are full, so the other one will be gone for good', first = !c.here || (c.f.s.played || 0) >= (mine.played || 0), A = btn('Go on with the one from there', () => pick(true), { pri: first, note: c.here ? kept : 'Nothing is lost' }), B = btn('Go on with the one here', () => pick(false), { pri: !first, note: kept });
  panel(now ? 'You have played this on another device' : `Game ${c.n} went on in two places`, '', el('div', '', el('div', 'rows', row('On the other device', `${desc(c.f.s)}, ${ago(c.f.when)}`), row('On this one', desc(mine))), el('div', 'acts two2', first ? [A, B] : [B, A])), { size: 'small', noClose: true });
}
export function initDevices(g) {
  G = g; setInterval(() => { const t = G.mode === 'title'; if (document.hidden || G.busy || modal()) return; if (t && sync.moved) { const m = sync.moved; sync.moved = null; toast(`Game ${m.n} had gone on in two places. The older one is game ${m.k} now.`, '', 9000); } if (!sync.clash || !(t || WALK[G.mode]) || G.sv) return; if (t && sync.clash.live) { sync.clash = null; run(); return; } ask(); }, 1000);
  addEventListener('hashchange', () => { const m = linkIn(location.hash); if (m) { history.replaceState(null, '', location.pathname + location.search); linkUp(m); } });
}
export const told = () => redraw?.();
