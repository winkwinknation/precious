// The screen between two places: a picture of where you are going, its name, and a hint.
// Everything on it moves by itself (ui.css), so it goes on moving while the next place is being built.
// The pictures are taken in the game itself: testload.js makes art/at-*.webp.
import { S } from './state.js'; import { trades$cameAs as cameAs } from './core.js'; import * as Dw from './dwell.js';
import { input } from './core.js';
import { fade } from './ui.js';
import { LEVELS } from './mine.js';
import { ROOMS } from './rooms.js';
import { regions$REG as REG } from './core.js';
import { pack } from './core.js';

const wait = ms => new Promise(r => setTimeout(r, ms)), touch = () => input.touch;
const part = h => h < 5 ? 'at night' : h < 11.5 ? 'in the morning' : h < 14 ? 'around noon' : h < 18 ? 'in the afternoon' : h < 21.5 ? 'in the evening' : 'at night', dark = h => h < 5.6 || h > 20.4;
const LIES = { whouse: 'At the harbour', cohouse: 'Next to the mine yard', lhall: 'Behind the lantern house', whall: 'On the Millstream', dunbook: 'Dun Orrin', dunwater: 'Dun Orrin', dunhall: 'Dun Orrin', dunvault: 'Dun Orrin', nursery: 'At the top of the house', gloves: 'Tinker\u2019s Lane', tailor: 'Guild Row', archive: 'Guild Row', cistern: 'Market Square', round: 'On the Miners\u2019 Road', round2: 'On the Miners\u2019 Road', golems: 'Behind the round house', infirmary: 'At the harbour', glassworks: 'On the shore', winroom: 'In the glassworks', coldroom: 'In the glassworks', gshow: 'Next to the glassworks', teahouse: 'Market Square', grocer: 'Market Square', brewhouse: 'At the harbour', brewcellar: 'Under the brewhouse', stillroom: 'Under the roof of the brewhouse', myinn: 'Market Square', myinnup: 'Upstairs', myinncellar: 'Under the bar', lamproom: 'High above the harbour', assay: 'Market Square', guildhall: 'Guild Row', locked: 'Tinker\u2019s Lane', observ: 'Guild Row', commons: 'Market Square', chapel: 'St Orrin\u2019s Yard', tavern: 'On the quay', library: 'Down the lane from Market Square', museum: 'Guild Row', gallery: 'In the museum', heirwing: 'In the museum', theatre: 'Guild Row', council: 'In the palace', smithy: 'Next door to your workshop', sm_wood: 'Linden Square', sm_clock: 'Linden Square', sm_herb: 'Linden Square', sm_inn: 'Linden Square', sm_trade: 'Linden Square', sm_cloth: 'On the Millstream', sm_smith: 'On the Millstream', sm_glass: 'On the Millstream', sm_brew: 'On the Millstream', sm_delve: 'On the Millstream', engine: 'Behind the smithy', wlock: 'Linden Square', wfitter: 'On the Millstream', wstove: 'On the Millstream', wcooper: 'On the Millstream', wpotter: 'On the Millstream', wtools: 'In the old watermill', wbuild: 'On the Overlook', cellar: 'Under the engine room', clocks: 'Guild Row', tower: 'High above Guild Row', joinery: 'Hollin End', sawshed: 'Behind the joinery' };

