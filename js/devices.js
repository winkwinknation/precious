// "Phone and computer": linking devices so that they share their games, and moving one game by hand.
import { S, load, save } from './state.js';
import { el, btn, crowns, panel, close, modal, toast } from './ui.js';
import { sheet } from './panels.js';
import { input } from './core.js';
import { canInstall, install } from './touch.js';
import { drawQr } from './qr.js';
import { sync, run, link, unlink, invite, accept, linkIn, settle, spare, pack, unpack, bring, KEYPAGE } from './sync.js';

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