const lies = at => at === 'smithy' && cameAs(S) !== 'gold' ? 'Tinker’s Lane' : at === 'stillroom' && S.gr9?.herb ? 'Over your herb shop' : LIES[at] || '', up = t => t ? t[0].toUpperCase() + t.slice(1) : '';
// at: a room, { level, floor }, { hall, n, f }, or nothing, and then it depends on the mode
function where(mode, at) {
  const h = S.hour % 24;
  // Your own rooms, wherever they are. A bench in them is just a bench, and only the goldsmith's stands in Tinker's Lane
  if (/^[hb]_/.test(at || '')) return at.endsWith('_manor') ? ['b_manor', 'Your rooms', 'Hollin House', 'home'] : [at, Dw.short(), up(Dw.lives()), 'home'];
  if (mode === 'craft' && !at && Dw.home() && !S.th9) return [(Dw.big() ? 'b_' : 'h_') + Dw.home(), 'At work', '', 'home'];
  if (at?.hall === 'cellar9') return ['hallcellar9' + (at.f < 3 ? 'a' : at.f < 5 ? 'b' : 'c'), at.n, `Floor ${at.f}`, 'cellar9'];
  if (at?.hall) return ['hall' + at.hall, at.n, at.hall === 'other' ? [, 'The market', 'Lantern Street', 'Guild Row', 'The chapel', 'The harbour'][at.f] : at.hall === 'ferry' ? `Deck ${at.f}` : `Floor ${at.f}`, at.hall === 'grey' || at.hall === 'other' ? at.hall : 'hall'];
  if (at?.level !== undefined) { const L = LEVELS[at.level]; return ['mine' + at.level, at.floor ? at.floor : L.name, at.floor ? L.name : L.sub, L.under ? 'under' : 'mine']; }
  if (ROOMS[at]?.manor) return [at + (S.mn?.done?.[at] ? '2' : ''), ROOMS[at].n, at === 'mhall' ? 'Hollin End' : 'Hollin House', 'manor']; if (ROOMS[at]) return [at === 'guildrolls' ? 'guildhall' : at === 'heirwing' ? 'museum' : at === 'gallery' && Object.values(S.dm?.bk?.p || {}).flatMap(q => Object.values(q)).filter(q => q.s).length < 12 ? 'gallery0' : at === 'round' && !S.mg?.fix?.lab || at === 'round2' && !S.mg?.up ? 'round0' : at === 'glassworks' && !S.gl?.lit ? 'glasscold' : at === 'golems' && !S.go?.L?.length ? S.go?.hall ? 'golems1' : 'golems0' : at, ROOMS[at].n, lies(at), at];
  if (at?.wood !== undefined) { const R = REG[at.wood]; return ['wood' + at.wood, R.n, `Day ${S.day}, ${part(h)}`, 'wood']; }
  if (mode === 'hollin') return [S?.mn?.done?.out ? 'hollin2' : 'hollin', 'Hollin End', 'Outside the city wall', 'hollin'];
  if (mode === 'shore') return ['shore', 'The shore', 'Behind the lighthouse', 'shore'];
  if (mode === 'farm') return [S?.fm?.own ? 'farm' : 'farm0', S?.fm?.own ? S.fm.nm : 'The last farm', 'Past Hollin End', 'farm'];
  if (mode === 'alder') return ['alder', 'Low Alder', 'On the other side of the river', 'alder'];
  if (mode === 'dun') return S?.dc?.sq ? ['dun', 'Dun Orrin', 'Under the mountain', 'dun'] : S?.dc?.seen ? ['dun1', 'Dun Orrin', 'Under the mountain', 'dun'] : ['dun0', 'Behind the wall', 'The Great Drop', 'mine'];
  if (mode === 'garden' || at === 'garden') return ['garden', 'Your garden', Dw.home() && !S.th9 ? 'Behind the house' : 'Behind the workshop', 'garden'];
  if (mode === 'auction') return ['auction', 'Gaunt & Daughters', 'The auction house', 'auction'];
  if (at === 'mirror' && mode === 'craft') return ['inn', S?.me?.look ? 'In front of the mirror' : 'The Three Posts', S?.me?.look ? '' : 'The last inn before Caldmere', 'any'];
  if (mode === 'store') { const q = where('indoors', at, h); return [q[0], 'Your storeroom', q[1], 'shop']; }
  if (mode === 'shop' || mode === 'craft') return ['shop', 'Your workshop', 'Tinker\u2019s Lane', 'shop'];
  return [dark(h) ? 'citynight' : 'city', 'Caldmere', `Day ${S.day}, ${part(h)}`, 'city'];
}

const HINT = {
  any: [
    'Friends show you things that they know, and give you lower prices. A present now and then goes a long way.',
    'The noticeboard on Market Square shows when the next auction is held.',
    () => `Everything you do teaches you something. ${touch() ? 'Tap Skills at the top' : 'Press K'} to spend your skill points.`,
  ],
  dun: [
    'The lift on the Gate Square takes you up to the mine yard, so you don\u2019t have to climb out of the Great Drop.',
    'The great forge is hotter than any furnace in the city, and hardly any metal is lost in it.',
    'Ragna Toll doesn\u2019t take crowns. She has new things to swap every second day.',
    'You can sleep in your house on the Gate Square, and send up what is in your bag.',
  ],
  cellar9: [
    'Somebody lives in the old cellars. They keep everything that has ever been lost in Caldmere, and they don’t like it when it’s lying about.',
    'If you find something that has been lost, take it to one of the shelves. The small people notice that kind of thing.',
    'Rats can smell a cheese three rooms away.',
    'Before you turn the tap on a very big cask, knock on it and listen.',
    'If somebody takes coins out of your purse, don’t let them get away. You’ll get it all back, and a bit more.',
  ],
  dunbook: [
    'The books on wire and on cutting stay open for you. You can read them as often as you like.',
    'Egil is glad about every stone in one of the old cuts, even if he only gets to look at it.',
    'If there is something in a book that you can use, you will find it at your bench as well.',
  ],
  dunwater: [
    'The three wheels share one stream. Whatever one of them takes, the others don\u2019t get.',
    'When the lift has water, it stops at every level that you have opened.',
    'Your camps can send up more of what you find when the lift is running.',
  ],
  dunhall: [
    'Your clock tells the whole hall when it is time to eat.',
    'What you hear here in the evening is often worth more than a map.',
    'The brass goat stops for nobody but you. The others just go round it.',
  ],
  dunvault: [
    'You decide yourself what is taken down into your vault, and you can have it brought up again at any time.',
    'Whatever is in your vault takes up no room in your workshop.',
  ],
  round: [
    'The well takes stones that aren\u2019t worth cutting, and turns them into mana.',
    'You can repeat an experiment whenever you like. A better result makes the spell stronger.',
    () => `${touch() ? 'Hold the blue button' : 'Press X'} to change the spell that you have ready.`,
    'Three old lamps have gone out on every level of the mine. Kindle lights them again.',
  ],
  city: [
    'The compass at the top of the screen shows you where to go next.',
    () => `${touch() ? 'Open the map' : 'Press M to open the map'} and choose a place that you know, and you will be there right away.`,
    'Most shops are closed at night. You can wait at the door until they open, or go home and sleep.',
  ],
  // your own rooms, and then a few hints for the trade that you came with
  home: [
    'Gideon Plumb builds on to your home: first a bedroom and a storeroom, and later a yard with room for plants.',
    'Everything you own is in one store. A runner carries it back and forth between your workshops.',
    'You can learn every other trade in town as well. There’s room for more than one workroom in your home.',
  ],
  herb: [
    'Not every recipe has been written down. Three pinches of something are enough for a try.',
    'A lot of herbs grow in a garden, if you have the seeds. The rest is in the forest and in the mine.',
    'A potion needs a bottle. You can buy plain ones in your shop, and a glassworks makes better ones.',
  ],
  brew: [
    'Malt, hot water, a long boil, and yeast. That’s a beer, and after that it goes into the barrel.',
    'When there’s no room left in the cellar, sell something, or have more racks built.',
    'Not every recipe has been written down. The others are there for you to find.',
  ],
  inn: [
    'What isn’t in your larder can be bought at the grocer’s on Market Square.',
    'With good glasses, people pay a little more for the same drink.',
    'A good meal helps you until the next day.',
  ],
  trade: [
    'Every harbour is short of something else. Read the notes of the day before you load the cart.',
    'People in town ask for goods as well. They often pay more than the market does.',
    'Don’t take the first price. There’s usually a bit more in it if you talk to them.',
  ],
  delve: [
    'A golden star means: hit it now. A white ring means: catch it.',
    'Collectors pay well for old things, even for broken ones.',
    'You don’t have to go all the way down. Whatever is in your bag when you turn round is yours.',
  ],
  cloth: [
    'Turn the pieces round until they fit closely together. Whatever is left over is yours.',
    'Keep the iron moving. Linen can stand a lot, silk can’t.',
    'When stripes meet at the seam, people notice, even if they can’t say why.',
    'Folds that go across mean too tight. Folds that hang down mean too wide.',
    'People in the street wear what you have sold them. Have a look at how it’s holding up.',
  ],
  wood9: [
    'Dry boards of good quality make a better piece. Damp ones warp.',
    'Dark wood looks good next to light wood.',
    'Draw the gouge down over the wood. Upwards tears the grain.',
  ],
  gold: [
    'The stones in a piece count towards its price, so a good gem makes a ring worth more.',
    'You can wear what you make. A new piece works fully from the next day.',
    'Look at what people are wearing at the moment. It is on the noticeboard, and it sells for more.',
    'Choose a cut that suits the shape of the rough stone. You lose less weight that way.',
    'You can sort your stones by price wherever you have to choose one.',
    'A stone mill turns cheap stones into powder, so they don\u2019t fill up your storage. Corwin sells one.',
    'Try the steps by hand. A piece that you have made yourself is judged higher than one with skipped steps.',
  ],
  mine: [
    'The further you walk into the mine, the richer the veins are.',
    'Dig around a gem and not into it. A stone that has been hit can crack, and then it is worth less.',
    'The larger a gem looks in the rock, the heavier it is.',
    'The rock moves as soon as the last lamp has left a level.',
    'You can leave the mine at any time from the menu. Your bag is unpacked when you get home.',
  ],
  under: [
    'A sword slides off a shell. A hammer or a mace works better.',
    'Lift your shield just before something hits you, and it stops the whole blow.',
    'A golden star means: hit it now. A white ring means: catch it.',
    'Nothing stops a blow with a red mark. Step aside, and whoever tried it loses its balance.',
    'Hold your blow back for a moment, and it becomes a heavy one. It counts most against somebody who\u2019s off balance.',
    'Everything fights in its own way. Look at how it moves before the mark appears.',
    'You can wear armour that you have forged yourself.',
  ],
  hall: [
    'A golden star means: hit it now. A white ring means: catch it.',
    'Leave the circle on the floor before the blow comes down, and then go straight back in.',
    'One of the creatures has a key, and it fits a locked door on the same floor.',
  ],
  grey: [
    'A golden star means: hit it now. Red means: step aside.',
    'Look for the flames that still have their colour. They give you mana.',
    'Memory of water shows you what the water in the bowls has seen.',
    'Wherever you give the colours back, it stays bright for a while.',
  ],
  other: [
    'A golden star means: hit it now. Red means: step aside.',
    'Go where the singing gets louder. Somebody there will open the next gate for you.',
    'If you’re carried out, you can start again at the last part of the town that you reached.',
    'One of the creatures has a key, and it fits a locked gate in the same part of the town.',
  ],
  nursery: ['Memory of water works on anything that has water in it.'],
  wood: [
    'Cut a notch on the side where the tree should fall. Then cut from behind.',
    'Let go when the ring closes. A blow at the right moment goes twice as deep.',
    'Stand to the side when a tree starts to creak.',
    'A trunk that is cut at the marks gives better logs.',
    'Gerda never sends anybody to the same place two days running, so that the trees can grow back.',
  ],
  alder: [
    'In Low Alder they meet by the fire at seven every evening. Whoever sits down with them hears a story.',
    'If you ring the bell on the far bank, somebody comes. By day and by night.',
    'Berit Skog has a list of everything that the village needs.',
  ],
  dryboot: ['The soup at the Dry Boot is always the same soup. It gets better every day.', 'If you have supper at the Dry Boot, you can bring home one more log that day.'],
  hollin: [
    'Gerda\u2019s pony takes your logs from the forest gate to the yard.',
    'Boards have to dry before they are any good. That takes a night or two.',
  ],
  garden: [
    'A plant that you have watered grows twice as fast.',
    'Two plants that flower side by side can make a new kind of seed.',
  ],
  shore: [
    'The sea goes out twice a day. The board next to the path tells you when.',
    'The white sand lies higher up, where it\u2019s dry. The kelp lies where the waves have left it.',
    'Everything that you gather on the shore today is there again tomorrow.',
  ],
  farm: [
    'Nothing on a farm dies while you’re away. A dry strip only grows more slowly, and what is ripe waits for you.',
    'Don’t sow the same family twice in a row. The soil gets tired of it.',
    'Peas and beans leave the soil better than they found it.',
    'If you bring a lot of the same thing to the market, the price goes down. It recovers in a few days.',
    'Whatever you’ve done well three times on the farm, you can do by heart, a whole field at once.',
    'The people who write on the slate at your gate pay more than the market does.',
  ],
  glassworks: [
    'You can go back to the fire as often as you like. Nobody counts.',
    'Glass has to cool down overnight. Whatever you make today is on the shelf tomorrow morning.',
    'A pipe that keeps turning keeps the glass round.',
    'Somebody writes on the slate next to the door every morning. Those orders pay more than your stall does.',
  ],
  coldroom: ['Water has to run over the wheel all the time. Glass that gets hot cracks.', 'A hollow can always be made deeper, but never shallower. When in doubt, look at it first.', 'If the bright spot under a lens has a tail, rub on the other side for a while.', 'Before there was silver, people looked at themselves in a bucket of water. It worked, as long as nobody was thirsty.'],
  gshow: ['Glass sells best when the sun is on it. That’s why the shelves are in the window.', 'Astrid’s grandmother used to sell from here, on Sundays.', 'People come all the way out from the city, so they usually don’t go home with empty hands.'],
  winroom: ['In the morning the sun comes in through all three windows. If something of yours is hanging there, look at the floor.', 'A disc has to cool overnight before you can cut it.', 'Coloured glass doesn’t have to come out of a full pot. A thin skin of colour is enough, and six rods make one.'],
  chapel: ['Every window shows one of the trades of the city.', 'Brother Osmund keeps bees. If you like honey, get to know him.'],
  commons: ['People who are looking for work hang their cards on the board here.', 'Whoever works for you gets better at it with time. An hour of teaching a day helps a lot.'],
  tavern: ['Have something to eat here. A good meal helps you until the next day.'],
  museum: ['Philippa would like one stone of every kind for her collection.', 'The long case in the middle has a place for every trade in town.'],
  council: ['The council meets every tenth day, from nine until six.'],
  auction: ['There is a sale every third day. You can bring your own things for it on any day.'],
  smithy: ['Take the steel out of the fire at straw yellow for an edge, at purple for a mace, and at blue for armour.'],
  engine: ['The better the parts are made, the faster your machines run.'],
  cellar: ['The hammer doesn\u2019t take bars that are judged under 60.', 'Sheets from the brass mill are kept apart from the ones that you made yourself.'],
  clocks: ['Better brass makes better wheels. Don\u2019t let it get too hot, or the zinc burns away.', 'If a wheel won\u2019t fit, look at the circles on the plate.', 'A clock that is wound too tight will slip, and a slipped spring is never quite the same.'],
  sawshed: ['The frame saw makes more shavings than it burns.', 'The copying lathe only takes dry boards.'],
  joinery: ['Dry boards of good quality make a better piece. Damp ones warp.', 'Dark wood looks good next to light wood, and stones look good in both.', 'Draw the gouge down over the wood. Upwards tears the grain.', 'Big furniture is sold in the front room, and everything small in your shop as well.'],
  manor: ['The slate in each room says what is still broken and what you need for it.', 'Everything that stands in a finished room does something for you, and better pieces do more.', 'A room is more comfortable the more of its places are filled, and the better the things in it are.', 'If everything wooden in a room is made of the same wood, it does a little more.', 'The better the bed, the further you get with your work in the morning.', 'You can always swap a piece for a better one. The old one goes back to your stock.'],
  tower: ['The tower clock can be heard as far as the harbour.'],
};
let said = '';
const HIS = { clock: 'clocks', smith: 'smithy', glass: 'glassworks', wood: 'wood9' }, trade = () => { const t = cameAs(S); return HINT[HIS[t] || t] || HINT.gold; };
function hint(k) { const own = k === 'shop' ? trade() : k === 'home' ? [...HINT.home, ...trade()] : HINT[k] || [], L = (own.length && Math.random() < .75 ? own : k === 'any' ? HINT.any : [...HINT.any, ...trade()]).map(t => typeof t === 'function' ? t() : t).filter(t => t !== said || own.length === 1); return said = L[Math.floor(Math.random() * L.length)] || HINT.any[0]; }

// Pictures that belong together lie in one file (tools\pack-at.ps1). go: when a picture out of such a file is ready
const PACKS = [['atmore', /^(alder|dryboot|engine|garden|golems\d?|hollin2?|inn|joinery|round\d?|sawshed|smithy)$/], ['atmine', /^mine\d+$/], ['athalls', /^(hall|dun)/], ['atmanor', /^m(attic|bed|cellar|dining|gallery|garden|hall|kitchen|nurs|study|suite|summer)2?$/], ['atwood', /^wood/], ['attown', /^(archive|assay|auction|chapel|cistern|clocks|commons|council|gallery0?|gloves|guildhall|infirmary|lamproom|shore|farm0?|farmhouse|glassworks|glasscold|library|locked|museum|nursery|observ|tavern|teahouse|grocer|kitchen|brewhouse|brewcellar|stillroom|myinn|myinnup|myinncellar|theatre|tower|winroom|coldroom|gshow|wlock|wfitter|wstove|wcooper|wpotter|wtools|wbuild|sm_[a-z]+|[hb]_[a-z]+|whouse|cohouse|lhall|whall|tailor)$/]], packOf = k => PACKS.find(q => q[1].test(k))?.[0];
const PIC = {}, picture = k => PIC[k] ||= (() => { const im = Object.assign(new Image(), { alt: '', draggable: false }), n = packOf(k); if (!n) { im.src = `art/at-${k}.webp`; return im; } im.go = pack(n).then(p => { if (!p?.has(k)) { delete PIC[k]; return; } im.src = URL.createObjectURL(new Blob([p.bytes(k)], { type: 'image/webp' })); return im.decode(); }).catch(() => { }).then(() => { im.ok = 1; }); return im; })();
let box = null, t0 = 0, late = 0, trip = 0; // trip: which journey this is. A picture that comes too late for its journey must not be shown any more
const div = (cls, t, tag = 'div') => { const e = document.createElement(tag); if (cls) e.className = cls; if (t) e.textContent = t; return e; };
async function show(mode, at) {
  const my = trip, [k, n, s, h] = where(mode, at), im = picture(k); if (im.go ? !im.ok : !im.complete) await Promise.race([im.go || im.decode().catch(() => { }), wait(im.go ? 900 : 350)]); if (my !== trip) return;
  if (!box) { box = div(); box.id = 'load'; document.body.append(box); }
  const pic = div('ld-pic'), txt = div('ld-txt'); pic.append(im); txt.append(div('', n, 'h2'), div('ld-at', s, 'p'), div('ld-tip', hint(h), 'p')); box.replaceChildren(pic, div('ld-dim'), txt, div('ld-run')); void box.offsetWidth; box.classList.add('on'); t0 = performance.now(); await wait(340);
}
// Going somewhere. A bench or a wheel is a step away and only gets the dark screen, unless it takes a while.
export async function away(mode, at, from) { clearTimeout(late); late = 0; trip++; if (mode !== 'craft' && from !== 'craft') return show(mode, at); late = setTimeout(() => { late = 0; show(mode, at); }, 900); await fade(true); }
export async function arrive() { clearTimeout(late); late = 0; trip++; if (box?.classList.contains('on')) { const d = 1050 - (performance.now() - t0); if (d > 0) await wait(d); box.classList.remove('on'); setTimeout(() => { if (!box.classList.contains('on')) box.replaceChildren(); /* so that nothing goes on moving out of sight */ }, 600); } await fade(false); }
// The pictures that are wanted first, one after the other, once the game is up.
export async function fetchPictures() { for (const k of ['city', 'shop', 'citynight', 'mine0', 'garden', 'tavern', 'mine1', 'mine2', 'auction', 'library', 'museum', 'theatre']) { await wait(400); const im = picture(k); await (im.go || im.decode().catch(() => { })); } }
