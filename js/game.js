import { GAME, LINE } from './title.js';
// Glue: modes, the clock, customers, crafting sessions, the auction, saving and the title screen.
import * as Rp from './repute.js'; import * as Gu from './guilds.js'; import * as Contest from './contest.js';  import * as Lamp9 from './lantern.js'; import * as Tale9 from './glasstale.js';  import * as Big9 from './bigtable.js';    import * as Po9 from './polinks.js'; import * as FG9 from './foodguild.js';   import * as Mach9 from './foodmach.js'; import * as Tl9 from './longtable.js'; import * as Tool9 from './foodtools.js'; import * as Cel9 from './winecellar.js'; import * as Din9 from './dinner.js';   import * as Pf9 from './petfood.js'; import { away, arrive } from './loadscreen.js'; import { V3, PI, RNG, clamp, lerp, damp, smooth, view, input, endInput, releaseLock, keepLock, atEdge, full, quality, QUALITY, setQuality, resize, warm, brew, fit, speed, look as LK } from './core.js'; import { touch } from './touch.js';
import * as Kit from './kit.js'; import * as Mv9 from './moves.js'; import * as Camp from './camp.js'; import * as Still from './still.js'; import * as Beside from './beside.js'; import './waysin.js';  import { rankAny, repOf, knownFor, fire, fmax, opened } from './state.js'; import { gearSig, leftIn, UP, alsoIn, metalsOf, znBag, znHome, znRoom, zincAt, S, start, save as store, load, erase, changed, onChange, earn, cap, used, held, room, upv, bagUsed, unload, itemValue, priceParts, itemName, buyerFor, lure, commission, fits, GEMS, METALS, MK, DESIGNS, alloy, upk, lvOf, shutAt, houseCut, CUTS, tre, reach, fitOf, asked, DEEPV, feeK, feeText, autoCrush, crush, dustFor, dig, asks, GOOD, extra, hardOf, TRIM, PLACES2, forArms, permitCost } from './state.js';
import * as Guild from './guild.js';
import * as Ship from './ship.js';
import { place } from './works.js';
import * as Folk from './folk.js';
import * as Events from './events.js';
import * as Errands from './errands.js';
import { deal as haggle } from './haggle.js';
import { City, PLACES, ground, mv } from './city.js';
import { outNow, opens, untilOpen, shopsShut, KEEPS, salesLeft, nextSale, inDays, saleDay, grandDay } from './hours.js'; import * as Bd from './bidders.js'; import * as SaleUi from './saleui.js';
import { Workshop } from './workshop.js';
import { Mine, LEVELS, under } from './mine.js'; import * as Nether from './nether.js';
import * as Old from './halls.js'; import * as Dv from './delve.js'; import * as Bk from './books.js'; import * as Read9 from './reading.js'; import { heir, mend as mendHeirs } from './heirs.js';
import { stock, open as openFind, leave as leftMine, rel, relicsOf } from './relics.js';
import { Smelt } from './craft_smelt.js';
import { Bench } from './craft_bench.js'; import { Forge } from './craft_forge.js'; import * as Smith from './smithing.js'; import * as Lane from './nextlane.js'; import * as Dn from './dun.js';   import * as Gk from './glasslinks.js'; import * as Stl from './steelbench.js'; import * as Eng from './engine.js'; import * as Works from './works2.js'; import { isArms } from './arms.js'; import * as Clk from './clockwork.js'; import * as Joiner from './joiner.js'; import * as Manor from './manor.js'; import * as Home from './homecoming.js'; import * as Court from './court.js';  import * as Rooms3 from './townrooms.js'; import * as Look from './lookat.js'; import * as Tales from './tales.js'; import * as Cases from './cases.js'; import * as Book2 from './secondbook.js'; import * as Magic from './magic.js'; import * as Abroad from './abroad.js'; import * as Mates from './mates.js'; import * as Grey from './grey.js'; import * as Ward from './warden.js'; import * as Golem from './golemui.js'; import * as Cast from './cast.js'; import * as Sw from './spellwork.js'; import * as Mixes from './mixes.js'; import * as Wedding from './wedding.js'; import * as Family from './family.js'; import * as Pets from './pets.js'; import * as Guards from './guards.js';  import { Clockwork, place as clockAt } from './craft_clock.js';  import { towerSet, going } from './towerroom.js'; import { isClock } from './clocks.js';

import { Auction, makeLots, lotName } from './auction.js';
import { Person, CAST, CROWD, GUESTS, lookOf, prepare, ready, short } from './people.js';
import { meleeSlots, mainSlots, foldFs } from './designs.js'; import { folded } from './metal.js';
import { judge, bestWorst, PRAISE } from './judge.js';
import { gemEnv, clarityGrade, damageText, gemValue, fitCut, kinds } from './gems.js';
import * as Story from './story.js'; import * as Follow from './follow.js';
import * as P from './panels.js';
import * as X from './skills.js'; import * as Gw from './glassworks.js';
import * as Yard from './yard.js'; import * as Xe from './xench.js'; import { QU4 } from './xdata.js'; import * as Herbs from './herbs.js'; import * as En from './enchant.js'; import { Garden, extra as inGarden } from './garden.js'; import { climber } from './thorn.js';  import { Indoors } from './indoors.js'; import { ROOMS } from './rooms.js'; import * as Town from './townlife.js';
import * as Wear from './wear.js'; import { dress, bindDress } from './dress.js'; import * as Staff from './staff.js'; import * as Crew from './staffui.js';

import * as Dev from './devices.js'; import * as Wood from './woodland.js'; import * as Vil from './village.js';
import { sync, flush } from './sync.js'; import * as Field from './fieldbook.js';  import * as Jobs from './postings.js';
import { el, btn, crowns, fmt, hud, toast, placeTitle, fade, modal, panel, close, talk } from './ui.js';
import { sfx, vol, setVol, stopLoops, setArea, areaNow } from './audio.js'; import { ready as voices, any as hasVoices } from './voice.js';
import * as F$farmlinks from './farm.js';
import * as Book from './farmbook.js';
import * as House from './farmhouse.js';
import * as Herd from './herd.js';

import * as FW from './farmwork.js';
import * as HW from './herdwork.js';
import { yard9 } from './farmland.js';

import { spots } from './woodland.js';

import { FIT, PAY9, OFTRADE, FITOF, fair9 } from './state.js';
import { UP as FARM, PRICE as FARMP } from './farmstuff.js';
import { UP as INN, PRICE as INNP } from './tavern.js';
import { UP as BREW, PRICE as BREWP } from './brewstuff.js';
import { UP as POT, CLEAR } from './postuff.js';

import { warm as warm$amberfind } from './folk.js';
import { gain as gain$amberfind, XP as XP$amberfind } from './skills.js';
import { bind, IN, KINDS } from './amber.js';

import * as Mv from './moves.js';
import { FOE } from './beasts.js';
import { ARMS } from './arms.js';
import { fighting } from './wear.js';

import { THREE } from './core.js';
import { extras } from './city.js';
import { Builder } from './world.js';
import * as To from './town.js';
import { W2, rod, inside, lantern, logs, roomMats } from './room.js';
import { crate, sack } from './hearth.js';
import { isHome } from './dwell.js';

import { loop } from './audio.js';
import { need7 } from './spells7.js';
import { aid } from './craft_cook.js';
import { at9 } from './farmland.js';
import * as F$foodmagic from './food.js';
import * as Fm from './farm.js';
import * as Fb from './farmbook.js';
import * as Kt from './kitchen.js';
import * as B from './brew.js';
import * as Bb from './brewbook.js';

import { FOLK } from './folk.js';
import { ASKERS, chain, topic } from './story.js';
import { woozy } from './core.js';
import { XP as XP$brewlinks } from './skills.js';
import * as Bk$brewlinks from './brewbook.js';
import * as W from './brewwork.js';

import { DESIGNS as DESIGNS$filbench } from './designs.js';
import { alloy as alloy$filbench } from './metal.js';
import { FPAT, FIRST, LATER, canFil, drawFil } from './filwork.js';

import { badOf } from './mixes.js';
import { sheet, split, h4, empty, grid, itemCell, pic, note as page } from './panels.js';

import * as Crew$mate from './staff.js';
import * as Kit$mate from './treekit.js';
import { Guard } from './guards.js';
import { golem } from './golemkit.js';
import { reach as reach$mate } from './smith.js';

import { TALK2 } from './folk.js';
import { say, bye } from './story.js';
import { Beast } from './herdkit.js';
import { cart } from './street.js';
import * as F$farmfolk from './farm.js';
import * as L from './livestock.js';
import { folk9 } from './farmbook.js';

import { DESIGNS as DESIGNS$enamel } from './designs.js';
import { alloy as alloy$enamel } from './metal.js';
import { EPAT, EFIRST, ELATER, drawEn } from './enamelwork.js';

import { patch } from './shades.js';
import * as Gc from './glasscolour.js';

import { as9 } from './asyou.js';
import { pay } from './state.js';
import { row, rows } from './panels.js';
import { KEEPN, warm as warm$chapel } from './folk.js';
import { OUT } from './hours.js';
import { soft, say as sayStat } from './wear.js';

import { TRADE, cameAs } from './trades.js';
import { QUEST, PAGES, LETTER, start9, manners, check, go } from './story.js';




import { hooks } from './small.js';
import { warm as warm$opening } from './folk.js';

import { PW, MORE9 } from './plotwords.js';
import { more } from './asyou.js';

import { tintOf } from './glass.js';
import { warm as warm$plot } from './folk.js';

import { extra as extra$plot } from './farmbook.js';

import { TAU, noise3, fbm3, look as look$craft_brass } from './core.js';
import { mat } from './tex.js';
import { M, add, cyl } from './craft_smelt.js';
import { turnedRod } from './room.js';
import { rbox } from './props.js';
import { alloy as alloy$craft_brass } from './metal.js';
import { lathe } from './designs.js';
import { craft as ui } from './ui.js';
import { clockSet } from './clockroom.js';


import { isCrown } from './story.js';

import { warm as warm$starts } from './folk.js';
import * as Tv from './tavern.js';
import * as Wa from './wares.js';
import * as Pot from './potion.js';
import { thirdOpts } from './guilds2.js';

import { light as LO } from './tex.js';
import { MATS, defMat } from './world.js';
import { put, canvas, tex as ctex } from './props.js';
import * as Sr from './street.js';
import * as Gr from './green.js';
import { late, townTrees } from './city.js';
import { guildSheet } from './guildsigns.js';

import { thumb } from './ui.js';
import * as F$herdbook from './farm.js';
import * as FD from './food.js';
import * as W$herdbook from './herdwork.js';
import { cheeses, racks } from './herd.js';
import { nameOf, CROP } from './farmstuff.js';
import { ING } from './foodstuff.js';

import { going as going$foodlinks } from './asyou.js';
import * as THREE$foodlinks from 'three';
import * as F$foodlinks from './food.js';

import * as Ch from './chambers.js';
import * as T9 from './tavern.js';
import * as Lf from './tavernlife.js';
import * as Bk$foodlinks from './tavernbook.js';
import * as Up from './tavernup.js';
import { sheetMore } from './dress.js';
import { opensAt } from './hours.js';
import { XP as XP$foodlinks, gain as gain$foodlinks } from './skills.js';
import { works } from './shore.js';
import * as Room from './room.js';
import { food } from './hearth.js';
import { inside as inside$foodlinks } from './indoors.js';
import { warm as warm$foodlinks } from './folk.js';
import { DISH } from './foodstuff.js';
import { food9 } from './inn.js';
import { camp9 } from './camp.js';
import { speak } from './voice.js';

import { prem9 } from './state.js';
import * as C from './staff.js';
import * as GO from './golem.js';
import { SPOTS, LEAD, use } from './staffui.js';
import { WORKS, kit9 } from './worker.js';
import { LOOK, MOREX } from './golemkit.js';
import { GEMK, NAMES } from './golemui.js';
import { words } from './golemparts.js';

import * as F$foodhands from './farm.js';
import * as Po from './potion.js';
import * as H from './livestock.js';
import { put as prop } from './props.js';

import { today } from './events.js';
import { cx, WY, POND } from './millplan.js';

import { Cold, velvet9 } from './craft_cold.js';
import { std } from './craft_lab.js';
import { itemGroup } from './designs.js';
import { ROOM, flat } from './filwork.js';

import { look as look$craft_facet } from './core.js';
import { GEMS as GEMS$craft_facet, CUTS as CUTS$craft_facet, roughName, colourOf, colourGrade, roughPlanes, polyhedron, planeOf, support, volume, cutFaces, gemMesh, gemEnvI } from './gems.js';
import { Macro, box } from './craft_smelt.js';
import { wheelSize } from './setting.js';

import { has9 } from './state.js';
import { warm as warm$firsts } from './folk.js';
import { gain as gain$firsts, need as step9, level } from './skills.js';

import { canvas as canvas$picnic, tex as tex$picnic } from './indoors.js';
import { grid as grid$picnic } from './props.js';
import { log as log$picnic } from './room.js';
import { warm as warm$picnic, taste, fk, hello } from './folk.js';
import { gain as gain$picnic, XP as XP$picnic } from './skills.js';
import { PICNIC } from './tabletalk.js';
import { homeMore, kids, specOf, stageOf } from './family.js';
import { Laid, YOUNG, dishes, drinks, pourOut, speak9, eat, pours, glow } from './dinner.js';
import * as F$picnic from './food.js';
import * as BB from './brewbook.js';

import { grade } from './craft_bench.js';

import { DRESSING, GLASS } from './dressing.js';
import { Mirror } from './mirror.js';
import { forget, SKIN } from './figure.js';
import { SKILL, BRANCH } from './skills.js';
import { KEYS } from './trades.js';

import { GUILD, rankOf } from './guilds.js';
import { mood, homeOf } from './repute.js';
import { warm as warm$quarrels } from './folk.js';
import { gain as gain$quarrels, XP as XP$quarrels } from './skills.js';

import { shown, GATE, LINK, inBranch, seenIn, bridges, far, sk as sk$tree, spent, points, into, lockOf, open as open$tree, ors, learn, respec, respecCost } from './skills.js';

import { glassIn } from './state.js';
import { warm as warm$glasstales } from './folk.js';
import { gain as gain$glasstales, XP as XP$glasstales } from './skills.js';
import { tw as cityTw } from './tw.js';
import * as Wr from './windowroom.js';
import { WORKS as WORKS$glasstales, land, isLow } from './shore.js';

import { NP } from './city.js';
import { kinds9, prize9 } from './folk.js';
import { XP as XP$foodfolk } from './skills.js';
import { kit as K } from './panels.js';
import * as F$foodfolk from './food.js';

import { look as look$craft_enchant, pad } from './core.js';
import { light as light$craft_enchant } from './tex.js';
import { DESIGNS as DESIGNS$craft_enchant } from './designs.js';
import { FLAME } from './props.js';
import { slabMesh, bowlGeo, bronze, RG } from './table.js';
import { ENCH, EL, elOf, dustOf, takeDust, burn, useReag, signOf, qName, weave, plain, WAKE } from './enchant.js';
import { smoothPath } from './yard.js';
import { bunchGeo, plotGeo, floraMat } from './flora.js';
import { hum } from './audio.js';

import { STORE } from './state.js';
import * as Props from './props.js';

import { flames } from './indoors.js';
import { small as mirror } from './you.js';
import { ROOM9, newWay, big, bigName } from './dwell.js';
import { note } from './panels.js';

import { shine } from './craft_field.js';
import { hump } from './millplan.js';

import { light as light$grand } from './tex.js';
import { armsIn, canGo, oreValue } from './state.js';
import { shell, slabs, boards, beams, inside as inside$grand, W2 as W2$grand, rod as rod$grand, mul, chair, extra9 } from './indoors.js';
import * as Tr from './tavernroom.js';
import { annex } from './townlife.js';
import { door9 } from './store.js';
import { fit9 } from './small.js';
import { shown as shown$grand } from './armoury.js';
import { armsSlot } from './arms.js';
import { goods } from './loadwork.js';
import * as Wb from './waresbook.js';
import * as Ce from './cellars.js';
import * as Pb from './pobook.js';
import * as Wr$grand from './wrights.js';
import { dressAtLid } from './dress.js';

import { light as light$furn9 } from './tex.js';

import * as H$growth from './herbs.js';
import * as Wr$growth from './wrights.js';
import { RID } from './small.js';
import { hook9 } from './store.js';

import { BREW as BREW$foodcrew, STUFF, BOTTLES } from './brewstuff.js';
import * as P$foodcrew from './potion.js';
import { POT as POT$foodcrew, PK as POTK } from './postuff.js';
import * as F$foodcrew from './farm.js';
import { CK, LOT } from './farmstuff.js';
import { damp as damp$foodcrew } from './skills.js';

import { guest9, clocksIn, woodsIn } from './state.js';
import { WORDS } from './learnwords.js';
import { warm as warm$learn } from './folk.js';
import { gain as gain$learn, XP as XP$learn } from './skills.js';
import { fitD } from './small.js';
import * as Joi from './joiner.js';
import * as Gla from './glassworks.js';
import * as Smi from './smithing.js';
import * as Ij from './ironjobs.js';
import { JOINS } from './joins.js';
import { boards as boards$learn, addBoards, WK } from './timber.js';
import { isIron } from './ironware.js';
import { POT as POT$learn } from './postuff.js';
import { objOf } from './poroom.js';
import * as Bw from './brew.js';
import * as Bk$learn from './brewbook.js';
import { BREW as BREW$learn } from './brewstuff.js';
import { cask, hooks as Hall, place9 } from './brewroom.js';
import * as Ib from './tavernbook.js';
import { place9 as seats9 } from './tavernroom.js';
import * as Fo from './food.js';
import * as Wr$learn from './wrights.js';
// ---- learn.js
const $learn = (() => {
// How you learn a trade that isn't yours: somebody notices what you already do, or you ask them yourself. Then a day in their workshop, three small jobs for people in the town, and a small place of your own (small.js).
// S.lr[k] = { st, by, from, d, j, in }. st 1: they would like to see you. 2: the day in the workshop. 3: three small jobs, j is the one you are on. 4: you may rent the small place. 5: you have it. in: you may use their bench

 












 



























let G = null; const lr = k => (S.lr ||= {})[k], st = k => lr(k)?.st || 0, who = k => TRADE[k].who, name = k => CAST[who(k)]?.n || '', first = k => name(k).split(' ')[0], put = (L, k) => { if (!L.includes(k)) L.push(k); };
const bar = (comp, m) => { if (!S.ingots.some(b => !b.ps && b.mass >= m - .05 && Object.keys(comp).every(c => (b.comp[c] || 0) > .3))) S.ingots.push({ comp: { ...comp }, mass: m, q: .7 }); }, plank = (w, n) => { if (WK.reduce((a, k) => a + boards$learn(k), 0) < n) addBoards(w, n, .6, 0); };

// ---------- the people who teach, and what they have you make ----------
const T = {
  wood: { him: 'him', big: 'joinery', spot: 'bench', at: 'the joinery in Hollin End', bench: ['bench', 'lathe'], price: 400, trial: ['wdspoon', 'A wooden spoon'], jobs: [['wdcrate', 'An apple crate for Dorcas Finch'], ['wdboard', 'A bread board for Roz Tarry'], ['wdstool', 'A stool for the lighthouse']],
    met: () => !!Joi.wd().hi, say: () => Joi.TASK[0].say, plan: d => Joi.plan(d), know: d => Joi.learn(d), mat: d => plank(d === 'wdspoon' ? 'birch' : 'pine', Math.max(2, JOINS[d].boards || 1)), offer: () => Joi.offer(), mine: () => woodsIn(S.items),
    own() { S.own.wood = true; for (const d of ['wdspoon', 'wdboard', 'wdcrate', 'wdstool', 'wdmallet']) Joi.learn(d); const w = Joi.wd(); w.q = Math.max(1, w.q || 0); w.jd = 0; addBoards('birch', 4, .6, 0); addBoards('pine', 6, .55, 0); },
    about: 'A bench with a vice, a lathe that you work with your foot, two trestles for sawing logs, a rack for boards, a stove, and a strongbox under the shelf.', n: 'The house with the plane over the door', where: 'in Linden Square' },
  clock: { him: 'her', big: 'clocks', spot: 'bench', at: 'her workshop on Guild Row, next to the clock tower', bench: ['bench'], price: 1200, trial: ['drum', 'Your first clock'], jobs: [['openwatch', 'A watch for Tobit Marl'], ['openwatch', 'A watch for Sister Agathe'], ['drum', 'A clock for the reading room']],
    met: () => !!Clk.clk().hi, say: () => Clk.TASK[0].say, plan: d => Clk.plan(d), know: d => Clk.learn(d), mat: d => { if (Clk.clk().br.n < 2) Clk.addBrass(2 - Clk.clk().br.n, .62); bar({ cu: .65, zn: .35 }, Math.ceil(DESIGNS[d].mass * 1.15)); }, offer: () => Clk.offer(), mine: () => clocksIn(S.items),
    own() { S.own.clocks = true; for (const d of ['drum', 'openwatch']) Clk.learn(d); const c = Clk.clk(); c.q = Math.max(1, c.q || 0); c.zn += 60; Clk.addBrass(5, .62); c.jd = 0; bar({ cu: .65, zn: .35 }, 110); },
    about: 'A bench at the window with a lamp, a small lathe and a cutting engine, rolls for brass, a wall for the clocks that people bring you, a stove, and a strongbox.', n: 'The shop with the clock over the door', where: 'in Linden Square' },
  smith: { him: 'her', big: 'smithy', spot: 'forge', get at() { return !S || cameAs(S) === 'gold' ? 'the smithy next to your workshop' : 'the smithy in Tinker’s Lane'; }, bench: ['forge', 'forge2'], price: 900, trial: ['iwhook', 'A hook for an apron'], jobs: [['iwshoe', 'A shoe for Gudrun’s mare'], ['iwhinge', 'A hinge for the churchyard gate'], ['iwnails', 'A handful of nails for Anselm Birk']], take: 1,
    met: () => !!(Smi.smi().hi0 || Smi.smi().met), say: () => WORDS.smith.say, plan: d => Smi.plan(d), know: d => put(S.iw ||= [], d), mat: d => bar({ fe: 1 }, Math.ceil(DESIGNS[d].mass * 1.15)), offer: () => Smi.offer(), mine: () => S.items.filter(i => isIron(i.design)).concat(armsIn(S.items)),
    own() { S.own.smithy = true; for (const d of ['iwhook', 'iwshoe', 'iwhinge', 'iwnails']) put(S.iw ||= [], d); Smi.smi().q ||= 0; bar({ fe: 1 }, 260); G.dirty = true; },
    about: 'A brick forge with bellows, an anvil on an oak block, a water tub, a grindstone, racks for what you have made, and a strongbox by the wall.', n: 'The house with the anvil over the door', where: 'on the Millstream' },
  glass: { him: 'her', big: 'glassworks', spot: 'lamp', at: 'the shore, near the old glassworks', bench: ['lamp'], price: 1500, trial: ['glbead', 'A glass bead'], jobs: [['glbead', 'A green bead for Nettie'], ['glstripe', 'A striped bead for the Heron'], ['glowl', 'Two eyes for an owl']], take: 1,
    met: () => !!Gla.gl().hi, say: () => Gla.TASK[0].say.slice(0, 2), plan: d => Gla.plan(d), know: d => Gla.learn(d), mat: () => { }, offer: () => Gla.offer(), mine: () => glassIn(S.items),
    own() { S.own.glass = true; for (const d of ['glbead', 'glstripe', 'glowl']) Gla.learn(d); const g = Gla.gl(); g.q = Math.max(1, g.q || 0); g.jd = S.day; },
    about: 'A small furnace with one pot, a bench for the pipe, a table with a flame for beads, a cooling oven, shelves, and a strongbox.', n: 'The house with the glass over the door', where: 'on the Millstream' },
};
// Three of them have no workshop where you could sit down next to them. They teach you in the small place itself, which belongs to them until you take it over (hers)
T.herb = { him: 'her', big: 'sm_herb', hers: 'Bettany’s herb shop', spot: 'mortar', at: 'her flower cart on Market Square', bench: ['mortar', 'flask', 'phial'], price: 600, trial: ['cough', 'Two bottles of cough syrup'], jobs: [['steady', 'Two bottles of steady hands for the playhouse'], ['heal', 'Two bottles of red draught for the infirmary'], ['cough', 'Two bottles of cough syrup for the choir']],
  met: () => true, say: () => WORDS.herb.say, go: () => { if (Pot.po().cur) return false; Pb.book('make', piece('herb')); return true; }, know: d => Pot.learn(d, 1), mat: d => { if (!Pot.po().cur) Pot.kit(d); }, offer: () => Pb.dusty(false),
  thing: d => `two bottles of ${POT$learn[d].n.toLowerCase()}`, fits: (d, q) => Pot.of(d).filter(b => b.q >= q && b.n > 1), hand: b => Pot.draw(b, 2), worth: b => 2 * Pot.worth(b),
  mine: () => (S.po?.b || []).flatMap(b => Array.from({ length: Math.min(6, b.n) }, (_, i) => ({ id: `b${b.id}.${i}`, g9: () => objOf(b) }))),
  own() { Pot.begin(); Pot.kit('cough'); }, about: 'A long bench with a mortar and a flask, a chest with twenty-four small drawers, a shelf for your bottles, a stove, and a strongbox.', n: 'The house with the mortar over the door', where: 'in Linden Square' };
const barrel = c => { const b = new Builder(), g = new THREE.Group(); cask(b, 0, 0, 0, .29, .74, c); b.build(g, {}); return g; };
T.brew = { him: 'him', big: 'sm_brew', hers: 'Hamish’s brewhouse', what: 'A small brewhouse', spot: 'kettle', at: 'his cooperage on the Millstream', bench: ['kettle', 'mash', 'mix', 'tun:0', 'book'], price: 800, trial: ['ale', 'Your first barrel of small ale'], jobs: [['lemon', 'A barrel of lemonade for the harbour children'], ['ale', 'A barrel of small ale for the old mill'], ['palea', 'A barrel of pale ale for the boatyard']],
  met: () => !!S.wr?.cooper, say: () => WORDS.brew.say, go: id => { const b = Bw.bw(); if (b.cur || b.t.length || id === 'book') return false; Bk$learn.book('brew', piece('brew')); return true; }, know: d => Bw.learn(d, 1), mat: d => Bw.kit(d), offer: () => Bk$learn.forSale(),
  thing: d => `a barrel of ${BREW$learn[d].n.toLowerCase()}`, fits: (d, q) => (S.bw?.c || []).filter(c => c.k === d && c.q >= q && c.n > 0), hand: () => { S.bw.c = []; S.bw.t = []; }, /* he keeps the rest of the brew, the malt was his */ worth: c => Bw.MUGS * Bw.worth(c.k, c.q, c.r),
  wait: d => { const t = (S.bw?.t || []).find(t => t.k === d); return t ? Bw.ready(t) ? `${BREW$learn[d].n} is ready in Hamish’s tun. Fill it into barrels.` : `${BREW$learn[d].n} is working in Hamish’s tun. It needs about ${Math.max(1, Math.round(Bw.leftH(t)))} more hours.` : ''; },
  mine: () => (S.bw?.c || []).flatMap(c => Array.from({ length: c.n }, (_, i) => ({ id: `c${c.id}.${i}`, g9: () => barrel([.55 - .04 * (i % 3), .37, .23]) }))), keep: () => Bk$learn.book('cellar'),
  own() { Bw.begin(); }, about: 'A copper, a mash tun, one tun to let it work in, a tub for lemonade, a rack for six barrels, and a strongbox.', n: 'The house with the tankard over the door', where: 'on the Millstream' };
const BOWLS = { vegsoup: 'three bowls of vegetable soup', pancake: 'three plates of pancakes', guests5: 'five guests', guests10: 'ten guests' };
T.inn = { him: 'her', big: 'sm_inn', hers: 'Roz’s cookshop', what: 'A small cookshop', spot: 'cook', at: 'the Drowned Lantern', bench: ['cook', 'board', 'hobs', 'tap', 'coldbox', 'sink', 'hatch', 'bin', 'tab'], price: 900, trial: ['vegsoup', 'Your first pot of soup'], jobs: [['guests5', 'Five guests at Roz’s two tables'], ['pancake', 'Pancakes for the crew of the night boat'], ['guests10', 'Ten guests without any help']],
  met: () => true, say: () => WORDS.inn.say, go: id => { Ib.use(id); return true; }, know: () => { }, mat: d => Tv.kit(d), offer: () => Ib.forSale(), thing: d => BOWLS[d],
  fits: (d, q) => { if (Tv.party(d)) return Tv.served() >= Tv.party(d) ? [{ g: 1 }] : []; const L = (S.inn?.c || []).filter(c => c.r === d && c.q >= q && !c.nm); return L.reduce((a, c) => a + c.n, 0) >= 3 ? [{ r: d }] : []; }, hand: it => { const q = Tv.inn(); if (it.g) q.gj = 0; else q.c = q.c.filter(c => c.r !== it.r); }, worth: it => it.g ? 3 * Tv.priceOf('vegsoup') : 3 * Tv.priceOf(it.r),
  tell: (d, ok) => !Tv.party(d) ? null : ok ? 'Tell Roz how it went.' : `Look after ${BOWLS[d]} in Roz’s cookshop. ${Tv.served() || 'None'} so far. People come in between eleven in the morning and eleven at night.`,
  mine: () => [], own() { Tv.begin(); }, about: 'Two tables, two stools at the counter, a range with two rings, two casks, a sink and a strongbox.', n: 'The house with the bed over the door', where: 'in Linden Square' };
const LAND = { potato: 'a strip of potatoes', lettuce: 'a strip of lettuce', carrot: 'a strip of carrots', wheat: 'two strips of wheat' }, MANY = { potato: 'potatoes', lettuce: 'lettuce', carrot: 'carrots', wheat: 'wheat' };
T.farm = { him: 'her', big: 'sm_farm', hers: 'Gudrun’s store', what: 'Four strips of land, and a store', spot: 'cart', at: 'Grice and Thwaite, on Market Square', bench: ['cart'], price: 500, trial: ['potato', 'A strip of potatoes'], jobs: [['lettuce', 'Lettuce for the Drowned Lantern'], ['carrot', 'Carrots for the infirmary'], ['wheat', 'Two strips of wheat before the rain']],
  met: () => true, say: () => WORDS.farm.say, start: () => G.toFarm('cart'), go: () => { G.toFarm('cart'); return true; }, know: () => { }, mat: d => { Fm.kit(d); if (G.mode === 'farm') for (const e of G.cur.beds || []) G.cur.show(e); }, offer: () => P.note('The last farm', ['The board at the gate says what the whole farm costs. The barn, the house and the other fields go with it, and your four strips stay yours.']), thing: d => LAND[d],
  fits: (d, q) => { const L = (S.fm?.in9 || []).filter(h => h.k === d && h.q >= q); return L.length >= (d === 'wheat' ? 2 : 1) ? [L[0]] : []; }, hand: it => { const f = Fm.fm(); f.st = {}; f.in9 = []; if (st('farm') === 2) Fo.add(Fo.home(), 'potato', 12, .75); }, worth: it => it.n * Fm.worth(it.k, it.q) * .4,
  tell: (d, ok) => { if (ok) return `Tell Gudrun Thwaite that ${LAND[d]} ${d === 'wheat' ? 'are' : 'is'} in.`; const q = S.fm?.f?.[{ potato: 0, lettuce: 0, carrot: 1 }[d] ?? (S.fm?.f?.[2]?.k === 'wheat' ? 2 : 3)], t = q && Fm.task(q); return `${{ clear: 'Cut down the brambles', plough: 'Plough the empty strip', sow: `Sow the ${MANY[d]}`, water: `Water the ${MANY[d]}`, weed: `Weed the ${MANY[d]}`, reap: `Bring in ${LAND[d]}` }[t] || `Bring in ${LAND[d]}`}. Gudrun’s land is behind the gate of the old Larkin farm. The cart at the back of her store in Linden Square takes you there.`; },
  wait: d => { const q = (S.fm?.f || []).find(q => q?.k === d); return q && q.g < 1 && !Fm.task(q) ? `The ${MANY[d]} ${d === 'carrot' || d === 'potato' ? 'are' : 'is'} growing. It takes about ${Math.max(1, Math.round(Fm.left(q)))} more hours.` : ''; },
  mine: () => [], own() { Fm.begin(); }, about: 'Four strips just behind the gate of the Larkin farm, a cart that goes there and back, a store with a rack for crates, a chest of seeds, and a strongbox.', n: 'The house with the wheat over the door', where: 'in Linden Square' };
const DOWN = { first: 'what you’ve found', piece: 'the old piece', deep: 'the second floor', door: 'the third floor' };
T.delve = { him: 'her', big: 'sm_delve', hers: 'Philippa’s lantern house', what: 'A house with a shaft in the floor', spot: 'hatch', at: 'the museum', bench: ['hatch', 'arms', 'maps'], price: 700, trial: ['first', 'The first cellar'], jobs: [['piece', 'Something old and broken'], ['deep', 'The second floor'], ['door', 'The third floor']],
  met: () => true, say: () => WORDS.delve.say, go: id => { Ce.use(id); return true; }, know: () => { }, mat: d => Ce.kit(d), offer: null, thing: d => DOWN[d],
  fits: d => Ce.did(d) ? [{ d }] : [], hand: it => { S.dl9.pay = it.d === 'piece' ? Ce.give() : 0; }, worth: it => it.d === 'piece' ? 60 + (S.dl9.pay || Ce.quote()) : { deep: 110, door: 200 }[it.d] || 0,
  tell: (d, ok) => ok ? d === 'piece' ? 'Bring Philippa the old piece that you’ve found.' : 'Tell Philippa how it went.' : { first: 'Climb down the shaft in Philippa’s lantern house, look around on the first floor, and come back up on your own feet with something in your purse.', piece: 'Find something old and broken in the cellars. It lies in chests and in cupboards.', deep: 'Go down to the second floor of the old cellars, and come back up on your own feet.', door: 'Go down to the third floor of the old cellars, and come back up on your own feet.' }[d],
  mine: () => [], own() { Ce.begin(); }, about: 'A shaft with a winch, a rack for what you take with you, a table for maps and old things, a bed, and a strongbox.', n: 'The house with the lantern over the door', where: 'on the Millstream' };
const DEALS = { load: 'a cart for Sarn', salt: 'eight sacks of salt', trip: 'a cart to another harbour', gain: 'forty crowns' };
T.trade = { him: 'him', big: 'sm_trade', hers: 'Gaunt’s lock-up', what: 'A lock-up with a cart', spot: 'cart', at: 'the auction house', bench: ['cart', 'prices', 'goods', 'wish'], price: 1000, trial: ['load', 'A cart for Sarn'], jobs: [['salt', 'Eight sacks of salt'], ['trip', 'A cart to another harbour'], ['gain', 'Forty crowns out of two hundred']],
  met: () => true, say: () => WORDS.trade.say, go: id => { Wb.use(id); return true; }, know: () => { }, mat: d => Wa.kit(d), offer: null, thing: d => DEALS[d],
  fits: d => { const m = S.mw || {}; return ({ load: (m.tr || 0) > .44, salt: (m.sold9 || 0) >= 8 || Wa.gained() > 24, trip: !!m.last && m.les === 'trip', gain: Wa.gained() >= 40 })[d] ? [{ d }] : []; }, hand: it => { const m = Wa.mw(); if (it.d === 'gain') { S.money = Math.max(0, S.money - Math.min(200, S.money)); m.ln = 0; } m.tr = 0; }, worth: it => ({ salt: 40, trip: 60, gain: 120 })[it.d] || 0,
  tell: (d, ok) => ok ? 'Tell Lucian Gaunt how it went.' : { load: 'Load the cart that stands in Gaunt’s lock-up in Linden Square, so that nothing breaks and it doesn’t lean over.', salt: `Sell the eight sacks of salt from Gaunt’s lock-up in Linden Square to people who need some. ${S.mw?.sold9 || 'None'} so far.`, trip: S.mw?.go?.length ? `The cart is on its way to ${Wa.kin(S.mw.go[0].to)}. It will be back in about ${Math.max(1, Math.round(S.mw.go[0].t - Wa.now()))} hours.` : `Send what’s in Gaunt’s lock-up to a harbour where they’re short of it, ${Wa.kin(Wa.HARB[1])} for example.`, gain: `Buy cheap and sell dear with Gaunt’s two hundred crowns, until you’ve made forty. So far it’s ${Math.max(0, Wa.gained())}.` }[d],
  mine: () => [], own() { Wa.begin(); }, about: 'A rack for twenty-four pieces, a book with the prices of the day, a pair of scales, a cart with a carter, and a strongbox.', n: 'The house with the scales over the door', where: 'in Linden Square' };
const LIST = Object.keys(T), BY = Object.fromEntries(LIST.map(k => [who(k), k])), BIG = Object.fromEntries(LIST.map(k => [T[k].big, k]));
const step = k => st(k) === 2 ? T[k].trial : st(k) === 3 ? T[k].jobs[Math.min(2, lr(k).j || 0)] : null, piece = k => step(k)?.[0], bareq = k => st(k) === 2 ? .445 : .395, fits = k => T[k].fits ? piece(k) ? T[k].fits(piece(k), bareq(k)) : [] : S.items.filter(i => i.design === piece(k) && i.q >= bareq(k) && !i.l9).sort((x, y) => priceParts(x).total - priceParts(y).total), thing = (d, k) => T[k].thing ? T[k].thing(d) : DESIGNS[d].name.toLowerCase(), hand = (k, it) => T[k].hand ? T[k].hand(it) : G.take(it), worth = (k, it) => (T[k].worth ? T[k].worth(it) : priceParts(it).total) || 0;

// ---------- how it begins ----------
const HAVE = { gold: () => !!S.own.bench && S.stat.made > 3, mine: () => cameAs(S) === 'mine', delve: () => !!S.gu?.delve?.st || cameAs(S) === 'delve', trade: () => cameAs(S) === 'trade' || (S.gu?.trade?.r || 0) > 1 }, have = k => HAVE[k] ? HAVE[k]() : has9(k) || cameAs(S) === k;
// What they have noticed about you: the trade that you came with, and then the others in turn, so that two teachers don't both talk about the same thing
const seen = k => { const n = q => Object.values(S.lr || {}).filter(l => l.from === q).length; return [...new Set([cameAs(S), ...KEYS])].filter(q => q !== k && WORDS[k].see[q] && have(q)).sort((a, b) => n(a) - n(b))[0] || null; };
const ORDER = {
  gold: 'clock glass trade smith wood delve inn herb brew farm', mine: 'smith delve wood glass trade clock inn herb brew farm', clock: 'smith glass trade wood herb inn brew delve farm', smith: 'wood delve clock glass trade inn brew herb farm', wood: 'smith farm clock glass trade inn brew herb delve', glass: 'clock herb brew trade smith wood inn delve farm',
  herb: 'glass farm brew inn trade wood smith clock delve', trade: 'wood glass inn clock smith brew farm herb delve', brew: 'inn farm wood herb glass trade smith clock delve', inn: 'farm brew herb trade wood glass smith clock delve', farm: 'inn brew herb wood smith trade glass clock delve', delve: 'smith trade herb glass clock wood inn brew farm',
};
const fresh = q => S.day - q.d <= 5;
function morning(L) {
  Wa.morning(L); const A = Object.values(S.lr ||= {}); if (S.day < 3 || A.some(q => q.st === 2 || q.st === 3 || q.st === 1 && fresh(q)) || S.day - (S.lrd || 0) < 3 || (S.stat.made || 0) < 4 + 9 * A.length && S.day - (S.lrd || 0) < 6) return;
  const k = [...new Set([...ORDER[cameAs(S)].split(' '), ...LIST])].find(q => T[q] && !has9(q) && !st(q)), f = k && seen(k); if (!f) return; S.lrd = S.day; S.lr[k] = { st: 1, by: 'seen', from: f, d: S.day }; L.push(`There was a note under your door. “${WORDS[k].note}”`); changed('own');
}
// Whoever keeps buying what a trade makes is sooner or later asked why
const need = k => { if (!T[k]?.met() || !WORDS[k]?.need || has9(k) || st(k)) return; const N = S.lrn ||= {}; if (N[k + 'd'] === S.day) return; N[k + 'd'] = S.day; N[k] = (N[k] || 0) + 1; if (N[k] >= 3) { S.lr[k] = { st: 1, by: 'need', d: S.day }; changed('own'); } };

function invite(k) {
  const W = WORDS[k], l = lr(k), p = who(k), L = l?.by === 'seen' && l.from ? [W.see[l.from], ...W.ask.slice(1)] : l?.by === 'need' ? [W.need, ...W.ask.slice(1)] : [...W.ask]; if (l) l.told = 1; const last = L.pop(), ask = () => say(p, last, [{ t: 'Start right away', fn: () => begin(k) }, { t: 'Say that you will come back another day', fn: () => { G.close(); (S.lr[k] ||= { st: 1, by: 'asked', d: S.day }).told = 1; G.save(); } }]);
  L.length ? chain(p, L, ask, 1) : ask();
}
const give = k => { const d = piece(k); T[k].know(d); T[k].mat(d); changed('stock'); };
function begin(k) {
  const l = S.lr[k] = { ...(lr(k) || { by: 'asked' }), st: 2, d: S.day, in: 1, told: 1 }; give(k); sfx('quest'); changed('own'); (S.log ||= []).push(`Day ${S.day}. ${name(k)} let you use ${T[k].him === 'him' ? 'his' : 'her'} ${useOf(k)} for the first time.`); void l;
  chain(who(k), WORDS[k].go, () => { G.save(); if (T[k].start) T[k].start(); else if (G.cur?.def?.id !== T[k].big) G.toRoom(T[k].big, T[k].spot); });
}
// ---------- showing what you have made ----------
function shown(k, it) {
  const l = lr(k), W = WORDS[k], p = who(k); if (l.st === 2) return chain(p, T[k].say(), () => {
    if (T[k].take || T[k].hand) hand(k, it); else it.l9 = 1; /* the first one is yours to keep */ l.st = 3; l.j = 0; warm$learn(p, 8); gain$learn(XP$learn.favour); sfx('quest'); if (W.got) toast(W.got, 'good', 8000); if (k === 'wood') { Joi.learn('wdstool'); Joi.learn('wdmallet'); Joi.wd().q = Math.max(1, Joi.wd().q || 0); } if (k === 'clock') { Clk.learn('openwatch'); Clk.clk().q = Math.max(1, Clk.clk().q || 0); } if (k === 'glass') Gla.gl().q = Math.max(1, Gla.gl().q || 0); changed('own'); G.save(); job(k); }, 1);
  const pay = Math.max(20 + 5 * l.j, Math.round(worth(k, it) * .9)); chain(p, [W.jobs[l.j].b], () => {
    hand(k, it); earn(pay); toast(`${first(k)} gives you ${crowns(pay)}.`, 'good', 6000); warm$learn(p, 6); gain$learn(XP$learn.favour); sfx('coin'); l.j++; if (l.j < 3) { changed('own'); G.save(); return job(k); }
    l.st = 4; changed('own'); G.save(); chain(p, W.own, () => { sfx('quest'); toast(`${T[k].n} ${T[k].where} is to let. You can go on using ${first(k)}’s ${useOf(k)} until then.`, 'good', 9000); G.save(); }); }, 1);
}
// What they let you use, and what they give you for a job. Not everybody has a bench
const USE = { trade: 'lock-up', delve: 'lantern house', inn: 'kitchen', farm: 'land', brew: 'copper', smith: 'forge' }, useOf = k => USE[k] || 'bench';
const GIVE = { trade: 'You have the cart and some goods to begin with.', delve: 'There are two salves on the shelf for you.', farm: 'You have the seed and everything you need for it.' };
const job = k => { give(k); chain(who(k), WORDS[k].jobs[lr(k).j].a, () => { toast(`${step(k)[1]}. ${GIVE[k] || `You have ${T[k].fits ? 'the recipe' : 'the pattern'} and everything you need for it.`}`, 'good', 7000); G.save(); }); };
const show = k => { const L = fits(k); L.length > 1 && !T[k].fits ? G.choose('Which one?', L, it => shown(k, it)) : shown(k, L[0]); };
function options(k) {
  if (prem9(k)) return []; const s = st(k), W = WORDS[k], him = T[k].him, p = who(k); if (S.sm?.[k]) return !T[k].offer ? [] : [{ t: 'Ask about the big workshop', note: `What it would cost to work here with ${him}`, fn: () => { G.close(); T[k].offer(); } }]; if (has9(k)) return [];
  if (s < 2) return [{ t: W.q, note: 'A day in the workshop. It costs nothing', fn: () => invite(k) }];
  if (s === 4 && T[k].hers) return [{ t: 'Say that you would like to take it over', note: `${crowns(T[k].price)} for the key`, fn: () => { G.close(); rent(k); } }];
  if (s === 4) return [{ t: 'Ask about the small house again', note: `${crowns(T[k].price)} for the key`, fn: () => chain(p, [W.own[1]], () => G.story.talkTo(p)) }];
  const L = fits(k), d = piece(k); return [L.length ? { t: T[k].tell?.(d, 1) ? `Tell ${him} how it went` : `${T[k].fits ? 'Give' : 'Show'} ${him} the ${thing(d, k).replace(/^an? /, '')}`, note: step(k)[1], fn: () => show(k) } : { t: s === 2 ? 'Ask how it’s done again' : 'Ask about the job again', note: step(k)[1], fn: () => { give(k); chain(p, s === 2 ? [W.how] : W.jobs[lr(k).j].a, () => { }); } }];
}
const active = () => LIST.flatMap(k => {
  const l = lr(k), s = l?.st || 0, B = T[k], p = who(k), n = name(k); if (!s || s === 5 || has9(k)) return []; if (s === 1) return l.by === 'asked' || !fresh(l) ? [] : [{ t: l.by === 'need' ? 'Something about your shopping' : 'A note under the door', s: `${n} would like to talk to you. You will find ${B.him} at ${B.at}.`, at: p }];
  if (s === 4) return [{ t: 'A small place of your own', s: B.hers ? `You can take over ${B.hers} for ${crowns(B.price)}.` : `${B.n} ${B.where} is to let for ${crowns(B.price)}.`, at: B.hers ? p : RID(k) }]; const where = B.hers ? `in ${B.hers}` : `at ${first(k)}’s bench`; const d = piece(k), ok = fits(k).length, wait = !ok && B.wait?.(d); return [wait ? { t: s === 2 ? `A day with ${n}` : `Three small jobs, ${l.j + 1} of 3`, s: wait, at: RID(k) } : { t: s === 2 ? `A day with ${n}` : `Three small jobs, ${l.j + 1} of 3`, s: B.tell?.(d, !!ok) || (ok ? `${B.fits ? 'Give' : 'Show'} ${n} the ${thing(d, k).replace(/^an? /, '')}.` : s === 2 ? `Make this ${where}: ${thing(d, k)}, judged 45 or better. Then show it to ${B.him}.` : `${step(k)[1]}. Make this ${where}: ${thing(d, k)}, judged 40 or better.`), at: B.hers && !ok ? RID(k) : p }];
});
const wantsYou = p => { const k = BY[p]; return !!k && !has9(k) && (st(k) === 1 && fresh(lr(k)) && lr(k).by !== 'asked' && !lr(k).told || st(k) > 1 && st(k) < 4 && fits(k).length > 0); };

// ---------- in the workshop of the person who teaches you: the bench is yours for now, the rest isn't ----------
let through = 0; const THEIRS = ['tools', 'gtools', 'patterns', 'jobs', 'slate', 'rack', 'saw', 'shelf', 'brass', 'pot', 'oven', 'mix', 'colour', 'stand', 'stand1', 'stand2', 'engine', 'box', 'keep', 'jars', 'notes', 'crates', 'seeds'];
function room(id, I, go) {
  const k = BIG[I?.def?.id]; if (through || !k || !guest9(k) || prem9(k) || id === 'out' || id === 'city' || id.startsWith('npc:')) return false; if (T[k].go && T[k].bench.includes(id.startsWith('tab:') ? 'tab' : id) && piece(k)) return T[k].go(id); if (T[k].bench.includes(id) && piece(k)) { if (!T[k].fits && !DESIGNS[piece(k)]) return false; T[k].plan(piece(k)); return true; } if (T[k].bench.includes(id)) return false;
  if (THEIRS.includes(id)) { toast(['tools', 'gtools', 'patterns'].includes(id) ? `That belongs to ${name(k)}. You can buy tools and patterns when you have a place of your own.` : `That belongs to ${name(k)}. The ${{ forge: 'forge', lamp: 'small flame', kettle: 'copper', hatch: 'kitchen', cart: 'cart' }[T[k].spot] || 'bench'} is free for you.`, '', 4500); return true; }
  if (T[k].hers) return false; const l = lr(k); through = 1; l.in = 0; try { go(); } finally { l.in = 1; through = 0; } return true;
}

// ---------- the small place ----------
const cost = k => T[k].price;
function rent(k) { const B = T[k]; P.sheet(B.hers || 'To let', `${B.n} ${B.where}`, () => [el('p', 'note', B.hers ? WORDS[k].key : 'There’s a slip of paper behind the glass, in square handwriting: “Dry, warm, and the roof is new. Put the money in the box and take the key from the hook. No subletting and no goats. G. Plumb.”'), P.rows(P.row(B.what || 'A small workshop', B.about, null, P.buy(cost(k), () => take(k), { t: `Take the key, ${cost(k).toLocaleString('en-US')}` }))), el('p', 'note', 'You pay once. Your money and everything in your stores is there for you as well, wherever you work.')], { size: 'mid' }); }
// The first people come on the very day that you open
const OPEN = { wood: () => Joi.refill(), clock: () => Clk.refill(), smith: () => Ij.refill(), glass: () => Gla.refill(), herb: () => Pot.first9(), brew: () => Bw.first9(), farm: () => Fm.first9() };
function take(k) { (S.sm ||= {})[k] = 1; T[k].own(); OPEN[k]?.(); const l = S.lr[k]; l.st = 5; l.in = 0; l.d = S.day; gain$learn(XP$learn.rank); sfx('done'); changed('own'); changed('stock'); close(true); (S.log ||= []).push(`Day ${S.day}. You rented ${B9(k)}.`); toast('The key is a bit stiff, but it turns.', 'good', 5000); G.city?.refresh?.(); G.save(); if (G.cur?.def?.id !== RID(k)) G.toRoom(RID(k)); }
// Whoever came to Caldmere with this trade has the small place from the first day on (starts.js)
function given(k) { (S.sm ||= {})[k] = 1; T[k].own(); OPEN[k]?.(); (S.lr ||= {})[k] = { st: 5, by: 'self', d: S.day, j: 3, in: 0 }; }
const RID9 = RID, fits9 = (k, d, q = .3) => T[k].fits ? T[k].fits(d, q) : S.items.filter(i => i.design === d && i.q >= q && !i.l9), hand9 = (k, it) => T[k].hand ? T[k].hand(it) : G.take(it);
const B9 = k => T[k].n[0].toLowerCase() + T[k].n.slice(1) + ' ' + T[k].where;
hooks.name = k => S.sm?.[k] || isHome(k) ? `Go into your ${{ wood: 'woodworking shop', clock: 'clock shop', smith: 'forge', glass: 'glass house', herb: 'herb shop', brew: 'small brewhouse', inn: 'cookshop', farm: 'farm store', trade: 'lock-up', delve: 'lantern house' }[k] || 'workshop'}` : T[k].hers && !prem9(k) ? guest9(k) ? `Go into ${T[k].hers}` : `${T[k].hers}. Look in at the window` : st(k) === 4 ? 'To let. Have a look at it' : 'Look in at the window';
hooks.taught = k => guest9(k) && !has9(k);
hooks.door = k => { if (S.sm?.[k] || isHome(k) || T[k].hers && guest9(k) && !has9(k)) return false; if (T[k].hers && !prem9(k)) { P.note(T[k].hers, WORDS[k].window); return true; } if (st(k) === 4) { rent(k); return true; } prem9(k) ? P.note(T[k].n, ['Somebody else works in here now. You can see a jacket on the hook and half a sandwich on the bench.', 'They wave at you through the window.']) : P.note(T[k].n, ['The room behind the window is empty. It has been swept, and there’s a key on a hook next to the door.', `There’s a card in the window. “To let, but only to somebody who has learned the trade. G. Plumb.” Somebody has written underneath it: “Then learn it! Ask ${name(k)}, at ${T[k].at.replace(/^her /, 'the ')}.”`]); return true; };
const small = { wood: s => Joi.use(s), clock: s => Clk.use(s), smith: s => Smi.use(s), glass: s => Gla.use(s), herb: s => Pb.use(s, G.cur), brew: s => Bk$learn.use(s, G.cur), inn: s => Ib.use(s), farm: s => Fb.store9(s), trade: s => Wb.use(s), delve: s => Ce.use(s) };
for (const k of LIST) { hooks.mine[k] = () => T[k].mine(); hooks.use[k] = s => s === 'slate' && k === 'smith' ? Ij.slate() : s === 'slate' && k === 'herb' ? Pb.book('orders') : s === 'box' ? strongbox(k) : s === 'keep' ? T[k].keep ? T[k].keep() : keep(k) : small[k](s); }
hooks.enter.farm = hooks.tick.farm = I => Fb.stock9(I); hooks.enter.delve = hooks.tick.delve = I => { fitD(I); if (I.sw9) I.sw9.visible = !S.q.f.sw9; }; hooks.enter.trade = I => { Wa.tick(); fit9(I); Wb.stock9(I); }; hooks.tick.trade = I => { fit9(I); Wb.stock9(I); };
hooks.enter.inn = I => { seats9(1); Lf.start(I); }; hooks.tick.inn = (I, dt) => I.life?.tick(dt); hooks.leave.inn = I => { I.life?.leave(); I.life = null; };
hooks.enter.brew = (I, f) => { place9(1); Hall.enter?.(I, f); }; hooks.tick.brew = (I, dt) => Hall.tick?.(I, dt); hooks.leave.brew = I => Hall.leave?.(I);
T.herb.keep = () => Pb.book('bottles'); hooks.enter.herb = I => Pb.enter(I); hooks.leave.herb = I => Pb.leave(I);
function keep(k) { P.sheet('What you have made here', () => { const n = T[k].mine().length; return n ? `${n} ${n === 1 ? 'piece' : 'pieces'} on the shelves` : 'The shelves are still empty'; }, () => { const L = T[k].mine(); return [L.length ? P.grid(...L.map(i => P.itemCell(i, () => P.item(i, () => keep(k))))) : P.empty('Whatever you make here stands on these shelves until you sell it or put it out at your stall.')]; }, { size: 'mid' }); }
function strongbox(k) { const M = S.ingots.reduce((a, b) => a + b.mass, 0), ore = Object.values(S.ore).reduce((a, b) => a + (+b || 0), 0), bd = WK.reduce((a, w) => a + boards$learn(w), 0); P.sheet('The strongbox', `${crowns(Math.floor(S.money))}`, () => [P.rows(P.row('Metal', `${S.ingots.length} ${S.ingots.length === 1 ? 'bar' : 'bars'}, ${Math.round(M)} grams. ${Math.round(ore)} grams of ore`), P.row('Stones', `${S.stones.length} cut, ${S.rough.length} rough`), bd ? P.row('Wood', `${bd} ${bd === 1 ? 'board' : 'boards'}`) : null, P.row('Finished pieces', `${S.items.length}`)), el('p', 'note', 'A runner from the Counting House carries it back and forth, so you always have the same money and the same stores in each of your workshops.'), el('div', 'acts', btn('Look at what you have made', () => { close(true); keep(k); }), btn('Close', () => close()))], { size: 'small' }); }

function bind(g) {
  G = g; Ij.bind(g); Ce.bind(g); Wb.bind(g); setInterval(() => { if (S?.mw?.go?.length && !g.cur?.play) Wa.tick(); }, 4000); ASKERS.push(p => BY[p] ? options(BY[p]) : []); manners.push(p => { if (p === 'philippa') need('delve'); if (p === 'henrike') need('clock'); const k = BY[p], l = k && lr(k); if (!l || l.st !== 1 || l.told || l.by === 'asked' || has9(k) || !T[k].met()) return false; invite(k); return true; });
  Wr$learn.lets.push(() => LIST.filter(k => st(k) === 4 && !T[k].hers && !S.sm?.[k]).map(k => P.row(T[k].n, `${T[k].where[0].toUpperCase() + T[k].where.slice(1)}. ${T[k].about}`, crowns(cost(k)), btn('Look at the contract', () => { close(true); rent(k); }, { pri: 1 }))));
  g.lessons = cards; g.needs = need; Bw.hooks.need = need; Pot.hooks.need = need; Fo.hooks.need = need;
}
// The board in the Commons Hall: whoever would like to teach somebody
function cards() { G.saw9?.('board'); const L = LIST.filter(k => !has9(k) && st(k) < 2); P.sheet('Somebody to learn from', 'Cards from people who would like to show you what they do', () => [L.length ? P.rows(...L.map(k => P.row(TRADE[k].n, `“${WORDS[k].card}”`, null, btn('Take the card', () => { close(true); S.lr[k] = { ...(lr(k) || {}), st: 1, by: 'board', d: S.day }; sfx('page'); changed('own'); toast(`${name(k)} is waiting for somebody at ${T[k].at}.`, 'good', 7000); G.save(); }, { pri: 1 })))) : P.empty('There are no cards on this side of the board at the moment.'), el('div', 'acts', btn('Close', () => close()))], { size: 'mid' }); }
void alloy; void lvOf;
return { BIG, BY, LIST, morning, need, active, wantsYou, room, given, RID9, fits9, hand9, bind, cards };
})();
const { RID9 } = $learn;
const { fits9, hand9 } = $learn;
const { given } = $learn;
const Learn9 = $learn;

// ---- openwords.js
const $openwords = (() => {
// The words of the first morning, one sheet for each trade except the goldsmith, whose letter is in story.js. The rules are in opening.js.
// letter: how you got here (paper, nobody reads it out). where: the first goal on the screen. meet: what the person says who is waiting for you. rooms: what you see when you go into your rooms for the first time.
// thing: [name, what you read when you look at it], the thing over your desk that your own story begins with. owe: [title, what the money is for, what you say to Hesper, what she says when it's paid].
const OW = {
  mine: {
    letter: ['I’m the foreman at the Old Adit in Caldmere. You don’t know me, but I worked next to your father for eleven years, and nobody knew the rock better than he did.',
      'His claim is still in the company’s book, in his name. Now they’ve sent me a letter about it. If nobody from the family is working it by spring, they’ll cross it out and sell it.',
      'There’s a hut that goes with it, in the yard, next to the winding tower. It isn’t much, but the bed’s dry and the stove draws. If you want it, come. I’ll be at the gate.', 'Bram Tolliver'],
    where: ['Bram Tolliver', 'Bram Tolliver is waiting for you by the mine. He wrote the letter. Go and talk to him.'],
    meet: ['There you are! I’d have known you anywhere. You walk like him.', 'That’s the hut, over there. It was his, and now it’s yours, as long as you work the claim. I’ve lit the fire for you.', 'The company wants to see ore with your name on it. So go in and put your things down first. After that, go up into the Old Adit and bring something back. And if you hear the timbers creak, that’s normal.'],
    rooms: ['One room, a bed, a table, and a fire that somebody has lit for you. It smells of smoke and wet stone.', 'Your father’s pick is hanging on the wall over the desk. The handle is worn thin in two places, and when you take hold of it, your hands are exactly there.'],
    thing: ['Your father’s pick', ['The handle is worn thin in two places. Somebody has cut small notches into it, in rows of five, all the way down to the iron.', 'There are a hundred and eleven of them. The last row isn’t finished.']],
    owe: ['Your father’s claim', 'The company wants money for the years when nobody worked your claim', 'Pay the fee for the claim', 'Then the claim is in your name now. I knew your father’s signature. He pressed so hard that you could read it on the next three pages.'],
    ask: ['I saw you coming down from the mine last night. You’ve got your lamp on your cap, and I’ve got mine on a pole.', 'I had a wedding ring once, plain silver. I sold it to buy flour in the Hunger Winter. My Annis said she didn’t mind, but I know she did.', 'They’d make me a new one at the Guild Hall, if I bring the silver myself. Would you melt me a small bar? It doesn’t have to look nice.'],
    thanks: ['It’s heavier than I thought! And you brought that down from the mine yourself?', 'She’d have been seventy on Sunday. I’ll take the ring to her, she’s in the yard at St Orrin’s. Here, this is for you. I’ve been saving up for it.'],
    fav: ['A bar for Josse', 'Melt a bar of pure silver, 15 grams or more, and take it to Josse.'], mark: 'Hesper buys ore and stones, and bars are worth more than ore.',
  },
  clock: {
    letter: ['Every year, on the ninth of November, there was a parcel for you. There was always a broken clock in it, and never a name. You learned your trade by mending them, one after the other.',
      'This year there was no clock. There was a key, wrapped in a page from an old calendar, and somebody had written on the back of it:',
      '“Linden Square, Caldmere. The house with the clock over the door. The last one is standing in there. I can’t mend it. Perhaps you can.”', 'There is no name on it this time either.'],
    where: ['The house with the clock', 'You’re standing in front of it. The door is open, and somebody is inside. Go in and talk to them.'],
    meet: ['So you’re the one with the key. I’m Henrike Tack, I look after the big clock in the tower. I saw a light in here on Tuesday, and when I came down, there was nobody.', 'It wasn’t me who sent it to you, and I don’t know who it was. I’d tell you. I’d like to know it myself.', 'The bench is good, and there’s some brass on the shelf. That’ll do for a small clock. There’s an old one in there as well that doesn’t run. I’ve put it over your desk. You live through there, behind that door.'],
    rooms: ['Somebody has been in here not long ago. The bed is made, there’s wood by the hearth, and there’s no dust on the table.', 'Over the desk there’s an old clock. It isn’t running. All the ones that came in the parcels were stopped at some odd time, and you never thought about it. This one says ten to four.'],
    thing: ['The clock that doesn’t run', ['It’s an old wall clock with a painted face. It has stopped at ten to four, like somebody had put a finger on it.', 'You’ve opened it three times now. Nothing is broken. It just doesn’t want to run.']],
    owe: ['Three years of rent', 'Nobody has paid the rent for your shop for three years', 'Pay the rent for the shop', 'That is the full amount. I’ve looked it up for you. The house has never had an owner in my books, only somebody who paid in coins and never left a name.'],
  },
  glass: {
    letter: ['Lorenz Amory died in September, in his sleep. You were his last apprentice, and he talked about you more than about his windows.',
      'You know about the great window. He worked on it for six years, and it ruined him. There’s no money left. But his glasshouse in Caldmere is still there, and so are his drawings, and he wanted you to have both.',
      'It’s a small place on the Millstream, with a glass over the door. The furnace has been cold for three years. I’ve had the chimney swept.', 'Astrid Dorrit'],
    where: ['The house with the glass', 'You’re standing in front of it. Astrid Dorrit, who wrote the letter, is waiting inside. Go in and talk to her.'],
    meet: ['You’re Lorenz’s apprentice. I’m Astrid. You hold your hands a bit away from your body, as if they were still hot. He did that too.', 'He was the best of us, and he never learned to count. That window took everything that he had. I told him to stop, and he always said “next week”.', 'The furnace draws well when the wind comes from the west. The rods are in the box, and the lamp’s full. His drawings are in your rooms, through the door at the back. I haven’t looked at them. They’re yours.'],
    rooms: ['It’s a warm room with a lot of light in it. There’s a bed with brass knobs, and a chair that still has the shape of somebody in it.', 'Over the desk hangs the drawing of the great window. You know it well. But you’ve never seen it from so close, and you’ve never noticed that one of the panes is empty.'],
    thing: ['The drawing of the great window', ['Lorenz drew every single pane of it, and wrote the colour next to it in his small handwriting. Blue from Sarn. Green, but not too much.', 'Only one pane, near the bottom, is empty. There’s a question mark in it.']],
    owe: ['What Lorenz owed', 'Lorenz never paid the last bills for his lead and his coal', 'Pay what Lorenz owed', 'Then his account is closed. He used to bring me a glass marble every time he came to ask for more time. I have eleven of them.'],
  },
  smith: {
    letter: ['We’ve heard that you go from farm to farm and mend what’s broken, and that you’ve never had a fire of your own. In Caldmere there’s a forge that nobody works in. Old Garrow died two winters ago, and since then it’s been cold.',
      'So this is our offer. You can have it, and you won’t pay any rent. There’s only one condition. The fire mustn’t go out for a year. The people on the Millstream say that it brings bad luck when that forge is cold, and I’m tired of arguing with them.',
      'His niece has the key.', 'Tamsin Reeve, for the Commons'],
    where: ['The house with the anvil', 'You’re standing in front of it. Sunniva Garrow has the key, and she’s waiting inside. Go in and talk to her.'],
    meet: ['You’re the one that Tamsin wrote to. I’m Sunniva. Show me your hands. ... Yes, all right.', 'This was my uncle’s forge. He worked here for forty years. The bellows squeak. They’ve always done that, so leave them.', 'There’s coal in the bin, and some iron under the bench. Start with a hook, everybody can use a hook. The last thing that he worked on is hanging in your room, over the desk. I don’t know what it was going to be. You live through there, behind that door.'],
    rooms: ['The bed is made of iron, and so is nearly everything else in here. He must have made all of it himself.', 'Over the desk hangs a long piece of iron that isn’t finished. One end is twisted, very evenly. The other end is still a plain bar.'],
    thing: ['The piece that isn’t finished', ['It’s a bar as long as your arm. One half is twisted like a rope, and you can’t find a single mistake in it. The other half hasn’t been touched.', 'You’ve tried to think of something that looks like that. A gate? A lamp? A handle for something very big?']],
    owe: ['Coal on account', 'The town has paid for your first coal, and would like to have the money back', 'Pay for the coal', 'Good. Then the only thing you owe the town is a fire that doesn’t go out. I can see your chimney from here, by the way.'],
  },
  wood: {
    letter: ['I was on the quay in Sarn last month, and I saw a handrail on one of the ships. I stood there for so long that they asked me if I was all right. I asked who had made it, and they gave me your name.',
      'Caldmere needs somebody for the footbridges, the stairs and the market stalls. I used to do it myself, but I’m out in the woods most of the time now, and my knees don’t like ladders any more.',
      'There’s a workshop that goes with the job, on Linden Square, with a plane over the door. You can live in the rooms behind it. There’s wood in the rack.', 'Anselm Birk'],
    where: ['The house with the plane', 'You’re standing in front of it. Anselm Birk, who wrote the letter, is waiting inside. Go in and talk to him.'],
    meet: ['There you are! I’m Anselm. I’ve been sweeping since six, but there’s still sawdust everywhere. There always will be.', 'I built this bench when I was twenty. It’s level, I checked it yesterday. There are boards in the rack, birch and pine, and they’re yours. Make a spoon first, then you’ll know the tools.', 'And about the job. When something in town needs mending, people come to you. They won’t always say thank you, but they’ll all be walking on it. Your rooms are through there, at the back.'],
    rooms: ['Everything in here is made of light wood, and nothing wobbles. It smells of pine.', 'You’ve hung your mother’s plane over the desk before you even took off your coat. She was a ship’s carpenter, and she never went anywhere without it.'],
    thing: ['Your mother’s plane', ['It’s small enough for one hand. She had it with her on eleven ships, and the wood has gone dark where her thumb was.', 'There are letters burned into the side. They aren’t hers. You’ve never found out whose they are.']],
    owe: ['Tools on account', 'The saw and the chisels in your workshop haven’t been paid for yet', 'Pay for the tools', 'That is the full amount. The stairs outside have been loose since the spring, by the way. I only mention it because you’re standing here.'],
  },
  herb: {
    letter: ['This is my last letter for a while. I have to go on a journey, and I don’t know how long it’ll take. I’ve been teaching you by post for four years now, and you know more than you think.',
      'Somebody has to be there when people start to cough. The shop is on Linden Square in Caldmere, the house with the mortar over the door. You’ll find my books in there, and most of the labels are right.',
      'The key is in this envelope. Please look after my patients.', 'Cecily Marsh'],
    where: ['The house with the mortar', 'You’re standing in front of it. The door is open, and somebody is inside. Go in and talk to them.'],
    meet: ['You’re here! I’m Bettany, I have the flower cart on the market. I’ve been watering everything twice a day, and I think I’ve drowned the sage.', 'Cecily didn’t tell anybody where she was going. One morning the shutters were closed, and there was a note on the door. It said: “Somebody is coming.” And that’s you.', 'Half the town’s got a cough at the moment, so that’s where I’d start. There’s thyme in the third drawer from the left, and honey on the shelf. The rooms behind that door are yours now. I’ve aired them.'],
    rooms: ['It’s a tidy room, and it smells of dried mint. Her coat isn’t here, and neither are her boots. Her spectacles are lying on the table.', 'She’s hung your letters to her over the desk, all of them, in order. There’s one there that you never sent.'],
    thing: ['The letters over the desk', ['They’re your own letters, four years of them. She’s underlined things and written notes in the margin. “Good.” “No!” “Ask about this.”', 'The last one is in your handwriting, or in something that looks very much like it. You didn’t write it. It says: “I’ve found it. Come before the snow.”']],
    owe: ['Cecily’s bills', 'Cecily Marsh left a few bills behind, for bottles and for sugar', 'Pay Cecily’s bills', 'Then that’s settled. She’s always paid on the first of the month, for twenty-two years. That’s why I was surprised.'],
  },
  trade: {
    letter: ['I am writing to confirm the sale. On the third of this month you bought lot forty-one at my auction, by post and unseen. That is a lock-up on Linden Square in Caldmere, with a cart, two living rooms, and everything that’s in it.',
      'I should mention that there’s rather a lot in it. The last tenant stopped paying nine years ago, and nobody has opened the door since then. There seem to be crates, and there seem to be names on them.',
      'You can pay the rest of the price at the Assay House. I’m looking forward to meeting you.', 'Lucian Gaunt, Auctioneer'],
    where: ['The house with the scales', 'You’re standing in front of it. Lucian Gaunt, who sold it to you, is waiting inside. Go in and talk to him.'],
    meet: ['Ah, lot forty-one! Welcome to Caldmere. I’m Lucian Gaunt. I have to say, most people have a look at a thing before they buy it.', 'I’ve had the salt and the candles put at the front for you. You can sell those. The crates with the names on them are in the back, and I haven’t touched them. I think that they belong to somebody.', 'The cart is sound, and there’s a carter who hasn’t got enough to do. Read the prices before you sell anything. And your living rooms are through that door. I’m told that there’s a bed.'],
    rooms: ['There is a bed. Somebody has knocked it together from crates, and it’s better than it looks.', 'The last tenant has left a list over the desk. There are thirty-one names on it, with an address next to each one, and none of them has been ticked off.'],
    thing: ['The list with the names', ['Thirty-one names, thirty-one addresses. Some of the streets aren’t called that any more.', 'At the top it says: “To be delivered.” And underneath, in the same handwriting, but much smaller: “When it is safe.”']],
    owe: ['The rest of the price', 'You still owe the auction house the rest of the price for lot forty-one', 'Pay for lot forty-one', 'Thank you. I’ll tell Mister Gaunt. He’ll pretend that he’d forgotten about it.'],
  },
  brew: {
    letter: ['You asked me if I knew the cellar where your grandmother learned to brew. I do! It’s three doors down from me, and it’s empty. People here still talk about her beer. My father used to say it was the only thing that could make him sing.',
      'You wrote that one line of her recipe is crossed out, and that you can’t get it to taste right without it. I can’t help you with that. But the copper that she learned on is still in there. If you want to find out, that’s where I’d do it.',
      'The rent isn’t much. Come, and bring the recipe!', 'Hamish Staveley'],
    where: ['The house with the tankard', 'You’re standing in front of it. Hamish Staveley, who wrote the letter, is waiting inside. Go in and talk to him.'],
    meet: ['You’re her grandchild! Come here, let me look at you. Yes. It’s the eyes.', 'So, this is it. She stood right there, on a box, because she couldn’t see into the copper otherwise. I’ve scrubbed it for you. There’s malt for one brew, and some hops.', 'Small ale’s the easiest, and everybody drinks it. You have to wait for it, though, that’s the hard part. But you live right behind that door, so at least you can wait in bed.'],
    rooms: ['It’s a low room, and it’s warm, because the wall behind the bed is the back of the copper.', 'You’ve pinned your grandmother’s recipe over the desk. You know it by heart, all of it, except for the one line.'],
    thing: ['Your grandmother’s recipe', ['“Water, malt, hops, and a night by the open window.” And then there’s the line that she crossed out, so hard that the pen went through the paper.', 'You’ve held it against the light a hundred times. The first letter could be an S.']],
    owe: ['A year’s rent', 'The rent for the cellar has to be paid for a whole year', 'Pay the rent for the cellar', 'That’s the whole year, then. My grandmother had a barrel of hers at her wedding. She said that she couldn’t remember the wedding very well.'],
  },
  inn: {
    letter: ['Captain Berrow died in the autumn. He ate at your table on the Marigold every evening for two winters, so you’ll remember him. He was the one who never said anything, and always brought his plate back himself.',
      'He had a little cookshop in Caldmere, on Linden Square, and he’s left it to you. There’s one condition, and he was very strict about it. One table always has to stay free.',
      'He didn’t say who it’s for. I’ll be there when you come, and there’ll be something to eat.', 'Roz Tarry, at the Drowned Lantern'],
    where: ['The house with the bed over the door', 'You’re standing in front of it. Roz Tarry, who wrote the letter, is waiting inside. Go in and talk to her.'],
    meet: ['You’re the cook from the Marigold! I’m Roz. Come here, love. No, closer, I can’t hug you from there.', 'He came to me whenever he was in port, and he always talked about your soup. That was the only thing he ever talked about. I asked him once who the table was for, and he just looked at the door.', 'So, the left ring gets hotter than the right one, and there’s a sack of vegetables in the cupboard. Cook a soup, and open the door, so that they can smell it. And the rooms at the back are yours. Eat something yourself before you start, or you’ll be horrible by three o’clock.'],
    rooms: ['The captain’s room is as tidy as a cabin. Everything has its place, and everything is tied down.', 'Over the desk hangs a small card in a frame. He must have put it on the table every evening. It says: “Reserved.”'],
    thing: ['The card from the free table', ['“Reserved.” The corners are soft, as if somebody had picked it up every evening and put it down again.', 'There’s a date on the back. It’s the day when the harbour froze, in the Hunger Winter.']],
    owe: ['The licence', 'A cookshop needs a licence, and the captain’s has run out', 'Pay for the licence', 'Then you may cook for anybody who comes in. The captain always paid in very small coins. I think that he saved them up in a jar.'],
  },
  farm: {
    letter: ['Since the Hunger Winter there’s been a law in Caldmere. When a farm stands empty, the town gives it to anybody who can bring in a harvest within one summer.',
      'There’s one left, past Hollin End. I won’t lie to you. The roof leaks, the barn has holes in it, and most of the fields are full of brambles. But the soil’s good. I’ve kept four strips clear, because I couldn’t stand looking at it any more.',
      'The house is open. If you’re quick, one of the strips is just getting ripe.', 'Gudrun Thwaite'],
    where: ['Gudrun Thwaite', 'Gudrun Thwaite, who wrote the letter, is standing by the house. Go and talk to her.'],
    meet: ['You came! I’m Gudrun. So, this is it. Don’t look at the roof, look at the soil.', 'Nobody’s lived here for nine years. I’ve kept those four strips going, and one of them is ripe. The potatoes have to come out of the ground this week. The seeds for the others are in the chest, pay me when you can.', 'Bring in a harvest this summer, and nobody can take it away from you. If you want to sell in town, you can use my store on Linden Square, and my cart. But go in first and have a look at your house. I’ve put a bucket under the worst of it.'],
    rooms: ['It’s dry in here, apart from the one corner with the bucket. Somebody has scrubbed the table and laid a fire.', 'There are pencil marks on the door frame over by the desk, with names next to them. Children have grown up in this house.'],
    thing: ['The marks on the wood', ['Four children, and a mark for every birthday. Jonas, Elsbeth, Till, and the smallest one is only called “Bean”.', 'They all stop in the same year.']],
    owe: ['The seed loan', 'The town has lent you the money for the seeds and for the new part of the roof', 'Pay back the seed loan', 'That’s all of it. I’ll write “harvest” next to it. There’s a column for that in my book, and I haven’t used it for years.'],
  },
  delve: {
    letter: ['You won’t remember the lantern house. You were four years old when they carried you into it. You’d gone down into the cellars after a cat, and it took them two days to find you.',
      'When somebody went down under the town and didn’t come back, the lantern keepers went to look for them. There were nine of them once. The last one was Edric Vale. He died in the spring, and since then the house has been dark.',
      'There’s a board on his wall, with the names of everybody who was never found. Yours was on it for two days. I thought that you might like to see it.', 'Philippa Orme, at the museum'],
    where: ['The lantern house', 'You’re standing in front of it. Philippa Orme, who wrote the letter, is waiting inside. Go in and talk to her.'],
    meet: ['It’s you! I’m Philippa. The last time I saw you, you were this big, and you were wrapped in three blankets, and you wouldn’t let go of the cat.', 'I’m not asking you to do what they did. But somebody should have the key, and I think that Edric would have liked it to be you.', 'The shaft goes down to the old cellars. The sword on the rack was his. Take it, and put it on before you climb down, please. And come back up while you still can. That was the first thing they taught everybody. Your rooms are through that door.'],
    rooms: ['It’s a quiet room with thick walls. There are nine hooks on the wall next to the hearth, and only one of them has a lantern on it.', 'The board is hanging over the desk. There are a lot of names on it. Yours is the only one that’s crossed out.'],
    thing: ['The board with the names', ['Forty-three names, with a date next to each of them. Some of them are so old that you can hardly read them.', 'Yours is near the bottom, with a thick line through it, and next to it somebody has written: “Home.”']],
    owe: ['Oil and rope', 'The lantern keepers never paid for their last oil and their last rope', 'Pay for the oil and the rope', 'Then the keepers don’t owe anybody anything any more. Edric Vale came in here every month and said that he was sorry. He never had to.'],
  },
};
// Josse, when you meet him for the first time and he doesn't know you
const JO = 'You’re new here, aren’t you? I’m Josse. I light the street lamps, so I know every door in this town. It’s nice to see a light in yours.';
// The empty house in Tinker's Lane
const TH = {
  door: ['The shutters are closed. There’s a sign over the door with a ring on it, and behind the glass there’s a card: “Enquiries to H. Quill, Assay House.”', 'Through the gap you can see an empty room with a hearth in it. Somebody has swept the floor.'],
  ask: 'Ask about the empty house in Tinker’s Lane',
  busy: 'That was Osric Thale’s workshop. Settle your own account first, please. After that I’ll gladly tell you about somebody else’s.',
  tell: ['That was Osric Thale’s workshop. He was a goldsmith, the best that we ever had. And then they found glass in a crown, where there should have been rubies.', 'He never said a word about it, and he died in the debtors’ ward. The house still belongs to the bank. Nobody wants it. People here say that it’s unlucky.', 'If you’d like to learn the trade, there’s no better place for it. The hearth is good, and so is the light. With everything that was still owing on it, it comes to nine hundred crowns.'],
  yes: 'Then it’s yours. Here’s the key. I should tell you that I gave evidence against him, and I’ve thought about that a lot. I’m glad that somebody is going to work in there again.',
  first: ['It’s colder in here than it is in the lane. Somebody has swept the hearth. The tools are all gone, but you can still see the hooks that they hung from.', 'There’s room for a furnace by the chimney and for a bench under the window. Corwin Ashe, across the lane, sells both.'],
};
const FIRE = ['The fire’s burning, and it’s nice and warm here.', 'There would be room on the hearth for a clay furnace. Corwin Ashe in Tinker’s Lane sells them for 30 crowns. With one of those you could melt ore into bars at home.'];
const NODEBT = 'No guild may take you in while you still owe somebody money in this town. It’s an old rule, and it’s the same for everybody. Settle it with Miss Quill at the Assay House, and then come and see me.';
// What Ysolde says when you come into the Guild Hall for the first time (instead of YS.hi in startwords.js)
const HI = {
  mine: 'You’re from the mine, aren’t you? Bram Tolliver told me about you. He knew your father, and he says that you work the same way. I think that he meant it kindly.',
  clock: 'You have the clock shop on Linden Square, don’t you? Henrike Tack told me about you. She doesn’t talk much, but she talked about you for quite a while.',
  glass: 'You’re in Lorenz Amory’s old glasshouse, aren’t you? Astrid Dorrit told me about you. She doesn’t often praise anybody, so I was curious.',
  smith: 'You’re the new blacksmith on the Millstream, aren’t you? Sunniva Garrow says that you know how to hold a hammer. From her, that’s a lot.',
  wood: 'You have the woodworking shop on Linden Square, don’t you? Anselm Birk told me. He’s very happy that somebody’s working in there again.',
  herb: 'You’ve taken over from Cecily Marsh, haven’t you? Half of my apprentices were coughing last winter. I’m glad that somebody’s there again.',
  trade: 'You’ve bought the lock-up on Linden Square, haven’t you? Lucian Gaunt told me about you. He thinks that you have a good eye for a price.',
  brew: 'You have the small brewhouse on the Millstream, don’t you? When the wind is right, I can smell the malt up here. I like it.',
  inn: 'You have the cookshop on Linden Square, don’t you? Two of my apprentices had their supper there yesterday. They told everybody about it.',
  farm: 'You’ve got the old farm outside the gate, haven’t you? Gudrun Thwaite told me about you. We don’t see many farmers in here, and I think that’s a pity.',
  delve: 'You live in the lantern house, don’t you? Philippa Orme told me about you. Please be careful down there. I knew some of the people on that board.',
};
const JOINM = 'You want to be in a guild for miners? There isn’t one at the moment. Bram Tolliver would have to start it again, and he says that he’s no good at speeches. Bring down some more ore, and then ask him. He’ll say no the first time.';
// Lines that other people say differently when you didn't come because of Osric Thale. dig: Bram, to the miner
const SAY9 = {
  dig: 'The bright veins in the rock are ore, so use your pick on those. When you see a crystal, switch to the chisel, because a pick will smash it. Keep an eye on your bag, and come back up when it’s full.',
  bram: ['You’re new here, aren’t you? I’m Bram Tolliver, I run the mine.', 'The Old Adit is open to anybody. The owners think it’s worked out, but there’s plenty left if you’re ready to dig for it.', 'The bright veins in the rock are ore, so use your pick on those. When you see a crystal, switch to the chisel, because a pick will smash it. Keep an eye on your bag, and come back up when it’s full.'],
  corwin: 'Hello. I don’t think we’ve met. I’m Corwin Ashe. I sell furnaces and benches, and the tools that go with them.',
  tamsin: 'You’re new here, aren’t you? I’ve got a stall standing empty, but I can’t let it to anybody who owes the city money. Settle that with Hesper at the Assay House first, and then come back to me.',
  stall: 'Done, it’s yours. It’s the one with the green awning, next to the baker.',
};
// Hesper, when she gives you the key to Thale's house
const GOLD9 = 'This was among his belongings: a page from his notebook. Four more were torn out after it. I have kept it for nine years because I wasn’t sure whom to give it to. I think it should be you.';
const MOVED = ['Every trade in Caldmere has living rooms now, and so do you. They’re behind your workshop: go through the door at the back. There’s a bed, a stove, a wardrobe and a desk in there, and there’s room for everything that you own. This is where you’ll wake up from now on, and your money has been brought over as well.', 'The house in Tinker’s Lane is still yours. Nothing has been taken away.'];
return { OW, JO, TH, FIRE, NODEBT, HI, JOINM, SAY9, GOLD9, MOVED };
})();
const { OW, JO, TH, FIRE, NODEBT, HI, JOINM, MOVED, SAY9, GOLD9 } = $openwords;
// ---- foodcrew.js
const $foodcrew = (() => {
// The people and golems who work at the brewhouse, in the room under its roof, and on the farm. Like those of the glassworks (glasscrew.js) they add their places to staff.js.
// What each of them is told is in p.task:
// brewh: c [what to brew], buy 1 = may order what is missing, sell 1 = takes ripe barrels to the taverns. still9: c [which potions], lim how many of each, buy, to 'shelf' = puts them out for customers
// fields: c [what to sow], '' whatever stood there before, tr 1 = picks the orchard, dung 1. barn: buy 1 = may order feed, bees 1. dairy: c [what to make]. cart9: all 1 = everything that you don't keep, od 1 = takes the orders along

 
 
 
  




const low = t => t[0].toLowerCase() + t.slice(1), q9 = p => clamp(C.qual(p) + (Math.random() - .5) * .06, .2, .97);
// the clock stands still for you while they work, and you learn less from it than from your own hands
const quiet = f => { const a = B.hooks.clock, b = P$foodcrew.hooks.clock, d = damp$foodcrew.k; B.hooks.clock = P$foodcrew.hooks.clock = null; damp$foodcrew.k = .15; try { return f(); } finally { B.hooks.clock = a; P$foodcrew.hooks.clock = b; damp$foodcrew.k = d; } };
// what they make doesn't count as something that you know by heart
const mine = (K, k, f) => { const e = K[k], was = e && { n: e.n, b: e.b, a: e.a }, r = quiet(f); if (was && K[k]) Object.assign(K[k], was); return r; };
const farm = () => F$foodcrew.big(), house = () => F$foodcrew.lv('dairy') > 0 || F$foodcrew.lv('smoke') > 0 || F$foodcrew.lv('mill') > 0;

Object.assign(C.POST, {
  brewh: { n: 'The brewhouse', g: 'make', j: 'Brewer', own: B.own, d: 'Mashes, boils and presses, looks after the tuns, and fills the barrels.' },
  still9: { n: 'The potion room', g: 'make', j: 'Apothecary', own: P$foodcrew.own, d: 'Makes the potions that you have chosen, and fills them into your bottles.' },
  fields: { n: 'The fields of the farm', g: 'make', j: 'Farmhand', own: farm, d: 'Ploughs, sows, waters, weeds and harvests, one strip after the other.' },
  barn: { n: 'The animals of the farm', g: 'make', j: 'Herder', own: () => farm() && H.list().length + (S.fm.hv || []).length > 0, d: 'Feeds the animals, changes the straw, and brings in milk, eggs, wool and honey.' },
  dairy: { n: 'The dairy of the farm', g: 'make', j: 'Cheesemaker', own: () => farm() && house(), d: 'Makes butter and cheese, hangs up the ham, and runs the mill.' },
  cart9: { n: 'The cart to the market', g: 'make', j: 'Carter', own: () => farm() && F$foodcrew.tier() > 1, d: 'Takes what’s in your barn to the market in town, a little at a time, so that the prices stay up.' },
  scull: { n: 'The kitchen of your inn', g: 'out', j: 'Kitchen golem', gm: 1, own: T9.own, d: 'Washes up, scrubs the pots, peels, and keeps the fire going.' },
}); C.POSTS.push('brewh', 'still9', 'fields', 'barn', 'dairy', 'cart9', 'scull');
Object.assign(C.TRADE, { brewh: 'brew', still9: 'brew', fields: 'farm', barn: 'farm', dairy: 'farm', cart9: 'farm' });
Object.assign(C.GNAME, { brew: 'Brewers’ Guild', farm: 'Farmers’ Guild', cook: 'Cooks’ Guild' });

// ---------- what they can be asked to do ----------
// how hard something is, against what they can do
const hard = (p, l) => l - 1 <= C.tierMax(p) + .01, lvAt = l => C.lvFor(Math.max(0, l - 1));
const DRINKS = () => B.kn9(), POTIONS = () => POTK.filter(P$foodcrew.knows), CROPS = () => CK.filter(k => F$foodcrew.canGrow(k) && (!CROP[k].hot || F$foodcrew.lv('green')));
const MAKES = () => [...(F$foodcrew.lv('dairy') ? ['butter', 'cream', 'cheese', 'goatcheese', ...(F$foodcrew.lv('dairy') > 1 ? ['bluecheese'] : [])] : []), ...(F$foodcrew.lv('smoke') ? ['bacon', 'ham'] : []), ...(F$foodcrew.lv('mill') ? ['flour'] : [])];
const levelOf = (post, k) => post === 'brewh' ? B.def(k)?.l || 1 : post === 'still9' ? POT$foodcrew[k].l : post === 'fields' ? CROP[k].t : 1;
const able = (p, k, post = p.post) => hard(p, levelOf(post, k)), from = (k, post) => lvAt(levelOf(post, k));
const listFor = post => ({ brewh: DRINKS, still9: POTIONS, fields: CROPS, dairy: MAKES })[post]?.() || [];
const nameFor = (post, k) => post === 'brewh' ? B.def(k).n : post === 'still9' ? POT$foodcrew[k].n : post === 'dairy' && k === 'flour' ? 'Flour' : nameOf(k);
const best = post => { const L = listFor(post).filter(k => levelOf(post, k) < 2); return L.slice(0, post === 'fields' ? 3 : 1); };
C.MORE.brewh = { first: () => ({ c: best('brewh'), buy: 1, sell: 0 }) }; C.MORE.still9 = { first: () => ({ c: best('still9'), lim: 9, buy: 1, to: 'rack' }) }; C.MORE.fields = { first: () => ({ c: [], tr: 1, dung: 1 }) };
C.MORE.barn = { first: () => ({ buy: 0, bees: 1 }) }; C.MORE.dairy = { first: () => ({ c: MAKES() }) }; C.MORE.cart9 = { first: () => ({ all: 0, od: 1 }) }; C.MORE.scull = { first: () => ({}) };
const chosen = (p, L) => (p.task.c || []).filter(k => L.includes(k) && able(p, k));

// ---------- the brewhouse ----------
C.JOBS.brewh = p => {
  const b = B.bw(), T = p.task, full = b.t.filter(t => B.ready(t));
  if (full.length && B.spare() > 0) return { h: 1, do() { const t = b.t.find(t => B.ready(t)); if (!t) return ''; const k = t.k, r = b.kn[k] ? mine(b.kn, k, () => B.empty(t, q9(p))) : quiet(() => B.empty(t, q9(p))); if (!r) return ''; p.n++; p.v += Math.round(r.n * B.MUGS * B.worth(r.k, r.q)); return `${r.n} barrels of ${low(B.def(r.k).n)}`; } };
  const u = b.t.find(t => B.canTend(t)); if (u) return { h: .3, do() { quiet(() => B.tended(u, q9(p))); return ''; } };
  if (T.sell) { const c = b.c.filter(c => c.n >= 1 && (B.def(c.k)?.a[0] || 0) * .9 <= c.r && B.demand(c.k) > .7 && !b.od.some(o => o.k === c.k)).sort((x, y) => B.demand(y.k) * B.worth(y.k, y.q, y.r) - B.demand(x.k) * B.worth(x.k, x.q, x.r))[0]; if (c) return { h: .9, do() { const n = B.def(c.k).n; if (!b.c.includes(c) || !quiet(() => B.sell(c, 1))) return ''; return `1 barrel of ${low(n)} to the taverns`; } }; }
  if (full.length) { if (T.buy && b.br.n < B.racks() && S.money > B.barrelCost() * 6) return { h: .4, do() { B.buyBarrels(Math.min(3, B.racks() - b.br.n)); return 'new barrels'; } }; return b.br.n < B.racks() ? 'There are no empty barrels' : 'There is no more room in the cellar'; }
  if (b.cur) return 'You have a brew on the go yourself'; const L = chosen(p, DRINKS()); if (!L.length) return 'Nobody has said what to brew'; let why = '';
  const stock = k => b.c.reduce((a, c) => a + (c.k === k ? c.n : 0), 0) + b.t.reduce((a, t) => a + (t.k === k ? t.n : 0), 0); for (const k of L.sort((x, y) => stock(x) - stock(y))) {
    let w = B.stop(k); if (w === 'Some of it is missing.') { for (const q of B.needs(k)) if (q.have < q.n) B.bring(q.k, Math.ceil(q.n - q.have)); w = B.stop(k); if (w === 'Some of it is missing.') { const M = B.needs(k).filter(q => q.have < q.n), c = M.reduce((a, q) => a + B.costOf(q.k) * Math.ceil(q.n - q.have), 0); if (T.buy && M.every(q => B.sells().includes(q.k)) && S.money > c) return { h: .5, do() { for (const q of B.needs(k)) if (q.have < q.n) B.buyStuff(q.k, Math.ceil(q.n - q.have)); return 'an order for the brewhouse'; } }; w = `There is not enough ${STUFF[M[0].k].n[1].replace(/^\w+ of /, '')}`; } }
    if (w) { why ||= w.replace(/\.$/, ''); continue; } return { h: 2 + .7 * (B.def(k).l || 1), do() { if (B.stop(k)) return ''; let r = null; mine(b.kn, k, () => { B.start(k); while (b.cur) r = B.step(q9(p)); }); p.n++; if (r?.n) { p.v += Math.round(r.n * B.MUGS * B.worth(r.k, r.q)); return `${r.n} barrels of ${low(B.def(k).n)}`; } return `a tun of ${low(B.def(k).n)}`; } };
  } return why || 'All the tuns are full';
};

// ---------- the room under the roof ----------
C.JOBS.still9 = p => {
  const o = P$foodcrew.po(), T = p.task, SH = () => P$foodcrew.shelf() > P$foodcrew.onShelf(); if (T.to === 'shelf' && SH()) { const b = (o.b || []).filter(b => b.k !== 'odd' && (T.c || []).includes(b.k) && P$foodcrew.total(b.k) > 2).sort((x, y) => P$foodcrew.worth(y) - P$foodcrew.worth(x))[0]; if (b) return { h: .15, do() { P$foodcrew.toShelf(b); return ''; } }; }
  if (o.cur) return 'You have a potion on the fire yourself'; const L = chosen(p, POTIONS()); if (!L.length) return 'Nobody has said which potions to make'; if (P$foodcrew.room() < 1) return 'There is no more room for bottles';
  if (P$foodcrew.empties() < P$foodcrew.batch()) { if (T.buy && S.money > P$foodcrew.phial() * 12) return { h: .3, do() { P$foodcrew.buyGlass(12); return 'empty bottles'; } }; if (!P$foodcrew.empties()) return 'There are no empty bottles'; }
  const g = Object.keys(o.gl).sort((a, b) => o.gl[b] - o.gl[a])[0]; let why = ''; for (const k of L.sort((x, y) => P$foodcrew.total(x) - P$foodcrew.total(y))) {
    if (P$foodcrew.total(k) >= (T.lim || 9)) { why ||= 'There are as many bottles as you asked for'; continue; } if (!P$foodcrew.can9(POT$foodcrew[k].f)) { why ||= 'You need the glass coil for that'; continue; }
    if (!P$foodcrew.enough(k)) { const M = P$foodcrew.needs(k).filter(([i, n]) => P$foodcrew.have(i) < n), c = M.reduce((a, [i, n]) => a + P$foodcrew.costOf(i) * (n - P$foodcrew.have(i)), 0); if (T.buy && M.every(([i]) => P$foodcrew.orders(i)) && S.money > c) return { h: .4, do() { for (const [i, n] of P$foodcrew.needs(k)) if (P$foodcrew.have(i) < n) P$foodcrew.buy(i, n - P$foodcrew.have(i)); return 'an order for the potion room'; } }; why = `There is no more ${low(P$foodcrew.nameOf(M[0][0]))}`; continue; }
    return { h: 1.6 + .6 * POT$foodcrew[k].l, do() { let r = null; mine(o.kn, k, () => { if (!P$foodcrew.start(k, null, g)) return; while (o.cur) r = P$foodcrew.step(q9(p)); }); if (!r) return ''; p.n++; p.v += Math.round(r.n * P$foodcrew.worth(r.b)); return `${r.n} bottles of ${low(POT$foodcrew[k].n)}`; } };
  } return why;
};

// ---------- the fields ----------
const HF = { clear: 1.2, plough: .9, sow: .55, water: .22, weed: .45, reap: 1, dung: .4 }, tool = t => t === 'plough' ? F$foodcrew.lv('steam') ? .15 : [1, .8, .45][F$foodcrew.lv('plough')] : t === 'sow' ? F$foodcrew.lv('drill') ? .3 : 1 : t === 'water' ? F$foodcrew.lv('well') ? .6 : 1 : t === 'reap' ? [1, .85, .7][F$foodcrew.lv('scythe')] : 1;
// nothing has been said, and nothing ever grew there: something simple
const easy = (p, q, glass) => CROPS().filter(k => !!CROP[k].hot === !!glass && able(p, k) && CROP[k].f !== q.lf && S.money > F$foodcrew.seedCost(k)).sort((a, b) => F$foodcrew.all().filter(s => s.k === a).length - F$foodcrew.all().filter(s => s.k === b).length)[0] || null;
function crop(p, q, glass) { const L = chosen(p, CROPS()).filter(k => glass || !CROP[k].hot); if (!L.length) return q.lk && F$foodcrew.canGrow(q.lk) && able(p, q.lk) && (glass || !CROP[q.lk].hot) && !(p.task.c || []).length ? q.lk : (p.task.c || []).length ? null : easy(p, q, glass); const H9 = glass ? L.filter(k => CROP[k].hot) : [], A = H9.length ? H9 : L, R = A.filter(k => CROP[k].f !== q.lf), on = k => F$foodcrew.all().filter(s => s.k === k).length; return (R.length ? R : A).sort((a, b) => on(a) - on(b) || F$foodcrew.count(a) / LOT(a) - F$foodcrew.count(b) / LOT(b))[0]; }
C.JOBS.fields = p => {
  const T = p.task, f = F$foodcrew.fm(), all = F$foodcrew.all(), n = F$foodcrew.NF(), G = i => i >= n ? 1 : 0; let why = ''; const J = []; all.forEach((q, i) => { const t = F$foodcrew.task(q, G(i)); if (t) J.push([q, t, G(i)]); });
  const go = (t, f) => J.filter(j => j[1] === t).map(j => f(j)).find(Boolean) || null, mk = (q, t, o, say) => ({ h: HF[t] * tool(t), do() { if (F$foodcrew.task(q, o.g) !== t && t !== 'dung') return ''; const r = quiet(() => F$foodcrew.done(q, t, q9(p), o)); p.n++; return say(r) || ''; } });
  const reap = go('reap', ([q, t, g]) => F$foodcrew.full() > F$foodcrew.cap() - 40 ? (why = 'The barn is full', null) : mk(q, t, { g }, r => { p.v += Math.round(r.n * F$foodcrew.worth(r.k, r.q)); return `${r.n} ${low(nameOf(r.k))}`; })); if (reap) return reap;
  for (const t of ['water', 'weed']) { const j = go(t, ([q, , g]) => mk(q, t, { g }, () => '')); if (j) return j; }
  if (T.tr && F$foodcrew.lv('orchard') && F$foodcrew.full() < F$foodcrew.cap() - 40) for (let i = 0; i < 12; i++) if (F$foodcrew.treeRipe(i)) return { h: .5, do() { if (!F$foodcrew.treeRipe(i)) return ''; const r = quiet(() => F$foodcrew.pickTree(i, q9(p))); return `${r.n} ${low(nameOf(r.k))}`; } };
  if (T.dung) { const q = all.find((q, i) => !G(i) && q.s < 3 && q.s > 0 && q.n < .55); if (q && F$foodcrew.count('dung')) return { h: HF.dung, do() { if (!F$foodcrew.take('dung', 1)) return ''; F$foodcrew.done(q, 'dung', q9(p), {}); return ''; } }; }
  const sow = go('sow', ([q, t, g]) => { const k = crop(p, q, g); if (!k) { why ||= 'Nobody has said what to sow'; return null; } if (S.money < F$foodcrew.seedCost(k)) { why = 'There is no money for seed'; return null; } return mk(q, t, { k, g }, () => `a strip of ${low(nameOf(k))} sown`); }); if (sow) return sow;
  const pl = go('plough', ([q, t, g]) => (crop(p, q, g) ? mk(q, t, { g }, () => '') : (why ||= 'Nobody has said what to sow', null))) || go('clear', ([q, t, g]) => mk(q, t, { g }, () => 'a wild strip cleared')); if (pl) return pl;
  void f; return why || 'Everything is growing, and nothing needs doing';
};

// ---------- the animals ----------
C.JOBS.barn = p => {
  const T = p.task, f = H.fs(), L = H.list(), nd = H.need(); if (L.length && f.fd < nd) { if (H.canFill()) return { h: .3, do() { H.fill(); return ''; } }; if (T.buy && f.fd < nd * .5 && S.money > H.sackCost()) return { h: .3, do() { return H.sack() ? 'feed from the merchant' : ''; } }; }
  const R = L.filter(H.ready), room = F$foodcrew.full() < F$foodcrew.cap() - 30, mil = F$foodcrew.lv('milker'); if (R.length && room) { const a = R[0], y = H.KIND[a.k].y, A = R.filter(b => H.KIND[b.k].y === y).slice(0, y === 'egg' ? 14 : mil && /milk/.test(y) ? 8 : 1); return { h: y === 'egg' ? .35 : y === 'wool' ? .5 : mil ? .4 : .35, do() { let n = 0; for (const a of A) if (H.ready(a)) { const r = quiet(() => H.give(a, q9(p))); n += r.n; p.v += Math.round(r.n * F$foodcrew.worth(r.k, r.q)); } p.n++; return n ? `${n} ${low(nameOf(y))}` : ''; } }; }
  if (f.mu > 4) return { h: .6, do() { quiet(() => H.muck(q9(p))); return ''; } };
  if (T.bees && room) { const i = f.hv.findIndex(v => v > .9); if (i >= 0) return { h: .5, do() { const r = quiet(() => H.honey(i, q9(p))); p.n++; return `${r.n} honey`; } }; }
  const B9 = L.filter(a => a.pt !== S.day && !['hen', 'duck'].includes(a.k)).slice(0, 3); if (B9.length) return { h: .3 * B9.length, do() { for (const a of B9) quiet(() => H.pet(a, q9(p))); return ''; } };
  return L.length && f.fd < nd * .5 ? 'There is no feed left' : R.length ? 'The barn is full' : 'All the animals have been seen to';
};

// ---------- the dairy, the smokehouse, the mill ----------
C.JOBS.dairy = p => {
  const f = H.fs(), T = p.task, room = F$foodcrew.full() < F$foodcrew.cap() - 60; if (!room) return 'The barn is full'; const c = f.ch9.find(H.ripe9), s = f.sm.find(H.smoked); if (c) return { h: .2, do() { const n = H.fetch9(c); return n ? `${n} ${low(nameOf(c.k))}` : ''; } }; if (s) return { h: .2, do() { const n = H.unhook(s); return n ? `${n} ${low(nameOf(s.k))}` : ''; } };
  const L = (T.c || []).filter(k => MAKES().includes(k)); if (!L.length) return 'Nobody has said what to make'; const held = k => f.od.reduce((a, o) => a + (o.k === k ? o.n : 0), 0), R = [];
  for (const k of L) { if (k === 'flour') { const g = Object.keys(H.GRIST).filter(g => !f.keep[g] && F$foodcrew.count(g) - held(g) >= 60).sort((a, b) => F$foodcrew.count(b) - F$foodcrew.count(a))[0]; if (g) R.push([k, F$foodcrew.lv('mill') ? 1 : 0, () => { const r = H.grind(g, Math.min(200, F$foodcrew.count(g) - held(g)), q9(p)); return r; }, F$foodcrew.count(g)]); } else if (H.SMOKE[k]) { if (f.sm.length < 3 && F$foodcrew.count('pork') - held('pork') >= 40) R.push([k, .6, () => { H.smoke(k, 160, q9(p)); return null; }, F$foodcrew.count('pork')]); } else { const M = H.MAKE[k], n = Math.min(H.batch(), F$foodcrew.count(M.from) - held(M.from)); if (n >= Math.min(60, H.batch() * .4) && (!M.d || f.ch9.length < H.shelves())) R.push([k, 1.6, () => { const r = H.make9(k, n, q9(p)); return M.d ? null : r; }, F$foodcrew.count(k)]); } }
  if (!R.length) return 'There is not enough milk, pork or corn in the barn'; const last = p.lk9; R.sort((a, b) => (a[0] === last) - (b[0] === last)); const [k, h, go] = R[0]; return { h, do() { p.lk9 = k; const r = quiet(go); p.n++; if (r?.n) { p.v += Math.round(r.n * F$foodcrew.worth(k === 'flour' ? 'flour' : k, r.q)); return `${r.n} ${k === 'flour' ? 'flour' : low(nameOf(k))}`; } return H.SMOKE[k] ? 'pork into the smoke' : 'cheese onto the shelf'; } };
};

// ---------- the cart ----------
C.JOBS.cart9 = p => {
  const f = F$foodcrew.fm(), T = p.task; if (T.od) { const o = f.od.find(o => F$foodcrew.count(o.k) >= o.n), b = !o && B.own() && B.bw().od.find(o => B.fitFor(o).reduce((a, c) => a + c.n, 0) >= o.n); if (o) return { h: 1, do() { const v = quiet(() => F$foodcrew.deliver(o)); p.v += v || 0; p.n++; return v ? `an order of ${low(nameOf(o.k))} delivered` : ''; } }; if (b) return { h: 1, do() { const v = quiet(() => B.deliver(b)); p.v += v || 0; p.n++; return v ? `an order of ${low(B.def(b.k).n)} delivered` : ''; } }; }
  const fed = H.list().length ? H.need() * 6 : 0, held = k => f.od.reduce((a, o) => a + (o.k === k ? o.n : 0), 0) + (T.all ? 0 : LOT(k)) + (H.FEED[k] && f.fk?.[k] && fed ? Math.ceil(fed / H.FEED[k] / Object.keys(f.fk).length) : 0);
  const L = Object.keys(f.st).filter(k => !f.keep[k] && !['straw', 'dung', 'hay'].includes(k)).map(k => { const n = Math.min(Math.round(LOT(k) / 2), f.st[k].n - held(k)); return { k, n, v: n * F$foodcrew.worth(k) * F$foodcrew.demand(k) }; }).filter(o => o.n >= Math.max(1, LOT(o.k) / 8) && F$foodcrew.demand(o.k) > .62).sort((a, b) => b.v - a.v), o = L[0]; if (!o) return Object.keys(f.st).length ? 'The market has had enough of what is in your barn' : 'The barn is empty';
  return { h: 1.1 * (H.horse() ? .75 : 1), do() { const v = quiet(() => F$foodcrew.sell(o.k, o.n)); p.v += v; p.n++; return v ? `${o.n} ${low(nameOf(o.k))} to the market` : ''; } };
};

// ---------- golems ----------
C.JOBS.scull = p => ({ h: 2, do() { p.n++; changed('own'); return ''; } });
Object.assign(GO.KIND, {
  brewer: { n: 'Brewer', posts: ['brewh', 'still9'], e: ['tide', 'storm'], d: 'Works in the brewhouse, or makes potions under its roof.', a: 'It hums while it stirs. It’s always the same note, and the yeast seems to like it.' },
  farmer: { n: 'Farmhand', posts: ['fields', 'barn', 'dairy', 'cart9'], e: ['ember', 'moon'], d: 'Works on your farm: in the fields, with the animals, in the dairy or with the cart.', a: 'The hens sit on its shoulders in the evening. It waits until they’re asleep before it moves.' },
  scullion: { n: 'Scullion', posts: ['scull'], e: ['ember', 'tide'], d: 'Washes up in your inn, and helps the cooks.', a: 'It has never broken a plate. It has bent a few spoons.' },
}); GO.KINDS.push('brewer', 'farmer', 'scullion');
const vals = (o, f) => Object.values(o || {}).map(f).filter(q => q > 0);
Object.assign(GO.MAKER, { brewh: () => vals(S.bw?.kn, e => e.b), still9: () => vals(S.po?.kn, e => e.b), fields: () => vals(S.fm?.best, q => q), barn: () => vals(S.fm?.best, q => q), dairy: () => vals(S.fm?.best, q => q) });
// The golem in the kitchen of the inn: how much it helps, 0 without one
const scullion = () => { const p = C.at9('scull'); return p && C.here(p) ? GO.speed(p) : 0; };
T9.hooks.golem = scullion;
void BREW$foodcrew; void BOTTLES; void pay;
return { CROPS, DRINKS, POTIONS, MAKES, able, from, listFor, nameFor, scullion };
})();
const FC = $foodcrew;
// ---- growth.js
const $growth = (() => {
// How your home grows. Gideon Plumb builds a bedroom and a storeroom onto it, clears the yard behind it, and adds workrooms for your other trades.
// S.hs[k] = { r: the bedroom and the storeroom, y: the yard, w: [the trades whose workroom is built on] }, each with the day it was finished. S.hso = [{ k, id, day }]: what they are building at the moment.
// The rooms themselves are in wing9.js, the yard is the walled garden (garden.js).










const { PI } = Math;
const PRICE = { r: 520, y: 460, y2: 180, w: 380 }, ROOMN = { wood: 'woodworking room', clock: 'clock room', smith: 'forge', glass: 'glass room', herb: 'herb room', brew: 'brewing room' }, BACK = { wood: 200, clock: 450, smith: 600, glass: 750, herb: 300, brew: 400 }; // BACK: what you get back for the rent of the small place in town
let G = null; const here = () => Dw.home(), rec = k => (S.hs ||= {})[k] ||= {};
const has = (k, w) => !!S?.hs?.[k]?.[w], rooms = k => S?.hs?.[k]?.w || [], due = (k, id) => (S?.hso || []).find(o => o.k === k && (!id || o.id === id));
const built = k => { const h = here(); return !!h && rooms(h).includes(k); }, name = k => ROOMN[k];
// what the room itself has to know (dwelling.js)
const wing = k => has(k, 'r') ? { yard: has(k, 'y'), rooms: k === 'manor' ? ['*'] : rooms(k), name: q => q === '*' ? 'workrooms' : name(q) } : null;
const site = k => (S?.hso || []).filter(o => o.k === k).map(o => o.id);
const NIGHTS = { r: 2, y: 1, w: 1 }, kind = id => id[0], cost = id => id === 'y' && H$growth.gd().own ? PRICE.y2 : PRICE[kind(id)], TXT = {
  r: ['A bedroom and a storeroom', () => 'They break through the wall behind your bed. The bed, the wardrobe and the mirror move over, the storeroom comes next to it, and a fifth more of everything fits into your stores.'],
  y: ['The yard behind the house', () => H$growth.gd().own ? 'They put a door into the storeroom and clear the brambles behind it. Your plants and everything in the glasshouse come over from the old garden.' : 'They put a door into the storeroom and clear the brambles behind it. There’s room for four beds out there, and an old glasshouse that still has most of its panes.'],
};
const text = id => kind(id) === 'w' ? [`A ${name(id.slice(2))} of your own`, `The whole ${name(id.slice(2))} from town moves in next to your storeroom, with everything that’s in it. Gideon lets the house to somebody else then, and you get ${BACK[id.slice(2)]} crowns of the rent back.`] : [TXT[id][0], TXT[id][1]()];
const keys = () => { const h = here(); if (!h) return []; if (!has(h, 'r')) return ['r']; const L = has(h, 'y') ? [] : ['y']; if (rooms(h).length + (S.hso || []).filter(o => o.k === h && kind(o.id) === 'w').length < 2) for (const k in ROOMN) if (k !== h && S.sm?.[k] && has9(k) && !rooms(h).includes(k)) L.push('w:' + k); for (const o of S.hso || []) if (o.k === h && !L.includes(o.id)) L.push(o.id); return L; };
const when = d => d <= 1 ? 'tomorrow morning' : 'the morning after next';
Wr$growth.HOMES.home9 = { n: 'your home', a: 'a home', own: () => !!here(), keys, by: () => 'build', row: (id, draw) => {
  const h = here(), [t, d] = text(id), o = due(h, id), c = cost(id); if (o) return P.row(t, d, null, Object.assign(document.createElement('span'), { className: 'has', textContent: `They’re building. Ready ${when(o.day - S.day)}` }));
  return P.row(t, d + Wr$growth.viaNote('build'), null, Wr$growth.via('build', () => P.buy(Wr$growth.cut('build', c), () => { if (!Wr$growth.deal('build', c, () => pay(c))) return toast(`For that you need ${fmt(c)} crowns.`, 'bad'); (S.hso ||= []).push({ k: h, id, day: S.day + NIGHTS[kind(id)] }); sfx('coins', 8); G.remake(); toast(`Agreed. Gideon’s people begin straight away, and they’ll be finished ${when(NIGHTS[kind(id)])}.`, 'good', 7000); G.save(); draw?.(); })));
} };
function finish(o) {
  const q = rec(o.k), i = kind(o.id); if (i === 'r') q.r = S.day; if (i === 'y') { q.y = S.day; const g = H$growth.gd(); if (!g.own) { g.own = 1; g.t = H$growth.abs(); g.wt = H$growth.canSize(); H$growth.addSeed('marigold', 2); H$growth.addSeed('lavender', 1); H$growth.addSeed('mint', 1); S.seen.garden = 1; } }
  if (i === 'w') { const k = o.id.slice(2); (q.w ||= []).push(k); S.money += BACK[k]; }
}
function morning(L) {
  rents(L); const now = (S.hso || []).filter(o => o.day <= S.day); if (!now.length) return; S.hso = S.hso.filter(o => o.day > S.day);
  for (const o of now) { finish(o); L.push({ r: 'Gideon’s people are finished. You have a bedroom now, and a storeroom next to it.', y: 'Gideon’s people are finished. There’s a door in your storeroom that leads out to the yard.', w: `Gideon’s people are finished. Your ${name(o.id.slice(2))} is behind your storeroom now, and you got ${BACK[o.id.slice(2)]} crowns of the rent back.` }[kind(o.id)]); }
  changed('own'); changed('stock'); G?.remake?.();
}
// ---------- moving house ----------
// Behind every big workshop there are rooms as well, on the other side of its storeroom (store.js). Whoever lives there has S.hb. The old rooms are let: S.let[k] = { d: since when, v: crowns a day, p: paid up to which day }
const MOVE = { manor: 9000, big: 900, small: 320, r: 280, y: 160 }, BIG = { clock: () => prem9('clock'), smith: () => prem9('smith'), wood: () => prem9('wood'), glass: () => prem9('glass'), inn: () => prem9('inn'), brew: () => prem9('brew'), herb: () => prem9('herb'), trade: () => S.gr9?.trade, mine: () => S.gr9?.mine, delve: () => S.gr9?.delve, manor: () => S.mn?.own }, SMALLN = { clock: 'your clock shop', glass: 'your glass house', smith: 'your forge', wood: 'your woodworking shop', herb: 'your herb shop', trade: 'your lock-up', brew: 'your small brewhouse', inn: 'your cookshop', delve: 'your lantern house' };
const TENANT = { clock: 'a schoolmaster and two canaries', glass: 'a sailmaker with a very loud laugh', smith: 'two sisters who mend nets', wood: 'a young couple with a cradle', herb: 'a retired customs clerk', trade: 'a ropemaker and his mother', brew: 'three bargemen who take turns with the beds', inn: 'a violin teacher', delve: 'a map-maker', mine: 'one of the new miners' };
const canMove = (k, big) => big ? !!BIG[k]?.() && !(Dw.big() && here() === k) : !!SMALLN[k] && !!S.sm?.[k] && here() !== k && !built(k);
function moveCost(k, big) { if (k === 'manor') return MOVE.manor; const a = S.hs?.[here()], b = S.hs?.[k]; return (big ? MOVE.big : MOVE.small) + (here() === k ? 0 : (a?.r && !b?.r ? MOVE.r : 0) + (a?.y && !b?.y ? MOVE.y : 0)); }
const rentOf = (k, whole) => 6 + (whole ? 5 : 0) + (has(k, 'r') ? 5 : 0) + (has(k, 'y') ? 3 : 0);
function moveTo(k, big) {
  const old = here(), was = Dw.big(), a = S.hs?.[old]; if (old !== k && a) { const b = rec(k); b.r ||= a.r; b.y ||= a.y; b.w = [...new Set([...(b.w || []), ...(a.w || [])])].filter(q => q !== k && q !== '*').slice(0, 2); if (old !== 'manor') a.w = []; } if (k === 'manor') { const b = rec(k); b.r ||= S.day; b.w = ['*', ...(b.w || []).filter(q => q !== '*')]; }
  if (S.hq === Dw.ROOM9(old) && old) { S.hq = Dw.ROOM9(k); if (S.hqv?.[Dw.ROOM9(old)]) (S.hqv ||= {})[S.hq] = 1; }
  S.let ||= {}; if (old && old !== 'farm' && old !== 'manor' && !was) S.let[old] = { d: S.day, p: S.day, v: rentOf(old, old === k) }; if (!(big && k in S.let && old === k)) delete S.let[k];
  if (!old) S.th9 = 1; S.hm = k; S.hb = big ? 1 : 0; S.own.stove ||= 1; S.up.stove ||= 1; changed('own'); changed('stock'); G.remk = 1; G.save();
}
const tenants = k => !!S?.let?.[k] && !(Dw.isHome(k) && !Dw.big());
const tenantNote = k => P.note('Somebody lives here now', [`Gideon has let these rooms to ${TENANT[k] || 'a family from the coast'}. They pay ${S.let[k].v} crowns a day, and he brings it to you every five days.`]);
function offer(k, big) {
  const c = moveCost(k, big), nm = k === 'manor' ? 'The workshop wing at Hollin House' : big ? `The rooms behind ${Dw.bigName(k)}` : `The rooms behind ${SMALLN[k]}`, old = here(), left = !old ? 'The house in Tinker’s Lane stays yours, with everything that’s in it. You only sleep somewhere else.' : old === 'farm' ? 'The farm stays yours, of course, and so does the farmhouse.' : old === 'manor' ? 'Hollin House stays yours, of course.' : Dw.big() ? 'The rooms that you have now will be shut up until you want them again.' : `Your old rooms will be let, and you get the rent: ${rentOf(old, old === k)} crowns a day.`;
  P.sheet(nm, k === 'manor' ? 'Rooms for you, and a workroom for every trade that you have learned' : big ? 'Three rooms on the other side of the storeroom, with a hearth and a stove' : 'Your trade in front, your bed behind', () => [el('p', 'note', `Gideon’s people clean them, whitewash the walls and ${old ? 'bring everything over with the cart: your furniture, your treasure and your stores' : 'furnish them: a bed, a wardrobe, a stove, and shelves for your stores. Your treasure stays in the lane until you have it carried over'}.${old !== k && (has(old, 'r') || rooms(old).length) ? ' What you have had built comes with you as well, down to the last shelf.' : ''}`), el('p', 'note', left), el('div', 'acts', btn(`Move in, ${fmt(c)}`, () => go(k, big, c), { pri: 1, off: S.money < c }), btn('Not now', () => close()))], { size: 'small' });
}
async function go(k, big, c) {
  if ((S.hso || []).length) return toast('Gideon’s people are still working at your home. Let them finish that first.', 'bad', 5000); if (!pay(c)) return toast(`For that you need ${fmt(c)} crowns.`, 'bad');
  close(true); sfx('coins', 8); moveTo(k, big); await G.toShop('door'); P.note('Your new rooms', ['The cart went back and forth all afternoon. Now your bed is made, the stove is lit, and somebody has put your boots next to the door.', k === 'manor' ? 'Behind the storeroom there’s a passage with a workroom for each of your trades. When you learn another one, Gideon furnishes the next.' : big ? 'The door leads straight into the workshop. You can go to work in your slippers from now on.' : 'The door leads straight into the shop in front.']); G.save();
}
Wr$growth.lets.push(() => { const L = []; for (const k in BIG) if (canMove(k, 1)) L.push([k, 1]); for (const k in SMALLN) if (canMove(k, 0)) L.push([k, 0]); return L.map(([k, b]) => P.row(k === 'manor' ? 'The workshop wing at Hollin House' : b ? `Rooms behind ${Dw.bigName(k)}` : `Rooms behind ${SMALLN[k]}`, k === 'manor' ? 'The old wash house behind the kitchen. There’s space for your own rooms, your stores, and a workroom for each of your trades.' : b ? here() ? 'Live behind the big workshop. Your home moves over, with everything that’s in it.' : 'Live behind the big workshop. The house in Tinker’s Lane stays yours as well.' : 'Move your home over here. It’s smaller, but it’s next to your work.', crowns(moveCost(k, b)), btn('Look at it', () => offer(k, b)))); });
function rents(L) { let sum = 0; for (const k in S.let || {}) { const t = S.let[k], n = S.day - t.p; if (n >= 5) { sum += n * t.v; t.p = S.day; } } if (sum) { S.money += sum; S.stat.rent9 = (S.stat.rent9 || 0) + sum; L.push(`Gideon has brought you the rent from your tenants: ${fmt(sum)} crowns.`); } }
// The door in the storeroom of a big workshop
const TR = Object.fromEntries(Object.entries(Dw.BIGROOM).map(([k, r]) => [r, k]));
const roomsDoor = room => { const k = TR[room]; return !k || k === 'manor' ? null : Dw.big() && Dw.isHome(k) ? 'Go to your rooms' : BIG[k]?.() ? 'Look at the rooms behind here' : null; };
function rooms9(room) { const k = TR[room]; if (Dw.big() && Dw.isHome(k)) return G.toShop('door'); P.note('The rooms behind here', ['Three rooms, with dust sheets over everything. The chimney draws, the floor is dry, and the windows only need washing.', `You could live here. Gideon Plumb makes it ready for ${fmt(moveCost(k, 1))} crowns and brings your things over with his cart. You’ll find his office on the Overlook.`]); }
const leave = () => { if (!Dw.big()) return false; G.toRoom(Dw.BIGROOM[here()], 'store'); return true; };

// The manor: a door in the kitchen, and one door for all the workrooms
extra9.mkitchen = (b, I) => { if (!BIG.manor()) return; const x = 3.5, z = 2.02; I.def.from = { ...I.def.from, store: [x - .9, z, PI / 2] }; door9(b, x, z, -PI / 2, [.60, .46, .34]); I.spot('wing9', x - .12, 1.2, z, () => Dw.isHome('manor') ? 'Go to your rooms' : 'Look at the old wash house', 1.7); };
function wingDoor() { if (Dw.isHome('manor')) return G.toShop('door'); P.note('The old wash house', ['Behind the kitchen there’s a whole wing that nobody has used since the last countess: a wash house, a dairy and four store rooms, all with good light.', `Gideon Plumb could turn it into rooms for you, with a workroom for each of your trades, for ${fmt(MOVE.manor)} crowns. You’ll find his office on the Overlook.`]); }
let via = null; const LINE = { wood: 'Bench, lathe and saw', clock: 'Bench, movement and cases', smith: 'Forge and anvil', glass: 'Furnace and bench', herb: 'Mortar, flask and still', brew: 'Kettle, mash tun and tuns' };
function workrooms() { const L = Object.keys(ROOMN).filter(k => has9(k)); if (!L.length) return P.note('The workrooms', ['Six empty rooms with good light. As soon as you have learned a trade that needs a workshop, Gideon furnishes one of them for you.']); P.sheet('The workrooms', 'One for every trade that you have learned', () => [P.rows(...L.map(k => P.row(`Your ${name(k)}`, LINE[k], null, btn('Go in', () => { close(true); via = RID(k); G.toRoom(RID(k)); }))))], { size: 'small' }); }

// ---------- the doors ----------
function use(id) { if (id === 'rooms9') { rooms9(G.cur.o.k); return true; } if (id === 'yard9') { G.toGarden('home9'); return true; } if (id === 'wr:*') { workrooms(); return true; } if (id.startsWith('wr:')) { G.toRoom(RID(id.slice(3))); return true; } return false; }
const out = room => { if (via && via === room?.def?.id) { via = null; G.toShop('wr:*'); return true; } via = null; const k = Object.keys(ROOMN).find(q => RID(q) === room?.def?.id); if (!k || !built(k)) return false; G.toShop('wr:' + k); return true; };
const outName = k => built(k) || via === RID(k) ? 'Back into your storeroom' : null;
const yard = () => { const h = here(); return !!h && has(h, 'y'); };
// One line on the desk (opening.js), so that nobody has to find out by accident
function deskRow() { const h = here(), o = S.hso?.find(q => q.k === h), L = keys().filter(id => !due(h, id)); return o ? [P.row('Your home', `Gideon’s people are building. They’ll be finished ${when(o.day - S.day)}.`)] : L.length ? [P.row('Your home', `It can grow. Gideon Plumb would build ${L.map(id => ({ r: 'a bedroom and a storeroom', y: 'a door to the yard', w: `a ${name(id.slice(2))}` })[kind(id)]).join(' or ')} for you.`, null, btn('Show me the way', () => Wr$growth.lead('build')))] : []; }
function bind(g) {
  hook9.rooms = roomsDoor; G = g; const d = hooks.door, n = hooks.name, h9 = hooks.home; hooks.outName = outName;
  hooks.door = k => { if (tenants(k) && !S.sm?.[k] || Dw.big() && Dw.isHome(k) && !S.sm?.[k]) { S.let?.[k] ? tenantNote(k) : P.note('An empty shop', ['The shutters are closed. You live behind the big workshop now.']); return true; } if (!built(k)) return d?.(k); P.note('Somebody has moved in', ['There are curtains in the window, and it smells of soup. Gideon has let the house to somebody else.', `Everything that was in here is in your ${name(k)} at home now.`]); return true; };
  hooks.name = k => built(k) || Dw.big() && Dw.isHome(k) && !S.sm?.[k] || tenants(k) && !S.sm?.[k] ? 'Look in at the window' : n?.(k); hooks.home = k => built(k) ? G.toShop('wr:' + k) : tenants(k) ? tenantNote(k) : h9?.(k);
}
return { BACK, PRICE, ROOMN, due, has, rooms, wing, site, morning, canMove, moveCost, moveTo, tenants, tenantNote, offer, roomsDoor, rooms9, leave, wingDoor, use, out, outName, yard, deskRow, bind };
})();
const Gro = $growth;
// ---- furn9.js
const $furn9 = (() => {
// Furniture for living rooms: beds with different frames, a wardrobe, an armchair, a washstand, a chest, a writing desk, curtains.
// Every piece is built around its own middle on the floor and looks along +z. Put it in place with inside(b, x, y, z, ry, () => ...).





const { W2, inside, rod, knob } = Room, { rbox, grid, put } = Props;
const n9 = n => Math.max(8, Math.round(n * (light$furn9() ? .6 : 1))), mul = (c, k) => c.map(v => v * k);
const turn = (b, m, L, x, y, z, o = {}) => b.geo(m, lathe(L, n9(o.n || 24)), x, y, z, o);
const arch = (w, h, r, d) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - r); s.quadraticCurveTo(-w / 4, h, 0, h); s.quadraticCurveTo(w / 4, h, w / 2, h - r); s.lineTo(w / 2, 0); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 2, curveSegments: 18 }), U = g.attributes.uv, P = g.attributes.position; for (let i = 0; i < U.count; i++) U.setXY(i, P.getY(i) / 1.2, P.getX(i) / 1.2); return g; };

// ---------- beds ----------
// The mattress and everything on it come from Props.bed. A frame goes round it: 1.03 wide (x), 1.9 long (z), the head at +z
const FRAME = {
  // iron rods with brass knobs, made at a forge
  iron(b, C) {
    const c = C.metal || [.26, .26, .28];
    for (const [z, h] of [[.93, 1.12], [-.93, .78]]) {
      for (const s of [-1, 1]) { rod(b, 'iron', [[s * .485, 0, z], [s * .485, h, z]], .016, { c }); turn(b, 'brass', [[0, 0], [.012, .002], [.012, .01], [.026, .02], [.032, .038], [.026, .058], [.010, .068], [0, .070]], s * .485, h, z, { c: [.92, .72, .38] }); turn(b, 'iron', [[.024, 0], [.028, .008], [.018, .03], [.016, .04]], s * .485, 0, z, { c }); }
      const L = []; for (let i = 0; i <= 14; i++) { const u = i / 14 * 2 - 1; L.push([u * .485, h - .10 + .16 * (1 - u * u), z]); } rod(b, 'iron', L, .012, { c, n: n9(40), k: 10 }); rod(b, 'iron', [[-.485, .40, z], [.485, .40, z]], .011, { c });
      for (let i = -3; i <= 3; i++) { const u = i / 3.7, top = h - .10 + .16 * (1 - u * u); rod(b, 'iron', [[u * .485, .40, z], [u * .485, top, z]], .0075, { c }); b.geo('brass', new THREE.SphereGeometry(.015, 14, 10), u * .485, .40 + (top - .40) * .52, z, { c: [.92, .72, .38] }); }
    }
    for (const s of [-1, 1]) { W2(b, 'iron', .012, .06, 1.84, s * .478, .335, 0, { c }); for (const z of [-.6, 0, .6]) W2(b, 'wood', .95, .022, .10, 0, .33, z, { c: [.6, .46, .34] }); }
  },
  // boards in a frame, with a curved top
  panel(b, C) {
    const c = C.wood, d = mul(c, .82), p = C.fill || mul(c, 1.08);
    for (const [z, h, q] of [[.915, 1.06, 1], [-.915, .66, -1]]) {
      for (const s of [-1, 1]) { W2(b, 'beam', .07, h - .08, .075, s * .475, (h - .08) / 2, z, { c, r: .010 }); turn(b, 'beam', [[.024, 0], [.042, .008], [.042, .020], [.020, .034], [.034, .058], [.030, .078], [.012, .090], [0, .092]], s * .475, h - .08, z, { c }); }
      b.geo('beam', arch(.90, .20, .11, .030), 0, h - .20, z - .015, { c }); W2(b, 'beam', .88, .075, .040, 0, .33, z, { c, r: .008 }); W2(b, 'beam', .88, .05, .036, 0, h - .205, z, { c: d, r: .006 });
      for (const s of [-1, 1]) { W2(b, C.pm || 'oak', .385, h - .60, .014, s * .215, (h - .23 + .37) / 2, z, { c: p, r: .004 }); W2(b, C.pm || 'oak', .30, h - .70, .010, s * .215, (h - .23 + .37) / 2, z - q * .010, { c: mul(p, 1.06), r: .008 }); } W2(b, 'beam', .055, h - .56, .036, 0, (h - .23 + .37) / 2, z, { c, r: .006 });
    }
    for (const s of [-1, 1]) { W2(b, 'beam', .036, .17, 1.78, s * .478, .32, 0, { c, r: .009 }); W2(b, 'beam', .012, .10, 1.62, s * .499, .32, 0, { c: d, r: .005 }); }
  },
  // four rough posts and planks: somebody has built it out of what was there
  rough(b, C) {
    const c = C.wood, r = RNG(C.seed || 6); for (const z of [.90, -.90]) for (const s of [-1, 1]) { const h = z > 0 ? .98 : .56; W2(b, 'wood', .085, h, .085, s * .472, h / 2, z, { c: mul(c, .92 + r() * .14), r: .012, rz: (r() - .5) * .016 }); b.geo('iron', new THREE.CylinderGeometry(.011, .011, .012, 12), s * .472, .34, z - Math.sign(z) * .046, { rx: PI / 2, c: [.3, .3, .32] }); }
    for (const [z, L] of [[.90, [.45, .64, .83]], [-.90, [.43]]]) for (const y of L) W2(b, 'wood', .98, .155, .028, (r() - .5) * .02, y, z + (z > 0 ? .022 : -.022), { c: mul(c, .84 + r() * .26), r: .007, rz: (r() - .5) * .018 });
    for (const s of [-1, 1]) W2(b, 'wood', .032, .18, 1.80, s * .482, .32, 0, { c: mul(c, .95), r: .008 });
  },
};
// Curtains on a rod above the head of the bed
function curtain(b, w, h, c, o = {}) { const k = o.open ?? .3, r = RNG(o.seed || 3); rod(b, 'brass', [[-w / 2 - .06, h, .05], [w / 2 + .06, h, .05]], .009, { c: [.86, .68, .38] }); for (const s of [-1, 1]) turn(b, 'brass', [[0, 0], [.016, .004], [.018, .018], [.008, .03], [0, .031]], s * (w / 2 + .06), h, .05, { rz: -s * PI / 2, c: [.9, .72, .4] });
  for (const s of [-1, 1]) { const q = w * k, x0 = s * (w / 2 - q / 2), ph = r() * 9; b.geo('soft', grid(n9(54), n9(20), (u, v) => { const x = x0 + (u - .5) * q * (1 - .10 * Math.sin(v * PI)), f = Math.sin(u * TAU * 5 + ph) * (.020 + .010 * v), y = h - .012 - v * (h - (o.y0 ?? .06)); return [x, y + .004 * Math.sin(u * 40), .05 + f, u * q * 1.6, v * 1.4]; }), 0, 0, 0, { c, uvs: [2, 2] }); }
}

// ---------- cupboards ----------
// A wardrobe with two doors, 1.16 wide and 2.02 high. One door is open by a hand's breadth, so that you can see a sleeve
function wardrobe(b, C, o = {}) {
  const c = C.wood, d = mul(c, .78), p = C.fill || mul(c, 1.10), m = C.pm || 'oak', w = o.w || 1.16, h = 2.0, t = .54;
  W2(b, 'oak', w, .10, t, 0, .11, t / 2, { c: d, r: .008 }); for (const s of [-1, 1]) for (const z of [.07, t - .06]) turn(b, 'oak', [[.018, 0], [.032, .01], [.036, .03], [.028, .055], [.034, .065]], s * (w / 2 - .06), 0, z, { c: d });
  for (const s of [-1, 1]) W2(b, 'oak', .030, h - .22, t - .02, s * (w / 2 - .017), .15 + (h - .22) / 2, t / 2, { c, r: .005 }); W2(b, 'oak', w - .04, h - .22, .014, 0, .15 + (h - .22) / 2, .012, { c: d }); W2(b, 'oak', w, .03, t, 0, h - .07, t / 2, { c, r: .006 }); W2(b, 'oak', w + .09, .045, t + .06, 0, h - .035, t / 2 + .01, { c: d, r: .016 }); W2(b, 'oak', w + .05, .035, t + .03, 0, h - .075, t / 2 + .006, { c, r: .012 });
  rod(b, 'oak', [[-w / 2 + .03, h - .30, t / 2], [w / 2 - .03, h - .30, t / 2]], .013, { c: d }); const cl = o.clothes || [[.34, .22, .16], [.24, .30, .34], [.50, .44, .32]]; cl.forEach((q, i) => Props.hangCloak(b, w / 2 - .15 - i * .10, h - .34, t / 2, PI / 2 - .1, 1.18, .30, q, { seed: i + 2 }));
  const door = (s, a) => inside(b, s * (w / 2 - .032), 0, t - .006, -s * a, () => { const W = w / 2 - .038, x = -s * W / 2, y0 = .17, H = h - .27; for (const e of [-1, 1]) W2(b, 'oak', .072, H, .026, x + e * (W / 2 - .036), y0 + H / 2, 0, { c, r: .005 }); for (const y of [y0 + .04, y0 + H * .46, y0 + H - .04]) W2(b, 'oak', W - .10, .08, .026, x, y, 0, { c, r: .005 }); for (const [ya, yb] of [[y0 + .08, y0 + H * .46 - .04], [y0 + H * .46 + .04, y0 + H - .08]]) { W2(b, m, W - .13, yb - ya, .010, x, (ya + yb) / 2, 0, { c: p, r: .003 }); W2(b, m, W - .20, yb - ya - .07, .016, x, (ya + yb) / 2, .002, { c: mul(p, 1.05), r: .007 }); } knob(b, -s * (W - .036), y0 + H * .46, .013, 0); for (const y of [y0 + .20, y0 + H - .20]) W2(b, 'iron', .03, .07, .008, -s * .014, y, .015, { c: [.4, .4, .42], r: .002 }); });
  door(-1, 0); door(1, o.open ?? .30);
}
// A chest at the foot of the bed
function chest(b, C, o = {}) { const c = C.wood, d = mul(c, .8), w = o.w || .86; W2(b, 'oak', w, .34, .42, 0, .21, 0, { c, r: .008 }); W2(b, 'oak', w + .03, .045, .45, 0, .028, 0, { c: d, r: .008 }); W2(b, 'oak', w + .03, .04, .45, 0, .398, 0, { c: mul(c, 1.05), r: .012 }); for (const s of [-1, 1]) { W2(b, 'iron', .035, .345, .008, s * w * .32, .21, .213, { c: [.3, .3, .32] }); W2(b, 'iron', .035, .008, .44, s * w * .32, .421, 0, { c: [.3, .3, .32] }); } W2(b, 'brass', .07, .08, .010, 0, .335, .214, { c: [.9, .72, .4], r: .003 }); if (o.blanket) Props.foldedBlanket(b, -.10, .42, 0, .46, .30, 2, o.blanket, { ry: .06 }); }
// A desk against the wall with a sloping lid, pigeonholes, letters and a chair in front of it
function desk(b, C, o = {}) {
  const c = C.wood, d = mul(c, .8), w = 1.10, H = .76; for (const s of [-1, 1]) for (const z of [.05, .50]) turn(b, 'oak', [[.012, 0], [.020, .02], [.014, .06], [.026, .16], [.018, .30], [.030, .46], [.022, .54], [.028, .60], [.028, H - .10]], s * (w / 2 - .05), 0, z, { c: d }); W2(b, 'oak', w, .10, .54, 0, H - .05, .275, { c, r: .006 }); W2(b, 'oak', w + .04, .026, .60, 0, H + .012, .285, { c: mul(c, 1.06), r: .008 }); for (const s of [-1, 1]) Room.drawer(b, s * .26, H - .05, .548, .44, .076, 0, { c });
  for (const s of [-1, 1]) W2(b, 'oak', .020, .30, .20, s * (w / 2 - .03), H + .175, .11, { c }); W2(b, 'oak', w - .02, .020, .21, 0, H + .335, .115, { c, r: .005 }); W2(b, 'oak', w - .06, .30, .012, 0, H + .175, .014, { c: d }); W2(b, 'oak', w - .06, .012, .18, 0, H + .19, .11, { c: d }); for (let i = -1; i <= 1; i++) W2(b, 'oak', .012, .29, .18, i * .26, H + .175, .11, { c: d });
  const r = RNG(o.seed || 5); for (let i = 0; i < 11; i++) { const col = i % 4, x = -.39 + col * .26, up = i % 2; W2(b, 'page', .13 + r() * .05, .004, .15, x + (r() - .5) * .04, H + (up ? .205 : .032) + Math.floor(i / 4) * .005, .115, { c: [.88, .82, .66], ry: (r() - .5) * .3, r: .001 }); }
  Room.paper(b, -.10, H + .028, .40, .20, .27, .12); Room.paper(b, .14, H + .028, .42, .18, .25, -.22); Room.inkwell(b, .36, H + .026, .34); Room.quill(b, .36, H + .05, .34, .6); put(b, 'stool', .02, 0, .86, { ry: .4, s: 1.12 });
}
// A deep chair with cushions, for the evening
function armchair(b, C, o = {}) {
  const c = C.wood, k = o.c || [.42, .20, .15]; for (const s of [-1, 1]) { turn(b, 'oak', [[.014, 0], [.024, .02], [.016, .06], [.028, .16], [.024, .24]], s * .29, 0, .25, { c }); W2(b, 'oak', .045, .26, .045, s * .28, .13, -.24, { c, r: .008 }); W2(b, 'oak', .055, .035, .56, s * .335, .62, .0, { c, r: .014 }); turn(b, 'oak', [[.018, 0], [.026, .06], [.016, .14], [.026, .26], [.018, .34]], s * .335, .28, .22, { c }); b.geo('cloth', rbox(.075, .30, .48, .030, 3), s * .315, .44, -.01, { c: mul(k, .9) }); }
  W2(b, 'oak', .66, .07, .58, 0, .265, 0, { c, r: .012 }); b.geo('cloth', rbox(.56, .15, .54, .055, 4), 0, .375, .02, { c: k }); inside(b, 0, .42, -.24, 0, () => { b.geo('cloth', rbox(.60, .72, .13, .055, 4), 0, .31, -.03, { rx: -.17, c: k }); b.geo('oak', arch(.66, .13, .07, .035), 0, .60, -.135, { rx: -.17, c }); }); Props.pillow(b, .04, .52, -.10, .36, .30, .14, { rx: -1.05, ry: .12, seed: 4, dent: .02, c: o.p || [.78, .70, .52] });
}
// A washstand with a bowl and a jug, and a towel over the rail
function wash(b, C, o = {}) { const c = C.wood, d = mul(c, .8); for (const s of [-1, 1]) for (const z of [-.16, .16]) W2(b, 'oak', .036, .74, .036, s * .27, .37, z, { c: d, r: .006 }); W2(b, 'oak', .62, .024, .40, 0, .752, 0, { c, r: .008 }); W2(b, 'oak', .56, .018, .34, 0, .20, 0, { c: d }); W2(b, 'oak', .60, .14, .016, 0, .83, -.19, { c, r: .005 }); const cl = o.clay || [.86, .88, .86]; turn(b, 'clay', [[0, .006], [.06, .004], [.07, .016], [.12, .05], [.165, .10], [.172, .104], [.158, .100], [.108, .046], [0, .022]], -.05, .764, .02, { c: cl, n: 40 }); b.geo('glass', new THREE.CylinderGeometry(.135, .135, .002, n9(36)), -.05, .832, .02, { c: [.8, .9, .92] }); put(b, 'jug', .20, .764, -.05, { s: .85, ry: 2.4 }); rod(b, 'oak', [[-.29, .60, .185], [.29, .60, .185]], .009, { c: d }); Room.cloth(b, .03, .604, .195, .26, .40, 0, o.towel || [.80, .76, .66], { edge: -.2, seed: 2 }); }

void V3; void noise3;
return { FRAME, curtain, wardrobe, chest, desk, armchair, wash, inside };
})();
const Fu = $furn9;
// ---- grand.js
const $grand = (() => {
// The big places of the four trades that never had one of their own: the merchant's warehouse at the harbour, the company house in the mine yard, the hall behind the lantern house, and the potion room over the herb shop.
// Gideon Plumb sells all of them. Behind each there is a storeroom (store.js) and rooms where one can live (growth.js, dwell.js).
// S.gr9 = { trade, mine, delve, herb: the day you bought it, lot { d, k, n, p, got }: what the skipper wants to get rid of, h { n: how many miners sleep in your house, lv: where they dig, last }: the miners, bath: the last day you had a bath }





  

  
    
     
    
  

let G = null; const { put } = Props, OK = [.62, .47, .34], DARK = [.40, .30, .21], PALE = [.92, .84, .66], IRON = [.42, .42, .45], BLACK = [.23, .23, .25], SM = () => light$grand() ? .5 : 1, seg = n => Math.max(8, Math.round(n * SM()));
const st = () => S.gr9 ||= {}, own = k => !!S?.gr9?.[k];
const ROOMK = { trade: 'whouse', mine: 'cohouse', delve: 'lhall' }, KOF = { whouse: 'trade', cohouse: 'mine', lhall: 'delve' };

// ---------- what they are, and who may have them ----------
const mineRank = () => S.gu?.mine?.r || 0;
const BIG9 = {
  trade: { n: 'The warehouse at the harbour', cost: 26000, may: () => has9('trade') && Wa.step() > 1, d: 'The tall stone house, two doors down from the brewery. Room for twice as much, a gate for the wagon, and once a week a skipper who wants to get rid of a whole load.' },
  mine: { n: 'The company house in the mine yard', cost: 9500, may: () => !!S.q.f.bram && (cameAs(S) === 'mine' || mineRank() > 1), d: 'Nobody has done any paperwork in there for years. Bays for half as much ore again, a table to wash it on, and three beds for miners who work for you.' },
  delve: { n: 'The hall behind your lantern house', cost: 18000, may: () => has9('delve'), d: 'The old lantern store, right behind the wall. Stands for your armour, glass cases for what you’ve brought up, and a proper bath.' },
  herb: { n: 'A potion room over your herb shop', get cost() { return Pot.CLEAR; }, may: () => has9('herb') && !!S.sm?.herb, d: 'Under the roof of the old brewhouse there’s the best potion room that this town ever had. Gideon has measured it, and he would build you one just like it on top of your shop, with two fireplaces and a marble slab.' },
};
const forSale = k => !own(k) && BIG9[k].may();
Wr$grand.lets.push(draw => Object.keys(BIG9).filter(forSale).map(k => { const q = BIG9[k], c = Wr$grand.cut('build', q.cost); return P.row(q.n, q.d, null, P.buy(c, () => { if (!buy(k)) return toast(`For that you need ${fmt(c)} crowns.`, 'bad'); draw?.(); })); }));
function buy(k) {
  if (!forSale(k)) return false; let ok;
  if (k === 'herb') { const sm = S.sm.herb; ok = Wr$grand.deal('build', BIG9.herb.cost, () => Pot.clear()); if (ok) S.sm.herb = sm || 1; } else ok = Wr$grand.deal('build', BIG9[k].cost, () => pay(BIG9[k].cost));
  if (!ok) return false; st()[k] = S.day; if (k === 'mine') st().h ||= { n: 0, lv: Math.max(0, S.permit || 0) }; fresh9(); sfx('coins', 8); changed('own'); changed('stock'); G.city && signs(G.city); G.save();
  close(true); P.note(BIG9[k].n, { trade: ['Gideon gives you a key that’s as long as your hand. “It sticks. You have to lift the door a bit.”', 'You’ll find the warehouse at the harbour. The stairs behind the storeroom lead to three rooms where one could live.'], mine: ['Gideon gives you the key to the company house. There’s still a tag on it from old Tolliver’s time.', 'It’s in the yard of the mine, right across from the winding tower. There are three beds in it. If you want somebody to sleep in them, hang a tag on the hook.'], delve: ['Gideon’s people have broken through the back wall of your lantern house. It took them one morning. The wall was only one brick thick.', 'The door is next to the window.'], herb: ['It takes them a day and three trips with the big cart. In the evening the smoke of the first fire goes straight up out of your own chimney.', 'There’s a new door in your herb shop, and behind it a staircase. It leads up to the potion room.'] }[k]); return true;
}
function fresh9() { for (const id of ['sm_delve', 'sm_herb', 'stillroom', 'whouse', 'cohouse', 'lhall']) { const m = G.rooms?.get(id); if (m && m !== G.cur) { m.free(); G.rooms.delete(id); } } G.dirty = true; }

// ---------- the merchant: what a skipper wants to get rid of ----------
const LOTDAY = 5, WHY = ['His buyer in Tamar has gone out of business.', 'He needs the space for something else.', 'He’s two days late, and nobody has waited for him.', 'He’s going home for good, and he wants to go with an empty ship.'];
function lot() {
  const s = st(), d = Math.floor(S.day / LOTDAY); if (s.lot?.d === d) return s.lot; const r = RNG(d * 733 + 41), L = Wa.goods().filter(k => Wa.WARE[k].t >= Math.max(1, Wa.step() - 1)), k = L[Math.floor(r() * L.length)]; return s.lot = { d, k, n: Math.round(Wa.load() * (1.1 + .6 * r())), p: Math.round(Wa.WARE[k].p * (.74 + .08 * r())), got: 0 };
}
function lotSheet() {
  const q = lot(), W = Wa.WARE[q.k], all = q.n * q.p, left = LOTDAY - S.day % LOTDAY; P.sheet('The skipper’s load', q.got ? 'You have bought it' : `He’s here for ${left} more ${left > 1 ? 'days' : 'day'}`, () => q.got ? [el('p', 'note', 'He sailed with the next tide. In a few days somebody else will lie at the quay with something that they don’t want to take home again.'), el('div', 'acts', btn('Look at the store', () => { close(true); Wb.book('store'); }))] : [P.rows(P.row(Wa.count(q.k, q.n), `${WHY[q.d % 4]} He only sells all of it together: ${crowns(q.p)} for each. Today it would cost you ${crowns(Wa.buyAt(q.k))} in town.`, null, Wa.cap() - Wa.full() < q.n ? el('span', 'has', 'You haven’t got enough room') : P.buy(all, () => { if (!pay(all)) return toast(`For that you need ${fmt(all)} crowns.`, 'bad'); Wa.put(q.k, q.n, q.p); q.got = 1; sfx('coins', 8); toast(`${Wa.count(q.k, q.n)}. Two men have carried everything in.`, 'good', 5000); changed('own'); G.save(); lotSheet(); }))), el('p', 'note', 'If you put it all on the market here at once, the price goes down. Send some of it away on the cart.')], { size: 'small' });
}

// ---------- the miners who sleep in the company house ----------
const HANDS = [['Colm Hardie', 'He whistles in the shaft. The others have got used to it.'], ['Britt Sundgren', 'She worked in the coal for nine years. She says that it’s nice to see something shiny for once.'], ['Walter Finch', 'He’s the oldest one in the mine, and he’s never been late.']];
const GRAMS = 150, LV = () => dig.L.map((l, i) => i).filter(i => i < 7 && dig.L[i].by === undefined && !dig.L[i].under && canGo(i));
const mix = i => { const O = dig.L[i].ore, t = O.reduce((a, q) => a + q[1], 0); return O.map(([k, w]) => [k, w / t]); };
const dayOf = i => mix(i).reduce((a, [k, w]) => a + oreValue(k, GRAMS * w), 0), wage9 = i => { const v = 5 + dayOf(i) * .6; return v < 100 ? Math.round(v) : Math.round(v / 5) * 5; };
const hands = () => { const h = st().h ||= { n: 0, lv: 0 }; if (!LV().includes(h.lv)) h.lv = LV().at(-1) ?? 0; return h; };
const TELL = { trade: 'Gideon Plumb has sent you a note. The old warehouse at the harbour is for sale, and he thought of you first.', mine: 'Gideon Plumb has sent you a note. The company house in the mine yard is for sale, with bays for ore and three beds for miners.', delve: 'Gideon Plumb has sent you a note. He’s measured the lantern house, and there’s a whole hall behind your back wall.', herb: 'Gideon Plumb has sent you a note. He’d like to build a potion room on top of your herb shop.' };
function morning(L) {
  for (const k in BIG9) if (forSale(k) && S.money >= Wr$grand.cut('build', BIG9[k].cost) * .7 && !S.seen['gd' + k]) { S.seen['gd' + k] = 1; L.push(TELL[k]); break; }
  if (!own('mine')) return; const h = hands(); if (!h.n) return; const w = wage9(h.lv) * h.n; if (S.money < w) { h.last = { no: 'money' }; L.push('You couldn’t pay your miners, so they stayed in bed.'); return; } let free = room('ore'); if (free < 20) { h.last = { no: 'room' }; L.push('There’s no more room for ore, so your miners had the day off. You didn’t have to pay them.'); return; }
  pay(w); const r = RNG(S.day * 71 + 5), got = {}; for (const [k, q] of mix(h.lv)) { const g = Math.min(free, Math.round(GRAMS * h.n * q * (.8 + .4 * r()))); if (g > 0) { S.ore[k] += g; got[k] = g; free -= g; } } h.last = { got, w }; h.all = (h.all || 0) + Object.values(got).reduce((a, b) => a + b, 0); changed('ore'); L.push(`Your miners have brought up ${say9(got)}. You paid them ${crowns(w)}.`);
}
const say9 = got => { const L = Object.entries(got).map(([k, g]) => `${fmt(g)} g of ${METALS[k].name.toLowerCase()} ore`); return L.length > 1 ? `${L.slice(0, -1).join(', ')} and ${L.at(-1)}` : L[0] || 'nothing'; };
function crewSheet() {
  const h = hands(); P.sheet('Your miners', () => h.n ? `${h.n} of 3 beds are taken` : 'Three beds, and nobody in them', draw => [P.rows(...HANDS.map(([n, d], i) => i < h.n ? P.row(n, d, null, i === h.n - 1 ? btn('Let them go', () => { h.n--; sfx('set'); draw(); G.save(); }) : null) : i === h.n ? P.row('A free bed', `${n} would like it. ${crowns(wage9(h.lv))} a day, and the soup is on you.`, null, btn('Agreed', () => { h.n++; sfx('good'); toast(`${n} moves in this evening.`, 'good', 4000); draw(); G.save(); }, { pri: 1 })) : P.row('A free bed', ''))),
    P.h4('Where they dig'), el('div', 'chips', LV().map(i => btn(dig.L[i].name, () => { h.lv = i; draw(); G.save(); }, { pri: h.lv === i }))), el('p', 'note', `They bring up what there is down there: ${mix(h.lv).map(([k]) => METALS[k].name.toLowerCase()).join(', ')}. About ${fmt(GRAMS)} g a day each, for ${crowns(wage9(h.lv))}. They leave the stones to you.`),
    h.last ? P.rows(P.row('Last night', h.last.no === 'money' ? 'You couldn’t pay them.' : h.last.no ? 'The bays were full, so they had the day off.' : `They brought up ${say9(h.last.got)}.`)) : null], { size: 'mid' });
}
// Whoever washes their ore finds a bit more in it. Called when the bag is emptied (game.js), with what has gone into the bins
function washed(got) { if (!own('mine')) return 0; let sum = 0, free = room('ore'); for (const k in got) { const g = Math.min(free, Math.round(got[k] * .08)); if (g > 0) { S.ore[k] += g; sum += g; free -= g; } } if (sum) { st().h ||= { n: 0, lv: 0 }; st().h.wash = (st().h.wash || 0) + sum; } return sum; }
function washSheet() { const w = st().h?.wash || 0; P.note('The washing table', ['Everything you bring up goes over this table first. The water carries the sand away, and what’s heavy stays in the grooves.', w ? `So far you’ve got ${fmt(w)} g of ore out of it that you would have thrown away otherwise.` : 'About a twelfth more is left over in the end than if you had only looked through it by hand.']); }

// ---------- the hall behind the lantern house ----------
const fresh = () => S?.gr9?.bath === S?.day ? 15 : 0; // life you have more after a bath, until the next morning (fight.js)
async function bathe() {
  if (st().bath === S.day) return toast('You’ve already had a bath today. Your fingers are still wrinkled.', '', 3500); if (G.busy) return; G.busy = true; await fade(true); sfx('splash'); G.clock?.(.75); st().bath = S.day; await new Promise(r => setTimeout(r, 900)); await fade(false); G.busy = false; toast('You stay in until the water is only warm. Until tomorrow you can take more than usual: 15 more life, wherever you fight.', 'good', 7000); G.save();
}
const more = () => own('delve') ? 1.25 : 1; // what collectors pay more, because they can look at things in peace (cellars.js)

// ---------- furniture ----------
const spin = (x, z, ry, lx, lz) => [x + lx * Math.cos(ry) + lz * Math.sin(ry), z - lx * Math.sin(ry) + lz * Math.cos(ry)];
const water = () => WM ||= new THREE.MeshStandardMaterial({ color: 0x21403c, roughness: .07, metalness: .05, transparent: true, opacity: .72, envMapIntensity: 1.3 }); let WM = null;
function pool(I, w, d, x, y, z, ry = 0, rx = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-PI / 2 + rx), water()); m.position.set(x, y, z); m.rotation.y = ry; m.renderOrder = 2; I.scene.add(m); return m; }
function hanging(b, I, x, z, h, k = 8, o = {}) { Room.lantern(b, x, h - .72, z, h); I.lamp(x, h - .66, z, k, { f: 1.4, r: 8.5, day: .4, ...o }); }
// A rack for goods: four floors, and two rows one behind the other on each. Gives back where things can stand
const FLOORS = [.17, .86, 1.55, 2.24];
function rack9(b, x, z, ry, w, slots) {
  const D = 1.02, c = [.70, .56, .42]; inside$grand(b, x, 0, z, ry, () => { const n = Math.max(2, Math.round(w / 1.7) + 1); for (let i = 0; i < n; i++) { const X = -w / 2 + .05 + i * (w - .1) / (n - 1); for (const e of [.05, D - .05]) W2$grand(b, 'oak', .10, 2.95, .10, X, 1.475, e, { c, r: .012 }); W2$grand(b, 'oak', .06, .06, D - .1, X, 2.88, D / 2, { c: mul(c, .85) }); }
    for (const y of FLOORS) { for (const e of [.05, D - .05]) W2$grand(b, 'oak', w, .09, .05, 0, y - .075, e + (e > .5 ? .06 : -.02), { c: mul(c, .86), r: .008 }); for (let i = 0; i < 5; i++) W2$grand(b, 'wood', w - .04, .028, .185, 0, y - .015, .10 + i * .205, { c: mul(PALE, .74 + (i * 7 % 3) * .05), r: .005 }); } });
  const [sx, sz] = spin(x, z, ry, 0, D / 2), t = Math.abs(Math.sin(ry)) > .5; b.solid(sx, sz, t ? D + .12 : w, t ? w : D + .12); const m = Math.floor((w - .25) / .42); for (const y of FLOORS) for (const e of [.72, .30]) for (let i = 0; i < m; i++) { const [X, Z] = spin(x, z, ry, (i - (m - 1) / 2) * .42, e); slots.push({ x: X, y, z: Z, ry, i, m }); }
}
// The wares themselves. The same things as in the lock-up, but each kind is drawn only once for all of its pieces
function wares(I) {
  const L = Object.entries(S.mw?.st || {}).sort((a, c) => c[1].n - a[1].n), key = Wa.cap() + L.map(([k, e]) => k + e.n).join(), SL = I.slots9; if (I.wk9 === key) return; I.wk9 = key; if (I.wg9) { I.scene.remove(I.wg9); I.wg9.traverse(o => { o.geometry?.dispose?.(); o.dispose?.(); }); } const g = I.wg9 = new THREE.Group(), per = Math.max(1 / 3, Wa.cap() / (SL.length * .82)); let at = 0;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = V3(0, 1, 0), one = V3(1, 1, 1); for (const [k, e] of L) { const wide = ['crate', 'bale'].includes(Wa.WARE[k].sh), put = []; for (let n = Math.ceil(e.n / per); n > 0 && at < SL.length; n--) { let q = SL[at]; if (wide && q.i === q.m - 1) { q = SL[++at]; if (!q) break; } put.push(q); at += wide ? 2 : 1; } if (!put.length) continue;
    const p = goods(k); p.updateMatrixWorld(true); p.traverse(m => { if (!m.isMesh) return; const N = new THREE.InstancedMesh(m.geometry, m.material, put.length); put.forEach((q, i) => { const [X, Z] = spin(q.x, q.z, q.ry, wide ? .21 : 0, 0); M.compose(V3(X, q.y, Z), Q.setFromAxisAngle(UP, q.ry + ((i * 7) % 5 - 2) * .02), one).multiply(m.matrixWorld); N.setMatrixAt(i, M); }); N.castShadow = N.receiveShadow = true; N.frustumCulled = false; g.add(N); }); }
  I.scene.add(g);
}
const chalk = (b, x, y, z, ry, w, h, n, o = {}) => inside$grand(b, x, y, z, ry, () => { W2$grand(b, 'wood', w + .12, h + .12, .035, 0, 0, .02, { c: OK, r: .008 }); W2$grand(b, 'painted', w, h, .014, 0, 0, .042, { c: [.030, .034, .038] }); for (let i = 0; i < n; i++) { const Y = h / 2 - (i + .8) * h / (n + .6); W2$grand(b, 'painted', w * (.26 + .09 * ((i * 3) % 4)), .013, .004, -w * .22, Y, .052, { c: [.72, .72, .70] }); if (!o.plain) W2$grand(b, 'painted', w * .10, .013, .004, w * .36, Y, .052, { c: [.80, .74, .50] }); } });
function gate(b, x, z, ry, w, h, c) { inside$grand(b, x, 0, z, ry, () => { W2$grand(b, 'oak', w, h, .012, 0, h / 2, .014, { c: [.10, .08, .06] }); W2$grand(b, 'oak', w + .2, .18, .16, 0, h + .06, .06, { c: mul(OK, .7), r: .015 }); for (const s of [-1, 1]) { W2$grand(b, 'oak', .16, h + .04, .16, s * (w / 2 + .02), h / 2, .06, { c: mul(OK, .7), r: .015 }); const n = 7, q = (w / 2 - .04) / n; for (let i = 0; i < n; i++) W2$grand(b, 'oak', q - .006, h - .06, .04, s * (.02 + (i + .5) * q), h / 2 - .01, .045, { c: mul(c, .82 + .07 * ((i * 3 + (s > 0 ? 1 : 0)) % 4)), r: .008 }); for (const y of [.5, h - .5]) W2$grand(b, 'iron', w / 2 - .25, .05, .014, s * (w / 4 + .06), y, .076, { c: IRON, r: .003 }); } W2$grand(b, 'oak', w * .62, .11, .07, 0, h * .56, .11, { c: mul(OK, .66), r: .012 }); for (const s of [-1, 1]) W2$grand(b, 'iron', .06, .2, .05, s * w * .24, h * .56, .10, { c: IRON }); }); }
function strongdesk(b, x, z, ry, w = 1.7) { inside$grand(b, x, 0, z, ry, () => { W2$grand(b, 'oak', w, .05, .72, 0, .80, .40, { c: OK, r: .012 }); for (const s of [-1, 1]) { W2$grand(b, 'oak', .42, .70, .62, s * (w / 2 - .24), .40, .40, { c: mul(OK, .86), r: .01 }); for (const y of [.22, .44, .66]) { W2$grand(b, 'oak', .35, .18, .02, s * (w / 2 - .24), y, .715, { c: OK, r: .006 }); b.geo('brass', new THREE.SphereGeometry(.014, 10, 8), s * (w / 2 - .24), y, .735, { c: [.86, .68, .38] }); } } W2$grand(b, 'oak', w - .8, .10, .03, 0, .72, .72, { c: mul(OK, .9), r: .006 }); }); }

// ---------- the warehouse ----------
const mood = { exposure: 1.16, bloom: .08, vig: .5, sat: 1.04 };
ROOMS.whouse = { id: 'whouse', n: 'Your warehouse', sub: 'Tar, tea, and a floor that has carried heavier things than you', at: [4.5, 3.75, 0], from: { cart: [1.05, -1.1, -.9] }, sun: [4, 9, 10], hemi: 3.0, hemiN: 1.0, sunK: 6.4, env: 1.4, mood: { ...mood, exposure: 1.26 }, step: 'wood', view: 0,
  build(b, I) {
    const W = 13, D = 9.4, H = 4.2, X = W / 2, Z = D / 2; shell(b, I, { w: W, d: D, h: H, wall: 'rubble', wc: [1.02, .98, .90], dc: mul(DARK, .9), holes: { s: [{ x: -4.5, y: 0, w: 1.1, h: 2.1, door: 1, c: mul(OK, .8) }, { x: -1.7, y: 1.5, w: 1.3, h: 1.5, c: OK }, { x: 1.7, y: 1.5, w: 1.3, h: 1.5, c: OK }], n: [], e: [{ x: 1.3, y: 1.7, w: 1.1, h: 1.4, c: OK }], w: [] } });
    boards(b, 'wood', -X, -Z, X, Z, 0, [.70, .56, .42], { w: .26, dir: 1 }); beams(b, W, D, H, { c: [.46, .35, .25], main: 1, posts: [-2.0, 2.9], gap: 1.3 });
    // the racks: along the west wall and half of the north wall
    I.slots9 = []; rack9(b, -X, .55, PI / 2, 5.4, I.slots9); rack9(b, -2.55, -Z, 0, 5.4, I.slots9); I.spot('goods', -4.4, 1.3, -1.9, 'What’s in the warehouse', 3.0); { const c = [.66, .52, .38]; inside$grand(b, -1.0, 0, -Z + 1.12, 0, () => { for (const s of [-1, 1]) rod$grand(b, 'oak', [[s * .22, 0, .52], [s * .22, 2.75, .04]], .026, { n: 1, k: 10, c }); for (let i = 0; i < 9; i++) rod$grand(b, 'oak', [[-.22, .28 + i * .28, .47 - i * .0485], [.22, .28 + i * .28, .47 - i * .0485]], .016, { n: 1, k: 8, c: PALE }); }); b.solid(-1.0, -Z + 1.42, .5, .5); }
    // the gate with the wagon
    gate(b, 2.9, -Z, 0, 3.1, 3.0, [.42, .48, .46]); { const g = new THREE.Group(); g.position.set(2.9, 0, -Z + 1.75); I.scene.add(g); I.cart9 = { g, at: [2.9, -Z + 1.75, 0], y: .6 }; b.solid(2.9, -Z + 1.7, 1.5, 2.6); I.spot('cart', 2.9, .9, -Z + 2.6, 'Look after the carts', 2.4); }
    // a hoist on the big beam, with a net of sacks on its hook
    { const x = -.2, z = -.55; W2$grand(b, 'iron', .10, .16, .10, x, H - .46, z + .5, { c: IRON }); for (const s of [-1, 1]) b.geo('oak', new THREE.CylinderGeometry(.15, .15, .035, seg(24)), x + s * .045, H - .62, z + .5, { rz: PI / 2, c: OK }); const RP = [.50, .39, .24], q = z + .36; rod$grand(b, 'soft', [[x, H - .62, q], [x, 3.08, q]], .014, { n: 1, k: 6, c: RP }); put(b, 'crate', x, 2.18, q, { s: .92, ry: .35 }); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) rod$grand(b, 'soft', [[spin(x, q, .35, sx * .27, sz * .14)[0], 2.585, spin(x, q, .35, sx * .27, sz * .14)[1]], [x, 3.08, q]], .009, { n: 1, k: 5, c: RP }); rod$grand(b, 'soft', [[x, H - .62, z + .64], [1.4, 2.35, .16], [2.80, 1.18, .12]], .012, { n: 14, k: 6, c: RP }); W2$grand(b, 'oak', .06, .34, .06, 2.80, 1.18, .13, { c: PALE, r: .01 }); }
    // sacks around one of the posts, a sack barrow with a bale on it, and a coil of rope
    { for (const [x, z, r] of [[-2.42, -.18, .3], [-2.3, .38, 1.4], [-1.62, .34, 2.4]]) sack(b, x, 0, z, [.40, .34, .24], { s: 1.05, bag: [[.36, .29, .19], [.42, .35, .24], [.34, .27, .17]][Math.round(r) % 3] }); b.solid(-2.05, .12, 1.3, .95); inside$grand(b, -1.05, 0, .75, .55, () => { for (const s of [-1, 1]) { rod$grand(b, 'oak', [[s * .21, .10, .02], [s * .21, .75, -.18], [s * .25, 1.28, -.46]], .021, { n: 8, k: 10, c: OK }); b.geo('oak', new THREE.CylinderGeometry(.12, .12, .045, seg(24)), s * .28, .12, -.05, { rz: PI / 2, c: mul(OK, .8) }); } rod$grand(b, 'iron', [[-.29, .12, -.05], [.29, .12, -.05]], .012, { n: 1, k: 8, c: IRON }); for (const y of [.35, .62, .9]) W2$grand(b, 'oak', .42, .05, .02, 0, y, -.05 - (y - .1) * .30, { c: PALE, r: .005 }); W2$grand(b, 'iron', .44, .015, .26, 0, .05, .14, { c: IRON, r: .003 }); W2$grand(b, 'cloth', .46, .56, .30, 0, .345, .15, { c: [.30, .27, .20], r: .07 }); for (const y of [.2, .48]) W2$grand(b, 'soft', .475, .025, .315, 0, y, .15, { c: [.5, .4, .26], r: .07 }); }); b.solid(-1.05, .75, .7, .7); }
    // the counting corner: a desk, the prices above it, a stool
    strongdesk(b, X, 1.75, -PI / 2, 1.9); b.solid(X - .42, 1.75, .84, 1.9); put(b, 'ledger', X - .42, .825, 1.8, { ry: -PI / 2, alt: () => { W2$grand(b, 'cloth', .26, .035, .36, X - .42, .84, 1.8, { c: [.16, .22, .20], r: .008 }); } }); Room.inkwell(b, X - .3, .825, 2.35); Props.candle(b, X - .26, .825, 1.2, .1); put(b, 'stool', X - 1.25, 0, 1.75, { s: 1.15 }); chalk(b, X, 2.1, 2.95, -PI / 2, 1.0, 1.3, 9); I.spot('prices', X - .3, 1.3, 1.9, 'Look at today’s prices', 2.3);
    // the table in the middle with the scales, and this morning's notes
    Room.table(b, .9, 1.55, 2.3, 1.0, .84, { c: [.68, .54, .40] }); b.solid(.9, 1.55, 2.3, 1.0); Room.scales(b, .3, .845, 1.5, .15, 2.0); for (let i = 0; i < 5; i++) W2$grand(b, 'painted', .16, .003, .21, 1.35 + .05 * i, .846 + i * .0032, 1.55 - .03 * i, { c: [.86, .82, .70], ry: .3 * i - .5 }); put(b, 'jug', 1.85, .845, 1.25, { s: .8 }); I.spot('wish', 1.35, 1.0, 1.6, 'Read the notes from this morning', 1.9);
    // what the skipper has had brought in, under the west window
    { const x = -1.75, z = Z - .75; for (let j = 0; j < 2; j++) for (let i = 0; i < 3 - j; i++) put(b, 'crate', x + (i - (2 - j) / 2) * .82, j * .5, z, { ry: ((i * 5 + j) % 3 - 1) * .05, s: 1.02 }); for (const [q, w9, r] of [[-1.72, .3, .2], [-2.12, -.25, 1.4]]) sack(b, x + q, 0, z + w9 * .6, [.40, .34, .24], { s: 1.05, bag: [.36, .29, .19] }); b.solid(x - .4, z, 3.3, .95); inside$grand(b, x + 1.6, 0, z + .1, PI + .25, () => { for (const s of [-1, 1]) rod$grand(b, 'oak', [[s * .26, 0, .16], [s * .2, 1.15, 0]], .02, { n: 1, k: 8, c: OK }); }); chalk(b, x + 1.6, .82, z + .06, PI + .25, .5, .5, 4, { plain: 1 }); b.solid(x + 1.6, z + .1, .7, .4); I.spot('lot', x + .4, 1.0, z - .3, () => lot().got ? 'The skipper’s load. You’ve bought it' : 'Look at the skipper’s load', 2.4); }
    // barrels on their sides in the corner by the door to the storeroom, bales, a sack barrow, ropes on the posts
    for (const [x, y, z] of [[5.05, .33, -3.95], [5.75, .33, -3.95], [5.4, .92, -3.95]]) Tr.cask(b, x, y, z, .33, .86, [.46, .31, .19]); b.solid(5.4, -3.98, 1.5, 1.0); for (const [x, y, z, c] of [[-5.6, .24, 3.95, [.30, .27, .20]], [-4.72, .24, 4.0, [.36, .14, .12]], [-5.2, .72, 3.97, [.16, .20, .28]]]) { W2$grand(b, 'cloth', .82, .47, .56, x, y, z, { c, r: .07 }); for (const s of [-.24, .24]) W2$grand(b, 'soft', .025, .485, .575, x + s, y, z, { c: [.5, .4, .26], r: .07 }); } b.solid(-5.2, 3.97, 1.8, .7);
    for (const x of [-2.0, 2.9]) for (let i = 0; i < 5; i++) b.geo('soft', new THREE.TorusGeometry(.125 - .004 * i, .011, 7, seg(26)), x + (x > 0 ? 0 : .01), 1.70 - i * .008, .125 + i * .019, { s: [1, 1.5, 1], c: mul([.50, .39, .24], .85 + .07 * (i % 3)) }); for (const x of [-2.0, 2.9]) rod$grand(b, 'iron', [[x, 1.86, .08], [x, 1.84, .22], [x, 1.89, .25]], .010, { c: IRON }); put(b, 'broom', 5.75, 0, 4.55, { rz: .07 }); put(b, 'barrel', 3.2, 0, 4.25, { s: 1 }); b.solid(3.2, 4.25, .7, .7);
    for (const [x, z, sh] of [[-3.6, .9, 0], [1.0, .55, 1], [4.6, 1.9, 0], [4.4, -2.4, 0], [-1.2, -2.4, 0]]) hanging(b, I, x, z, H - .1, 13, { sh });
    I.who('porter9', -3.3, 2.0, 2.3, 'fold', { mute: 1, when: () => S.hour > 7 && S.hour < 18.5, spec: { n: 'A porter', skin: 1, hair: 0x4a3524, style: 'short', beard: 1, age: .45, w: 1.12, out: 'apron', c1: 0x5a5444, c2: 0x35302a, c3: 0x8a7a5c, apC: 0x6a5238, h: 1.04, eye: 0x4a5a5a } }); I.spot('out', 4.5, 1.2, Z, 'Out to the harbour', 1.9);
  },
  enter(I) { Wa.tick(); fit9(I); wares(I); }, tick(I) { fit9(I); wares(I); } };

// ---------- the company house ----------
const BAYS = 6, BW = 1.12, BX0 = -5.45; // the ore bays along the north wall
function heaps(I) {
  const L = MK.map(k => [k, S.ore[k] || 0]).filter(q => q[1] >= 1).sort((a, c) => c[1] - a[1]).slice(0, BAYS), key = L.map(([k, g]) => k + Math.ceil(Math.sqrt(g / 25))).join(); if (I.ok9 === key) return; I.ok9 = key; if (I.og9) { I.scene.remove(I.og9); I.og9.geometry.dispose(); I.og9.dispose(); I.og9 = null; } if (!L.length) return;
  const P9 = [], r = RNG(99); L.forEach(([k, g], i) => { const n = Math.min(150, 14 + Math.round(Math.sqrt(g / 25) * 9)), cx = BX0 + (i + .5) * BW, R = Math.min(.47, .19 + n * .0026), mc = METALS[k].c; for (let j = 0; j < n; j++) { const f = j / n, a = j * 2.4, q = R * Math.sqrt(1 - f) * (.55 + .45 * r()), y = .06 + f * R * 1.15, s = .06 + r() * .06; P9.push([cx + Math.cos(a) * q, y, -3.55 + Math.sin(a) * q * 1.05, s, r() * 6, r() * 6, r() < .42 ? mul(mc, .55 + .35 * r()) : mul([.36, .33, .30], .7 + .5 * r())]); } });
  const geo = new THREE.IcosahedronGeometry(1, 0); { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const h = Math.sin(p.getX(i) * 12.9 + p.getY(i) * 78.2 + p.getZ(i) * 37.7) * 43758.5, q = .82 + .3 * (h - Math.floor(h)); p.setXYZ(i, p.getX(i) * q, p.getY(i) * q * .8, p.getZ(i) * q); } geo.computeVertexNormals(); }
  const N = I.og9 = new THREE.InstancedMesh(geo, OM ||= new THREE.MeshStandardMaterial({ roughness: .62, metalness: .22, flatShading: true }), P9.length), O = new THREE.Object3D(), C = new THREE.Color(); P9.forEach(([x, y, z, s, a, e, c], i) => { O.position.set(x, y, z); O.rotation.set(a, e, a * 2); O.scale.setScalar(s); O.updateMatrix(); N.setMatrixAt(i, O.matrix); N.setColorAt(i, C.setRGB(...c)); }); N.castShadow = N.receiveShadow = true; N.frustumCulled = false; I.scene.add(N);
}
let OM = null;
function bunk(b, x, z, ry, c) { inside$grand(b, x, 0, z, ry, () => { for (const sx of [-1, 1]) for (const e of [.05, .83]) W2$grand(b, 'oak', .08, 1.95, .08, sx * 1.0, .975, e, { c: OK, r: .01 }); [.42, 1.36].forEach((y, i) => { W2$grand(b, 'oak', 2.0, .14, .04, 0, y - .04, .86, { c: OK, r: .008 }); W2$grand(b, 'oak', 2.0, .14, .04, 0, y - .04, .03, { c: OK, r: .008 }); W2$grand(b, 'soft', 1.92, .15, .78, 0, y + .06, .44, { c: [.62, .56, .44], r: .05 }); W2$grand(b, 'cloth', 1.30, .07, .84, .30, y + .13, .45, { c: c[i], r: .03 }); W2$grand(b, 'cloth', .40, .12, .56, -.72, y + .16, .44, { c: [.80, .77, .70], r: .05 }); }); for (const y of [.62, .92, 1.2]) rod$grand(b, 'oak', [[.55, y, .90], [.98, y, .90]], .018, { n: 1, k: 8, c: PALE }); W2$grand(b, 'oak', .06, 1.36, .05, .55, .68, .90, { c: OK, r: .008 }); }); const [X, Z] = spin(x, z, ry, 0, .45), t = Math.abs(Math.sin(ry)) > .5; b.solid(X, Z, t ? .95 : 2.1, t ? 2.1 : .95); }
ROOMS.cohouse = { id: 'cohouse', n: 'Your company house', sub: 'Three beds, a warm stove, and a lot of ore', at: [1.0, 3.2, 0], sun: [5, 8, 10], hemi: 2.1, hemiN: .65, sunK: 5.4, env: 1.2, mood, step: 'stone', view: 1,
  build(b, I) {
    const W = 12, D = 8.4, H = 3.3, X = W / 2, Z = D / 2; shell(b, I, { w: W, d: D, h: H, wall: 'plaster', wc: [.96, .92, .82], dc: DARK, holes: { s: [{ x: -1.0, y: 0, w: 1.0, h: 2.05, door: 1, c: mul(OK, .75) }, { x: -3.4, y: 1.0, w: 1.3, h: 1.25, c: OK }, { x: 2.0, y: 1.0, w: 1.3, h: 1.25, c: OK }], n: [], e: [], w: [{ x: -.55, y: 1.2, w: 1.1, h: 1.15, c: OK }] } });
    slabs(b, 'stone', -X, -Z, X, Z, 0, .62, [.70, .68, .64], [.62, .60, .57]); beams(b, W, D, H, { c: [.42, .32, .23], main: 1, posts: [-1.9, 1.25], gap: 1.1 }); for (const [x, z, sx, sz] of [[0, -Z + .012, W, .02], [-X + .012, 0, .02, D], [X - .012, 0, .02, D]]) W2$grand(b, 'rubble', sx, 1.05, sz, x, .525, z, { c: [.80, .76, .70], r: .006 });
    // the bays for the ore
    for (let i = 0; i <= BAYS; i++) { const x = BX0 + i * BW; W2$grand(b, 'oak', .10, 1.12, .10, x, .56, -Z + 1.32, { c: OK, r: .012 }); for (let j = 0; j < 4; j++) W2$grand(b, 'oak', .045, .235, 1.28, x, .13 + j * .245, -Z + .66, { c: mul(OK, .84 + (j * 5 + i) % 3 * .07), r: .008 }); } for (let i = 0; i < BAYS; i++) { const x = BX0 + (i + .5) * BW; W2$grand(b, 'wood', BW - .1, .03, 1.26, x, .015, -Z + .66, { c: [.36, .31, .27], r: .004 }); W2$grand(b, 'oak', BW - .1, .16, .04, x, .09, -Z + 1.32, { c: mul(OK, .9), r: .008 }); W2$grand(b, 'wood', .34, .17, .02, x, 1.30, -Z + .035, { c: PALE, r: .006 }); W2$grand(b, 'painted', .2, .012, .004, x, 1.32, -Z + .048, { c: [.2, .16, .12] }); W2$grand(b, 'painted', .14, .010, .004, x, 1.275, -Z + .048, { c: [.2, .16, .12] }); } b.solid(BX0 + BAYS * BW / 2, -Z + .68, BAYS * BW + .1, 1.36); I.spot('ore9', -2.1, .8, -Z + 1.0, 'Look at your ore', 2.4);
    // the washing table: a long trough on legs, a pump at its upper end, a tub at the lower one
    { const z = -.55, x0 = -4.7, x1 = -1.05, L = x1 - x0, xm = (x0 + x1) / 2, a = -.045; for (const X9 of [x0 + .25, xm, x1 - .25]) for (const s of [-1, 1]) W2$grand(b, 'oak', .08, .80, .08, X9, .40, z + s * .34, { c: mul(OK, .85), r: .01 }); inside$grand(b, xm, .86, z, 0, () => { const m0 = b.m.clone(), n0 = b.nm.clone(); b.m.multiply(new THREE.Matrix4().makeRotationZ(a)); b.nm.setFromMatrix4(b.m); W2$grand(b, 'oak', L, .04, .74, 0, 0, 0, { c: OK, r: .006 }); for (const s of [-1, 1]) W2$grand(b, 'oak', L, .20, .045, 0, .08, s * .37, { c: mul(OK, .92), r: .008 }); for (let i = 0; i < 14; i++) W2$grand(b, 'oak', .03, .03, .69, -L / 2 + .25 + i * (L - .4) / 13, .033, 0, { c: mul(PALE, .7), r: .004 }); b.m.copy(m0); b.nm.copy(n0); }); const w = pool(I, L - .04, .69, xm, .915, z); w.rotation.z = a; rod$grand(b, 'iron', [[x0 - .02, 0, z], [x0 - .02, 1.42, z], [x0 + .06, 1.5, z], [x0 + .28, 1.46, z], [x0 + .32, 1.32, z]], .035, { n: 18, k: 12, c: IRON }); rod$grand(b, 'iron', [[x0 - .02, 1.46, z], [x0 - .42, 1.62, z + .02], [x0 - .62, 1.42, z + .03]], .018, { c: IRON }); b.solid(xm, z, L + .1, .84); put(b, 'tub', x1 + .42, 0, z, { s: 1.05 }); pool(I, .5, .5, x1 + .42, .30, z); b.solid(x1 + .42, z, .75, .75); I.spot('wash', xm, 1.0, z + .2, 'Look at the washing table', 2.3); }
    // the desk with the plan of the mine above it, west
    strongdesk(b, -X, 2.45, PI / 2, 1.6); b.solid(-X + .42, 2.45, .84, 1.6); inside$grand(b, -X, 1.75, 2.45, PI / 2, () => { W2$grand(b, 'oak', 1.36, .92, .03, 0, 0, .02, { c: OK, r: .008 }); W2$grand(b, 'painted', 1.26, .82, .012, 0, 0, .038, { c: [.80, .72, .56] }); for (let i = 0; i < 6; i++) { W2$grand(b, 'painted', .5 + .12 * (i % 3), .014, .004, -.12 + .07 * (i % 4), .30 - i * .12, .047, { c: [.30, .20, .13] }); if (i < 5) W2$grand(b, 'painted', .012, .12, .004, -.3 + .16 * (i % 3), .24 - i * .12, .047, { c: [.30, .20, .13] }); } for (const [x, y] of [[.42, -.18], [-.38, .06], [.2, .18]]) b.geo('brass', new THREE.SphereGeometry(.014, 10, 8), x, y, .052, { c: [.8, .2, .12] }); }); put(b, 'ledger', -X + .42, .825, 2.35, { ry: PI / 2, alt: () => { W2$grand(b, 'cloth', .26, .035, .36, -X + .42, .84, 2.35, { c: [.22, .14, .10], r: .008 }); } }); Props.candle(b, -X + .3, .825, 2.95, .09); put(b, 'stool', -X + 1.2, 0, 2.45, { s: 1.15 });
    // the beds, the hooks with the tags, a long table with bowls on it
    bunk(b, X, -2.0, -PI / 2, [[.42, .17, .14], [.22, .30, .34]]); bunk(b, X, .55, -PI / 2, [[.34, .32, .20], [.36, .20, .18]]); inside$grand(b, X - .02, 0, 2.35, -PI / 2, () => { W2$grand(b, 'oak', 1.3, .13, .035, 0, 1.75, .02, { c: OK, r: .008 }); for (let i = 0; i < 5; i++) { rod$grand(b, 'iron', [[-.5 + i * .25, 1.74, .03], [-.5 + i * .25, 1.70, .10], [-.5 + i * .25, 1.75, .12]], .007, { c: IRON }); if (i < 3) b.geo('brass', new THREE.CylinderGeometry(.034, .034, .005, seg(20)), -.5 + i * .25, 1.65, .10, { rx: PI / 2, c: [.86, .68, .38] }); } }); Props.hangCloak(b, X - .1, 1.70, 2.72, -PI / 2, 1.0, .40, [.20, .19, .16]); I.spot('hands', X - .3, 1.4, 1.95, 'Look at the hooks with the tags', 2.3);
    Room.table(b, 3.15, .65, 1.1, 2.3, .76, { c: [.66, .52, .38] }); b.solid(3.15, .65, 1.1, 2.3); for (const s of [-1, 1]) { W2$grand(b, 'oak', .30, .05, 2.1, 3.15 + s * .85, .45, .65, { c: mul(OK, .9), r: .01 }); for (const e of [-.85, .85]) W2$grand(b, 'oak', .26, .43, .06, 3.15 + s * .85, .215, .65 + e, { c: mul(OK, .8), r: .008 }); b.solid(3.15 + s * .85, .65, .34, 2.1); } for (const [x, z] of [[2.85, .05], [3.45, .5], [2.88, 1.15]]) put(b, 'bowl', x, .765, z, { s: 1.2 }); put(b, 'jug', 3.2, .765, .85, { s: .85 }); put(b, 'bread', 3.35, .80, 1.35, { s: .8, ry: .6 }); Props.candle(b, 3.12, .765, .32, .11);
    // the stove in the corner, with coal next to it
    { const x = 2.55, z = -3.45; for (const s of [-1, 1]) for (const e of [-1, 1]) W2$grand(b, 'cast', .05, .16, .05, x + s * .3, .08, z + e * .24, { c: BLACK }); W2$grand(b, 'cast', .78, .62, .62, x, .46, z, { r: .02, c: BLACK }); W2$grand(b, 'cast', .88, .045, .72, x, .79, z, { r: .012, c: BLACK }); W2$grand(b, 'cast', .34, .26, .03, x, .50, z + .32, { r: .01, c: mul(BLACK, 1.3) }); W2$grand(b, 'ember', .22, .03, .01, x, .40, z + .34, { c: [.95, .42, .12] }); b.geo('cast', new THREE.CylinderGeometry(.075, .075, H - .8, seg(18)), x, .8 + (H - .8) / 2, z - .16, { c: BLACK }); put(b, 'pot', x + .1, .815, z + .05, { s: 1 }); b.solid(x, z, .95, .8); I.lamp(x, .55, z + 1.0, 3.4, { c: 0xff9a50, r: 4.5, f: 0, day: .8 }); Room.coalHeap(b, 3.55, -3.75, .34, .26, { seed: 5 }); b.solid(3.55, -3.75, .6, .6); }
    for (const [x, z, r] of [[-5.5, 1.05, .2], [-5.2, 3.75, .5]]) { put(b, 'crate', x, 0, z, { ry: r, s: .85 }); b.solid(x, z, .72, .6); } put(b, 'barrel', 4.9, 0, 3.75, { s: 1 }); b.solid(4.9, 3.75, .7, .7); inside$grand(b, -.6, 0, Z - .02, PI, () => { for (const [x, t] of [[-.35, 0], [0, 1]]) { rod$grand(b, 'wood', [[x, 0, .30], [x + .02, 1.18, .05]], .018, { c: [.70, .55, .38] }); if (!t) b.geo('iron', new THREE.TorusGeometry(.24, .021, 7, 22, 1.7), x + .02, .97, .09, { rz: PI / 2 - .85, c: IRON }); else W2$grand(b, 'iron', .22, .29, .015, x, .13, .30, { c: IRON, r: .006, rx: -.15 }); } }); b.solid(.75, Z - .2, .8, .4);
    for (const [x, z, sh] of [[-3.6, .6, 1], [-3.2, -2.5, 0], [.4, 1.4, 0], [4.0, 1.1, 0]]) hanging(b, I, x, z, H - .06, 8, { sh });
    const SP = [{ skin: 0, hair: 0xa8542a, style: 'short', beard: 1, age: .35, w: 1.04, h: 1.03, c1: 0x5c5648 }, { f: 1, hs: 'braidbun', skin: 0, hair: 0xd8c088, style: 'bun', age: .4, w: 1.05, h: 1.0, c1: 0x46525a }, { skin: 1, hair: 0xb8b2a6, style: 'bald', beard: 2, age: .85, w: 1.02, h: .97, c1: 0x5a4a3a }]; SP.forEach((q, i) => I.who('hand' + i, ...[[1.55, -2.35, 1.2], [4.55, 2.3, 2.6], [.35, 1.0, 1.5]][i], ['fold', 'hips', 'idle'][i], { mute: 1, when: () => own('mine') && (st().h?.n || 0) > i && (S.hour >= 18 || S.hour < 7), spec: { n: HANDS[i][0], out: 'shirt', c2: 0x35302a, c3: 0x8a7a5c, eye: 0x4a5a5a, ...q } })); I.spot('out', 1.0, 1.2, Z, 'Out into the yard', 1.9);
  },
  enter(I) { heaps(I); }, tick(I) { heaps(I); } };

// ---------- the hall behind the lantern house ----------
const POSTS = [-4.9, -3.75, -2.6, -1.45], CASES = [[-5.72, -1.1, PI / 2], [-5.72, 1.0, PI / 2]];
function shows(I) {
  const A = armsIn(S.items || []), V = i => i.q || 0, body = A.filter(i => armsSlot(i.design) === 'body').sort((a, c) => V(c) - V(a)).slice(0, 2), head = A.filter(i => ['head', 'helm'].includes(armsSlot(i.design))).sort((a, c) => V(c) - V(a)).slice(0, 2), wp = A.filter(i => armsSlot(i.design) === 'weapon').sort((a, c) => V(c) - V(a)).slice(0, 3), sh = A.filter(i => armsSlot(i.design) === 'shield').slice(0, 2), old = (S.dv?.old || []).slice(-10), key = [...body, ...head, ...wp, ...sh].map(i => i.id).join() + '|' + old.length; if (I.sk9 === key) return; I.sk9 = key; if (I.gs8) { I.scene.remove(I.gs8); I.gs8.traverse(o => { if (!o.geometry?.userData.keep) o.geometry?.dispose?.(); }); } const g = I.gs8 = new THREE.Group(), add = (f, x, y, z, ry = 0) => { try { const m = f(); m.position.set(x, y, z); m.rotation.y = ry; g.add(m); } catch (e) { console.warn(e); } };
  [...body, ...head].slice(0, 4).forEach((it, i) => add(() => shown$grand(it, 'post', body.includes(it) ? .95 : 1.3), POSTS[i], .20, -3.85)); wp.forEach((it, i) => add(() => shown$grand(it, 'wall'), 2.3, 1.95 - i * .42, -4.46)); sh.forEach((it, i) => add(() => shown$grand(it, 'lean'), 1.6 + i * 1.3, .62, -4.15));
  if (body.length + head.length < 4) { const b = new Builder(); for (let i = body.length + head.length; i < 4; i++) { const x = POSTS[i], z = -3.85; b.geo('oak', new THREE.CylinderGeometry(.17, .20, .05, seg(24)), x, .235, z, { c: OK }); rod$grand(b, 'oak', [[x, .25, z], [x, 1.62, z]], .028, { n: 1, k: 10, c: OK }); rod$grand(b, 'oak', [[x - .21, 1.40, z], [x, 1.44, z], [x + .21, 1.40, z]], .026, { n: 6, k: 10, c: mul(OK, 1.1) }); b.geo('oak', new THREE.SphereGeometry(.085, seg(18), 12), x, 1.70, z, { s: [.86, 1.15, .95], c: mul(OK, 1.15) }); } b.build(g, {}); }
  const bx = new THREE.Box3(), v = V3(); old.forEach((o, i) => add(() => { const m = itemGroup({ design: o.d, comp: i % 3 ? { ag: 1 } : { au: 1 }, gems: [], skip: [], sc: {}, q: .4, done: 1 }, { noChain: true }), h = new THREE.Group(); h.add(m); bx.setFromObject(h); bx.getSize(v); m.scale.multiplyScalar(.17 / Math.max(v.x, v.y, v.z, .01)); h.updateMatrixWorld(true); bx.setFromObject(h); bx.getCenter(v); m.position.sub(V3(v.x, bx.min.y, v.z)); return h; }, CASES[i < 5 ? 0 : 1][0] + .02, i % 5 < 3 ? 1.26 : .93, CASES[i < 5 ? 0 : 1][1] + (i % 5 < 3 ? (i % 5 - 1) * .46 : (i % 5 - 3.5) * .6), PI / 2)); I.scene.add(g);
}
ROOMS.lhall = { id: 'lhall', n: 'The hall behind your lantern house', sub: 'Everything you own that has a dent in it', at: [1.5, 3.7, 0], sun: [-6, 10, 8], hemi: 2.0, hemiN: .8, sunK: 5.2, env: 1.3, mood: { ...mood, exposure: 1.2 }, step: 'stone', view: 0,
  build(b, I) {
    const W = 12, D = 9, H = 3.7, X = W / 2, Z = D / 2, SC = [.80, .79, .78]; shell(b, I, { w: W, d: D, h: H, wall: 'rubble', wc: [.98, .96, .94], dc: mul(DARK, .9), holes: { s: [{ x: -1.5, y: 0, w: 1.0, h: 2.05, door: 1, c: mul(OK, .75) }, { x: 2.4, y: 1.5, w: 1.3, h: 1.4, c: OK }], n: [{ x: -.2, y: 1.7, w: 1.1, h: 1.35, c: OK }], e: [{ x: -.6, y: 2.0, w: 1.2, h: 1.1, c: OK }], w: [] } });
    slabs(b, 'stone', -X, -Z, X, Z, 0, .74, [.60, .60, .62], [.52, .53, .56]); beams(b, W, D, H, { c: [.36, .28, .21], main: 1, posts: [-1.9, 1.9], gap: 1.2 });
    // the platform for the armour, a wall of boards for the weapons, a bench under it
    W2$grand(b, 'oak', 5.0, .20, 1.1, -3.2, .10, -Z + .62, { c: mul(OK, .8), r: .015 }); W2$grand(b, 'cloth', 4.9, .012, 1.0, -3.2, .205, -Z + .62, { c: [.30, .07, .06], r: .004 }); b.solid(-3.2, -Z + .6, 5.0, 1.15); for (let i = 0; i < 9; i++) W2$grand(b, 'oak', .30, 1.5, .03, 1.08 + i * .305, 1.75, -Z + .02, { c: mul(OK, .78 + (i * 5 % 4) * .06), r: .006 }); for (const y of [1.02, 2.48]) W2$grand(b, 'oak', 2.85, .08, .05, 2.3, y, -Z + .035, { c: mul(OK, .7), r: .01 }); W2$grand(b, 'oak', 2.7, .06, .5, 2.3, .57, -Z + .32, { c: OK, r: .012 }); for (const s of [-1, 1]) W2$grand(b, 'oak', .07, .55, .44, 2.3 + s * 1.2, .275, -Z + .32, { c: mul(OK, .8), r: .01 }); b.solid(2.3, -Z + .32, 2.75, .56); I.spot('arms', -2.4, 1.2, -Z + .9, 'Choose what you take with you', 3.0);
    // two glass cases for what has come up
    for (const [x, z] of CASES) inside$grand(b, -X, 0, z, PI / 2, () => { W2$grand(b, 'oak', 1.7, .80, .56, 0, .40, .29, { c: mul(OK, .72), r: .012 }); W2$grand(b, 'oak', 1.78, .05, .62, 0, .825, .30, { c: OK, r: .012 }); W2$grand(b, 'cloth', 1.62, .05, .50, 0, .875, .29, { c: [.07, .10, .16], r: .01 }); W2$grand(b, 'cloth', 1.62, .35, .20, 0, 1.03, .14, { c: [.08, .11, .18], r: .01 }); for (const s of [-1, 1]) for (const e of [.05, .54]) W2$grand(b, 'brass', .02, .80, .02, s * .83, 1.25, e, { c: [.86, .68, .38], r: .003 }); for (const e of [.05, .54]) W2$grand(b, 'brass', 1.68, .02, .02, 0, 1.65, e, { c: [.86, .68, .38], r: .003 }); for (const s of [-1, 1]) W2$grand(b, 'brass', .02, .02, .49, s * .83, 1.65, .295, { c: [.86, .68, .38], r: .003 }); for (const s of [-1, 1]) for (const i of [-1, 0, 1]) W2$grand(b, 'painted', .12, .004, .06, i * .5 + s * .02, .903, .50, { c: [.86, .82, .70] }); void x; });
    { const gl = new THREE.MeshPhysicalMaterial({ color: 0xe8f2f2, roughness: .05, transparent: true, opacity: .10, depthWrite: false }); for (const [, z] of CASES) { const m = new THREE.Mesh(new THREE.BoxGeometry(.47, .74, 1.64), gl); m.position.set(-X + .295, 1.27, z); m.renderOrder = 3; I.scene.add(m); b.solid(-X + .3, z, .62, 1.78); } } I.spot('cases', -X + .4, 1.2, 0, 'Look at what you’ve brought up', 2.6); Room.rug(b, -4.55, 0, 1.3, 3.0, { ry: 0 });
    // the table with the maps in the middle
    Room.table(b, -.7, .75, 2.5, 1.15, .80, { c: [.58, .46, .34] }); b.solid(-.7, .75, 2.5, 1.15); for (const [x, z, w, d, r, c] of [[-1.1, .7, .86, .60, .05, .86], [-.25, .85, .62, .46, -.2, .80], [.2, .5, .30, .22, .5, .74]]) W2$grand(b, 'painted', w, .004, d, x, .806 + c * .004, z, { c: [c, c * .93, c * .78], ry: r }); for (let i = 0; i < 12; i++) W2$grand(b, 'painted', .07 + .05 * (i % 3), .002, .006, -1.4 + (i * .137) % .7, .8125, .5 + (i * .083) % .42, { c: [.30, .20, .13], ry: i * .9 }); Props.candle(b, .32, .80, 1.05, .12); chair(b, -.9, 1.65, PI, { c: OK }); b.solid(-.9, 1.7, .5, .5); chair(b, -.4, -.15, 0, { c: OK }); b.solid(-.4, -.2, .5, .5); I.spot('maps', -.7, .95, .8, 'Look at the maps', 2.1);
    // the bath: a basin of stone with a step, a copper boiler behind it, towels, and a screen in front
    { const x = 4.35, z = 1.0, w = 2.6, d = 2.2, h = .62; for (const [sx, sz, px, pz] of [[w, .24, x, z - d / 2 + .12], [w, .24, x, z + d / 2 - .12], [.24, d - .48, x - w / 2 + .12, z], [.24, d - .48, x + w / 2 - .12, z]]) { W2$grand(b, 'stone', sx, h, sz, px, h / 2, pz, { c: SC, r: .02 }); W2$grand(b, 'stone', sx + .06, .07, sz + .08, px, h + .02, pz, { c: mul(SC, 1.12), r: .025 }); } W2$grand(b, 'stone', w - .4, .06, d - .4, x, .03, z, { c: [.30, .46, .46], r: .004 }); pool(I, w - .46, d - .46, x, h - .13, z); W2$grand(b, 'stone', .42, .26, 1.3, x - w / 2 - .22, .13, z, { c: mul(SC, .95), r: .025 }); b.solid(x, z, w + .05, d + .05); b.solid(x - w / 2 - .22, z, .42, 1.3, { y1: .3 });
      const bx = 5.35, bz = 2.85; b.geo('brick', new THREE.CylinderGeometry(.44, .46, .42, seg(28)), bx, .21, bz, { c: [.86, .60, .48] }); W2$grand(b, 'ember', .24, .03, .01, bx - .455, .16, bz, { ry: PI / 2, c: [.95, .42, .12] }); b.geo('copper', new THREE.CylinderGeometry(.40, .42, .92, seg(32)), bx, .88, bz, { c: [.92, .56, .40] }); b.geo('copper', new THREE.SphereGeometry(.40, seg(28), 10, 0, TAU, 0, PI / 2), bx, 1.34, bz, { s: [1, .5, 1], c: [.92, .56, .40] }); for (const y of [.5, .9, 1.3]) b.geo('brass', new THREE.TorusGeometry(.412, .012, 6, seg(30)), bx, y, bz, { rx: PI / 2, c: [.86, .68, .38] }); rod$grand(b, 'copper', [[bx, .62, bz - .38], [bx, .74, bz - .62], [bx, .92, bz - .80], [bx - .02, .90, z + d / 2 - .25], [bx - .02, .76, z + d / 2 - .34]], .028, { n: 22, k: 12, c: [.92, .56, .40] }); b.geo('cast', new THREE.CylinderGeometry(.07, .07, H - 1.5, seg(16)), bx, 1.5 + (H - 1.5) / 2, bz, { c: BLACK }); b.solid(bx, bz, .95, .95);
      inside$grand(b, X, 0, .25, -PI / 2, () => { for (const q of [-1, 1]) { rod$grand(b, 'brass', [[q * .42, 1.42, 0], [q * .42, 1.42, .10]], .012, { n: 1, k: 8, c: [.86, .68, .38] }); b.geo('brass', new THREE.CylinderGeometry(.03, .03, .012, seg(16)), q * .42, 1.42, .01, { rx: PI / 2, c: [.86, .68, .38] }); } rod$grand(b, 'brass', [[-.46, 1.42, .10], [.46, 1.42, .10]], .012, { n: 1, k: 8, c: [.86, .68, .38] }); for (const [q, w9, l, c] of [[-.16, .40, .62, [.86, .84, .78]], [.25, .30, .46, [.60, .70, .72]]]) { W2$grand(b, 'cloth', w9, l, .016, q, 1.43 - l / 2, .122, { c, r: .007 }); W2$grand(b, 'cloth', w9, l * .8, .016, q, 1.43 - l * .4, .078, { c, r: .007 }); W2$grand(b, 'cloth', w9, .02, .06, q, 1.436, .10, { c, r: .009 }); } }); inside$grand(b, 3.2, 0, 2.95, .0, () => { for (let i = 0; i < 3; i++) inside$grand(b, -.62 + i * .62, 0, i % 2 ? .10 : 0, i % 2 ? -.30 : .30, () => { for (const s of [-1, 1]) W2$grand(b, 'oak', .035, 1.72, .035, s * .30, .88, 0, { c: OK, r: .006 }); for (const y of [.14, 1.70]) W2$grand(b, 'oak', .60, .04, .03, 0, y, 0, { c: OK, r: .006 }); W2$grand(b, 'cloth', .57, 1.54, .010, 0, .92, 0, { c: i % 2 ? [.60, .58, .50] : [.66, .63, .55], r: .003 }); }); }); b.solid(3.2, 3.0, 1.9, .3); put(b, 'stool', 2.75, 0, 2.25, { s: 1 }); for (let i = 0; i < 3; i++) W2$grand(b, 'cloth', .34, .06, .26, 2.75, .50 + i * .062, 2.25, { c: [[.86, .84, .78], [.60, .70, .72], [.86, .84, .78]][i], r: .024 }); b.solid(2.75, 2.25, .4, .4); I.spot('bath', x - .5, .8, z, () => st().bath === S.day ? 'The bath. The water is still warm' : 'Have a bath', 2.4); I.lamp(5.5, 1.1, 1.9, 3, { c: 0xffa060, r: 4, f: 0, day: .8 }); }
    put(b, 'barrel', -5.4, 0, 3.8, { s: 1 }); b.solid(-5.4, 3.8, .7, .7); for (const [x, z, r] of [[-4.55, 3.95, .1], [-3.9, 3.98, 1.3]]) crate(b, 'crate', x, 0, z, r, { tilt: 0, seed: r * 10, w: .55, d: .42, h: .4 }); b.solid(-4.2, 3.95, 1.3, .5);
    inside$grand(b, 0, 0, Z, PI, () => { W2$grand(b, 'oak', 1.5, .10, .05, -.1, 1.92, .03, { c: OK, r: .01 }); for (let i = 0; i < 3; i++) rod$grand(b, 'iron', [[-.6 + i * .5, 1.92, .05], [-.6 + i * .5, 1.86, .14], [-.6 + i * .5, 1.90, .19]], .008, { c: IRON }); }); for (let i = 0; i < 3; i++) Room.lantern(b, .6 - i * .5, 1.78, Z - .19, 1.9);
    for (const [x, z, sh] of [[-3.6, -1.6, 0], [-.7, .75, 1], [2.3, -2.4, 0], [3.9, 1.1, 0]]) hanging(b, I, x, z, H - .08, 9, { sh });
    I.who('look9', -4.35, 1.7, 1.9, 'clasp', { mute: 1, when: () => S.day % 3 === 1 && S.hour > 10 && S.hour < 17, spec: { n: 'A collector', f: 1, skin: 1, hair: 0x8a857c, style: 'bun', age: .7, w: .94, out: 'coat', c1: 0x3a3248, c2: 0x2a2c33, c3: 0xc8b890, h: 1.0, eye: 0x4a5a5a } }); I.spot('out', 1.5, 1.2, Z, 'Back to the lantern house', 1.9);
  },
  enter(I) { shows(I); }, tick(I) { shows(I); } };
void MATS;

// ---------- the doors ----------
extra9.sm_delve = (b, I) => { if (!own('delve')) return; I.def.from = { ...I.def.from, hall9: [.3, -2.2, PI] }; door9(b, .3, -3.2, 0, [.46, .36, .28]); I.spot('hall9', .3, 1.2, -3.08, 'Go into the hall', 1.9); };
extra9.sm_herb = (b, I) => { if (!own('herb')) return; I.def.from = { ...I.def.from, up9: [-2.75, 2.25, 0] }; door9(b, -2.75, 3.2, PI, [.66, .52, .38]); I.spot('up9', -2.75, 1.2, 3.08, 'Go up to the potion room', 1.9); };
// There are two ways into the potion room: from the brewhouse, and up your own stairs. Whoever has both may work in either of them
let via = ''; const upHerb = () => via ? via === 'herb' : own('herb'); const go9 = v => { if (own('herb') && upHerb() !== (v === 'herb')) { const m = G.rooms?.get('stillroom'); if (m && m !== G.cur) { m.free(); G.rooms.delete('stillroom'); } } via = v; };
// roofs instead of the harbour in front of the window of the potion room. Called from bind, the room registers itself later than this file
function roofs() { const sea = ROOMS.stillroom.view; Object.defineProperty(ROOMS.stillroom, 'view', { get: () => own('herb') && upHerb() ? 0 : sea, configurable: true }); }
function use(id, rm = G.cur) {
  const r = rm?.def?.id; if (!r) return false; if (r === 'sm_delve' && id === 'hall9') { G.toRoom('lhall'); return true; } if (r === 'sm_herb' && id === 'up9') { go9('herb'); Pb.room(); return true; } if (r === 'stillroom' && id === 'down' && own('herb') && upHerb()) { G.toRoom('sm_herb', 'up9'); return true; } const k = KOF[r]; if (!k) return false; if (id === 'store' || id.startsWith('npc:')) return false;
  if (id === 'out') { if (k === 'delve') G.toRoom('sm_delve', 'hall9'); else G.toCity(rm.def.exit || r); return true; }
  if (k === 'trade') { id === 'lot' ? lotSheet() : Wb.use(id); return true; }
  if (k === 'mine') { id === 'hands' ? crewSheet() : id === 'wash' ? washSheet() : P.storage('ore'); return true; }
  if (id === 'arms') dressAtLid(() => close(true)); else if (id === 'bath') bathe(); else Ce.maps(); return true;
}
for (const r of Object.values(ROOMK)) annex[r] = { arrive() { }, use() { }, name: () => own(KOF[r]) ? { trade: 'Go into your warehouse', mine: 'Go into your company house' }[KOF[r]] : { trade: 'The old warehouse', mine: 'The company house' }[KOF[r]], door: () => { const k = KOF[r]; if (own(k)) return false; P.note(k === 'trade' ? 'The old warehouse' : 'The company house', k === 'trade' ? ['The windows are dusty, and there’s an empty rack behind every one of them.', `There’s a note on the door: “For sale. Ask Gideon Plumb, on the Overlook.”`] : ['There’s a desk behind the window, with a cup on it that somebody forgot years ago.', 'Bram Tolliver keeps the tools in the shed and the papers in his pocket. Gideon Plumb on the Overlook has the key.']); return true; } };

// ---------- in town ----------
const AT = { trade: { x: 38.586, z: 62.0, y: -1.5, ry: 0 }, mine: { x: -108, z: 10.2, y: 4.91, ry: PI } }; let W9 = null;
late.push(C => { for (const k in AT) { const q = AT[k], id = ROOMK[k], s = Math.sin(q.ry), c = Math.cos(q.ry); PLACES[id] = [q.x + s * 1.9, q.z + c * 1.9, q.ry]; Object.assign(ROOMS[id], { exit: [q.x + s * 1.35, q.z + c * 1.35, q.ry], door: [q.x + s * 1.35, q.z + c * 1.35, q.ry + PI] }); } doors(C); });
// the prompts only come up for somebody who has got something to do with it
function doors(C) { for (const k in AT) { const q = AT[k], id = 'room:' + ROOMK[k], on = !!S && (own(k) || BIG9[k].may()), is = C.hot?.some(h => h.id === id); if (on && !is) C.spot(id, V3(q.x + Math.sin(q.ry) * .1, q.y + 1.2, q.z + Math.cos(q.ry) * .1), 2.3, () => annex[ROOMK[k]].name()); else if (!on && is) C.unspot(id); } }
// the front of the warehouse: a sign over the door, a beam with a rope and a crate, and doors to load through
function signs(C) {
  doors(C); const key = own('trade') ? '1' + (S.me?.s || '') : '0'; if (W9?.key === key && W9.C === C) return; if (W9) { W9.C.scene.remove(W9.g); W9.g.traverse(o => o.geometry?.dispose()); W9 = null; } if (!own('trade') && !S) return;
  const g = new THREE.Group(), keep = [C.b, C.scene], b = new Builder(700); b.mats = C.b.mats; C.b = b; C.scene = g; const cx = 40.935, zf = 62.0;
  try { b.at(cx, -1.5, zf, 0); C.sign(own('trade') ? S.me?.s ? `${S.me.s.toUpperCase()} & CO.` : 'YOUR WAREHOUSE' : 'WAREHOUSE', .35, 3.02, .10, 4.2, { bg: own('trade') ? '#22343a' : '#3a342c', fg: own('trade') ? '#ecd08a' : '#8d8068' });
    To9(b, own('trade')); b.at(0, 0, 0, 0); b.build(g, { noCast: ['pane', 'hole', 'signs'] }); } finally { [C.b, C.scene] = keep; } C.scene.add(g); g.updateMatrixWorld(true); W9 = { g, key, C };
}
function To9(b, mine) { const c = [.46, .36, .28], X = 0; W2$grand(b, 'beam', .20, .22, 1.9, X, 8.62, .78, { c, r: .02 }); rod$grand(b, 'beam', [[X, 7.75, .02], [X, 8.52, .95]], .07, { n: 1, k: 8, c }); W2$grand(b, 'iron', .24, .06, .10, X, 8.62, 1.62, { c: IRON }); for (const s of [-1, 1]) b.geo('oak', new THREE.CylinderGeometry(.16, .16, .04, 22), X + s * .05, 8.38, 1.55, { rz: PI / 2, c: OK }); const y = mine ? 4.7 : 7.2; rod$grand(b, 'soft', [[X, 8.38, 1.71], [X, y + .55, 1.71]], .018, { n: 1, k: 6, c: [.55, .44, .28] }); if (mine) { put(b, 'crate', X, y - .5, 1.71, { s: 1, ry: .3 }); for (const [x, z] of [[-.3, -.22], [.3, -.22], [-.3, .22], [.3, .22]]) rod$grand(b, 'soft', [[X + x, y - .02, 1.71 + z], [X, y + .55, 1.71]], .010, { n: 1, k: 5, c: [.55, .44, .28] }); } else rod$grand(b, 'iron', [[X, y + .55, 1.71], [X, y + .35, 1.71], [X + .08, y + .26, 1.71], [X + .1, y + .36, 1.71]], .016, { c: IRON }); }
let tk = 0; extras.push({ make(C) { this.C = C; W9 = null; }, tick(C, dt) { if ((tk -= dt || .016) > 0) return; tk = 1.5; if (S) signs(this.C); } });
function bind(g) { G = g; roofs(); Ce.look.more = more; Pb.over.own = () => own('herb'); Pb.over.brew = () => go9('brew'); ROOMS.stillroom.downN = () => own('herb') && upHerb() ? 'Go down to your herb shop' : ''; }
return { own, st, KOF, ROOMK, BIG9, buy, lot, HANDS, dayOf, wage9, morning, washed, fresh, more, use, bind };
})();
const Gd9 = $grand;
// ---- plotprops.js
const $plotprops = (() => {
// What the story of your trade (plot.js) leaves behind in the town. Only the things of your own trade are ever built, and only once the chapter they belong to is over.






 const { canvas, tex, put } = Props;








const IR = [.40, .40, .43], OAK = [.72, .52, .34], NEW = [1.05, .80, .52], WALL = 4.0; // WALL: how far the front of a house is from its middle
const HOUSE = { smith: [97, -76.4, -PI / 2], glass: [95.5, -104.5, -PI / 2], herb: [57, -10.7, 0], trade: [41.6, 13, PI], inn: [62.8, 13, PI], brew: [66.5, -73.2, PI / 2], delve: [66.5, -89.1, PI / 2] };
const BENCH = [55.42, -6.38, 0]; // where Cecily sits
const done = () => S?.pl?.c || 0, dark = () => S.hour >= 18 || S.hour < 7;
let wicks = [], burn = [], hands = [], aura = [];

// ---------- small helpers: in front of a house x goes to the right, y up and z out into the street ----------
const ico = (b, m, x, y, z, r, c, o = {}) => b.geo(m, new THREE.IcosahedronGeometry(r, 1), x, y, z, { s: o.s || [1.15, .8, 1], ry: o.ry || 0, c });
// a painted board or a sheet with writing on it
function sheet(g, w, h, x, y, z, draw, o = {}) {
  const W = o.px || 512, [c, q] = canvas(W, Math.round(W * h / w)); draw(q, c.width, c.height); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex(c, 1), roughness: .85 })); m.position.set(x, y, z); if (o.ry) m.rotation.y = o.ry; if (o.rx) m.rotation.x = o.rx; g.add(m); return m;
}
const write = (q, t, x, y, s, c = '#2c211a', f = 'Georgia, serif', st = '') => { q.fillStyle = c; q.font = `${st} ${s}px ${f}`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(t, x, y); };
const fill = (q, w, h, c, e) => { q.fillStyle = c; q.fillRect(0, 0, w, h); if (e) { q.strokeStyle = e; q.lineWidth = w * .022; q.strokeRect(w * .03, w * .03, w - w * .06, h - w * .06); } };
// the flame of a lamp. It only glows when it's dark, unless it is one that never goes out
function wick(g, x, y, z, o = {}) { const m = new THREE.Mesh(new THREE.SphereGeometry(.016 * (o.s || 1), 10, 8), new THREE.MeshBasicMaterial({ color: 0x6b4a2a })); m.scale.y = 1.9; m.position.set(x, y, z); m.userData.lit = 1; g.add(m); const h = shine([1.5, .82, .34], .62 * (o.s || 1) * (o.h || 1)); h.position.set(x, y, z + .02); g.add(h); wicks.push({ m, h, on: o.on || 0 }); }
const wood9 = (b, w, h, d, x, y, z, o = {}) => W2(b, o.m || 'oak', w, h, d, x, y, z, { r: .008, c: OAK, ...o });

// ---------- the miner ----------
function post1(b) { wood9(b, .21, 1.36, .20, 0, .58, 0, { c: [.62, .47, .33], rz: .025, r: .014 }); wood9(b, .215, .24, .205, -.012, 1.0, 0, { c: [.98, .72, .46], rz: .025, r: .02 }); W2(b, 'dark', .018, .13, .004, .004, .37, .101, { c: [.05, .04, .03], r: .001 }); W2(b, 'dark', .018, .05, .004, -.013, .418, .101, { c: [.05, .04, .03], r: .001, rz: -.8 }); const r = RNG(3); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + r() * .4, d = .20 + r() * .08; ico(b, 'rubble', Math.cos(a) * d, .02, Math.sin(a) * d, .075 + r() * .045, [.80, .76, .70], { ry: r() * 6 }); } }
function dig(b, g) {
  b.geo('black', new THREE.CircleGeometry(.66, 26), 0, .035, 0, { rx: -PI / 2 }); const r = RNG(8); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, d = .64 + r() * .10; ico(b, 'rubble', Math.cos(a) * d, .02, Math.sin(a) * d, .07 + r() * .06, [.70 + r() * .12, .64 + r() * .1, .56 + r() * .08], { ry: r() * 6 }); }
  for (const x of [-.92, .92]) for (const z of [-.92, .92]) wood9(b, .09, 1.0, .09, x, .40, z, { c: [.66, .50, .35] }); for (const [y, k] of [[.42, 0], [.76, 1]]) for (const s of [-1, 1]) { wood9(b, 1.98, .15, .03, 0, y, s * .98, { m: 'wood', c: k ? NEW : [.78, .60, .42], rz: s * .012 }); wood9(b, .03, .15, 1.98, s * .98, y, 0, { m: 'wood', c: k ? [.92, .70, .47] : [.80, .62, .43], rx: s * .010 }); }
  for (const s of [-1, 1]) rod(b, 'wood', [[s * .17, -.3, -.32], [s * .17, 1.25, -.66]], .024, { c: [.80, .62, .42] }); for (let i = 0; i < 4; i++) rod(b, 'wood', [[-.17, .16 + i * .30, -.42 - i * .066], [.17, .16 + i * .30, -.42 - i * .066]], .016, { c: [.86, .66, .45] });
  for (let i = 0; i < 22; i++) { const a = r() * TAU, d = Math.sqrt(r()) * .55, h = .52 * (1 - d / .62); ico(b, 'rubble', 1.75 + Math.cos(a) * d, h * r() + .04, -.1 + Math.sin(a) * d, .10 + r() * .07, [.70 + r() * .14, .65 + r() * .1, .57 + r() * .1], { ry: r() * 6 }); }
  rod(b, 'iron', [[-.92, .90, .92], [-.92, 1.36, .92], [-.80, 1.42, 1.02], [-.76, 1.36, 1.10]], .009, { c: IR }); lantern(b, -.76, 1.14, 1.10, 1.34); wick(g, -.76, 1.14, 1.10, {});
}
function way(b, g) { // cut into the rock: two walls of rough stone, a lintel with the number, and a door without a lock
  const r = RNG(5); for (const s of [-1, 1]) { b.box('rubble', s * .92, -.4, -.55, .52, 2.62, 1.9, { c: [.84, .80, .74] }); b.box('stone', s * .92, -.3, .42, .56, .42, .14, { c: [.76, .72, .66] }); wood9(b, .20, 2.05, .20, s * .60, 1.02, .38, { c: [.70, .52, .36], r: .012 }); }
  b.box('rubble', 0, 2.10, -.55, 2.36, .50, 1.9, { c: [.84, .80, .74] }); wood9(b, 1.70, .27, .24, 0, 2.16, .40, { c: [.72, .54, .38], r: .014 }); for (let i = 0; i < 13; i++) ico(b, 'rubble', -1.15 + i * .19 + r() * .05, 2.66 + r() * .10, -.15 + r() * .35, .15 + r() * .07, [.78 + r() * .12, .74 + r() * .1, .67 + r() * .1], { ry: r() * 6 });
  sheet(g, .42, .20, 0, 2.17, .5235, (q, w, h) => { fill(q, w, h, '#7d5b3c'); q.fillStyle = 'rgba(40,24,12,.10)'; for (let i = 0; i < 30; i++) q.fillRect(0, (i * 37 % h), w, 1 + i % 3); write(q, '115', w / 2, h * .54, h * .74, '#20140b', 'Georgia, serif', 'bold'); });
  for (let i = 0; i < 5; i++) wood9(b, .196, 1.92, .055, -.40 + i * .20, .98, .335, { m: 'wood', c: [.60 + (i * 7 % 3) * .05, .44 + (i * 7 % 3) * .035, .30], r: .006 }); for (const y of [.42, 1.56]) { W2(b, 'iron', .80, .07, .010, -.10, y, .368, { c: IR, r: .003 }); for (const x of [-.42, -.16, .10]) b.geo('iron', new THREE.SphereGeometry(.012, 8, 6), x, y, .374, { c: IR }); } b.geo('iron', new THREE.TorusGeometry(.062, .010, 8, 22), .34, .98, .378, { c: IR });
  W2(b, 'stone', 1.35, .14, .60, 0, .02, .74, { c: [.72, .69, .63], r: .02 }); rod(b, 'iron', [[.92, 1.98, .40], [.92, 2.06, .60], [.92, 2.00, .74]], .011, { c: IR }); lantern(b, .92, 1.80, .74, 2.0); wick(g, .92, 1.80, .74, { on: 1, s: 1.2 });
}

// ---------- the clockmaker ----------
const TRIM = [[.34, .10, .08], [.10, .22, .34], [.12, .28, .18], [.52, .38, .12], [.30, .14, .30], [.20, .20, .22]];
function face(b, g, x, y, z, r, o = {}) { // a dial, twelve marks and two hands that show what time it is
  b.geo('painted', new THREE.CylinderGeometry(r, r, .010, 36), x, y, z, { rx: PI / 2, c: [.92, .88, .76] }); b.geo(o.rim ? 'painted' : 'brass', new THREE.TorusGeometry(r * 1.03, r * .075, 10, 40), x, y, z + .004, { c: o.rim || [.88, .68, .38] }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, l = i % 3 ? .10 : .17; W2(b, 'painted', r * (i % 3 ? .030 : .050), r * l, .002, x + Math.sin(a) * r * .83, y + Math.cos(a) * r * .83, z + .0062, { rz: -a, c: [.10, .09, .08], r: .0005 }); }
  const mk = (l, w, dz) => { const s = new THREE.Shape(); s.moveTo(-w * .5, -l * .16); s.lineTo(w * .5, -l * .16); s.lineTo(w * .62, l * .55); s.lineTo(0, l); s.lineTo(-w * .62, l * .55); s.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), HM ||= new THREE.MeshStandardMaterial({ color: 0x0c0b0d, roughness: .5 })); m.position.set(x, y, z + dz); g.add(m); return m; }; hands.push([mk(r * .56, r * .085, .009), mk(r * .82, r * .055, .012), o.off || 0]); b.geo('brass', new THREE.SphereGeometry(r * .055, 12, 8), x, y, z + .011, { c: [.9, .7, .4] });
}
let HM = null;
function market(b, g) { // the same clock that hung over the desk, with a small roof against the rain
  W2(b, 'oak', .52, .92, .18, 0, 0, .095, { c: [.56, .38, .25], r: .014 }); W2(b, 'oak', .62, .06, .24, 0, .48, .115, { c: [.48, .32, .21], r: .012 }); W2(b, 'oak', .57, .05, .21, 0, -.48, .105, { c: [.48, .32, .21], r: .012 }); for (const s of [-1, 1]) W2(b, 'painted', .335, .024, .40, s * .155, .528, .20, { c: [.17, .24, .26], rz: -s * .20, r: .004 });
  face(b, g, 0, .17, .19, .195); W2(b, 'dark', .25, .30, .004, 0, -.265, .187, { c: [.05, .045, .04], r: .002 }); const p = new THREE.Group(); p.position.set(0, -.13, .196); g.add(p); const q = new Builder(); W2(q, 'brass', .008, .20, .004, 0, -.10, 0, { c: [.8, .62, .34], r: .001 }); q.geo('brass', new THREE.CylinderGeometry(.044, .044, .008, 28), 0, -.21, .002, { rx: PI / 2, c: [.94, .74, .42] }); q.build(p, {}); hands.push([p]);
}
// over nine front doors, on the wall above the lintel
const DOORS = [[-47.22, 40.55, 0], [70.25, -63.27, PI / 2], [70.25, -78.2, PI / 2], [89.95, -62.15, 0], [-15.2, 47.45, PI], [-49.66, 6.45, PI], [26.25, -23.6, -PI / 2], [6.58, 24.25, PI], [-39.62, -6.45, 0]];
const kitchen = i => (b, g) => { const r = .135 + (i % 3) * .012, c = TRIM[i % 6]; b.geo('painted', new THREE.CylinderGeometry(r * 1.10, r * 1.16, .07, 32), 0, 0, .036, { rx: PI / 2, c }); if (i % 2) W2(b, 'painted', r * 1.5, .05, .06, 0, -r * 1.14, .032, { c, r: .01 }); face(b, g, 0, 0, .072, r, { rim: c }); };

// ---------- the glassblower ----------
// sixty-two windows all over the town: x, sill, z, where it looks, width, height. A pane that you can walk up to fills one field of the window, the ones upstairs fill all of it
const PANES = [[70.37, 1, -70.8, 1.57, .95, 1.28], [70.37, 1, -89.1, 1.57, .95, 1.28], [60.27, 1, 9.13, 3.14, .95, 1.28], [-58.67, 4.03, 47.34, 3.14, .86, 1.18], [-26.14, 4.03, -23.51, 1.57, .86, 1.18], [-21.72, 4.03, 24.14, 3.14, .86, 1.18], [-58.85, 6.68, 5.64, 3.14, .86, 1.18], [40.63, 4, -25.02, 3.14, .8, 1.1], [38.37, 7, -98.48, 0, .8, 1.1], [48.85, 7.05, -56.03, 0, .8, 1.1], [91.64, 4.03, -107.17, -1.57, .86, 1.18], [-13.13, 7, -45.5, 1.57, .95, 1.28], [-31.73, 4.03, 47.34, 3.14, .86, 1.18], [6.58, 4.03, 23.76, 3.14, .86, 1.18], [92.76, 4.03, -79.07, -1.57, .86, 1.18], [-36.78, 4.03, 6.34, 3.14, .86, 1.18], [53.53, 7.05, -83.13, 0, .8, 1.1], [43.6, 6.65, 17.98, 3.14, .8, 1.1], [84.95, 6.68, -61.34, 0, .86, 1.18], [-29.48, 7, -50.75, 1.57, .8, 1.1], [-26.14, 6.68, -7.81, 1.57, .86, 1.18], [-4.96, 4.03, 34.8, 1.57, .86, 1.18], [60.67, 1.05, -12.7, 1.57, .8, 1.1], [64.34, 1.05, -108.47, 3.14, .8, 1.1], [26.13, 1, -15.89, -1.57, .95, 1.28], [55.33, 1, 26.52, 0, .8, 1.1], [-49.98, 1, -6.33, 0, .95, 1.28], [26.87, 1.05, 52.19, 1.57, .8, 1.1], [19.52, 1, 35, 1.57, .8, 1.1], [-55.52, 1, -24.67, -1.57, .8, 1.1], [-44.11, 1, 40.67, 0, .95, 1.28], [-20, 1, 40.02, 0, .8, 1.1], [26.53, 1, 13.75, -1.57, .95, 1.28], [-55.75, 1, 15.98, 3.14, .8, 1.1], [-40.12, 1, -27.02, 3.14, .8, 1.1], [38.33, 1.05, -8.7, -1.57, .8, 1.1], [41.2, 1, 26.02, 0, .8, 1.1], [-58.02, 1, 32.67, -1.57, .8, 1.1], [11.04, 1.05, 53.87, 0, .8, 1.1], [-36.98, 1, 18.63, 1.57, .8, 1.1], [7.09, 1.05, 40.67, 0, .8, 1.1], [91.07, 1.05, -64.15, 1.57, .8, 1.1], [-32.69, 1.05, -6.73, 0, .8, 1.1], [-16.87, 1.05, 52.49, -1.57, .8, 1.1], [-26.13, 1, 9.86, 1.57, .95, 1.28], [48.52, 1, -16.25, 1.57, .8, 1.1], [34.6, 1.1, 3.63, 3.14, .86, 1.15], [81.28, 4.05, -68.76, -1.57, .78, 1.1], [81.28, 6.70, -63.96, -1.57, .78, 1.1], [82.45, 4.03, -61.66, 0, .86, 1.18], [87.45, 4.03, -61.66, 0, .86, 1.18], [89.95, 6.68, -61.34, 0, .86, 1.18], [66.5, 6.00, -61.99, 0, .75, 1.05], [91.64, 4.03, -104.5, -1.57, .86, 1.18], [93.34, 4.05, -100.63, 0, .78, 1.1], [53.53, 7.05, -56.03, 0, .8, 1.1], [51.17, 10.05, -50.08, 1.57, .78, 1.1], [39.35, 7.00, -43.73, 0, .95, 1.28], [34.35, 10.03, -43.74, 0, .86, 1.18], [45.67, 10.03, -43.74, 0, .86, 1.18], [-13.14, 10.03, -47.7, 1.57, .86, 1.18], [65.33, 4.03, 8.76, 3.14, .86, 1.18]];
const LAST = [91.63, 1, -101.83, -1.57, .95, 1.28]; // the window next to your own door
const TINTS = { sea: [[.05, .16, .55], [.06, .30, .50]], canal: [[.05, .34, .14], [.16, .40, .10], [.04, .34, .26], [.30, .42, .08]], square: [[.80, .42, .05], [.88, .30, .05]], rest: [[.50, .05, .05], [.30, .08, .42], [.70, .26, .06], [.06, .20, .46]] };
const tintAt = (x, z, i) => { const L = z > 34 ? TINTS.sea : x > 48 && z < -44 ? TINTS.canal : Math.hypot(x, z) < 42 || Math.hypot(x - 53, z - 1) < 22 ? TINTS.square : TINTS.rest; return L[i % L.length]; }; // blue by the water, green along the canal, gold round the squares
// old glass: it is never quite even, there are small bubbles in it, and at night the lamp stands low behind it
function rippled() { const [c, x] = canvas(256, 256), r = RNG(8), im = x.createImageData(256, 256); for (let j = 0; j < 256; j++) for (let i = 0; i < 256; i++) { const u = i / 255 - .5, v = j / 255 - .62, l = .34 + .62 * Math.exp(-(u * u * 5 + v * v * 4.2)), w = 1 + .10 * Math.sin(j * .11 + 3.1 * Math.sin(i * .021)) + .05 * Math.sin(i * .19 + j * .05) + (r() - .5) * .03, e = Math.min(i, j, 255 - i, 255 - j) < 5 ? .12 : 1, k = Math.max(0, Math.min(255, 255 * l * w * e)); im.data.set([k, k, k, 255], (j * 256 + i) * 4); } x.putImageData(im, 0, 0); for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(255,255,255,${.14 + r() * .2})`; x.beginPath(); x.ellipse(r() * 256, r() * 256, 1 + r() * 2, 1.4 + r() * 3, 0, 0, TAU); x.fill(); } return tex(c, 1); }
let PM = null; const paneM = () => PM ||= (() => { const m = new THREE.MeshStandardMaterial({ map: rippled(), color: 0xffffff, roughness: .16, transparent: true, opacity: .84, depthWrite: false }); m.userData.k = { value: 0 }; m.onBeforeCompile = s => { s.uniforms.uK9 = m.userData.k; s.fragmentShader = 'uniform float uK9;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*uK9;'); }; m.customProgramCacheKey = () => 'pane9'; return m; })();
function putPanes(g, L, col) {
  const q = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), paneM(), L.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = V3(0, 1, 0), c = new THREE.Color();
  L.forEach(([x, y, z, a, w, h], i) => { const low = y < 3, k = i % 2 ? 1 : -1, W = low ? w / 2 - .055 : w - .08, H = low ? h * .68 - .06 : h - .08, X = low ? k * w / 4 : 0, Yc = low ? y + .035 + H / 2 : y + h / 2, C = Math.cos(a), Si = Math.sin(a), d = .012; Q.setFromAxisAngle(Y, a); M.compose(V3(x + X * C + d * Si, Yc, z - X * Si + d * C), Q, V3(W, H, 1)); q.setMatrixAt(i, M); q.setColorAt(i, c.setRGB(...col(x, z, i))); }); q.computeBoundingSphere(); q.renderOrder = 3; g.add(q); /* the light of the lamps behind them */ const P = [], K = []; L.forEach(([x, y, z, a, , h], i) => { P.push(x + Math.sin(a) * .22, y + h * (y < 3 ? .36 : .5), z + Math.cos(a) * .22); K.push(...col(x, z, i)); }); const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); pg.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); const pm = new THREE.PointsMaterial({ map: shine([1, 1, 1], 1).material.map, size: 2.6, vertexColors: true, transparent: true, opacity: .3, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), pp = new THREE.Points(pg, pm); pp.renderOrder = 4; pp.visible = false; g.add(pp); aura.push(pp);
}

// ---------- the blacksmith ----------
function rail(b) { // under the window: the pots that people carried embers home in
  for (const s of [-1, 1]) W2(b, 'iron', .05, .10, .012, s * .78, .82, WALL + .075, { c: IR, r: .003 }); rod(b, 'iron', [[-.84, .83, WALL + .13], [.84, .83, WALL + .13]], .013, { c: IR }); for (const s of [-1, 1]) rod(b, 'iron', [[s * .78, .83, WALL + .07], [s * .78, .83, WALL + .13]], .011, { c: IR });
  const K = [[-.62, 1, 0], [-.31, .86, 1], [.02, 1.08, 0], [.34, .90, 2], [.64, .98, 1]]; for (const [x, s, k] of K) { rod(b, 'iron', [[x, .845, WALL + .13], [x, .835, WALL + .16], [x, .78, WALL + .165], [x, .765, WALL + .15]], .006, { c: IR }); const R = .085 * s, y = .54, z = WALL + .16, c = [[.62, .62, .66], [.78, .46, .32], [.60, .66, .62]][k]; b.geo('cast', new THREE.LatheGeometry([[0, 0], [R * .72, .002], [R * .96, R * .45], [R, R * 1.05], [R * .86, R * 1.62], [R * .95, R * 1.72], [R * .84, R * 1.70], [R * .76, R * 1.55], [0, R * 1.2]].map(p => new THREE.Vector2(...p)), 22), x, y, z, { c }); b.geo('iron', new THREE.TorusGeometry(R * .92, .0045, 6, 26, PI), x, y + R * 1.66, z, { c: IR, s: [1, (.775 - y - R * 1.66) / (R * .92), 1] }); }
}
const FIRE = [3.72, 5.02]; // where the basket hangs: x along the front, z out into the street
function basket(b, g) {
  const [X, Z] = FIRE, y = 2.42; W2(b, 'iron', .11, .52, .016, X, y - .10, WALL + .105, { c: IR, r: .004 }); for (const v of [.10, -.30]) b.geo('iron', new THREE.SphereGeometry(.013, 8, 6), X, y + v, WALL + .116, { c: IR });
  const n = 108, z0 = WALL + .11, L = Z + .06 - z0; for (let i = 0; i < n; i++) W2(b, 'iron', .036, .036, L / n + .002, X, y, z0 + (i + .5) * L / n, { rz: i / n * PI * 9, c: i < n / 2 ? [.40, .40, .43] : [.50, .50, .53], r: .003 }); b.geo('iron', new THREE.SphereGeometry(.036, 14, 10), X, y, z0 + L + .02, { c: IR }); rod(b, 'iron', [[X, y - .32, WALL + .11], [X, y - .28, WALL + .34], [X, y - .10, WALL + .52], [X, y - .015, WALL + .62]], .013, { c: IR });
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .3; rod(b, 'iron', [[X, y - .02, Z], [X + Math.sin(a) * .27, 1.52, Z + Math.cos(a) * .27]], .0065, { c: IR }); } b.geo('iron', new THREE.TorusGeometry(.036, .007, 8, 18), X, y - .045, Z, { c: IR });
  for (const [R, h] of [[.27, 1.50], [.255, 1.30], [.205, 1.12]]) b.geo('iron', new THREE.TorusGeometry(R, .013, 8, 34), X, h, Z, { rx: PI / 2, c: IR }); b.geo('iron', new THREE.CylinderGeometry(.15, .13, .014, 24), X, 1.03, Z, { c: IR }); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, s = Math.sin(a), c = Math.cos(a); rod(b, 'iron', [[X + s * .275, 1.55, Z + c * .275], [X + s * .262, 1.32, Z + c * .262], [X + s * .205, 1.12, Z + c * .205], [X + s * .135, 1.03, Z + c * .135]], .0075, { c: IR }); }
  b.geo('iron', new THREE.CylinderGeometry(.285, .285, .010, 30), X, 1.80, Z - .255, { rx: PI / 2 - .18, c: [.34, .34, .37] }); for (const s of [-1, 1]) W2(b, 'iron', .030, .10, .012, X + s * .12, 1.535, Z - .272, { c: IR, r: .003 }); /* the lid, open */ const r = RNG(6); for (let i = 0; i < 24; i++) { const a = r() * TAU, d = Math.sqrt(r()) * .20; ico(b, 'coal', X + Math.cos(a) * d, 1.10 + r() * .24 - d * .2, Z + Math.sin(a) * d, .045 + r() * .025, [.5, .5, .5], { ry: r() * 6 }); }
  const cm = new THREE.MeshBasicMaterial({ color: 0x401004 }), F = flames(), fl = []; for (let i = 0; i < 11; i++) { const a = i * 2.4, d = .035 + i * .013, m = new THREE.Mesh(new THREE.IcosahedronGeometry(.042, 1), cm); m.position.set(X + Math.cos(a) * d, 1.31 - d * .15, Z + Math.sin(a) * d); m.userData.lit = 1; g.add(m); } for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(F.g, F.m); m.position.set(X + (i - 2) * .075, 1.26, Z + (i % 2 ? .05 : -.05)); m.renderOrder = 4; m.userData.lit = 1; g.add(m); fl.push(m); }
  const h1 = shine([1.9, .86, .28], 2.1), h2 = shine([.62, .26, .08], 5.2); h1.position.set(X, 1.46, Z); h2.position.set(X, 1.4, Z - .2); g.add(h1, h2); burn.push({ cm, fl, h: [h1, h2] });
  sheet(g, .60, .50, X + .66, 1.42, Z - .02, (q, w, h) => { fill(q, w, h, '#d9cba6', '#4a2f1c'); write(q, 'There is a fire here', w / 2, h * .20, h * .115); write(q, 'every night.', w / 2, h * .35, h * .115); write(q, 'Take what you need.', w / 2, h * .54, h * .098, '#7a2415', 'Georgia, serif', 'bold'); write(q, 'By order of the Commons', w / 2, h * .78, h * .082, '#4a3a2c', 'Georgia, serif', 'italic'); }); W2(b, 'oak', .66, .56, .03, X + .66, 1.42, Z - .04, { c: [.50, .35, .24], r: .006 }); W2(b, 'oak', .08, 1.74, .07, X + .66, .85, Z - .09, { c: [.46, .33, .23], r: .008 });
  inside(b, X - .42, 0, WALL + .20, 0, () => { rod(b, 'wood', [[0, .02, .10], [0, .86, 0]], .012, { c: [.72, .52, .34] }); W2(b, 'iron', .15, .20, .008, 0, .11, .10, { c: IR, rx: -.12, r: .004 }); }); // the shovel
}

// ---------- the carpenter: a new railing on both sides of the footbridge ----------
const BRIDGE = [78.759, -76.5];
const initials = () => { const n = `${S.me?.n || ''} ${S.me?.s || S.me?.l || ''}`.trim().split(/\s+/), a = n[0]?.[0] || 'Y', c = n.length > 1 ? n[n.length - 1][0] : ''; return `${a.toUpperCase()}.${c ? ` ${c.toUpperCase()}.` : ''}`; };
function railing(b, g) {
  const [X0, Z0] = BRIDGE, N = 18, y = u => (hump(X0 + u, Z0) || 0) + .02; for (const s of [-1, 1]) { const Z = Z0 + s * 1.125;
    for (let i = 0; i < N; i++) { const a = -4.12 + i * 8.24 / N, c = a + 8.24 / N, ya = y(a) + 1.10, yc = y(c) + 1.10, rz = Math.atan2(yc - ya, c - a); W2(b, 'oak', Math.hypot(c - a, yc - ya) + .012, .085, .19, X0 + (a + c) / 2, (ya + yc) / 2, Z, { rz, c: [1.0 + (i % 3) * .04, .76 + (i % 3) * .03, .50], r: .014 }); for (const t of [.25, .75]) { const u = lerp(a, c, t); b.geo('wood', new THREE.CylinderGeometry(.013, .013, .012, 10), X0 + u, y(u) + 1.147, Z, { rz: -PI / 2 * 0 + rz, c: [.42, .28, .17] }); } }
    for (const u of [-4.12, -2.06, 0, 2.06, 4.12]) { const h = 1.02, Y = y(Math.max(-4.1, Math.min(4.1, u))); W2(b, 'oak', .135, h, .06, X0 + u, Y + h / 2 + .04, Z - s * .095, { c: NEW, r: .010 }); for (const q of [.22, .46, .70, .94]) for (const e of [-1, 1]) b.geo('wood', new THREE.CylinderGeometry(.012, .012, .010, 10), X0 + u + e * .034, Y + q, Z - s * .128, { rx: PI / 2, c: [.42, .28, .17] }); } }
  const Y = y(0) + 1.1; W2(b, 'oak', 1.10, .24, .045, X0, Y - .17, Z0 - 1.125 + .13, { c: NEW, r: .010 }); const burnt = (q, w, h) => { fill(q, w, h, '#c79a62'); q.fillStyle = 'rgba(90,52,20,.13)'; for (let i = 0; i < 46; i++) q.fillRect(0, (i * 53) % h, w, 1 + i % 3); write(q, 'K. R.', w * .27, h * .54, h * .62, '#2a160a', 'Georgia, serif', 'bold'); write(q, initials(), w * .72, h * .54, h * .62, '#2a160a', 'Georgia, serif', 'bold'); }; sheet(g, 1.04, .19, X0, Y - .17, Z0 - 1.125 + .154, burnt, { px: 1024 });
  sheet(g, .40, .085, X0 - 1.45, y(-1.45) + 1.1, Z0 - 1.125 + .0965, (q, w, h) => { fill(q, w, h, '#b98a56'); write(q, 'Left side checked.', w / 2, h * .54, h * .56, '#f3eee2', '"Segoe Print", cursive'); });
}

// ---------- the herbalist ----------
function flowers(b, x, y, z, n, sd, s = .34) { const r = RNG(sd); for (let i = 0; i < n; i++) { const X = x + (i / Math.max(1, n - 1) - .5) * (n > 3 ? .92 : .5) + (r() - .5) * .05, Z = z + (r() - .5) * .10, h = s * (.55 + r() * .5); for (let k = 0; k < 4; k++) { const a = r() * TAU, l = .10 + r() * .06; b.geo('leaf9', LEAF ||= leaf9(), X, y, Z, { ry: a, s: [l, l, l], c: [.24 + r() * .08, .44 + r() * .10, .18] }); } rod(b, 'soft', [[X, y, Z], [X + (r() - .5) * .03, y + h * .6, Z + .01], [X + (r() - .5) * .07, y + h, Z + (r() - .5) * .06]], .0028, { c: [.30, .48, .22], n: 4, k: 5 }); for (let k = 0; k < 6; k++) { const a = r() * TAU, d = .012 + r() * .024; b.geo('petal9', STAR ||= star9(), X + Math.cos(a) * d, y + h + (r() - .35) * .045, Z + Math.sin(a) * d, { rx: -PI / 2 + (r() - .5) * 1.1, rz: r() * 6, s: [.022, .022, .022], c: [.98, .98, .95] }); } } }
let LEAF = null, STAR = null;
const leaf9 = () => { const P = [], N = [], U = [], I = []; for (let i = 0; i <= 5; i++) { const t = i / 5, w = Math.sin(t * PI * .92 + .12) * .34, y = Math.sin(t * 1.9) * .55, z = t * 1.05; for (const s of [-1, 0, 1]) { P.push(s * w, y + Math.abs(s) * .07, z); N.push(0, .8, -.3); U.push(s * .5 + .5, t); } if (i < 5) { const a = i * 3; I.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
const star9 = () => { const s = new THREE.Shape(), n = 5; for (let i = 0; i <= n * 8; i++) { const a = i / (n * 8) * TAU, r = .62 + .38 * Math.cos(a * n); i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(r, 0); } return new THREE.ShapeGeometry(s); };
function herbs(b, g) {
  // the tub to the right of the door, one on the sill, and the bench between the barrels and the step
  const T = 1.62, z = WALL + .36; W2(b, 'wood', 1.02, .30, .34, T, .15, z, { c: [.50, .60, .42], r: .012 }); W2(b, 'wood', 1.08, .035, .40, T, .31, z, { c: [.44, .54, .37], r: .008 }); W2(b, 'soil', .96, .03, .30, T, .322, z, { c: [.55, .45, .36], r: .004 }); flowers(b, T, .33, z, 9, 4); flowers(b, T, .33, z - .06, 7, 9, .42); flowers(b, T, .33, z + .07, 6, 13, .24);
  put(b, 'bench', BENCH[0] - HOUSE.herb[0], 0, BENCH[1] - HOUSE.herb[1], { s: [.80, 1, 1], c: [.92, .84, .74], alt: () => b.box('wood', BENCH[0] - HOUSE.herb[0], .42, BENCH[1] - HOUSE.herb[1], 1, .05, .4) });
  W2(b, 'wood', .018, .34, .008, T + .30, .46, z + .13, { c: [.86, .70, .50], r: .002 }); sheet(g, .30, .17, T + .30, .62, z + .142, (q, w, h) => { fill(q, w, h, '#efe6cd'); write(q, 'Do not water.', w / 2, h * .32, h * .23, '#2a211a', 'Georgia, serif', 'bold'); write(q, 'This means you, Bettany.', w / 2, h * .70, h * .125); }); W2(b, 'wood', .31, .18, .006, T + .30, .62, z + .137, { c: [.86, .70, .50], r: .002 });
}

// ---------- the merchant ----------
function ames(b, g) {
  sheet(g, 1.46, .34, -2.22, 3.10, WALL + .062, (q, w, h) => { fill(q, w, h, '#3a1512', '#caa15a'); write(q, 'W. Ames', w / 2, h * .54, h * .62, '#e3bd74', 'Georgia, serif', 'bold'); }, { px: 1024 }); W2(b, 'painted', 1.54, .42, .05, -2.22, 3.10, WALL + .033, { c: [.12, .05, .04], r: .008 });
  // a light for each of the thirty-one crates, in small jars on the sill
  const r = RNG(31); for (let i = 0; i < 31; i++) { const w = i < 16 ? 0 : 1, k = w ? i - 16 : i, n = w ? 15 : 16, x = (w ? 1.50 : -.82) + (k + .5) * 1.84 / n + (r() - .5) * .03, z = WALL + .10 + (k % 2) * .075, h = .05 + r() * .045; b.geo('glass', new THREE.CylinderGeometry(.030, .026, .085, 12, 1, true), x, .797, z, { c: [.92, .96, 1] }); b.geo('wax', new THREE.CylinderGeometry(.015, .016, h, 10), x, .755 + h / 2, z, { c: [.95, .90, .78] }); wick(g, x, .77 + h, z, { s: .52, h: 1.15 }); }
  inside(b, -3.62, 0, WALL + .16, 0, () => { // the sledge, leaning on the wall
    const RD = [.62, .06, .045]; for (const s of [-1, 1]) { rod(b, 'painted', [[s * .16, .02, .20], [s * .16, .55, .10], [s * .16, .92, .035], [s * .16, 1.04, .075], [s * .16, 1.07, .15]], .017, { c: RD }); for (const y of [.22, .52, .82]) W2(b, 'painted', .026, .024, .10, s * .16, y, .20 - y * .19 + .055, { c: RD, r: .004 }); } for (let i = 0; i < 4; i++) W2(b, 'painted', .082, .74, .016, -.135 + i * .09, .50, .222, { rx: -.185, c: [.68, .08, .06], r: .004 }); for (const y of [.22, .82]) W2(b, 'painted', .40, .05, .02, 0, y, .20 - y * .19 + .095, { rx: -.185, c: RD, r: .004 }); rod(b, 'soft', [[-.16, 1.05, .13], [-.08, .92, .20], [.08, .92, .20], [.16, 1.05, .13]], .006, { c: [.80, .72, .54] }); });
  sheet(g, .15, .10, -3.56, .80, WALL + .395, (q, w, h) => { fill(q, w, h, '#eadfc2'); write(q, 'Take me with you.', w / 2, h * .33, h * .17); write(q, 'Bring me back.', w / 2, h * .68, h * .17); }, { rx: -.2, px: 384 });
}

// ---------- the brewer: two long tables made of staves, down by the water ----------
const TABLE = [[74.28, -70.35], [74.28, -73.25]];
function staves(b, L, o = {}) { // along z
  const r = RNG(o.seed || 5); for (let i = 0; i < 5; i++) W2(b, 'oak', .148, .040, L, -.30 + i * .15, .74, (r() - .5) * .04, { c: [.72 + r() * .22, .52 + r() * .14, .34 + r() * .08], r: .012 }); for (const z of [-L * .36, L * .36]) { W2(b, 'iron', .76, .010, .045, 0, .764, z, { c: IR, r: .002 }); for (const s of [-1, 1]) W2(b, 'oak', .06, .78, .09, s * .20, .37, z, { c: [.60, .44, .30], rz: s * .34, r: .008 }); W2(b, 'oak', .60, .07, .07, 0, .68, z, { c: [.60, .44, .30], r: .008 }); }
  for (const s of [-1, 1]) { for (let i = 0; i < 2; i++) W2(b, 'oak', .135, .036, L * .96, s * .60 + (i - .5) * .14, .44, 0, { c: [.68 + r() * .2, .50 + r() * .12, .33], r: .010 }); for (const z of [-L * .36, L * .36]) for (const e of [-1, 1]) W2(b, 'oak', .05, .44, .06, s * .60 + e * .09, .21, z, { c: [.58, .42, .29], rz: e * .16, r: .006 }); }
}
function tables(b, g) {
  TABLE.forEach(([x, z], i) => { inside(b, x, 0, z, 0, () => staves(b, 2.3, { seed: 5 + i })); for (const [dx, dz, k] of i ? [[-.14, -.6, 0], [.12, .3, 1]] : [[.10, -.2, 1], [-.12, .7, 0]]) b.geo(k ? 'clay' : 'tin', new THREE.LatheGeometry([[0, .002], [.040, .002], [.043, .012], [.038, .08], [.041, .135], [.036, .135], [.033, .08], [0, .014]].map(p => new THREE.Vector2(...p)), 20), x + dx, .762, z + dz, { c: k ? [.66, .52, .38] : [.86, .86, .84] }); lantern(b, x + .02, .925, z + .02, .925); wick(g, x + .02, .92, z + .02, {}); });
  const X = 74.62, Z = -71.8; W2(b, 'oak', .09, 1.92, .09, X, .94, Z, { c: [.62, .46, .31], r: .01 }); for (const s of [-1, 1]) sheet(g, .92, .52, X + (s > 0 ? .052 : -.052), 1.60, Z, (q, w, h) => { fill(q, w, h, '#2b3a2a', '#d3b06a'); write(q, 'Edda and Duncan’s', w / 2, h * .36, h * .155, '#ecd9a8', 'Georgia, serif', 'italic bold'); q.strokeStyle = '#d3b06a'; q.lineWidth = 2; for (let i = 0; i < 5; i++) { q.beginPath(); q.moveTo(w * .14, h * (.60 + i * .05)); q.lineTo(w * .86, h * (.60 + i * .05)); q.stroke(); } q.fillStyle = '#ecd9a8'; [[.22, .78], [.31, .73], [.40, .68], [.50, .63], [.60, .70], [.70, .68], [.79, .78]].forEach(([u, v]) => { q.beginPath(); q.ellipse(w * u, h * v, 9, 6.5, -.4, 0, TAU); q.fill(); q.fillRect(w * u + 7, h * v - 42, 2.6, 42); }); }, { ry: s * PI / 2 }); W2(b, 'oak', .07, .60, 1.0, X, 1.60, Z, { c: [.52, .37, .25], r: .008 });
}

// ---------- the innkeeper ----------
function reserved(b, g) {
  const X = -2.42, Z = WALL + .98; b.geo('oak', new THREE.CylinderGeometry(.36, .36, .034, 36), X, .74, Z, { c: [.80, .56, .36] }); b.geo('oak', new THREE.LatheGeometry([[.0, .72], [.05, .72], [.034, .60], [.055, .42], [.036, .22], [.06, .12], [.05, .08], [0, .08]].map(p => new THREE.Vector2(...p)).reverse(), 20), X, 0, Z, { c: [.62, .42, .28] }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5; rod(b, 'oak', [[X, .16, Z], [X + Math.sin(a) * .16, .11, Z + Math.cos(a) * .16], [X + Math.sin(a) * .29, .018, Z + Math.cos(a) * .29]], .021, { c: [.62, .42, .28] }); }
  b.geo('cloth', new THREE.CircleGeometry(.30, 40), X, .7585, Z, { rx: -PI / 2, c: [.92, .90, .84] }); b.geo('cloth', new THREE.RingGeometry(.262, .278, 48), X, .7592, Z, { rx: -PI / 2, c: [.52, .16, .13] });
  for (const s of [-1, 1]) inside(b, X + s * .60, 0, Z, -s * PI / 2, () => { W2(b, 'oak', .40, .034, .38, 0, .45, 0, { c: [.72, .50, .32], r: .012 }); for (const x of [-.16, .16]) { rod(b, 'oak', [[x * 1.15, .01, .17], [x, .45, .15]], .016, { c: [.62, .42, .28] }); rod(b, 'oak', [[x * 1.15, .01, -.19], [x, .45, -.16], [x * 1.05, .92, -.235]], .016, { c: [.62, .42, .28] }); } for (const y of [.64, .76, .89]) W2(b, 'oak', .36, .055, .014, 0, y, -.16 - (y - .45) * .155, { c: [.72, .50, .32], rx: .16, r: .004 }); });
  lantern(b, X - .08, .915, Z - .06, .915); wick(g, X - .08, .91, Z - .06, { s: 1.1 }); for (const s of [-1, 1]) sheet(g, .20, .115, X + .09, .815, Z + .12 + (s > 0 ? .019 : -.019), (q, w, h) => { fill(q, w, h, '#f0e6ca', '#8a6a3a'); write(q, 'Reserved', w / 2, h * .40, h * .32, '#33241a', 'Georgia, serif', 'italic'); write(q, 'for whoever is cold', w / 2, h * .74, h * .14, '#33241a', 'Georgia, serif', 'italic'); }, { ry: s > 0 ? 0 : PI, rx: 0, px: 384 }).rotation.x = s > 0 ? -.30 : .30; b.geo('brass', new THREE.SphereGeometry(.006, 8, 6), X + .09, .872, Z + .12, { c: [.9, .7, .4] });
}

// ---------- the delver ----------
function stones(b, g) { // three rows along the wall, a lamp between them, and one that is newer than the others
  const r = RNG(42); for (let i = 0; i < 43; i++) { const row = i < 42 ? i % 3 : 1, k = i < 42 ? Math.floor(i / 3) : 14.15, x = -.95 + k * .305 + (row - 1) * .04, z = WALL + .24 + row * .25, n = i === 42, v = r() * .12, c = n ? [.70, .69, .64] : [.30 + v, .29 + v, .265 + v]; W2(b, n ? 'stone' : 'flag', n ? .27 : .22 + r() * .03, .055, n ? .20 : .165 + r() * .02, x, .035, z, { c, ry: (r() - .5) * .16, rx: .10, r: .014 }); for (let q = 0; q < 2; q++) W2(b, 'dark', .10 - q * .03, .001, .009, x, .0655, z - .025 + q * .045, { c: [.15, .14, .12], ry: 0, rx: .10, r: .0004 }); }
  for (let i = 0; i < 9; i++) { const x = -.80 + i * .53, z = WALL + .24 + (i % 2) * .25 + .125; b.geo('clay', new THREE.LatheGeometry([[0, .001], [.022, .001], [.040, .012], [.036, .028], [.016, .032], [0, .030]].map(p => new THREE.Vector2(...p)), 16), x, .012, z, { c: [.62, .40, .26] }); wick(g, x + .012, .056, z, { s: .5, h: 1.2 }); }
  const w = 4.72; for (const [z, d] of [[WALL + .985, .06]]) W2(b, 'stone', w, .07, d, 1.24, .03, z, { c: [.70, .68, .62], r: .014 });
}
function lamps(b, g) { // on a rail over the door, one next to the other
  const y = 3.02; rod(b, 'iron', [[-4.02, y, WALL + .20], [-2.32, y, WALL + .20]], .014, { c: IR }); for (const x of [-3.95, -3.17, -2.39]) { W2(b, 'iron', .04, .14, .012, x, y, WALL + .008, { c: IR, r: .003 }); rod(b, 'iron', [[x, y - .05, WALL + .01], [x, y, WALL + .20]], .010, { c: IR }); } for (let i = 0; i < 9; i++) { const x = -3.94 + i * .193, d = .10 * (i % 2); lantern(b, x, y - .28 - d, WALL + .20, y - .01); wick(g, x, y - .28 - d, WALL + .20, { h: .9 }); W2(b, 'brass', .055, .018, .002, x, y - .455 - d, WALL + .258, { c: [.92, .72, .4], r: .001 }); }
}

// ---------- the farmer: the table on the land ----------
function harvest(b, g) {
  const L = 3.5; for (let i = 0; i < 5; i++) W2(b, 'oak', L, .045, .176, 0, .76, -.36 + i * .18, { c: [.80 + (i * 3 % 4) * .05, .60 + (i * 3 % 4) * .035, .40], r: .008 }); for (const x of [-1.35, 1.35]) { for (const s of [-1, 1]) W2(b, 'oak', .09, .80, .09, x, .38, s * .30, { rx: -s * .22, c: [.66, .50, .35], r: .01 }); W2(b, 'oak', .08, .08, .72, x, .70, 0, { c: [.66, .50, .35], r: .01 }); } W2(b, 'oak', 2.7, .08, .06, 0, .32, 0, { c: [.66, .50, .35], r: .01 });
  for (const s of [-1, 1]) { W2(b, 'oak', L * .94, .042, .27, 0, .45, s * .74, { c: [.86, .65, .44], r: .008 }); for (const x of [-1.3, 0, 1.3]) W2(b, 'oak', .07, .44, .22, x, .22, s * .74, { c: [.64, .48, .33], r: .008 }); }
  sheet(g, 1.9, .17, -.25, .7835, 0, (q, w, h) => { fill(q, w, h, '#a87c50'); q.fillStyle = 'rgba(70,40,16,.12)'; for (let i = 0; i < 30; i++) q.fillRect(0, (i * 31) % h, w, 1 + i % 2); ['Jonas', 'Elsbeth', 'Till', 'Bean'].forEach((n, i) => write(q, n, w * (.13 + i * .20), h * .54, h * .52, '#2b180b', '"Segoe Print", cursive')); write(q, '★', w * .815, h * .50, h * .34, '#2b180b'); }, { rx: -PI / 2, px: 1024 });
  b.geo('clay', new THREE.LatheGeometry([[0, .002], [.05, .002], [.075, .05], [.07, .12], [.035, .17], [.045, .20], [.036, .20], [.028, .17], [0, .12]].map(p => new THREE.Vector2(...p)), 22), 1.15, .783, .12, { c: [.62, .46, .32] }); const r = RNG(3); for (let i = 0; i < 9; i++) { const a = r() * TAU, l = .03 + r() * .05; rod(b, 'soft', [[1.15, .96, .12], [1.15 + Math.cos(a) * l, 1.10, .12 + Math.sin(a) * l], [1.15 + Math.cos(a) * l * 1.7, 1.18 + r() * .05, .12 + Math.sin(a) * l * 1.7]], .003, { c: [.80, .66, .34], n: 3, k: 4 }); }
}

// ---------- where and when: at: after which chapter it is there. till: gone after that one. p: [x, z, yaw]. s: [x, z, half width, half depth] of what you can't walk through, r: how near you have to be. sp: where you look at it
const front = k => HOUSE[k], PART = {
  mine: [{ id: 'a', at: 2, p: [-106.9, -4.6, .15], y: 1, f: post1, s: [[0, 0, .14, .14]], sp: [0, .8, 0] }, { id: 'b', at: 4, till: 5, p: [-105.5, -7.7, 0], y: 1, f: dig, s: [[0, 0, 1.02, 1.02], [1.75, -.1, .5, .5]], sp: [0, .7, .9] }, { id: 'c', at: 5, p: [-105.35, -16.3, 0], y: 1, f: way, s: [[-.92, -.5, .3, 1], [.92, -.5, .3, 1], [0, -.4, .7, .74]], sp: [0, 1.3, .4], r: 2.4 }],
  clock: [...DOORS.map(([x, z, a], i) => ({ id: 'a', n: i, at: 4, p: [x + Math.sin(a) * .254, z + Math.cos(a) * .254, a], h: 2.97, f: kitchen(i), sp: [0, -1.0, .4], r: 2.0 })), { id: 'c', at: 5, p: [-10.02, 24.0, PI], h: 3.54, k: .85, f: market, sp: [0, -1.7, 1.3], r: 3.0 }],
  glass: [{ id: 'a', at: 3, p: [0, 0, 0], g: g => putPanes(g, PANES, tintAt), spots: PANES.map((q, i) => [q, i]).filter(([q]) => q[1] < 3).slice(0, 27).map(([q, i]) => [q[0] + Math.sin(q[3]) * .3, 1.5, q[2] + Math.cos(q[3]) * .3, i]), r: 1.7 }, { id: 'c', at: 5, p: [0, 0, 0], g: g => putPanes(g, [LAST], () => S.pl.gc || [.10, .42, .20]), spots: [[LAST[0] - .3, 1.5, LAST[2], 0]], r: 1.8 }],
  smith: [{ id: 'a', at: 2, p: front('smith'), f: rail, s: [[0, WALL + .1, .84, .14]], sp: [0, .8, WALL + .2], r: 1.9 }, { id: 'c', at: 5, p: front('smith'), f: basket, s: [[FIRE[0], FIRE[1], .30, .30], [FIRE[0] + .66, FIRE[1] - .06, .30, .08]], sp: [FIRE[0] + .2, 1.5, FIRE[1]], r: 2.2 }],
  wood: [{ id: 'c', at: 5, p: [0, 0, 0], f: railing, sp: [BRIDGE[0], 1.6, BRIDGE[1] - 1.0], r: 2.0 }],
  herb: [{ id: 'c', at: 5, p: front('herb'), f: herbs, s: [[1.62, WALL + .36, .54, .22], [BENCH[0] - 57, BENCH[1] + 10.7, .54, .26]], sp: [1.62, .6, WALL + .36], r: 1.9 }],
  trade: [{ id: 'c', at: 5, p: front('trade'), f: ames, s: [[-3.62, WALL + .26, .22, .16]], sp: [-3.4, 1.0, WALL + .2], r: 2.2 }],
  brew: [{ id: 'c', at: 5, p: [0, 0, 0], f: tables, s: TABLE.map(([x, z]) => [x, z, .74, 1.18]).concat([[74.62, -71.8, .07, .5]]), sp: [74.4, 1.4, -71.8], r: 2.4 }],
  inn: [{ id: 'c', at: 5, p: front('inn'), f: reserved, s: [[-2.42, WALL + .98, .84, .38]], sp: [-2.42, .9, WALL + .98], r: 2.1 }],
  delve: [{ id: 'c', at: 5, p: front('delve'), f: stones, s: [[1.24, WALL + .52, 2.4, .48]], sp: [1.2, .5, WALL + .7], r: 2.6 }, { id: 'd', at: 5, p: front('delve'), f: lamps, sp: [-3.0, 2.3, WALL + .2], r: 2.3 }],
};
// ---------- into the town with them ----------
let C = null, K = '', L9 = [], n9 = -1, fig = null, moved = null; const there = q => done() >= q.at && !(q.till && done() >= q.till);
function make(q) {
  const [x, z, a] = q.p, g = new THREE.Group(), y = q.y ? ground(x, z) : 0; roomMats(); const from = [wicks.length, burn.length, hands.length]; if (q.g) q.g(g); else { const b = new Builder(); q.f(b, g); b.build(g, { noCast: ['petal9'] }); } g.position.set(x, y + (q.h || 0), z); g.rotation.y = a; g.scale.setScalar(q.k || 1); g.updateMatrixWorld(true); C.scene.add(g); g.traverse(o => { if (o.isMesh && !o.userData.lit && !o.isInstancedMesh) o.castShadow = o.receiveShadow = true; }); void from;
  const c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + u * c + v * s, z - u * s + v * c]; q.G = g; q.S = (q.s || []).map(([u, v, hx, hz]) => { const [X, Z] = at(u, v); return C.solids.add({ x: X, z: Z, hx, hz, a, y0: -99, y1: 99 }); }); q.P = (q.spots || (q.sp ? [[q.sp[0], q.sp[1], q.sp[2], q.n || 0]] : [])).map(([u, v, w, n]) => { if (q.spots) return [`pl9:${q.id}:${n}`, V3(u, v, w)]; const [X, Z] = at(u, w); return [`pl9:${q.id}:${n}`, V3(X, y + (q.h || 0) + v, Z)]; });
}
function fit(c) { // called before you go out, so that nothing has to be built while you're already there
  if (!c?.scene || !S?.q) return; const k = cameAs(S); if (c !== C || k !== K) { for (const q of L9) drop(q); C = c; K = k; wicks = []; burn = []; hands = []; aura = []; L9 = (PART[k] || []).map(q => ({ ...q })); n9 = -1; } if (n9 === done()) return; n9 = done(); w9 = -1; let any = 0;
  for (const q of L9) { const on = there(q); if (on && !q.G) make(q); if (!q.G || q.on === on) continue; q.on = on; any = 1; q.G.visible = on; for (const s of q.S) s.off = !on; for (const [id, p] of q.P) if (on) C.spot(id, p, q.r || 2, PW[k].look[q.id][0]); else C.unspot(id); } if (any) C.sunmap?.redraw?.();
}
const parts9 = () => L9.filter(q => q.G && q.on);
function drop(q) { if (!q.G || !C) return; q.G.removeFromParent(); q.G.traverse(o => { if (o.isMesh && !o.userData.keep && o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); }); for (const s of q.S) s.off = true; for (const [id] of q.P) C.unspot(id); }
let t9 = 0, w9 = -1;
function tick(c, dt) {
  if (!S?.q) return; if (c !== C || K !== cameAs(S) || n9 !== done()) fit(c); t9 += dt; const d = dark(), P = c.w?.pos; if (w9 !== +d || t9 % 2 < dt) { w9 = +d; for (const w of wicks) { const on = d || w.on; w.m.material.color.setHex(on ? 0xffd08a : 0x4a3524); w.h.visible = on; } const eve = d && S.pl?.c > 4 && S.pl.d === S.day; PM && (PM.userData.k.value = d ? eve ? 2.6 : 1.5 : .03); for (const p of aura) { p.visible = d; p.material.opacity = eve ? .85 : .3; } }
  for (const [h, m] of hands) if (m) { h.rotation.z = -(S.hour % 12) / 12 * TAU; m.rotation.z = -(S.hour % 1) * TAU; } else h.rotation.z = Math.sin(t9 * 3.4) * .10;
  for (const f of burn) { const on = S.hour >= 17 || S.hour < 8; f.cm.color.setRGB(...(on ? [2.6 + .5 * Math.sin(t9 * 2.1), .72, .10] : [.10, .035, .02])); for (const h of f.h) { h.visible = on; h.material.opacity = .82 + .10 * Math.sin(t9 * 9) + .08 * Math.sin(t9 * 5.3); } f.fl.forEach((m, i) => { m.visible = on; if (!on) return; const v = .75 + .25 * Math.sin(t9 * (6 + i) + i * 2.1) * Math.sin(t9 * 3.1 + i); m.scale.set(.17, .34 * v * (i === 2 ? 1.35 : 1), .17); const p = m.getWorldPosition(TMP); m.rotation.y = Math.atan2(c.camera.position.x - p.x, c.camera.position.z - p.z) + PI / 2 * 0 - (m.parent?.rotation.y || 0); }); }
  folk(c, dt); void P;
}
const TMP = V3();
extras.push({ make(c) { this.C = c; }, tick });

// ---------- people ----------
// Cecily, on her bench in front of the herb shop by day
let cec = null;
function folk(c, dt) {
  const w = K === 'herb' && (done() >= 5 || S.pl?.c === 4 && S.pl.st > 0), P = c.w.pos; if (cec && cec.c !== c) cec = null; if (w || cec) { const d = Math.hypot(P.x - BENCH[0], P.z - BENCH[1]), on = w && d < 70 && S.hour >= 8 && S.hour < 19.5; if (!cec && on) { const p = new Person(CAST.cecily, c.scene); p.place(BENCH[0], done() >= 5 ? 0 : ground(BENCH[0], BENCH[1]), BENCH[1] + .02, BENCH[2]); p.act = 'sit'; p.perch = SEAT; cec = { c, p, on: 0 }; if (done() < 5) bench(c); } if (cec) { if (cec.on !== on) { cec.on = on; cec.p.root.visible = on; if (on) { const p = cec.p; c.spot('npc:cecily', () => p.headPos(), 2.7, 'Talk to Cecily Marsh', 1); c.hot.at(-1).who = p; } else c.unspot('npc:cecily'); } if (on && d < 45) cec.p.update(dt); } }
  if (moved) { const m = moved, d = Math.hypot(P.x - m.at[0], P.z - m.at[1]); if (d < 12) m.near = 1; if (m.c !== c || m.near && d > 38) release(); else if (!m.hold) { m.p.look = d < 6 ? c.camera.position : null; m.p.update(dt); } }
}
const SEAT = -.05; let bn = null;
function bench(c) { if (bn?.c === c) return; const g = new THREE.Group(), b = new Builder(); put(b, 'bench', BENCH[0], 0, BENCH[1], { s: [.80, 1, 1], c: [.92, .84, .74], alt: () => b.box('wood', BENCH[0], .42, BENCH[1], 1, .05, .4) }); b.build(g, {}); c.scene.add(g); bn = { c, g }; } // she sits there before the flowers are planted
// Somebody who comes along to look at it with you: they stand there until you walk away
function release() { if (!moved) return; if (moved.hold) moved.c.hold9 = null; else { moved.c.unspot(moved.id); moved.p.root.removeFromParent(); } moved = null; }
function guest(c, k, [x, z], v) {
  release(); const at = [x, z, Math.atan2(v[0] - x, v[1] - z)]; /* they look at you */ if (c.npc?.[k]) { c.hold9 = { k, at }; moved = { c, at, hold: 1 }; return; } if (!CAST[k]) return;
  const p = new Person(CAST[k], c.scene), id = 'npc:' + k; p.place(x, ground(x, z), z, at[2]); p.act = CAST[k].act || 'idle'; c.spot(id, () => p.headPos(), 2.7, 'Talk to ' + CAST[k].n, 1); c.hot.at(-1).who = p; moved = { c, p, id, at };
}// Where you stand when the story is over, at what time it is, and where the other one stands
const VIEW = {
  mine: { p: [-105.6, -9.8, 0], who: [-104.75, -13.5] }, clock: { p: [-9.4, 18.6, PI], h: [8, 18], who: [-7.7, 20.8] }, glass: { p: [58.9, -35.6, -.52], h: [20.3, 23], late: 1, who: [59.9, -38.2] }, smith: { p: [90.2, -75.5, -PI / 2], h: [19.2, 23], late: 1, who: [91.9, -74.3] },
  wood: { p: [74.4, -76.3, -PI / 2], h: [8, 18.5], who: [77.0, -76.0] }, trade: { p: [42.4, 4.4, PI], h: [18.3, 23], late: 1, who: [42.7, 7.0] }, brew: { p: [71.9, -66.8, -.42], h: [18.4, 23], late: 1, who: [72.6, -69.4] }, inn: { p: [64.9, 4.2, PI], h: [18.6, 23], late: 1, who: [66.6, 7.7] }, delve: { p: [74.4, -89.6, PI / 2], h: [7.4, 18], who: [72.2, -88.4] }, herb: { p: [56.6, -3.0, .1], h: [8, 18.5] }, farm: { farm: [1.5, -.6, 0], h: [9, 18] },
};

// ---------- the farm is a place of its own ----------
const FARMT = [1.2, -5.4, .10], fest = { on: 0 }; // on: Gudrun has come along to the table
folk9.push(I => { if (!S?.q || cameAs(S) !== 'farm' || done() < 5) return; const [x, z, a] = FARMT, y = I.floor(x, z), g = new THREE.Group(), b = new Builder(); roomMats(); harvest(b, g); b.build(g, {}); g.position.set(x, y, z); g.rotation.y = a; I.scene.add(g); g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); I.solids.add({ x, z, hx: 1.72, hz: .86, a, y0: -99, y1: 99 }); if (fest.on) { fest.on = 0; if (I.ppl?.gudrun) delete I.ppl.gudrun; I.who('gudrun', 3.5, -3.7, -.62, 'hips', { r: 3.2 }); } I.spot('pl9:c:0', x, y + .9, z, 2.8, PW.farm.look.c[0]); });
void Gr;
return { BENCH, BRIDGE, fit, parts9, guest, VIEW, FARMT, fest };
})();
const Pp = $plotprops;
// ---- dwelling.js
const $dwelling = (() => {
// The rooms behind your workshop, where you live: a bed, a stove, a hearth, a wardrobe, a desk with your letters, and the same stores and the same strongroom that Osric Thale's house has (workshop.js).
// S.hm says whose rooms are yours (dwell.js). S.hq = 'h_<trade>' says that your money lies here.







// ---- wing9.js
const $wing9 = (() => {
// What Gideon Plumb builds onto your home (growth.js): a bedroom and a storeroom behind the west wall, a back door to the yard, and up to two doors to workrooms.
// The bed, the wardrobe, the wash stand and the mirror move over there (dwelling.js). Everything here is part of the same room as the rest of the home.


 const { put } = Props;
  const { W2, inside, rod } = Room;
const XE = -5.6, XW = -10.6, OPEN = [2.2, 3.75], ZB = .16, ZA = 0, DX = [-8.95, -8.0], YZ = -2.35, WX = [-6.75, -9.45], SHIFT = -5.6, WARD = [-6.85, .175]; // the opening, the door between the two rooms, the back door, the doors to the workrooms, and how far the bed moves
const Y = 3.1, TIM = [1.25, 1.05, .85], mul = (c, k) => c.map(q => q * k);

// From a to c with the room on the left, and with openings [t0, t1, y0, y1], like seg() in workshop.js
function wall(b, L, a, c, cut = []) {
  const len = Math.hypot(c[0] - a[0], c[1] - a[1]), ux = (c[0] - a[0]) / len, uz = (c[1] - a[1]) / len, at = t => [a[0] + ux * t, a[1] + uz * t], col = L.wall || [.95, .9, .82];
  const W = (m, p, q, y0, y1, o) => b.quad(m, [p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], o);
  const plaster = (t0, t1, y0, y1) => { const nu = Math.max(1, Math.round((t1 - t0) / .3)), nv = Math.max(1, Math.round((y1 - y0) / .3)); b.geo('plaster', Props.grid(nu, nv, (u, v) => { const t = lerp(t0, t1, u), [x, z] = at(t), y = lerp(y0, y1, v), e = Math.min(t, len - t), k = (.72 + .28 * smooth(0, .5, e)) * (.8 + .2 * smooth(0, .35, Y - y)) * (.94 + .12 * noise3(x * .9 + z * .8, y * .9, 7)); return [x, y, z, t, y, col.map(q => q * k)]; }, { exact: 1, flip: 1 }), 0, 0, 0, { uvs: [1 / 2.6, 1 / 2.6] }); };
  const part = (t0, t1, y0, y1) => { if (t1 - t0 < .01 || y1 - y0 < .01) return; const p = at(t0), q = at(t1); if (y0 < 1) { if (L.dado) L.dado(b, at, t0, t1, y0, Math.min(1, y1), W, ux, uz); else W('rubble', p, q, y0, Math.min(1, y1), { c: [.74, .69, .63], ao: y0 < .1 ? .5 : 1 }); } if (y0 < .05) b.box('beam', (p[0] + q[0]) / 2 - uz * .012, 0, (p[1] + q[1]) / 2 + ux * .012, Math.abs(ux) * (t1 - t0) + .026, .11, Math.abs(uz) * (t1 - t0) + .026, { c: [.62, .5, .4] }); if (y1 > 1) plaster(t0, t1, Math.max(1, y0), y1); };
  let p = 0; for (const [t0, t1, y0, y1] of cut) { part(p, t0, 0, Y); part(t0, t1, 0, y0); part(t0, t1, y1, Y); p = t1; } part(p, len, 0, Y);
}
const floor = (b, L, z0, z1, seed) => {
  const c = L.floor || [.9, .8, .7], r = RNG(seed); if (L.flags) return b.geo('flag', Props.grid(26, Math.round((z1 - z0) * 5), (u, v) => { const x = lerp(XW, XE, u), z = lerp(z0, z1, v), e = Math.min(x - XW, XE - x, z - z0, z1 - z), k = (.52 + .34 * smooth(0, .7, e)) * (.92 + .18 * noise3(x * 1.1, z * 1.1, 5)); return [x, 0, z, x, -z, [k * .82 * c[0], k * .80 * c[1], k * .78 * c[2]]]; }, { exact: 1 }), 0, 0, 0, { uvs: [1 / 1.6, 1 / 1.6] });
  b.geo('wood', Props.grid(30, Math.round((z1 - z0) * 6), (u, v) => { const x = lerp(XW, XE, u), z = lerp(z0, z1, v), e = Math.min(x - XW, XE - x, z - z0, z1 - z), k = (.54 + .44 * smooth(0, .8, e)) * (.93 + .16 * noise3(x * 1.3, z * 1.3, seed)); return [x, 0, z, x, -z, [k * .82 * c[0], k * .84 * c[1], k * .82 * c[2]]]; }, { exact: 1 }), 0, 0, 0, { uvs: [1 / 1.8, 1 / 1.8] });
};
function shell(W, b, L, o) {
  const tim = L.tim || TIM, cx = (XE + XW) / 2; floor(b, L, ZB, 4, 31); floor(b, L, -4, ZA, 47); b.quad('flag', [-5, .002, OPEN[1]], [-5, .002, OPEN[0]], [XE, .002, OPEN[0]], [XE, .002, OPEN[1]], { c: [.62, .6, .57] }); W2(b, 'oak', DX[1] - DX[0], .02, ZB - ZA + .06, (DX[0] + DX[1]) / 2, .002, (ZA + ZB) / 2, { c: mul(tim, .34), r: .004 });
  b.quad('wood', [XW, Y, -4], [XE, Y, -4], [XE, Y, 4], [XW, Y, 4], { c: [.42, .42, .4] }); b.box('black', cx, Y + .06, 0, XE - XW + .6, .1, 8.8); for (let i = 0; i < 6; i++) if (Math.abs(-3.6 + i * 1.44 - .08) > .2) W2(b, 'beam', XE - XW, .24, .18, cx, 3.02, -3.6 + i * 1.44, { c: tim, r: .02 });
  const win = [-7.9, 1.4], sw = XE - win[0], N = (o.rooms || []).map((k, i) => [WX[i] - XW - .55, WX[i] - XW + .55, 0, 2.15]).sort((a, c) => a[0] - c[0]);
  wall(b, L, [XE, 4], [XW, 4], [[sw - win[1] / 2, sw + win[1] / 2, .95, 2.2]]); wall(b, L, [XW, 4], [XW, ZB]); wall(b, L, [XW, ZB], [XE, ZB], [[DX[0] - XW, DX[1] - XW, 0, 2.08]]); wall(b, L, [XE, ZB], [XE, 4], [[OPEN[0] - ZB, OPEN[1] - ZB, 0, 2.25]]);
  wall(b, L, [XE, ZA], [XW, ZA], [[XE - DX[1], XE - DX[0], 0, 2.08]]); wall(b, L, [XW, ZA], [XW, -4], o.yard ? [[-YZ - .55, -YZ + .55, 0, 2.15]] : []); wall(b, L, [XW, -4], [XE, -4], N); wall(b, L, [XE, -4], [XE, ZA]);
  for (const [x, z] of [[XE - .07, 3.93], [XW + .07, 3.93], [XE - .07, ZB + .07], [XW + .07, ZB + .07], [XE - .07, ZA - .07], [XW + .07, ZA - .07], [XE - .07, -3.93], [XW + .07, -3.93]]) W2(b, 'beam', .16, 2.95, .16, x, 1.47, z, { c: tim, r: .016 });
  // the way in: two posts and a lintel, as deep as both walls. Then the frame between the two rooms, without a door
  for (const z of OPEN) W2(b, 'beam', .72, 2.3, .14, -5.3, 1.15, z + (z > 3 ? .03 : -.03), { c: tim, r: .016 }); W2(b, 'beam', .74, .2, OPEN[1] - OPEN[0] + .34, -5.3, 2.33, (OPEN[0] + OPEN[1]) / 2, { c: tim, r: .018 });
  for (const x of DX) W2(b, 'beam', .11, 2.10, ZB - ZA + .05, x + (x < -8.5 ? -.02 : .02), 1.05, (ZA + ZB) / 2, { c: tim, r: .012 }); W2(b, 'beam', DX[1] - DX[0] + .26, .15, ZB - ZA + .06, (DX[0] + DX[1]) / 2, 2.15, (ZA + ZB) / 2, { c: tim, r: .014 });
  // the window over the foot of the bed looks at the same street as the others
  b.at(win[0], 0, 4.12, 0); Room.window_(b, win[1], .95, 2.2); b.at(0, 0, 0, 0); { const p = new THREE.Mesh(new THREE.PlaneGeometry(win[1] + .1, 1.35), W.pane); p.position.set(win[0], 1.57, 4.34); p.rotation.y = PI; W.scene.add(p); } { const q = new THREE.Mesh(new THREE.BoxGeometry(XE - XW + 1, 1.3, .22), new THREE.MeshStandardMaterial({ color: 0, shadowSide: THREE.FrontSide })); q.position.set(cx, .28, 4.24); W.scene.add(q); }
  if (o.yard) { b.at(XW - .06, 0, YZ, -PI / 2); Room.door(b); b.at(0, 0, 0, 0); Room.rug(b, XW + .55, YZ, .5, .9, { ry: .02 }); W.spot('yard9', XW + .1, 1.3, YZ, 2.1, 'Go out to the yard'); }
  (o.rooms || []).forEach((k, i) => { b.at(WX[i], 0, -4.06, PI); Room.door(b); b.at(0, 0, 0, 0); W2(b, 'oak', .50, .17, .022, WX[i], 2.36, -3.985, { c: mul(tim, .72), r: .008 }); W.spot('wr:' + k, WX[i], 1.3, -3.95, 2.1, `Go into your ${o.name(k)}`); });
}
// The shelves, sacks and barrels of the storeroom, and a dresser and a settle for the wall where the wardrobe and the wash stand used to be
function fill(W, b, L, o) {
  const w = L.wood || [.9, .7, .5], d = mul(w, .8), r = RNG(8);
  inside(b, XE - .015, 0, -1.55, -PI / 2, () => { for (const y of [.42, .98, 1.54, 2.06]) W2(b, 'oak', 2.5, .034, .40, 0, y, .20, { c: w, r: .006 }); for (const x of [-1.24, 0, 1.24]) for (const z of [.03, .37]) W2(b, 'oak', .05, 2.12, .05, x, 1.06, z, { c: d, r: .008 }); });
  const X = XE - .22, jar = (y, z, h, c) => Room.jar(b, X, y, z, .062, h, c, { ry: -PI / 2 }); [[1.0, -2.55, .20, [.70, .24, .16]], [1.0, -2.37, .20, [.82, .60, .22]], [1.0, -2.19, .17, [.40, .18, .32]], [1.0, -.62, .22, [.52, .56, .26]], [1.0, -.80, .18, [.74, .68, .52]]].forEach(q => jar(...q));
  put(b, 'crate', X, .44, -2.35, { ry: PI / 2, s: .78 }); put(b, 'crate', X, .44, -.75, { ry: PI / 2 + .05, s: .78 }); Room.basket(b, X, .44, -1.55, .17, .20); put(b, 'pot', X, 1.0, -1.72, { ry: .8, s: 1 }); put(b, 'jug', X, 1.0, -1.38, { ry: 2.0 }); Room.basket(b, X, 1.56, -2.35, .16, .17); Room.basket(b, X, 1.56, -.85, .15, .16); put(b, 'bowl', X, 1.56, -1.55, { s: 1.5 }); put(b, 'bucket', X, 2.08, -2.1, { ry: .4, s: .8 });
  put(b, 'barrel', XW + .46, 0, -3.42, { ry: .5, s: .92 }); if (!o.yard) put(b, 'barrel', XW + .44, 0, -2.62, { ry: 1.7, s: .84 }); for (let i = 0; i < 2; i++) if (!(o.rooms || [])[i]) { put(b, 'crate', WX[i], 0, -3.62, { ry: r() * .2 }); put(b, 'crate', WX[i] + .06, .34, -3.64, { ry: .3 + r() * .2, s: .84 }); if (!i) put(b, 'sacks', WX[i] - .95, 0, -3.55, { ry: .3 }); }
  Room.onions(b, -7.6, 2.86, -2.16, 9); Room.herbs(b, -8.6, 2.86, -2.16, [.44, .50, .26], { seed: 4, len: .34 });
  // the bedroom: a chest, curtains, a picture over the chest and a rug in front of the wardrobe. In the storeroom there is a bench with hooks above it
  { const cu = L.wool?.[0] || [.3, .2, .16]; inside(b, -7.9, 0, 3.90, PI, () => Fu.curtain(b, 1.86, 2.42, cu.map(q => q * 1.25 + .10), { open: .20, y0: .80, seed: 5 })); } Room.rug(b, WARD[0], 1.22, 1.5, .8, { ry: .02, c: (L.rug || [.4, .4, .3]).map(q => .45 + q) });
  inside(b, XE - .015, 0, 1.18, -PI / 2, () => { W2(b, 'oak', .62, .46, .02, 0, 1.62, .012, { c: d, r: .006 }); W2(b, 'painted', .54, .38, .006, 0, 1.62, .024, { c: [.86, .82, .70], r: .001 }); W2(b, 'painted', .54, .15, .004, 0, 1.505, .027, { c: [.42, .50, .30], r: .001 }); W2(b, 'painted', .54, .10, .004, 0, 1.60, .026, { c: [.56, .62, .58], r: .001 }); b.geo('painted', new THREE.CylinderGeometry(.030, .030, .004, 24), .13, 1.72, .028, { rx: PI / 2, c: [.92, .70, .36] }); for (const [x, h] of [[-.17, .13], [-.12, .17], [-.20, .10]]) b.geo('painted', new THREE.ConeGeometry(.026, h, 12), x, 1.54 + h / 2, .031, { s: [1, 1, .1], c: [.20, .30, .20] }); });
  inside(b, -9.80, 0, ZA - .015, PI, () => { W2(b, 'oak', 1.20, .04, .34, 0, .44, .18, { c: w, r: .010 }); for (const q of [-1, 1]) W2(b, 'oak', .05, .42, .30, q * .54, .21, .18, { c: d, r: .010 }); W2(b, 'oak', 1.20, .10, .026, 0, 1.68, .013, { c: d, r: .006 }); for (let i = 0; i < 5; i++) rod(b, 'iron', [[-.48 + i * .24, 1.69, .026], [-.48 + i * .24, 1.68, .07], [-.48 + i * .24, 1.715, .09]], .006, { c: [.36, .36, .38] }); }); Props.boot(b, -9.55, -.22, .1); Props.boot(b, -9.40, -.20, -.1); Room.basket(b, -10.12, .46, -.18, .15, .15);
  // the dresser
  inside(b, -4.985, 0, -1.22, PI / 2, () => { W2(b, 'oak', 1.30, .84, .42, 0, .42, .22, { c: w, r: .010 }); W2(b, 'oak', 1.40, .04, .48, 0, .86, .24, { c: d, r: .010 }); for (const q of [-1, 1]) { W2(b, L.pm || 'oak', .54, .50, .022, q * .31, .36, .436, { c: L.fill || mul(w, 1.12), r: .008 }); W2(b, 'oak', .56, .15, .026, q * .31, .725, .438, { c: mul(w, 1.05), r: .010 }); for (const y of [.40, .725]) b.geo('brass', new THREE.SphereGeometry(.016, 14, 10), q * (y < .5 ? .10 : .31), y, .462, { c: [.86, .66, .36] }); W2(b, 'oak', .045, 1.02, .20, q * .65, 1.39, .11, { c: d, r: .008 }); } for (const y of [1.22, 1.55, 1.89]) W2(b, 'oak', 1.30, .028, .20, 0, y, .11, { c: d, r: .006 }); W2(b, 'oak', 1.30, 1.02, .02, 0, 1.39, .012, { c: mul(w, .62), r: .004 }); const P = (L.quilt || [.9, .9, .84]).map(q => .62 + q * .26), plate = lathe([[0, 0], [.055, .002], [.092, .014], [.096, .018], [.055, .008], [0, .006]], 34); for (const [y, n] of [[1.234, 5], [1.564, 5]]) for (let i = 0; i < n; i++) b.geo('gloss', plate, -.48 + i * .24, y + .094, .055, { rx: PI / 2 - .16, c: i % 2 ? P : mul(P, .9) }); });
  // the settle
  inside(b, -4.985, 0, .78, PI / 2, () => { W2(b, 'oak', 1.36, .035, .46, 0, .44, .25, { c: w, r: .010 }); W2(b, 'oak', 1.30, .40, .40, 0, .22, .23, { c: d, r: .008 }); W2(b, 'oak', 1.36, .62, .030, 0, .76, .030, { c: w, r: .010 }); for (const q of [-1, 1]) { W2(b, 'oak', .040, .66, .44, q * .67, .56, .24, { c: d, r: .016 }); } W2(b, 'cloth', 1.24, .07, .40, 0, .49, .25, { c: (L.wool?.[0] || [.3, .2, .16]).map(q => q * 1.1 + .04), r: .030 }); for (const [x, a, c] of [[-.42, .16, 1], [.44, -.12, 0]]) W2(b, 'cloth', .34, .30, .11, x, .67, .13, { rx: -.26, rz: a, c: L.wool?.[c] || [.7, .62, .46], r: .048 }); });
}
function blocks(o) {
  const L = [], sol = (x0, x1, z0, z1) => L.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2, y0: -9, y1: 9 }); sol(-5.66, -4.98, -7, OPEN[0] + .04); sol(-5.66, -4.98, OPEN[1] - .04, 7); sol(XW - 1, XE, 4, 5); sol(XW - 1, XE, -5, -4); sol(XW - 1, XW, -5, 5); sol(XW, DX[0], ZA, ZB); sol(DX[1], XE, ZA, ZB);
  sol(XE - .44, XE, -2.85, -.28); sol(-10.42, -9.18, -.40, 0); sol(XW, XW + .78, -3.8, -3.05); if (!o.yard) sol(XW, XW + .74, -2.95, -2.28); for (let i = 0; i < 2; i++) if (!(o.rooms || [])[i]) sol(WX[i] - (i ? .36 : 1.35), WX[i] + .38, -4, -3.28); return L;
}
const walls = () => [[-5.3, -9, -5.3, OPEN[0] + .04], [-5.3, OPEN[1] - .04, -5.3, 9], [-30, .08, DX[0], .08], [DX[1], .08, -5.3, .08]];
function lamps(W) { W.lamp(-8.1, 2.3, 1.75, 13); W.lamp(-7.7, 2.3, -1.75, 13); }
// While Gideon's people are at work: a ladder, boards and a bucket of plaster at the place where the way through will be
function site(b, wg) {
  const X = wg ? -9.9 : -4.86, Z = wg ? -1.0 : .30; put(b, 'ladder', X, 0, Z, { ry: PI / 2 }); for (let i = 0; i < 4; i++) W2(b, 'wood', .19, .028, 1.7, X + .42 + (i % 2) * .05, .018 + i * .030, Z + .1, { ry: .04 * (i % 2 ? 1 : -1), c: [1.2, 1.0, .74], r: .004 }); put(b, 'bucket', X + .72, 0, Z - .5, { ry: .8 }); void rod;
}
return { DX, OPEN, SHIFT, WARD, WX, XE, XW, YZ, ZA, ZB, shell, fill, blocks, walls, lamps, site };
})();
const Wing = $wing9;
 const { put } = Props;
 const { W2, inside, rod } = Room;






  



const std = (c, r = .6, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const OAK = [.98, .74, .54], DARK = [.66, .47, .34], PALE = [1.16, .96, .72], GREY = [.80, .76, .70];
const turn = (b, m, L, x, y, z, o = {}) => b.geo(m, lathe(L, o.n || 24), x, y, z, o);
// ---------- the lower half of the walls (without one of these it is rough stone) ----------
const boards = (c, m = 'oak', w = .17) => (b, at, t0, t1, y0, y1, W, ux, uz) => { const n = Math.max(1, Math.round((t1 - t0) / w)), s = (t1 - t0) / n, X = Math.abs(ux) > .5; W('wood', at(t0), at(t1), y0, y1, { c: c.map(q => q * .22) }); for (let i = 0; i < n; i++) { const p = at(t0 + (i + .5) * s), k = .90 + .05 * ((i * 7 + (t0 * 10 | 0)) % 5); b.box(m, p[0] - uz * .010, y0, p[1] + ux * .010, X ? s - .006 : .020, y1 - y0, X ? .020 : s - .006, { c: c.map(q => q * k) }); } if (y1 > .97) { const p = at((t0 + t1) / 2); b.box(m, p[0] - uz * .018, .965, p[1] + ux * .018, X ? t1 - t0 : .045, .045, X ? .045 : t1 - t0, { c: c.map(q => q * .82) }); } };
const paint = (c, m = 'plaster', line = [.30, .24, .18]) => (b, at, t0, t1, y0, y1, W, ux, uz) => { W(m, at(t0), at(t1), y0, y1, { c }); if (y1 > .97 && line) { const p = at((t0 + t1) / 2), X = Math.abs(ux) > .5; b.box('painted', p[0] - uz * .004, .975, p[1] + ux * .004, X ? t1 - t0 : .008, .03, X ? .008 : t1 - t0, { c: line }); } };
// ---------- what hangs over the desk (OW[k].thing): x to the right, y up, z into the room ----------
// The thing belongs to the trade you came with, and it goes along when you move. When its story is over (plot.js) it has changed a little
const over = () => (S.pl?.c || 0) > 4; function thingOf() { const k = cameAs(S), w = PW[k], o = OW[k]; if (!w || !THING[k] || !(newWay() || S.pl?.pre)) return null; return over() ? { k, t: w.now || o.thing[0], p: w.end } : { k, t: o.thing[0], p: newWay() ? o.thing[1] : w.pre[1].slice(-1) }; }
const IR = [.40, .40, .43], sheet = (b, x, y, w, h, o = {}) => { W2(b, 'painted', w, h, .003, x, y, .010 + (o.z || 0), { c: o.c || [.88, .83, .69], r: .001, rz: o.rz || 0 }); const n = o.n || 6, C = Math.cos(o.rz || 0), Si = Math.sin(o.rz || 0); for (let i = 0; i < n; i++) { const l = w * (.80 - .05 * ((i * 7 + (o.s || 0)) % 5)), u = -w * .40 + l / 2, v = h * .38 - i * h * .76 / Math.max(1, n - 1), cr = o.cross === i; if (cr) W2(b, 'painted', w * .82, .016, .003, x + u * 0 * C - v * Si, y + v * C, .014 + (o.z || 0), { c: [.06, .05, .05], r: .001, rz: (o.rz || 0) + .01 }); else W2(b, 'painted', l, Math.min(.005, h * .02), .002, x + u * C - v * Si, y + u * Si + v * C, .013 + (o.z || 0), { c: [.22, .18, .16], r: .0008, rz: o.rz || 0 }); } if (!o.nopin) b.geo('brass', new THREE.SphereGeometry(.006, 10, 8), x - (h * .46) * Si * -1, y + h * .46 * C, .016 + (o.z || 0), { c: [.9, .7, .38] }); };
const frame9 = (b, x, y, w, h, c = [.50, .34, .22], back = [.90, .86, .74]) => { W2(b, 'painted', w, h, .006, x, y, .012, { c: back, r: .001 }); for (const q of [-1, 1]) { W2(b, 'oak', .030, h + .06, .026, x + q * (w / 2 + .012), y, .018, { c, r: .005 }); W2(b, 'oak', w + .054, .030, .026, x, y + q * (h / 2 + .012), .018, { c, r: .005 }); } };
const pic9 = (T, w, h, x, y, z, draw, clear) => { const [c, q] = Props.canvas(512, Math.round(512 * h / w)); draw(q, c.width, c.height); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: Props.tex(c, 1), roughness: .9, transparent: !!clear, depthWrite: !clear })); m.position.set(4.985 - z, y, 2.42 + x); m.rotation.y = -PI / 2; T.scene.add(m); };
const NAMES = ['Agnes Holt', 'Tobiah Reeve', 'Marta Lind', 'Jory Finch', 'The Pell brothers', 'Ilse Brandt', 'Old Matthew', 'Rose Amsel', 'Anders Voll', 'Clara Dunn', 'Emil Hartog', 'A sailor', 'Hanne Birk', 'Piet Corver', 'Lena Osk', 'Bartholomew Gray', 'Greta Munn', 'Two from Sarn', 'Johann Eck', 'Little Ada', 'Walter Prynn', 'Sister Odile'];
const THING = {
  mine(b) { for (const x of [-.26, .24]) b.geo('iron', new THREE.CylinderGeometry(.007, .007, .09, 10), x, 1.70, .045, { rx: PI / 2, c: IR }); inside(b, 0, 1.745, .055, 0, () => { b.geo('wood', new THREE.CylinderGeometry(.018, .021, .86, 16), 0, 0, 0, { rz: PI / 2, c: [.72, .52, .34] }); for (const x of [-.24, .10]) b.geo('wood', new THREE.CylinderGeometry(.0165, .0165, .13, 16), x, 0, .0028, { rz: PI / 2, c: [.42, .28, .18] }); for (let i = 0; i < (over() ? 45 : 41); i++) W2(b, 'painted', .0022, .016, .003, -.32 + i * .0135 + (i / 5 | 0) * .008, .004, .0185, { c: [.18, .11, .07], r: .0006 }); b.geo('iron', new THREE.TorusGeometry(.36, .021, 10, 34, 1.36), .43 - .33, -.0, 0, { rz: -.68, s: [1, 1, .8], c: IR }); W2(b, 'iron', .07, .075, .055, .435, 0, 0, { c: IR, r: .010 }); }); },
  clock(b, T) { if (over()) { pic9(T, .56, .90, -.10, 1.76, .004, (x, w, h) => { const a = w * .125, c = h * .085; x.clearRect(0, 0, w, h); x.filter = 'blur(9px)'; x.strokeStyle = 'rgba(48,34,20,.42)'; x.lineWidth = 15; x.strokeRect(a, c, w - 2 * a, h - 2 * c); x.filter = 'blur(3px)'; x.fillStyle = 'rgba(240,226,190,.40)'; x.fillRect(a, c, w - 2 * a, h - 2 * c); x.filter = 'none'; }, 1); b.geo('iron', new THREE.CylinderGeometry(.005, .005, .05, 8), -.10, 2.06, .025, { rx: PI / 2, c: IR }); sheet(b, .33, 1.80, .24, .32, { n: 10, rz: .03, s: 3 }); return; } W2(b, 'oak', .42, .74, .15, 0, 1.76, .080, { c: [.56, .38, .25], r: .012 }); W2(b, 'oak', .50, .05, .19, 0, 2.145, .092, { c: [.48, .32, .21], r: .010 }); W2(b, 'oak', .46, .04, .17, 0, 1.375, .086, { c: [.48, .32, .21], r: .010 }); b.geo('painted', new THREE.CylinderGeometry(.158, .158, .008, 40), 0, 1.90, .158, { rx: PI / 2, c: [.92, .88, .76] }); b.geo('brass', new THREE.TorusGeometry(.160, .009, 10, 44), 0, 1.90, .160, { c: [.88, .68, .38] }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; W2(b, 'painted', i % 3 ? .005 : .008, i % 3 ? .018 : .026, .002, Math.sin(a) * .132, 1.90 + Math.cos(a) * .132, .163, { rz: -a, c: [.12, .10, .09], r: .0005 }); } for (const [a, l, w] of [[TAU * 50 / 60, .118, .007], [TAU * (3 + 50 / 60) / 12, .078, .010]]) W2(b, 'dark', w, l, .003, Math.sin(a) * l * .42, 1.90 + Math.cos(a) * l * .42, .166, { rz: -a, c: [.06, .06, .07], r: .001 }); b.geo('brass', new THREE.SphereGeometry(.009, 12, 10), 0, 1.90, .168, { c: [.9, .7, .4] }); W2(b, 'dark', .20, .24, .004, 0, 1.55, .157, { c: [.05, .045, .04], r: .002 }); W2(b, 'brass', .007, .17, .004, 0, 1.59, .162, { c: [.8, .62, .34], r: .001 }); b.geo('brass', new THREE.CylinderGeometry(.036, .036, .007, 28), 0, 1.50, .164, { rx: PI / 2, c: [.94, .74, .42] }); },
  glass(b, T) { frame9(b, 0, 1.80, .66, .84); pic9(T, .62, .80, 0, 1.80, .0165, (x, w, h) => { x.fillStyle = '#e9dfc4'; x.fillRect(0, 0, w, h); x.save(); x.beginPath(); x.moveTo(w * .14, h * .93); x.lineTo(w * .14, h * .38); x.quadraticCurveTo(w * .16, h * .10, w * .5, h * .05); x.quadraticCurveTo(w * .84, h * .10, w * .86, h * .38); x.lineTo(w * .86, h * .93); x.closePath(); x.clip(); const C = ['#30507e', '#4f7fa6', '#7c2f2a', '#b98a34', '#3f6b48', '#8fb0b6', '#5b3a63', '#c9b06a'], r = RNG(4), nx = 7, ny = 10; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const e = i === 2 && j === 8, q = (a, c) => [w * (.14 + .72 * (a + (a % nx ? Math.sin(a * 3 + c * 5) * .20 : 0)) / nx), h * (.03 + .90 * (c + (c % ny ? Math.cos(a * 4 + c * 2) * .20 : 0)) / ny)], P = [q(i, j), q(i + 1, j), q(i + 1, j + 1), q(i, j + 1)]; x.beginPath(); P.forEach((p, k) => k ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); x.globalAlpha = e ? 1 : .50 + r() * .3; x.fillStyle = e ? over() && S.pl.gc ? `rgb(${S.pl.gc.map(v => Math.round(Math.sqrt(v) * 235)).join(',')})` : '#e9dfc4' : C[(r() * C.length) | 0]; x.fill(); x.globalAlpha = 1; x.strokeStyle = '#2c2620'; x.lineWidth = 3.2; x.stroke(); if (e && !over()) { x.fillStyle = '#3a2c22'; x.font = 'italic 34px Georgia'; x.textAlign = 'center'; x.fillText('?', (P[0][0] + P[2][0]) / 2, (P[0][1] + P[2][1]) / 2 + 12); } } x.restore(); x.strokeStyle = '#2c2620'; x.lineWidth = 6; x.beginPath(); x.moveTo(w * .14, h * .93); x.lineTo(w * .14, h * .38); x.quadraticCurveTo(w * .16, h * .10, w * .5, h * .05); x.quadraticCurveTo(w * .84, h * .10, w * .86, h * .38); x.lineTo(w * .86, h * .93); x.closePath(); x.stroke(); }); },
  smith(b) { if (over()) { b.geo('iron', new THREE.CylinderGeometry(.006, .006, .06, 10), 0, 1.76, .03, { rx: PI / 2, c: IR }); b.geo('iron', new THREE.CylinderGeometry(.013, .011, .006, 10), 0, 1.76, .06, { rx: PI / 2, c: IR }); return; } for (const x of [-.36, .36]) { W2(b, 'iron', .05, .11, .012, x, 1.70, .010, { c: IR, r: .003 }); b.geo('iron', new THREE.TorusGeometry(.034, .008, 8, 18, PI), x, 1.685, .046, { rz: PI, ry: PI / 2, c: IR }); } const n = 56; for (let i = 0; i < n; i++) W2(b, 'iron', .0088, .030, .030, -.47 + i * .0085, 1.690, .046, { rx: i / n * PI * 5, c: [.46, .46, .49], r: .002 }); W2(b, 'iron', .46, .030, .030, .237, 1.690, .046, { c: [.42, .42, .45], r: .003 }); },
  wood(b) { b.geo('iron', new THREE.CylinderGeometry(.006, .006, .05, 10), 0, 1.98, .025, { rx: PI / 2, c: IR }); for (const s of [-1, 1]) W2(b, 'cloth', .005, .255, .005, s * .066, 1.865, .034, { rz: s * .555, c: [.55, .44, .28], r: .001 }); W2(b, 'wood', .30, .066, .062, 0, 1.725, .038, { c: [.44, .28, .17], r: .012 }); W2(b, 'wood', .06, .012, .064, .06, 1.759, .038, { c: [.26, .16, .10], r: .004 }); W2(b, 'iron', .004, .085, .040, .005, 1.772, .038, { rz: -.62, c: [.6, .6, .63], r: .001 }); W2(b, 'wood', .022, .070, .036, -.022, 1.776, .038, { rz: -.62, c: [.64, .44, .28], r: .004 }); b.geo('wood', new THREE.SphereGeometry(.021, 16, 12), .115, 1.773, .038, { c: [.40, .25, .15] }); for (let i = 0; i < (over() ? 5 : 3); i++) W2(b, 'painted', .004, .018, .002, -.10 + i * .016 + (i > 2 ? .02 : 0), 1.725, .070, { c: [.10, .06, .04], r: .0005 }); },
  herb(b) { const r = RNG(12); if (over()) sheet(b, .62, 1.90, .148, .21, { rz: -.04, n: 9, s: 4, c: [.96, .94, .86] }); for (let i = 0; i < 12; i++) sheet(b, -.44 + (i % 6) * .176, 2.02 - (i / 6 | 0) * .27, .148, .21, { rz: (r() - .5) * .10, n: 9, s: i, z: .0004 * i, c: i === 11 ? [.95, .92, .84] : [.88 - r() * .06, .82 - r() * .06, .66] }); },
  trade(b) { sheet(b, 0, 1.80, .34, .78, { n: 31, s: 2 }); if (over()) for (let i = 0; i < 31; i++) { const y = 1.80 + .78 * .38 - i * .78 * .76 / 30; W2(b, 'painted', .003, .008, .002, -.158, y - .001, .0142, { rz: .6, c: [.45, .08, .06], r: .0005 }); W2(b, 'painted', .003, .016, .002, -.151, y + .003, .0142, { rz: -.5, c: [.45, .08, .06], r: .0005 }); } },
  brew(b) { sheet(b, 0, 1.80, .30, .40, { n: over() ? 11 : 9, cross: 5, s: 1, rz: -.02, c: [.82, .73, .54] }); },
  inn(b, T) { frame9(b, 0, 1.74, .30, .17, [.46, .28, .17]); pic9(T, .27, .145, 0, 1.74, .0165, (x, w, h) => { x.fillStyle = '#e8dcbc'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(120,90,50,.18)'; for (const [a, c] of [[0, 0], [w, 0], [0, h], [w, h]]) { x.beginPath(); x.arc(a, c, 60, 0, 7); x.fill(); } x.fillStyle = '#33241a'; x.textAlign = 'center'; x.font = 'italic 92px Georgia'; x.fillText('Reserved', w / 2, h / 2 + (over() ? 4 : 28)); if (over()) { x.font = 'italic 38px Georgia'; x.fillText('For whoever is cold.', w / 2, h / 2 + 74); } }); },
  farm(b) { W2(b, 'oak', .15, 2.1, .035, .74, 1.05, .035, { c: [.78, .66, .50], r: .008 }); const r = RNG(5); [[.62, .72, .80, .93, 1.02, 1.12], [.70, .79, .90, .99], [.84, .95, 1.07, 1.17, 1.24], [.55, .66]].map((L, k) => over() ? [...L, [1.86, 1.68, 1.72, 1.79][k]] : L).forEach((L, k) => L.forEach(y => { W2(b, 'painted', .055, .0035, .002, .70 + (k % 2) * .06, y, .054, { c: [.16, .14, .14], r: .0005, rz: (r() - .5) * .05 }); W2(b, 'painted', .024, .009, .002, .70 + (k % 2) * .06 + .016, y + .011, .054, { c: [.30, .27, .26], r: .0005 }); })); },
  delve(b, T) { frame9(b, 0, 1.82, .92, .74, [.30, .20, .14], [.12, .09, .07]); pic9(T, .90, .72, 0, 1.82, .0165, (x, w, h) => { x.fillStyle = '#2a1f18'; x.fillRect(0, 0, w, h); x.textAlign = 'left'; let at = 90; for (let i = 0; i < 22; i++) { const X = 18 + (i / 11 | 0) * 252, y = 36 + (i % 11) * 35; x.globalAlpha = .45 + (i / 22) * .5; x.fillStyle = '#d8c69c'; x.font = 'italic 21px Georgia'; x.fillText(i === 19 ? S.me?.n || NAMES[i] : NAMES[i], X, y); if (i === 19) at = x.measureText(S.me?.n || NAMES[i]).width; } x.globalAlpha = 1; x.strokeStyle = '#efe2be'; x.lineWidth = 4; x.beginPath(); const y = 36 + 8 * 35 - 7; x.moveTo(264, y); x.lineTo(276 + at, y - 3); x.stroke(); if (over()) for (let i = 0; i < 22; i++) if (i !== 19) { const X = 18 + (i / 11 | 0) * 252, v = 36 + (i % 11) * 35 - 7; x.font = 'italic 21px Georgia'; const l = x.measureText(NAMES[i]).width; x.beginPath(); x.lineWidth = 3; x.moveTo(X - 4, v + 1); x.lineTo(X + l + 5, v - 2); x.stroke(); x.fillStyle = '#efe2be'; x.font = 'italic 19px Georgia'; x.fillText('Home.', X + l + 12, v + 7); } x.fillStyle = '#efe2be'; x.font = 'italic 22px Georgia'; x.fillText('Home.', 290 + at, y + 7); }); },
};
// wall, tim: the plaster and the beams. frame: the bed (furn9.js). wood: the furniture. fill, pm: the panels in it. quilt, wool: what lies on the bed. chair: the armchair. rug. own: what belongs to the trade
const LOOK = {
  mine: { dado: null, flags: 0, floor: [.80, .76, .70], wall: [.84, .80, .72], tim: [.95, .78, .62], frame: 'rough', wood: [.86, .70, .54], quilt: [.86, .84, .92], wool: [[.40, .16, .12], [.70, .62, .48]], chair: [.36, .30, .22], rug: [.60, .30, .22],
    own(b) { inside(b, -4.99, 0, -2.55, PI / 2, () => { Room.shelf(b, 0, 1.62, 0, .92, .2, 0); }); for (let i = 0; i < 4; i++) b.geo('rubble', new THREE.IcosahedronGeometry(.055 + .012 * (i % 3), 1), -4.88, 1.665 + .006 * (i % 2), -2.90 + i * .20, { s: [1.1, .85, .95], ry: i * 2, c: [[.80, .62, .40], [.58, .62, .70], [.72, .74, .66], [.92, .80, .56]][i] }); Room.lantern(b, -4.86, 1.20, -2.55, 1.60); } },
  clock: { dado: boards([.20, .34, .28], 'painted'), floor: [.86, .74, .64], wall: [.80, .90, .76], tim: [1.2, 1.0, .82], frame: 'panel', wood: [.80, .54, .38], quilt: [.84, .96, .90], wool: [[.14, .26, .24], [.74, .66, .46]], chair: [.16, .30, .28], rug: [.34, .46, .42],
    own(b) { inside(b, -4.99, 0, -2.55, PI / 2, () => { Room.shelf(b, 0, 1.52, 0, .92, .2, 0); for (const [x, r, h] of [[-.28, .10, .24], [.02, .075, .19], [.27, .09, .22]]) { W2(b, 'oak', r * 2.1, h, .10, x, 1.52 + h / 2, .10, { c: [.62, .42, .30], r: .012 }); b.geo('painted', new THREE.CylinderGeometry(r * .82, r * .82, .006, 30), x, 1.52 + h * .58, .153, { rx: PI / 2, c: [.92, .89, .78] }); b.geo('brass', new THREE.TorusGeometry(r * .84, .006, 8, 32), x, 1.52 + h * .58, .155, { c: [.92, .72, .4] }); for (const [a, l] of [[.7, .44], [2.5, .66]]) W2(b, 'dark', .005, r * l, .002, x + Math.sin(a) * r * l / 2, 1.52 + h * .58 + Math.cos(a) * r * l / 2, .159, { rz: -a, c: [.1, .1, .1], r: .001 }); } }); } },
  glass: { dado: paint([.50, .64, .74]), floor: [1.22, 1.16, 1.06], wall: [.92, 1.0, 1.04], tim: [1.12, 1.04, .96], frame: 'iron', wood: [.90, .72, .54], quilt: [.76, .88, 1.0], wool: [[.16, .28, .42], [.74, .74, .70]], chair: [.18, .30, .40], rug: [.30, .42, .52],
    own(b) { inside(b, -4.99, 0, -2.55, PI / 2, () => { Room.shelf(b, 0, 1.52, 0, .92, .2, 0); }); [[-2.90, .045, .22, [.30, .52, .72]], [-2.72, .055, .15, [.62, .24, .20]], [-2.54, .040, .26, [.30, .54, .34]], [-2.36, .060, .13, [.82, .66, .26]], [-2.18, .042, .20, [.54, .34, .60]]].forEach(([z, r, h, c]) => b.geo('glass', lathe([[0, 0], [r, .002], [r * 1.02, h * .30], [r * .55, h * .62], [r * .30, h * .78], [r * .34, h], [r * .28, h]], 26), -4.88, 1.52, z, { c })); } },
  smith: { dado: paint([.92, .82, .76], 'brick', null), flags: 1, wall: [.88, .72, .58], tim: [.88, .76, .66], frame: 'iron', wood: DARK, quilt: [.92, .80, .74], wool: [[.30, .12, .09], [.52, .50, .48]], chair: [.40, .18, .12], rug: [.48, .24, .18],
    own(b) { inside(b, -4.99, 0, -2.55, PI / 2, () => { W2(b, 'oak', .92, .10, .03, 0, 1.62, .015, { c: DARK, r: .005 }); for (let i = 0; i < 4; i++) b.geo('iron', new THREE.TorusGeometry(.062, .013, 8, 22, PI * 1.35), -.32 + i * .21, 1.55, .045, { rz: -PI * .175 + PI, s: [1, 1.12, 1], c: [.34, .34, .37] }); }); put(b, 'hammer', -4.90, 1.02, -2.2, { rz: .1, s: 1 }); } },
  wood: { dado: boards([1.24, 1.0, .72], 'wood', .21), floor: [1.36, 1.18, .94], wall: [1.06, .98, .82], tim: PALE, frame: 'panel', wood: PALE, quilt: [1, .94, .84], wool: [[.24, .34, .18], [.80, .72, .52]], chair: [.28, .36, .20], rug: [.44, .40, .24],
    own(b) { inside(b, -4.99, 0, -2.55, PI / 2, () => { Room.shelf(b, 0, 1.52, 0, .92, .2, 0, { c: PALE }); turn(b, 'wood', [[0, 0], [.05, .002], [.08, .03], [.098, .066], [.092, .066], [.072, .032], [0, .012]], -.28, 1.52, .10, { c: PALE, n: 30 }); turn(b, 'wood', [[0, 0], [.034, .001], [.040, .05], [.028, .11], [.036, .17], [.024, .20], [0, .202]], .0, 1.52, .10, { c: [1.0, .70, .46] }); turn(b, 'wood', [[0, 0], [.03, .001], [.024, .02], [.012, .05], [.026, .10], [.030, .13], [0, .15]], .20, 1.52, .09, { c: [.76, .50, .34] }); W2(b, 'wood', .10, .14, .012, .36, 1.59, .06, { c: PALE, rx: -.2 }); }); } },
  herb: { dado: boards([.50, .60, .42], 'painted'), floor: [1.10, .98, .84], wall: [.98, 1.02, .82], tim: OAK, frame: 'panel', wood: [.96, .80, .60], fill: [.62, .72, .56], pm: 'painted', quilt: [.92, 1, .84], wool: [[.42, .30, .44], [.80, .76, .62]], chair: [.38, .44, .28], rug: [.40, .46, .28],
    own(b) { Room.shelf(b, -4.99, 1.52, -2.55, .92, .2, PI / 2); [[-2.9, [.50, .56, .26]], [-2.72, [.62, .38, .50]], [-2.55, [.74, .62, .28]], [-2.38, [.34, .44, .30]], [-2.2, [.72, .70, .60]]].forEach(([z, c], i) => Room.jar(b, -4.89, 1.52, z, .048, .13 + i % 2 * .04, c, { ry: PI / 2 })); for (const [x, c, sd] of [[-2.35, [.36, .46, .20], 2], [-1.95, [.50, .36, .50], 3], [-1.58, [.60, .52, .24], 5]]) Room.herbs(b, x, 2.86, -2.16, c, { seed: sd, len: .34 }); { const X = .42, Y = .815, Z = .92, c = { c: [.90, .72, .40] }; for (const q of [-1, 1]) { b.geo('brass', new THREE.TorusGeometry(.021, .0022, 8, 28), X + q * .030, Y + .008, Z, { rx: -.62, c: c.c }); b.geo('glass', new THREE.CylinderGeometry(.020, .020, .0012, 24), X + q * .030, Y + .008, Z, { rx: PI / 2 - .62, c: [.92, .96, 1] }); rod(b, 'brass', [[X + q * .050, Y + .012, Z], [X + q * .054, Y + .008, Z - .05], [X + q * .046, Y - .009, Z - .115]], .0016, c); } rod(b, 'brass', [[X - .010, Y + .012, Z], [X, Y + .017, Z - .002], [X + .010, Y + .012, Z]], .0018, c); } } },
  trade: { dado: boards([.86, .62, .44]), floor: [.96, .84, .70], wall: [1.06, .88, .54], tim: [1.05, .86, .66], frame: 'rough', wood: [.92, .76, .56], quilt: [.96, .90, .78], wool: [[.16, .22, .40], [.78, .64, .36]], chair: [.44, .32, .14], rug: [.56, .22, .20],
    own(b) { inside(b, -4.99, 0, -2.55, PI / 2, () => { W2(b, 'painted', .92, .64, .012, 0, 1.72, .012, { c: [.84, .76, .58], r: .003 }); for (const s of [-1, 1]) W2(b, 'oak', .98, .035, .03, 0, 1.72 + s * .325, .016, { c: DARK, r: .006 }); const r = RNG(9); let x = -.40, y = 1.66; for (let i = 0; i < 26; i++) { const nx = x + .032, ny = 1.72 + .17 * noise3(i * .34, 2, 7); W2(b, 'painted', Math.hypot(nx - x, ny - y) + .004, .007, .003, (x + nx) / 2, (y + ny) / 2, .021, { rz: Math.atan2(ny - y, nx - x), c: [.24, .32, .40], r: .001 }); x = nx; y = ny; } for (const [q, w] of [[-.30, 1.86], [.05, 1.52], [.30, 1.90], [-.12, 1.90]]) b.geo('painted', new THREE.CylinderGeometry(.012, .012, .004, 14), q, w, .021, { rx: PI / 2, c: [.62, .16, .12] }); void r; }); } },
  brew: { dado: paint([1.0, .94, .88], 'brick', null), floor: [1.06, .90, .74], wall: [1.06, .96, .74], tim: [1.12, .92, .70], frame: 'panel', wood: [.92, .66, .44], quilt: [1, .90, .74], wool: [[.46, .28, .10], [.80, .72, .52]], chair: [.46, .28, .12], rug: [.50, .34, .18],
    own(b) { Room.shelf(b, -4.99, 1.52, -2.55, .92, .2, PI / 2); for (let i = 0; i < 5; i++) { const z = -2.90 + i * .175; turn(b, i % 2 ? 'tin' : 'clay', [[0, .002], [.040, .002], [.043, .012], [.038, .08], [.041, .135], [.036, .135], [.033, .08], [0, .014]], -4.89, 1.52, z, { c: i % 2 ? [.86, .86, .84] : [[.66, .52, .38], [.46, .50, .52], [.72, .60, .44]][i >> 1], n: 26 }); b.geo(i % 2 ? 'tin' : 'clay', new THREE.TorusGeometry(.030, .007, 8, 18, PI), -4.85, 1.59, z, { rz: -PI / 2, c: i % 2 ? [.86, .86, .84] : [.60, .48, .36] }); } for (const x of [-2.3, -1.85]) Room.herbs(b, x, 2.86, -2.16, [.52, .58, .28], { seed: x * -9 | 0, len: .32 }); } },
  inn: { dado: boards([.20, .055, .04], 'painted'), floor: [1.0, .82, .66], wall: [1.08, .84, .58], tim: OAK, frame: 'turned', wood: OAK, quilt: [1.02, .90, .82], wool: [[.40, .14, .12], [.82, .74, .56]], chair: [.46, .20, .14], rug: [.58, .28, .20],
    own(b) { Room.shelf(b, -4.99, 1.52, -2.55, .92, .2, PI / 2); for (const [k, z, s, r] of [['pot', -2.88, .55, .4], ['jug', -2.62, .8, 2.4], ['bowl', -2.40, 1.4, 0], ['goblets1', -2.18, .6, 1]]) put(b, k, -4.88, 1.52, z, { s, ry: r }); Room.onions(b, -2.2, 2.86, -2.16, 9); Room.onions(b, -1.8, 2.86, -2.16, 7); } },
  farm: { dado: paint([.58, .68, .74]), flags: 1, wall: [1.10, 1.06, .94], tim: [1.2, 1.0, .78], frame: 'turned', wood: [1.02, .80, .58], quilt: [.98, .96, .78], wool: [[.20, .30, .40], [.84, .76, .56]], chair: [.34, .30, .18], rug: [.46, .42, .24],
    own(b) { Room.shelf(b, -4.99, 1.52, -2.55, .92, .2, PI / 2); Room.basket(b, -4.87, 1.52, -2.80, .13, .14); Room.jar(b, -4.89, 1.52, -2.52, .05, .15, [.70, .20, .14], { ry: PI / 2 }); Room.jar(b, -4.89, 1.52, -2.36, .05, .15, [.80, .58, .20], { ry: PI / 2 }); Room.jar(b, -4.89, 1.52, -2.20, .05, .13, [.40, .16, .32], { ry: PI / 2 }); Room.onions(b, -2.2, 2.86, -2.16, 10); Room.herbs(b, -1.8, 2.86, -2.16, [.72, .60, .28], { seed: 6, len: .42 }); } },
  delve: { dado: null, floor: [.72, .66, .66], wall: [.74, .74, .88], tim: [.98, .82, .68], frame: 'panel', wood: [.70, .50, .38], quilt: [.80, .84, .96], wool: [[.20, .16, .30], [.70, .62, .48]], chair: [.26, .22, .36], rug: [.34, .24, .36],
    own(b) { inside(b, -4.99, 0, -2.55, PI / 2, () => { Room.shelf(b, 0, 1.52, 0, .92, .2, 0); turn(b, 'clay', [[0, 0], [.03, 0], [.06, .05], [.056, .10], [.028, .15], [.034, .17], [.026, .17]], -.30, 1.52, .10, { c: [.66, .42, .28] }); W2(b, 'stone', .15, .11, .035, -.02, 1.575, .07, { c: [.76, .74, .66], rx: -.18, r: .012 }); for (let i = 0; i < 3; i++) W2(b, 'dark', .09 - i * .015, .006, .002, -.02, 1.605 - i * .022, .088 + .003 * i, { c: [.2, .18, .16], rx: -.18, r: .001 }); turn(b, 'brass', [[0, 0], [.034, .001], [.036, .012], [.012, .024], [.010, .07], [.026, .085], [.03, .11], [.026, .11], [0, .09]], .26, 1.52, .10, { c: [.70, .74, .54] }); }); W2(b, 'oak', 1.50, .085, .026, -1.10, 1.84, -3.985, { c: [.50, .34, .24], r: .006 }); for (let i = 0; i < 9; i++) { const x = -1.74 + i * .16; rod(b, 'iron', [[x, 1.855, -3.972], [x, 1.84, -3.93], [x, 1.805, -3.910], [x, 1.818, -3.880]], .0058, { c: [.32, .32, .35] }); } Room.lantern(b, -1.42, 1.50, -3.892, 1.80); } },
};

// One of Gideon's people, as long as they are building (growth.js)
const worker = I => { const p = new Person({ ...CROWD[2], id: 902 }, I.scene), wg = I.o.wing; p.place(wg ? -8.95 : -3.98, 0, wg ? -1.0 : .62, -PI / 2); p.act = 'tend'; p.sp = 0; return p; };
LOOK.manor = { dado: boards([.62, .44, .30], 'oak', .34), floor: [1.02, .84, .66], wall: [1.04, .98, .88], tim: [.92, .70, .52], frame: 'panel', wood: [.74, .50, .36], quilt: [.94, .90, .80], wool: [[.34, .10, .12], [.82, .74, .56]], chair: [.36, .12, .13], rug: [.52, .20, .20],
  own(b) { inside(b, -4.99, 0, -2.55, PI / 2, () => { Room.shelf(b, 0, 1.52, 0, .92, .2, 0, { c: [.74, .50, .36] }); const r = RNG(7); let x = -.40; for (let i = 0; i < 13; i++) { const w = .028 + r() * .022, h = .17 + r() * .07; W2(b, 'leather', w, h, .14, x + w / 2, 1.52 + h / 2, .105, { c: [[.52, .18, .14], [.20, .30, .22], [.24, .22, .36], [.56, .40, .22]][i % 4], r: .004 }); x += w + .002; } turn(b, 'brass', [[0, 0], [.05, .001], [.052, .010], [.016, .022], [.012, .11], [.03, .125], [.03, .13], [0, .12]], .34, 1.52, .10, { c: [.90, .70, .40] }); }); } };

class Dwelling extends Workshop {
  constructor(k, use, wing, site) { const L = LOOK[k] || LOOK.wood; super({ look: L, site, wing: wing ? { M: Wing, ...wing } : null, k: ROOM9(k), t9: k, use, home: 1, out: big() ? `Into ${bigName(k) || 'the hall'}` : { mine: 'Go out to the yard', farm: 'Go out to the yard', smith: 'Into the forge', glass: 'Into the glasshouse', brew: 'Into the brewhouse', herb: 'Into the shop', clock: 'Into the shop', inn: 'Into the cookshop', trade: 'Into the lock-up', delve: 'To the shaft' }[k] || 'Into the workshop', has: ['ore', 'ingot', 'gem', 'piece'], wall: L.wall, tim: L.tim, dado: L.dado, floor9: L.floor, flags: L.flags }); }
  // what never changes: the furniture along the west and the south wall
  dress9(b) {
    const L = LOOK[this.o.t9] || LOOK.wood, C = { wood: L.wood, fill: L.fill, pm: L.pm, metal: L.metal }, bx = this.bx, wg = this.o.wing; if (wg) Wing.fill(this, b, L, wg); if (this.o.site?.length) Wing.site(b, wg);
    inside(b, bx - 4.4, 0, 2.95, 0, () => Props.bed(b, { frame: Fu.FRAME[L.frame] && (() => Fu.FRAME[L.frame](b, C)), quilt: L.quilt, wool: L.wool, tim: L.wood })); inside(b, bx - 3.62, 0, 3.7, 0, () => Props.nightStool(b)); inside(b, wg ? bx - .52 : -3.30, 1.72, 3.985, PI, () => Props.pegs(b));
    inside(b, bx - 4.78, 0, 1.64, PI / 2, () => Fu.wash(b, C, { towel: L.wool[1] })); b.geo('oak', new THREE.TorusGeometry(1, .13, 12, 56).scale(.150, .200, .15), bx - 4.982, 1.65, 1.77, { ry: PI / 2, c: [.62, .42, .26] }); this.mirrors9 = [mirror(bx - 4.966, 1.65, 1.77, PI / 2)]; const th = thingOf(); if (th) inside(b, 4.988, 0, 2.42, -PI / 2, () => THING[th.k](b, this));
    inside(b, wg ? Wing.WARD[0] : -4.985, 0, wg ? Wing.WARD[1] : -1.22, wg ? 0 : PI / 2, () => Fu.wardrobe(b, C, { clothes: [L.wool[0], [.30, .27, .24], L.wool[1]] })); inside(b, -1.85, 0, 3.70, PI, () => Fu.chest(b, C, { blanket: L.wool })); inside(b, 4.985, 0, 2.42, -PI / 2, () => Fu.desk(b, C)); inside(b, -2.28, 0, -1.50, -2.55, () => Fu.armchair(b, C, { c: L.chair, p: L.wool[1] }));
    Room.rug(b, .2, 1.15, 2.7, 1.86, { ry: -.02, c: L.rug.map(q => .45 + q) }); Props.ragRug(b, bx - 3.28, 2.72, .46, .8, { ry: .06 }); Props.boot(b, wg ? -10.28 : -3.68, wg ? .44 : 1.6, .15); Props.boot(b, wg ? -10.13 : -3.53, wg ? .50 : 1.66, .5); Room.logs(b, -4.7, -3.5, .5, .66, .78, { seed: 11 }); put(b, 'bucket', -2.06, 0, -3.62, { ry: .6 }); put(b, 'broom', -4.68, 0, -2.0, { rz: .05, s: .98 }); L.own?.(b); 
    // the board for your orders
    W2(b, 'oak', .8, .95, .03, .55, 1.625, 3.922, { c: [1.5, 1.55, 1.45] }); for (const q of [-1, 1]) { W2(b, 'oak', .05, 1.03, .05, .55 + q * .42, 1.625, 3.925, { c: [.62, .64, .62] }); W2(b, 'oak', .92, .05, .055, .55, 1.625 + q * .49, 3.925, { c: [.62, .64, .62] }); }
  }
  goods(g, b, sol) {
    const own = S.own, lv = this.cosy;
    // the hearth: an open fire, until somebody puts a furnace on it
    b.at(-3.4, 0, -3.35); Room.hearth(b); Room.mantel(b, Math.max(1, lv)); b.at(0, 0, 0, 0); Room.poker(b, -2.28, .03, -2.98, .3, { rz: .12 }); sol(-3.4, -3.35, 2.1, 1.25); this.fl9 = null; this.fireOn = !!own.furnace;
    if (own.furnace) { const f = new THREE.Group(), n = S.up.furnace; f.position.set(-3.4, .88, -3.33); g.add(f); const c = Room.furnace(f, M, add, n); this.coal = c.bed; this.coals = c.coal; add(f, cyl(.12, .09, .16, 28), std(0x4a3d36, .85), .1, .56, .02); add(f, new THREE.TorusGeometry(.117, .007, 8, 30), std(0x5a4a40, .8), .1, .64, .02, PI / 2); Room.bellows(b, -2.5, .885, -3.0, -.12, .84); Room.tongs(b, -4.36, .895, -3.05, .5, { rx: -PI / 2 + .02 }); this.coalC = n > 2 ? [2.2, 2.6, 4.6] : null; }
    else { const F = flames(); this.fl9 = [...Array(5)].map((_, i) => { const m = new THREE.Mesh(F.g, F.m); m.position.set(-3.4 + (i - 2) * .10, .90, -3.22 + (i % 2 ? .04 : -.04)); m.renderOrder = 4; g.add(m); return m; }); for (const [x, z, r, a] of [[-3.55, -3.30, .055, .4], [-3.25, -3.28, .060, -.5], [-3.42, -3.18, .050, 1.4]]) Room.log(b, x, .93, z, r, .46, { ry: a }); }
    this.spot('furnace', -3.4, 1.25, -3.1, 2.4, own.furnace ? 'Work the furnace' : 'Look at the fire');
    // the table with the ledger and a candle, the stove and the larder, and what your friends have given you
    Room.table(b, .2, .6, 1.9, .95, .8, { turn: 1, leg: .09, c: [.86, .88, .85] }); sol(.2, .6, 1.9, .95); Room.openBook(b, 1.0, .8, .83, .125, .19, .25); Room.inkwell(b, 1.07, .8, .55); Room.scales(b, 1.06, .8, .27, PI / 2, .82); Props.candle(b, -.42, .8, .3, .09); this.spot('ledger', .95, .95, .75, 2.1, 'Open the ledger'); this.stove9(b, sol);
    const k = new THREE.Group(); g.add(k); this.keeps(k); this.cat(k);
    const bx = this.bx, wg = this.o.wing; for (const [x, z, w, d] of [[bx - 4.4, 2.95, 1.05, 1.95], [bx - 3.62, 3.72, .36, .4], [bx - 4.76, 1.60, .46, .66], ...(wg ? [[Wing.WARD[0], Wing.WARD[1] + .27, 1.2, .58], [-4.75, -1.22, .48, 1.4], [-4.75, .78, .50, 1.4]] : [[-4.72, -1.22, .58, 1.2]]), [-1.85, 3.72, .9, .5], [4.70, 2.42, .62, 1.14], ...(this.o.site?.length ? [wg ? [-9.5, -1.0, 1.5, 1.2] : [-4.45, .35, 1.4, 1.2]] : []), [4.12, 2.44, .36, .36], [-2.28, -1.50, .72, .72], [-4.7, -3.0, .55, 1.7], [-.82, 3.6, .84, .5]]) sol(x, z, w, d);
    { const th = thingOf(), f = th?.k === 'farm'; if (th) this.spot('thing9', 4.9, f ? 1.0 : 1.78, f ? 3.16 : 2.42, 2.0, th.t); } this.spot('bed', bx - 4.35, .7, 2.9, 2.3, 'Sleep until morning'); this.spot('mirror', bx - 4.92, 1.5, 1.60, 1.7, 'Look in the mirror'); this.spot('orders', .55, 1.6, 3.9, 2.1, 'Read the order board'); this.spot('wardrobe9', wg ? Wing.WARD[0] : -4.5, 1.2, wg ? Wing.WARD[1] + .45 : -1.22, 1.9, 'Open the wardrobe'); this.spot('desk9', 4.65, .95, 2.42, 1.9, 'Sit down at your desk');
  }
  fillGoods() { this.form(); if (this.o.site?.length && !this.man9) this.man9 = worker(this); }
  update(dt) {
    super.update(dt); if (this.man9) { const m = this.man9; m.root.visible = S.hour > 7.5 && S.hour < 18.5; if (m.root.visible) m.update(dt); } if (this.fl9) { const t = this.t; this.fl9.forEach((m, k) => { const h = (.30 + .13 * noise3(t * 3.3, k * 3.7, 1)) * (k === 2 ? 1.3 : 1); m.scale.set(.20 + .03 * noise3(t * 4, k, 2), h, .20); m.rotation.y = Math.atan2(this.camera.position.x - m.position.x, this.camera.position.z - m.position.z); }); this.fire.intensity = 15 * (.84 + .28 * noise3(t * 4.4, 7, 2)); loop('fire', .16); }
  }
  enter(from) { super.enter(from === 'home9' ? 'door' : from); const w = this.w, wg = this.o.wing; if (!wg) return; if (from === 'yard9') { w.pos.set(Wing.XW + .95, 0, Wing.YZ); w.yaw = -PI / 2; w.pitch = -.05; } else if (/^wr:/.test(from || '')) { const i = Math.max(0, wg.rooms.indexOf(from.slice(3))); w.pos.set(Wing.WX[i], 0, -3.15); w.yaw = PI; w.pitch = -.05; } }
  dispose() { this.sea?.dispose?.(); this.envR?.dispose?.(); this.scene.traverse(o => { if (o.isMesh && !o.userData.keep && o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); }); }
}
const thing = () => { const q = thingOf(); if (q) note(q.t, q.p); }; void V3; void GREY; void STORE;
return { thingOf, THING, LOOK, Dwelling, thing };
})();
const { thingOf } = $dwelling;
const { Dwelling, thing: thing9 } = $dwelling;
// ---- craft_enchant.js
const $craft_enchant = (() => {
// The work at the enchanting table, in five steps: a circle of crushed stone, the sign in the middle of it, smoke over the piece, a note from the bowl, and then three beats to bind it.
// Everything is ten times as large as in the garden. The rules are in enchant.js, the slab is in table.js.













const std = (c, r = .6, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }), K = 10, SEG = 96, SIGN = 2.35, tone = c => new THREE.Color(c);
class Enchant extends Macro {
  // o: { it, id, r (something to help), risk, load, sk, onDone({ q, broke }), onCancel(started) }
  constructor(o) {
    super({ fov: 32, set: false }); this.o = o; const E = this.E = ENCH[o.id], k = o.sk || (() => 0), s = this.scene; this.tol = 1 + (o.r === 'wax' ? .3 : o.r === 'resin' ? .15 : 0) + .09 * k('hand') + (input.touch ? .3 : 0); this.cols = (E.r || [elOf(E)[0]]).map(e => tone(EL[e].c)); this.col = this.cols[0]; this.ringN = E.x ? 4 : Math.min(o.lv || 1, 3, plain(o.it) + 1); this.NB = E.x ? 5 : 3; this.R = RG[this.ringN] * K; this.sc = {}; this.ph = ''; this.pt = 0; this.rnd = RNG(7);
    this.room(); const slab = slabMesh(o.lv || 1, K); slab.position.y = 0; s.add(slab); add(s, lathe([[0, -.62], [SLABR - .16, -.62], [SLABR, -.5], [SLABR, -.12], [SLABR - .07, -.004], [SLABR - .4, -.004]], 120), std(0x2b3135, .55)); add(s, new THREE.TorusGeometry(SLABR - .02, .05, 10, 120), M.brass(), 0, -.2, 0, PI / 2); add(s, lathe([[0, -8], [3.4, -8], [2.2, -5], [2.1, -2.5], [3, -1], [3.6, -.62]], 40), std(0x8f8d86, .85));
    // the piece, waiting above the light
    const g = itemGroup(o.it, { noChain: DESIGNS$craft_enchant[o.it.design].kind === 'Necklace' }), B = new THREE.Box3().setFromObject(g), c = B.getCenter(V3()), z = B.getSize(V3()), q = 3.1 / Math.max(z.x, z.y * 1.25, z.z, .001), P = this.piece = new THREE.Group(); g.position.sub(V3(c.x, B.min.y, c.z)); const hold = new THREE.Group(); hold.add(g); hold.scale.setScalar(q); P.add(hold); this.ph0 = z.y * q; P.position.set(0, 12, 0); s.add(P); this.glow = new THREE.PointLight(this.col, 0, 9, 1.5); this.glow.position.set(0, 1.2, 0); s.add(this.glow);
    this.grains(); this.signs(); this.tools(); this.bowl(); this.beats(); pad(s, 8); this.S = ['Circle', 'Sign', 'Smoke', 'Note', 'Binding']; ui.show(E.n, itemName(o.it), this.S); ui.buttons([{ label: 'Put it down', key: 'Esc', code: 'Escape', fn: () => { sfx('click'); this.o.onCancel(!!this.began); } }]); this.go('circle', true);
  }
  // what is behind the table: the panes, the plants on the staging, a shelf with candles
  room() {
    if (S.mg?.tab) return this.tower(); const s = this.scene, C = document.createElement('canvas'), N = C.width = 1024; C.height = 512; const x = C.getContext('2d'), day = clamp(1 - Math.abs(S.hour - 13) / 7.5), g = x.createLinearGradient(0, 0, 0, 512), mx = (a, b) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], day))).join(',')})`; g.addColorStop(0, mx([5, 9, 18], [92, 122, 140])); g.addColorStop(.5, mx([9, 17, 22], [84, 104, 84])); g.addColorStop(1, mx([5, 8, 6], [22, 30, 18])); x.fillStyle = g; x.fillRect(0, 0, N, 512); const r = RNG(12);
    for (let i = 0; i < 420; i++) { const y = 230 + r() * 270; x.fillStyle = `rgba(${mx([8, 18, 10], [38, 62, 24]).slice(4, -1)},${.25 + r() * .4})`; x.beginPath(); x.ellipse(r() * N, y, 8 + r() * 34, 6 + r() * 26, r() * 3, 0, TAU); x.fill(); } for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(255,${170 + r() * 60},${90 + r() * 60},${.12 + r() * .3 * (1 - day * .6)})`; x.beginPath(); x.arc(r() * N, 200 + r() * 180, 2 + r() * 4, 0, TAU); x.fill(); } x.strokeStyle = mx([44, 50, 50], [190, 190, 176]); for (let i = 0; i < 32; i++) { x.lineWidth = i % 4 ? 3 : 7; x.beginPath(); x.moveTo(i * 32, 0); x.lineTo(i * 32, 400); x.stroke(); } x.lineWidth = 5; for (const y of [120, 262, 396]) { x.beginPath(); x.moveTo(0, y); x.lineTo(N, y); x.stroke(); }
    const t = new THREE.CanvasTexture(C); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.CylinderGeometry(26, 26, 40, 40, 1, true), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, color: new THREE.Color().setScalar(.55 + .5 * day) })); m.position.y = -1; s.add(m); this.key.intensity = 7 + 3 * day; this.rim.color.set(day > .4 ? 0xe6f0d8 : 0x7fa4ff);
    add(s, rbox(17, .7, 2.4, .12), mat('dress', { vc: false, rep: [.22, .22], color: 0xa8a294 }), 0, -.9, -8.2); [['lavender', -6.4, -8.1, 7], ['iris', 6.7, -8.2, 7.4], ['moonflower', -10.6, -5.6, 8], ['trumpet', 10.8, -5.2, 8]].forEach(([k, a, b, q], i) => { const p = new THREE.Mesh(plotGeo(k, 1, true, i), floraMat()); p.userData.keep = 1; p.scale.setScalar(q * .62); p.position.set(a, i < 2 ? .55 : -1.6, b); p.castShadow = true; s.add(p); add(s, lathe([[0, 0], [1.25, 0], [1.6, 1.5], [1.78, 1.56], [1.74, 1.8], [1.55, 1.8], [1.5, 1.6], [0, 1.6]], 28), std(0x9a5a3a, .85), a, i < 2 ? -1.0 : -3.2, b); });
    this.fl = []; for (const [a, h] of [[-3.6, 2.1], [-2.7, 1.3], [3.3, 1.7]]) { add(s, cyl(.3, .32, h, 20), std(0xe9dcb8, .5), a, -.55 + h / 2, -7.9); const f = FLAME(); f.scale.setScalar(10); f.position.set(a, -.5 + h, -7.9); s.add(f); const l = new THREE.PointLight(0xff9a50, 5, 16, 1.6); l.position.set(a, h + .4, -7.6); s.add(l); this.fl.push([f, l]); }
  }
  // the same after the table has moved: the upper floor of the round house, with a shelf full of jars and books
  tower() {
    const s = this.scene, C = document.createElement('canvas'), N = C.width = 2048; C.height = 512; const x = C.getContext('2d'), day = clamp(1 - Math.abs(S.hour - 13) / 7.5), mx = (a, b, k = 1) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], day) * k)).join(',')})`, r = RNG(31), U = 12.6, Y = y => (19 - y) * 12.8;
    x.fillStyle = mx([62, 45, 30], [176, 154, 124]); x.fillRect(0, 0, N, 512); for (let i = 0; i < 700; i++) { x.fillStyle = `rgba(${r() < .5 ? '255,226,176' : '30,18,8'},${.02 + r() * .05})`; x.beginPath(); x.ellipse(r() * N, r() * 512, 10 + r() * 60, 6 + r() * 30, r() * 3, 0, TAU); x.fill(); }
    const wood = (a, b, w, h) => { x.fillStyle = mx([34, 20, 11], [92, 62, 38], .85 + r() * .3); x.fillRect(a, b, w, h); for (let i = 0; i < w * h / 500; i++) { x.fillStyle = `rgba(10,5,2,${.08 + r() * .16})`; w > h ? x.fillRect(a + r() * w, b + r() * h, 30 + r() * 80, 1) : x.fillRect(a + r() * w, b + r() * h, 1, 30 + r() * 80); } };
    for (let k = 0; k < 8; k++) { const cx = (k + .5) * N / 8; if (k % 2 === 0) { for (let i = 0; i < 3; i++) { let a = cx - 96; const yy = Y(1.6 - i * 2.6); while (a < cx + 96) { const w = 5 + r() * 9, h = 20 + r() * 9, c = [[92, 34, 26], [40, 58, 46], [36, 44, 70], [112, 82, 40], [70, 52, 40], [88, 70, 58]][Math.floor(r() * 6)]; x.fillStyle = mx(c.map(v => v * .42), c); if (r() > .08) { x.fillRect(a, yy - h, w, h); x.fillStyle = `rgba(230,190,110,${.1 + r() * .25})`; x.fillRect(a + 1, yy - h * .8, w - 2, 1.5); x.fillRect(a + 1, yy - h * .25, w - 2, 1.5); } a += w + .6; } wood(cx - 104, yy, 208, 5); } }
      else { const cy = Y(4.6), R = 50, g = x.createLinearGradient(0, cy - R, 0, cy + R); wood(cx - 1, cy + R + 8, 2, 2); x.fillStyle = mx([30, 18, 10], [84, 58, 36]); x.beginPath(); x.arc(cx, cy, R + 11, 0, TAU); x.fill(); g.addColorStop(0, mx([8, 14, 34], [122, 164, 202])); g.addColorStop(1, mx([26, 34, 58], [206, 222, 226])); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, R, 0, TAU); x.fill(); if (day < .3) for (let i = 0; i < 16; i++) { const a = r() * TAU, q = R * Math.sqrt(r()) * .9; x.fillStyle = `rgba(230,236,255,${.4 + r() * .6})`; x.beginPath(); x.arc(cx + Math.cos(a) * q, cy + Math.sin(a) * q, .8 + r() * 1.1, 0, TAU); x.fill(); } x.fillStyle = mx([30, 18, 10], [84, 58, 36]); x.fillRect(cx - 2.5, cy - R, 5, R * 2); x.fillRect(cx - R, cy - 2.5, R * 2, 5); }
      wood(k * N / 8 - 13, 0, 26, 512); } wood(0, Y(10) - 12, N, 24); wood(0, Y(-8.4), N, 200); void U;
    for (let i = 0; i < 12; i++) { const a = r() * N, b = Y(2 + r() * 5), g = x.createRadialGradient(a, b, 0, a, b, 60); g.addColorStop(0, `rgba(255,176,84,${.20 * (1 - day * .75)})`); g.addColorStop(1, 'rgba(255,150,60,0)'); x.fillStyle = g; x.fillRect(a - 60, b - 60, 120, 120); }
    const t = new THREE.CanvasTexture(C); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.CylinderGeometry(26, 26, 40, 48, 1, true), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, color: new THREE.Color().setScalar(.5 + .4 * day) })); m.position.y = -1; s.add(m); this.key.intensity = 7 + 2.5 * day; this.rim.color.set(day > .4 ? 0xffe9c8 : 0x7fa4ff);
    const oak = mat('wood', { vc: false, rep: [1.4, .3], color: 0x9a7450 }); add(s, rbox(17, .5, 2.4, .08), oak, 0, -.8, -8.2); for (const a of [-6.8, 6.8]) add(s, rbox(.5, 2.4, 1.9, .06), oak, a, -2.2, -8.2);
    const jar = (a, h, w, c, f) => { const g = new THREE.Group(); g.position.set(a, -.55, -8.2); s.add(g); add(g, lathe([[0, 0], [w, 0], [w * 1.03, .08], [w * 1.03, h * .8], [w * .72, h * .93], [w * .72, h]], 32), new THREE.MeshPhysicalMaterial({ color: 0xdfeae6, roughness: .05, transparent: true, opacity: .26, envMapIntensity: 2.2, side: THREE.DoubleSide, depthWrite: false })); add(g, lathe([[0, .05], [w * .93, .05], [w * .95, h * f], [w * .4, h * f + .06], [0, h * f + .02]], 28), std(c, .8)); add(g, cyl(w * .74, w * .70, h * .16, 20), std(0x9c7448, .85), 0, h * 1.03, 0); };
    jar(-6.9, 2.5, .72, 0x7a2f22, .58); jar(-5.2, 1.9, .62, 0x2f5f78, .46); jar(5.2, 2.1, .66, 0xc9a24a, .62); jar(6.9, 2.7, .74, 0x4a6b36, .50);
    [[0x5c2a22, 3.0], [0x2c4a3c, 2.7], [0x6e5128, 2.85], [0x2b3557, 2.5]].forEach(([c, w], i) => { const g = new THREE.Group(); g.position.set(.6 + (i % 2) * .12, -.33 + i * .44, -8.2); g.rotation.y = [.06, -.10, .16, -.04][i]; s.add(g); add(g, rbox(w, .42, 1.7, .05), std(c, .62)); add(g, rbox(w - .1, .34, 1.72, .02), std(0xd9cba8, .9), .06, 0, .03); });
    this.fl = []; for (const [a, h] of [[-3.6, 2.1], [-2.7, 1.3], [3.3, 1.7]]) { add(s, cyl(.3, .32, h, 20), std(0xe9dcb8, .5), a, -.55 + h / 2, -7.9); const f = FLAME(); f.scale.setScalar(10); f.position.set(a, -.5 + h, -7.9); s.add(f); const l = new THREE.PointLight(0xff9a50, 5, 16, 1.6); l.position.set(a, h + .4, -7.6); s.add(l); this.fl.push([f, l]); }
  }
  // ---------- the parts ----------
  grains() {
    const n = this.maxG = light$craft_enchant() ? 2600 : 8600, I = this.gr = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(light$craft_enchant() ? .052 : .036), new THREE.MeshStandardMaterial({ roughness: .1, metalness: .15, envMapIntensity: 2.4, emissive: 0xffffff, emissiveIntensity: .0 }), n); I.count = 0; I.frustumCulled = false; I.receiveShadow = true; this.scene.add(I); this.gp = new Float32Array(n * 4); this.am = new Float32Array(SEG); this.O = new THREE.Object3D(); this.left = 1; this.dc = this.cols;
    const m = new THREE.Mesh(new THREE.RingGeometry(this.R - .2, this.R + .2, 120), new THREE.MeshBasicMaterial({ color: this.col, transparent: true, opacity: .1, depthWrite: false })); m.rotation.x = -PI / 2; m.position.y = .006; this.guide = m; this.scene.add(m);
  }
  grain(a, r, c) { const I = this.gr, i = I.count; if (i >= this.maxG) return; I.count++; const x = Math.cos(a) * r, z = Math.sin(a) * r, y = .02 + Math.random() * .05, O = this.O; this.gp.set([a, r, y, Math.random() * 6], i * 4); O.position.set(x, y, z); O.rotation.set(Math.random() * 6, Math.random() * 6, 0); const k = .55 + Math.random() * .9; O.scale.setScalar(k); O.updateMatrix(); I.setMatrixAt(i, O.matrix); I.setColorAt(i, tone(c).multiplyScalar(.6 + Math.random() * .8)); I.instanceMatrix.needsUpdate = true; I.instanceColor.needsUpdate = true; }
  signs() {
    const G = this.sg = new THREE.Group(); G.visible = false; this.scene.add(G); const L = signOf(this.o.id), E = this.E; this.st = L.map((l, i) => {
      const P = smoothPath(l, 9).map(([x, y]) => V3(x * SIGN, .02, -y * SIGN)), D = []; let d = 0; for (let j = 0; j < P.length; j++) { if (j) d += P[j].distanceTo(P[j - 1]); D.push(d); } const n = Math.max(8, Math.round(d / .09)), Q = []; for (let j = 0, a = 0; j <= n; j++) { const t = j / n * d; while (a < P.length - 2 && D[a + 1] < t) a++; Q.push(P[a].clone().lerp(P[a + 1], clamp((t - D[a]) / Math.max(1e-6, D[a + 1] - D[a])))); }
      const c = E.r && i >= L.length / 2 ? this.cols[1] : this.cols[0], rib = (w, m) => { const g = new THREE.BufferGeometry(), v = new Float32Array(Q.length * 6), ix = []; for (let j = 0; j < Q.length - 1; j++) ix.push(j * 2, j * 2 + 1, j * 2 + 2, j * 2 + 1, j * 2 + 3, j * 2 + 2); g.setAttribute('position', new THREE.BufferAttribute(v, 3)); g.setIndex(ix); const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.userData.w = w; G.add(o); return o; };
      const chalk = rib(.028, new THREE.MeshBasicMaterial({ color: 0xbfb8a8, transparent: true, opacity: .34, side: THREE.DoubleSide, depthWrite: false })), lit = rib(.062, new THREE.MeshBasicMaterial({ color: tone(c).multiplyScalar(2.6), side: THREE.DoubleSide, transparent: true, depthWrite: false })); lit.position.y = .008; lit.geometry.setDrawRange(0, 0); this.lay(chalk, Q, Q.length); return { Q, A: Q.map(q => q.clone()), lit, chalk, j: 0, c, err: 0, n: 0, lifts: 0 }; });
    this.spark = new THREE.PointLight(this.col, 0, 3, 1.6); this.scene.add(this.spark); pad(this.scene); this.cur = 0;
  }
  lay(o, Q, n) { const v = o.geometry.attributes.position, w = o.userData.w; for (let j = 0; j < n; j++) { const a = Q[Math.max(0, j - 1)], b = Q[Math.min(n - 1, j + 1)], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, k = w * (.75 + .35 * Math.sin(j * .7)) * Math.min(1, .35 + Math.min(j, n - 1 - j) * .22); v.setXYZ(j * 2, Q[j].x - dz / l * k, .018, Q[j].z + dx / l * k); v.setXYZ(j * 2 + 1, Q[j].x + dz / l * k, .018, Q[j].z - dx / l * k); } v.needsUpdate = true; }
  tools() {
    const T = this.T = {}, mk = k => { const g = T[k] = new THREE.Group(); g.visible = false; this.scene.add(g); return g; }, h = mk('horn'); const cop = std(0xb8714a, .32, .95); add(h, lathe([[.05, 0], [.075, .02], [.1, .35], [.5, 1.5], [.56, 1.56], [.5, 1.56], [.06, .36]], 40), cop); h.children[0].material.side = THREE.DoubleSide; const f = this.fill = add(h, new THREE.CircleGeometry(.44, 30), std(this.cols[0].getHex(), .3), 0, 1.36, 0, -PI / 2); f.castShadow = false; add(h, new THREE.TorusGeometry(.3, .035, 8, 24), cop, .62, 1.0, 0); h.rotation.z = -.12;
    const n = mk('pen'); add(n, new THREE.ConeGeometry(.045, .5, 12), M.steel(), 0, .25, 0, PI); add(n, cyl(.05, .045, 1.1, 14), std(0xd7d2c8, .25, 1), 0, 1.05, 0); add(n, cyl(.075, .05, 1.2, 14), M.handle(), 0, 2.2, 0); add(n, new THREE.SphereGeometry(.09, 16, 12), std(this.col.getHex(), .1), 0, 2.86, 0); n.rotation.set(.5, 0, -.5);
    const m = mk('stick'); add(m, cyl(.13, .13, 2.6, 18), M.handle(), 0, 1.0, 0); add(m, cyl(.145, .145, 1.1, 18), std(0x6a2a22, .95), 0, .25, 0);
    this.smokeB = mk('smoke');
  }
  bowl() { const s = this.scene, b = this.bw = new THREE.Group(); b.position.set(0, -.55, 7.0); add(b, lathe([[0, -.3], [1.9, -.3], [2.0, -.2], [2.0, -.06], [1.94, 0], [0, 0]], 48), std(0x5b3a26, .5)); add(b, cyl(.5, .7, 6, 24), std(0x4a2f20, .6), 0, -3.3, 0); add(b, new THREE.TorusGeometry(.72, .24, 14, 40), mat('velvet', { vc: false, rep: [6, 1], color: 0x5a1a22 }), 0, .2, 0, PI / 2); const m = bronze().clone(); m.side = THREE.DoubleSide; this.bm = add(b, bowlGeo(1.35, 96), m, 0, .3, 0); s.add(b); this.rimY = -.55 + .3 + 1.12; this.bl = new THREE.PointLight(this.col, 0, 6, 1.5); this.bl.position.set(0, .9, 7); s.add(this.bl); }
  beats() { const m = () => new THREE.MeshBasicMaterial({ color: tone(this.col).multiplyScalar(2.2), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }); this.pr = new THREE.Mesh(new THREE.TorusGeometry(1, .02, 8, 120), m()); this.pt0 = new THREE.Mesh(new THREE.TorusGeometry(1, .012, 8, 120), m()); for (const p of [this.pr, this.pt0]) { p.rotation.x = -PI / 2; p.position.y = .5; this.scene.add(p); } }
  // ---------- one step after another ----------
  go(p, snap) {
    this.ph = p; this.pt = 0; ui.clear(); stopLoops(); hum(0); input.lift = 0; for (const k in this.T) this.T[k].visible = false; const i = ['circle', 'sign', 'smoke', 'note', 'bind'].indexOf(p); if (i >= 0) ui.step(i); const t = input.touch;
    if (p === 'circle') { this.cam([0, 15.4, 8.2], [0, 0, .25], snap); this.T.horn.visible = true; input.lift = 46; ui.hint(t ? 'Hold your finger on the brass ring and go once round it. Slowly makes a thick line, and quickly makes a thin one' : 'Hold the left button and go once round the brass ring. Slowly makes a thick line, and quickly makes a thin one'); }
    if (p === 'sign') { this.sg.visible = true; this.guide.visible = false; this.cam([0, 10.6, 5.4], [0, 0, .1]); this.T.pen.visible = true; input.lift = 46; ui.hint('Draw over the chalk lines. Start where the light is, and stay on the line'); }
    if (p === 'smoke') { this.sc.herb = burn(this.E); this.cam([0, 8.2, 8.6], [0, .7, 0]); input.lift = 40; const g = this.smokeB; g.clear(); this.sc.herb.L.slice(0, 2).forEach(([h], i) => { const G = bunchGeo(h).clone(), c = G.attributes.color, w = G.attributes.glow; for (let j = 0; j < c.count; j++) { c.setXYZ(j, c.getX(j) * .5, c.getY(j) * .42, c.getZ(j) * .3); if (w) w.setX(j, w.getX(j) * .12); } G.computeBoundingBox(); const H = G.boundingBox.max.y, q = Math.min(4.2, 2.3 / H), m = new THREE.Mesh(G, floraMat()); m.scale.setScalar(q); m.rotation.set(PI - .62, 0, -.75 - i * .22, 'ZXY'); m.position.set(0, H * q * .62, H * q * .42).add(V3(H * q * .5 + i * .1, 0, 0)); m.castShadow = true; g.add(m); }); this.ember = add(g, new THREE.SphereGeometry(.13, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 1.6, .3) }), 0, .1, 0); g.visible = true; const P = this.cv = [[0, 0]]; for (let i = 0; i < 6; i++) P.push([Math.cos(i / 6 * TAU) * 1.05, Math.sin(i / 6 * TAU) * 1.05]); for (let i = 0; i < 12; i++) P.push([Math.cos(i / 12 * TAU + .26) * 2.05, Math.sin(i / 12 * TAU + .26) * 2.05]); this.ca = P.map(() => 0); this.burnt = 0; sfx('ignite'); this.dots ||= P.map(([x, z]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8), new THREE.MeshBasicMaterial({ color: 0x3a3a38 })); m.position.set(x, .06, z); this.scene.add(m); return m; }); ui.hint(t ? 'Hold your finger down, and pass the smoke over every part of the piece. Do not stay in one place' : 'Hold the left button, and pass the smoke over every part of the piece. Do not stay in one place'); }
    if (p === 'note') { this.dots.forEach(d => { d.visible = false; }); this.cam([0, 7.6, 14.2], [0, .3, 5.6]); this.T.stick.visible = true; input.lift = 0; this.om = 0; this.an = null; this.ring = 0; this.inz = this.tot = 0; ui.hint('Hold, and go round and round the rim of the bowl. Find the speed at which it sings, and stay there'); }
    if (p === 'bind') { this.cam([0, 8.6, 10.6], [0, .8, 0]); this.beat = 0; this.bt = -1.1; this.hits = []; ui.hint(`${t ? 'Tap' : 'Click'} at the moment when the ring of light closes round the piece. ${this.E.x ? 'Five times, and each time it comes a little sooner' : 'Three times'}`); }
  }
  update(dt) { this.pt += dt; for (const [i, [f, l]] of this.fl.entries()) { f.scale.y = 10 * (1 + .16 * noise3(this.t * 6, i, 1)); l.intensity = 5 * (.85 + .25 * noise3(this.t * 5, i, 0)); } this['u_' + this.ph]?.(dt); this.glow.intensity = damp(this.glow.intensity, (this.gl || 0) * 14, 4, dt); this.shimmer(dt); this.base(dt); }
  shimmer(dt) { if (this.gr.count && Math.random() < dt * 14) { const i = Math.floor(Math.random() * this.gr.count) * 4, a = this.gp[i], r = this.gp[i + 1], c = this.cols[Math.floor(Math.random() * this.cols.length)]; if (this.gr.visible && !this.lifted) this.sparks.add(Math.cos(a) * r, .08, Math.sin(a) * r, 0, .05, 0, { life: .35, size: .11, c: [c.r * 5, c.g * 5, c.b * 5] }); } }
  start() { if (this.began) return; this.began = 1; this.dc = []; for (const [e, n] of dustOf(this.E)) { const g = takeDust(e, n); this.dc.push(tone(g ? GEMS[g].css : EL[e].c)); } if (this.o.r) useReag(this.o.r); if (this.E.x && S.mg) S.mg.well = Math.max(0, S.mg.well - WAKE); this.fill.material.color.copy(this.dc[0]); S.stat.dusted = (S.stat.dusted || 0) + 1; }
  u_circle(dt) {
    const h = this.hitPlane(0), T = this.T.horn; if (!h) return; T.position.x = damp(T.position.x, h.x, 22, dt); T.position.z = damp(T.position.z, h.z, 22, dt); T.position.y = damp(T.position.y, input.down ? .32 : .75, 12, dt); const a = Math.atan2(T.position.z, T.position.x), r = Math.hypot(T.position.x, T.position.z); let pour = input.down && this.left > 0 && r < 5.1 && T.position.y < .5; if (pour) {
      this.start(); const u = dt * SEG / 8.2, w = .75, off = Math.exp(-Math.pow(Math.max(0, Math.abs(r - this.R) - .12 * this.tol) / .24, 2)); this.left -= u / (SEG * 1.62); const c = ((a / TAU * SEG) % SEG + SEG) % SEG; let s = 0; const W = []; for (let d = -4; d <= 4; d++) { const i = ((Math.round(c) + d) % SEG + SEG) % SEG, q = Math.exp(-Math.pow((Math.round(c) + d - c) / w / 1.6, 2)); W.push([i, q]); s += q; } for (const [i, q] of W) this.am[i] += u * q / s * off; this.sp = (this.sp || 0) + u * (1 - off);
      this.gn = (this.gn || 0) + u * (light$craft_enchant() ? 16 : 54); while (this.gn > 1) { this.gn--; this.grain(a + (Math.random() + Math.random() - 1) * .055 * 3.4 / this.R, r + (Math.random() + Math.random() - 1) * .17, this.dc[Math.floor(Math.random() * this.dc.length)]); } for (let i = 0; i < 3; i++) { const k = this.dc[Math.floor(Math.random() * this.dc.length)]; this.dust.add(T.position.x + (Math.random() - .5) * .1, T.position.y, T.position.z + (Math.random() - .5) * .1, (Math.random() - .5) * .4, -1.4, (Math.random() - .5) * .4, { life: .24, size: .055, c: [k.r * 1.3, k.g * 1.3, k.b * 1.3], a: .9 }); } }
    loop('grind', 0); loop('torch', pour ? .55 : 0, 2.6); const done = this.am.reduce((n, v) => n + (v > .42 ? 1 : 0), 0) / SEG; ui.gauge('ring', { label: 'Circle', v: done, text: `${Math.round(done * 100)}%` }); ui.gauge('dust', { label: 'Dust left', v: Math.max(0, this.left) }); this.fill.position.y = lerp(.45, 1.36, clamp(this.left)); this.fill.scale.setScalar(lerp(.3, 1, clamp(this.left))); this.guide.material.opacity = .09 + .05 * Math.sin(this.t * 3);
    if (done >= .985 || this.left <= 0) { let e = 0; for (const v of this.am) e += v < .42 ? 1 : clamp((Math.abs(v - 1) - .28 * this.tol) / .75); this.sc.circle = clamp(1 - e / SEG - (this.sp || 0) / SEG * .9); ui.flash(this.sc.circle > .85 ? 'Closed, and even' : this.sc.circle > .6 ? 'Closed' : 'Thin in places', this.sc.circle > .6 ? 'good' : 'bad'); sfx(this.sc.circle > .6 ? 'good' : 'bad'); this.go('sign'); }
  }
  u_sign(dt) {
    const s = this.st[this.cur], h = this.hitPlane(0), T = this.T.pen; if (!s) { if (this.pt > .55) this.go('lower'); return; } if (!h) return; const Q = s.Q, tip = Q[Math.min(s.j, Q.length - 1)]; T.position.lerp(V3(h.x, input.down ? .02 : .35, h.z), 1 - Math.exp(-26 * dt)); this.spark.position.set(tip.x, .4, tip.z); this.spark.intensity = 2.2 + Math.sin(this.t * 7) * .8; if (Math.random() < dt * 30) this.sparks.add(tip.x, .05, tip.z, (Math.random() - .5) * .5, .6, (Math.random() - .5) * .5, { life: .4, size: .07, c: [s.c.r * 5, s.c.g * 5, s.c.b * 5] });
    if (input.down) { let near = 9, bj = s.j; const lim = Math.min(Q.length - 1, s.j + 7); for (let j = s.j; j <= lim; j++) { const d = Math.hypot(Q[j].x - T.position.x, Q[j].z - T.position.z); if (d < near) { near = d; bj = j; } } if (near < .5 * this.tol && (s.j > 0 || Math.hypot(tip.x - T.position.x, tip.z - T.position.z) < .4 * this.tol)) { s.on = 1; for (let j = s.j; j <= bj; j++) { s.A[j].set(lerp(Q[j].x, T.position.x, .7), .02, lerp(Q[j].z, T.position.z, .7)); s.err += near; s.n++; } if (bj > s.j) { if ((this.scr = (this.scr || 0) + bj - s.j) > 5) { this.scr = 0; sfx('curl'); } s.j = bj; } this.lay(s.lit, s.A, s.j + 1); s.lit.geometry.setDrawRange(0, Math.max(0, s.j) * 6); } } else if (s.on) { s.on = 0; if (s.j < Q.length - 3) s.lifts++; }
    loop('torch', s.on && input.down ? .35 : 0, 1.6); const all = this.st.reduce((a, q) => a + q.Q.length, 0), got = this.st.reduce((a, q) => a + q.j, 0); ui.gauge('sign', { label: 'Sign', v: got / all, text: `${this.cur + 1} of ${this.st.length}` }); if (s.j >= Q.length - 2) { this.lay(s.lit, s.A, Q.length); s.lit.geometry.setDrawRange(0, (Q.length - 1) * 6); s.chalk.visible = false; sfx('chirp', .2); input.down = false; this.cur++; if (this.cur >= this.st.length) { let e = 0, n = 0, l = 0; for (const q of this.st) { e += q.err; n += q.n; l += q.lifts; } this.sc.sign = clamp(1 - Math.max(0, e / Math.max(1, n) - .055 * this.tol) / (.3 * this.tol) - l * .03); ui.flash(this.sc.sign > .85 ? 'A clean sign' : this.sc.sign > .6 ? 'It will do' : 'Shaky', this.sc.sign > .6 ? 'good' : 'bad'); sfx('good'); this.pt = 0; this.spark.intensity = 0; this.T.pen.visible = false; loop('torch', 0); } }
  }
  u_lower(dt) { if (this.pt < dt * 1.5) { this.cam([0, 7.4, 9.4], [0, .8, 0]); ui.hint(''); } const k = smooth(0, 1.5, this.pt); this.piece.position.y = lerp(7, .03, 1 - Math.pow(1 - k, 2)); this.gl = .35 * k; if (this.pt > 1.55 && !this.down) { this.down = 1; sfx('set'); } if (this.pt > 2) this.go('smoke'); }
  u_smoke(dt) {
    const h = this.hitPlane(.9), T = this.smokeB; if (!h) return; const down = input.down, l = Math.hypot(h.x, h.z), k = l > 3.6 ? 3.6 / l : 1; T.position.x = damp(T.position.x, h.x * k, 14, dt); T.position.z = damp(T.position.z, h.z * k, 14, dt); T.position.y = damp(T.position.y, (down ? .35 : 1.1) + this.ph0 * .55 * smooth(2, .6, Math.hypot(T.position.x, T.position.z)) + .5, 9, dt); this.ember.material.color.setRGB(down ? 7 : 2.4, down ? 2.2 : .6, .3); const px = T.position.x, pz = T.position.z, cc = this.cols;
    if (Math.random() < dt * (down ? 70 : 14)) { const c = cc[Math.floor(Math.random() * cc.length)], w = .45; this.dust.add(px + (Math.random() - .5) * .2, T.position.y + .05, pz + (Math.random() - .5) * .2, (Math.random() - .5) * .7, down ? -.9 : .9, (Math.random() - .5) * .7, { life: 1.5, size: .35, size1: 1.7, c: [lerp(.7, c.r, w), lerp(.7, c.g, w), lerp(.72, c.b, w)], a: down ? .13 : .06, drag: 1.3, fadeIn: .2 }); }
    let n = 0; this.cv.forEach(([x, z], i) => { if (down) { const d = Math.hypot(px - x, pz - z); this.ca[i] += dt * 2.3 * Math.exp(-d * d / (.62 * this.tol)); if (this.ca[i] > 2.1 && !this['b' + i]) { this['b' + i] = 1; this.burnt++; sfx('hiss', .3); ui.flash('Too long in one place', 'bad'); } } const v = clamp(this.ca[i] / .85), c = cc[i % cc.length]; if (v >= 1) n++; const m = this.dots[i].material.color; this['b' + i] ? m.setRGB(.5, .1, .02) : m.setRGB(lerp(.05, c.r * 2.6, v), lerp(.05, c.g * 2.6, v), lerp(.045, c.b * 2.6, v)); if (v > .3 && Math.random() < dt * 1.3 * v) this.dust.add(x, .1, z, (Math.random() - .5) * .2, .16, (Math.random() - .5) * .2, { life: 2.4, size: .5, size1: 1.5, c: [lerp(.6, c.r, .6), lerp(.6, c.g, .6), lerp(.6, c.b, .6)], a: .055, fadeIn: .3 }); });
    loop('wind', down ? .8 : 0, 1.3); loop('fire', down ? .25 : .1, 1.6); ui.gauge('smoke', { label: 'Smoke', v: n / this.cv.length, text: `${n} of ${this.cv.length}` }); this.gl = .35 + .4 * n / this.cv.length; if (n === this.cv.length || this.pt > 40) { this.sc.smoke = clamp(n / this.cv.length - this.burnt * .11 / this.tol - Math.max(0, this.pt - 14) * .012); ui.flash(this.sc.smoke > .85 ? 'It has taken the smoke' : 'Well smoked', 'good'); sfx('good'); this.go('note'); }
  }
  u_note(dt) {
    const h = this.hitPlane(this.rimY), T = this.T.stick, c = this.bw.position; if (!h) return; const dx = h.x - c.x, dz = h.z - c.z, l = Math.hypot(dx, dz) || 1, a = Math.atan2(dz, dx), on = input.down && l < 3.4 && l > .25; const R = 1.42; T.position.set(c.x + dx / l * R, this.rimY - .75, c.z + dz / l * R); T.rotation.set(dz / l * -.14, 0, dx / l * .14);
    let v = 0; if (on && this.an !== null) { let d = a - this.an; d = Math.atan2(Math.sin(d), Math.cos(d)); v = d / Math.max(dt, .004); } this.an = on ? a : null; this.om = damp(this.om, Math.min(14, Math.abs(v)), on ? 5 : 2.5, dt); const w0 = 5.1 + .75 * Math.sin(this.t * .55) + .3 * Math.sin(this.t * 1.27), wd = 1.45 * this.tol, x = this.om / 10.5, z = [(w0 - wd) / 10.5, (w0 + wd) / 10.5], good = on && x > z[0] && x < z[1]; if (on && this.om > 1.2) this.tot += dt; if (good) { this.inz += dt; this.ring = Math.min(1, this.ring + dt / 4.6); } else this.ring = Math.max(0, this.ring - dt * .07);
    const amp = clamp(this.om / 4) * (good ? 1 : .35); this.amp = damp(this.amp || 0, amp * (.35 + .65 * this.ring), 3, dt); hum(this.amp * .5, 174 * (1 + .012 * (this.om - w0))); loop('buff', on ? clamp(this.om / 8) * .5 : 0, .55 + this.om * .04); ui.gauge('speed', { label: 'Round the rim', v: x, zone: z, text: !on ? '' : x < z[0] ? 'Faster' : x > z[1] ? 'Slower' : 'It sings' }); ui.gauge('note', { label: 'Note', v: this.ring, text: `${Math.round(this.ring * 100)}%` }); this.bl.intensity = this.amp * 12; this.bm.position.x = Math.sin(this.t * 90) * .006 * this.amp; this.gl = .6 + .6 * this.ring; this.lift(this.ring * .5, dt);
    if (this.amp > .3 && Math.random() < dt * 22 * this.amp) { const q = Math.random() * TAU, k = this.cols[Math.floor(Math.random() * this.cols.length)]; this.sparks.add(c.x + Math.cos(q) * 1.3, this.rimY, c.z + Math.sin(q) * 1.3, 0, .5 + Math.random(), -.6, { life: 1.1, size: .06, c: [k.r * 4, k.g * 4, k.b * 4] }); } if (this.ring >= 1) { this.sc.note = clamp(1.04 - Math.max(0, 1 - this.inz / Math.max(.1, this.tot) - .1 * this.tol) * 1.35); ui.flash('It is ringing by itself', 'good'); sfx('ring'); this.go('bind'); }
  }
  // the grains lift off the slate and go round
  lift(k, dt, pull = 0) { this.lifted = k > .02; if (!this.lifted) return; const I = this.gr, O = this.O, n = I.count, P = this.gp; this.sw = (this.sw || 0) + dt * (.25 + 2.2 * k + pull * 6); for (let i = 0; i < n; i++) { const a = P[i * 4] + this.sw * (1 + .08 * Math.sin(P[i * 4 + 3] * 3)), f = P[i * 4 + 3], r = lerp(P[i * 4 + 1], .35 + (f % 1) * .9, pull), y = P[i * 4 + 2] + k * (.5 + .55 * Math.sin(f * 5 + this.t * 1.6)) + pull * (.4 + (f % 1.3) * this.ph0 * .6); O.position.set(Math.cos(a) * r, y, Math.sin(a) * r); O.rotation.set(f + this.t * 2, f * 2 + this.t, 0); O.scale.setScalar((.6 + (f % .8)) * (1 - .75 * pull)); O.updateMatrix(); I.setMatrixAt(i, O.matrix); } I.instanceMatrix.needsUpdate = true; I.material.emissiveIntensity = 0; }
  u_bind(dt) {
    const X = this.E.x, N = this.NB, BT = X ? [1.6, 1.32, 1.08, .9, .76][this.beat] || .76 : 1.55, tq = X ? .82 : 1, r1 = Math.min(1.9, 1.35 + .1), hit = input.press; this.bt += dt; const u = this.bt / BT, gb = this.beat * 3 / N; if (X && this.bt > 0 && !this.hb) { this.hb = 1; sfx('heart', .5 + .12 * this.beat); } hum(.42 + .1 * Math.sin(this.t * 4), 174); this.gl = 1.2 + gb * .5 + (X ? .9 * Math.exp(-Math.max(0, this.bt) * 5) * (this.bt > 0 ? 1 : 0) : 0); this.lift(.5 + .12 * gb, dt, .1 * gb); this.piece.position.y = damp(this.piece.position.y, .25 + .1 * gb, 2, dt); this.piece.rotation.y += dt * (.3 + .4 * gb); this.pt0.scale.setScalar(r1); this.pt0.material.opacity = .5; this.pr.material.opacity = u > 0 ? .25 + .7 * clamp(u) : 0; this.pr.scale.setScalar(u > 0 ? lerp(this.R, r1, clamp(u, 0, 1.12)) : this.R); const close = (v, t) => { this.hits.push(v); ui.flash(t, v > .5 ? 'good' : 'bad'); sfx('bell', 174 * (X ? [1, 1.125, 1.25, 1.5, 1.6875] : [1, 1.25, 1.5])[this.beat]); this.shake = .1; for (let i = 0; i < 50; i++) { const q = Math.random() * TAU, k = this.cols[i % this.cols.length]; this.sparks.add(Math.cos(q) * r1, .5, Math.sin(q) * r1, Math.cos(q) * (1 + Math.random() * 2), 1 + Math.random() * 2, Math.sin(q) * (1 + Math.random() * 2), { life: .7, size: .08, c: [k.r * 5, k.g * 5, k.b * 5], grav: 3 }); } this.beat++; this.hb = 0; this.bt = X ? -.28 : -.45; if (this.beat >= N) this.finish(); };
    if (this.beat < N) { if (hit && u > .3) { const e = Math.abs(this.bt - BT); close(clamp(1 - Math.max(0, e - .055 * this.tol) / (.3 * this.tol * tq)), e < .06 * this.tol ? 'Exactly' : e < .15 * this.tol ? 'Good' : this.bt < BT ? 'Too early' : 'Too late'); } else if (this.bt > BT + .34 * this.tol) close(0, 'Missed'); }
  }
  quality() { const c = this.sc; c.bind = this.hits.reduce((a, b) => a + b, 0) / this.NB; const w = .24 * c.circle + .27 * c.sign + .15 * c.smoke + .19 * c.note + .15 * c.bind; return clamp(.84 * Math.pow(w, 1.15) + .16 * clamp(.12 + c.herb.q)); }
  finish() { this.ph = 'end'; this.pt = 0; ui.clear(); ui.hint(''); ui.step(9); this.q = Math.min(1, this.quality() + (S.hour >= 20 || S.hour < 6 ? .02 * (this.o.sk?.('still') || 0) : 0)); const r = this.o.risk || 0; this.broke = r > 0 && Math.random() < r; this.pr.visible = this.pt0.visible = false; this.cam([0, 5.6, 9.2], [0, 1, 0]); }
  u_end(dt) {
    const t = this.pt, k = smooth(.1, 1.5, t); if (!this.shown) { hum(lerp(.5, 0, smooth(1.2, 2.4, t)), 174 * (this.broke && t > .9 ? .94 - (t - .9) * .2 : 1)); this.lift(.7 * (1 - k * .4), dt, k); this.gl = 2 + 5 * smooth(.6, 1.5, t); } this.piece.rotation.y += dt * lerp(1.6, .45, smooth(1.4, 3, t)); if (this.broke && t > .8 && t < 1.5 && !this.o.it.pet) { this.piece.position.x = (Math.random() - .5) * .09 * (t - .8) * 4; if (!this.cr) { this.cr = 1; sfx('creak'); } }
    if (t > 1.5 && !this.fl2) { this.fl2 = 1; this.gr.visible = false; this.lifted = false; this.sg.visible = false; this.shake = this.broke ? .5 : .2; for (let i = 0; i < 220; i++) { const q = Math.random() * TAU, p = Math.random() * 2 - 1, v = 1.5 + Math.random() * 4, c = this.cols[i % this.cols.length], s = Math.sqrt(1 - p * p); this.sparks.add(0, 1, 0, Math.cos(q) * s * v, p * v + 1, Math.sin(q) * s * v, { life: .7 + Math.random() * 1.1, size: .09, c: this.broke ? [3, 2.4, 1.6] : [c.r * 5, c.g * 5, c.b * 5], grav: this.broke ? 9 : 1.5, drag: this.broke ? 0 : 1.6, floor: .04 }); } if (this.broke) { if (this.o.it.pet) { sfx('snap2'); sfx('steam'); } else { this.piece.visible = false; sfx('crack'); sfx('rubble'); } this.gl = 0; } else { this.piece.position.x = 0; sfx('done'); sfx('ring'); } }
    if (this.fl2) { this.gl = this.broke ? 0 : 1.6 + .5 * Math.sin(this.t * 2.2); if (!this.broke) { this.piece.position.y = .35 + .08 * Math.sin(this.t * 1.4); if (Math.random() < dt * 16) { const q = Math.random() * TAU, c = this.cols[Math.floor(Math.random() * this.cols.length)]; this.sparks.add(Math.cos(q) * 1.5, .1, Math.sin(q) * 1.5, -Math.sin(q) * .5, .7, Math.cos(q) * .5, { life: 1.6, size: .05, c: [c.r * 4, c.g * 4, c.b * 4] }); } } }
    if (t > 2.6 && !this.shown) { this.shown = 1; hum(0); stopLoops(); const c = this.sc, E = this.E; if (this.broke && this.o.it.pet) ui.reveal({ name: 'It did not hold', grade: 'Nothing is broken', text: 'It was more than the animal could bear. It is fine, but all its enchantments are gone.', buttons: [{ label: 'Pick it up', pri: 1, key: 'E', code: 'KeyE', fn: () => this.o.onDone({ q: this.q, broke: true, L: this.sc.herb?.L }) }] }); else if (this.broke) ui.reveal({ name: 'It broke', grade: 'The stones are whole', text: 'It was more than the piece could bear. You can pick up the stones and most of the metal.', buttons: [{ label: 'Pick them up', pri: 1, key: 'E', code: 'KeyE', fn: () => this.o.onDone({ q: this.q, broke: true, L: this.sc.herb?.L }) }] }); else { const it = this.o.it, w = E.gw ? null : weave(it, [...(it.en || []), { id: this.o.id, q: this.q, r: this.o.r }]); ui.reveal({ name: E.n, grade: qName(this.q), bars: [['Circle', c.circle], ['Sign', c.sign], ['Smoke', c.smoke], ['Note', c.note], ['Binding', c.bind], ['Plants', c.herb.q]], text: E.gw ? `The word stays in the silver. ${E.d}` : `${E.d} It works at ${Math.round(w.P[w.P.length - 1] * 100)}% on this ${it.pet ? 'animal' : 'piece'}.${this.o.risk ? ' It held, and everything on it is a fifth stronger.' : ''}`, buttons: [{ label: 'Take it with you', pri: 1, key: 'E', code: 'KeyE', fn: () => this.o.onDone({ q: this.q }) }] }); } }
  }
  dispose() { hum(0); input.lift = 0; super.dispose(); }
}
const SLABR = 5; void box; void look$craft_enchant;
return { Enchant };
})();
const { Enchant } = $craft_enchant;
// ---- foodfolk.js
const $foodfolk = (() => {
// The people who sell food: Posy Larkin on the market, Alban Grice and Gudrun Thwaite in the shop next to the tea house (grocery.js), Kester Doyle at the harbour.
// Also: what everybody in town likes to eat, who teaches you which recipe, and dishes as presents.













let G = null; const bind = g => { G = g; };
const pick = (...L) => L[S.day % L.length], mt = k => { const m = F$foodfolk.ck().mt ||= {}, was = m[k]; m[k] ||= S.day; return !was || was === S.day; };

// ---------- who they are ----------
Object.assign(CAST, {
  posy: { hs: 'braid', fx: { 'head-round': .5, 'cheek-volume-incr': .4, 'nose-point-up': .6, 'mouth-angles-up': .6, 'eye-scale-incr': .3 }, smile: .25, n: 'Posy Larkin', role: 'Vegetables and fruit', f: 1, skin: 1, hair: 0x7a4422, style: 'braid', age: .15, w: 1, out: 'dress', c1: 0x4e6a48, c2: 0x6a5a3a, c3: 0xeadfc4, hat: 'scarf', hatC: 0xb4503a, act: 'fold', h: .97, eye: 0x5a7a4a, pitch: 1.12 },
  alban: { hs: 'crop', fx: { 'head-oval': .5, 'cheek-bones-incr': .4, 'nose-volume-incr': .4, 'neck-scale-horiz-decr': .3, 'mouth-scale-horiz-decr': .3 }, n: 'Alban Grice', role: 'Grocer', skin: 0, hair: 0xb8b2a6, style: 'short', tash: 1, age: .8, w: .95, out: 'apron', c1: 0x3c4a52, c2: 0x34363a, c3: 0x56646c, apC: 0xcfc6b0, act: 'clasp', h: 1, eye: 0x4a6070, pitch: .96 },
  gudrun: { hs: 'bun', fx: { 'head-square': .4, 'cheek-volume-incr': .4, 'chin-width-incr': .5, 'nose-volume-incr': .3, 'mouth-scale-horiz-incr': .4 }, smile: .1, n: 'Gudrun Thwaite', role: 'Butcher and dairywoman', f: 1, skin: 0, hair: 0xc8a468, style: 'bun', age: .5, w: 1.12, out: 'apron', c1: 0x5a3432, c2: 0x3e3634, c3: 0x8c4038, apC: 0xdcd8ca, act: 'hips', h: 1.03, eye: 0x5a7a8a, pitch: .92 },
  kester: { hs: 'crop', fx: { 'head-square': .3, 'cheek-bones-incr': .5, 'nose-volume-incr': .3, 'eyebrows-angle-down': .4, 'mouth-angles-up': .3 }, smile: .12, n: 'Kester Doyle', role: 'Fisherman', skin: 2, hair: 0x2a1a12, style: 'wild', beard: 1, age: .35, w: 1.06, out: 'waist', c1: 0x2e4a5a, c2: 0x33373a, c3: 0xd8ceb6, hat: 'cap', hatC: 0x24303a, act: 'clasp', h: 1.02, eye: 0x4a3a26, pitch: .98 },
});
// behind the counters of their stalls (marks.js puts the stalls there)
Object.assign(NP, { posy: [-17.2, -14.34, Math.PI / 2], kester: [-14.34, 67.2, Math.PI] });
Object.assign(OUT, { posy: [6, 19], kester: [6, 19], alban: [7, 20], gudrun: [7, 20] });
Object.assign(KEEPS, { posy: 'Posy Larkin’s vegetable stall', kester: 'Kester Doyle’s fish stall', alban: 'Grice and Thwaite' });

Object.assign(FOLK, {
  posy: { bd: 38, at: 'Market Square, behind the vegetables', love: ['scarf', 'novel', 'g:emerald', 'k:Hair'], like: ['tea', 'sweets', 'candle', 'cake', 'm:cu'], hate: ['posy', 'pipe'],
    g: ['Oh, that’s beautiful! Wait, my hands are full of soil. Put it over there, where I can look at it.', 'For me? Thank you! That’s just what I needed today.', 'That’s sweet of you, thank you.', 'I grow these, you know. Well. Not these ones. But it’s nice that you thought of me.'],
    up: { 1: ['You always look at the leaves before you look at the carrot. Most people don’t know that you should do that.', 'I’m going to start putting something aside for you when I unload. Just say your name, even if there’s a queue.'], 2: ['I do the sums on the cart, on the way home. It’s two hours, and the horse knows the road. You’ve been good for the sums. So you pay what my cousins pay from now on.'], 3: ['My gran made this every autumn, when the pumpkins came in. She wrote it down for my mother, and my mother can’t cook, so it’s still clean.', 'Copy it, and I’ll have it back tomorrow. And tell me whether it tastes right, because I can’t remember any more. I was sixteen.'], 4: ['My grandfather sold his seed wheat in the Hunger Winter. He sold it for bread flour, for the whole lane. He knew what that meant. You can’t sow a field with nothing.', 'This was his hat. He wore it every summer that I can remember. I was going to keep it for whoever gets the farm going again, but then I thought that it should go to somebody I like.'] },
    perk: { 1: 'Puts the best of the cart aside for you', 2: 'Vegetables and fruit cost you a tenth less', 3: 'Gives you her grandmother’s recipe for pumpkin soup' } },
  alban: { bd: 71, at: 'Grice and Thwaite, on the market', love: ['ink', 'd:pocketwatch', 'g:sapphire', 'k:Clock'], like: ['tea', 'candle', 'm:ag', 'pipe', 'soap'], hate: ['wine', 'poor'],
    g: ['This is much more than I expected. I shall write down the date.', 'That’s well chosen. Thank you.', 'Very kind. Thank you.', 'Ah. Hm. I’ll find a place for it. In the back, perhaps.'],
    up: { 1: ['You count your change, and you do it without making a face. I like that in a customer.', 'I give a tenth off to people whose accounts are in order. Yours are. I’ve looked.'], 2: ['There’s flour, and there’s the flour that I bake with at home. It’s in the drawer at the bottom, with no label. From now on you’ll get yours from that one.'], 3: ['I was a ship’s clerk when I was young, and we had a cook from the far south. He could do more with ginger and a spoon of honey than other people can do with an ox.', 'It took me thirty years to get this right without him. Please don’t halve the ginger. Everybody wants to halve the ginger.'], 4: ['You’ve asked me about the scales. In the Hunger Winter I weighed out the flour for the whole city on them. Three ounces for each person, every day, for eleven weeks. People called me names in the queue. I didn’t blame them.', 'On the last day I was short. Eleven people got two ounces instead of three. I know all eleven of them. I’ve put a little extra in their bags ever since, and I’ve never told them why.', 'This is the three-ounce weight. I don’t want to put it back in the case. Would you take it?'] },
    perk: { 1: 'Flour, sugar and spices cost you a tenth less', 2: 'You get the good flour from the bottom drawer', 3: 'Gives you his recipe for gingerbread' } },
  gudrun: { bd: 12, at: 'Grice and Thwaite, on the market', love: ['wine', 'gloves', 'g:garnet', 'k:Blade'], like: ['tea', 'soap', 'm:fe', 'dog', 'scarf'], hate: ['cheese', 'sweets'],
    g: ['Well, look at that! That’s going on the shelf with my father’s cups.', 'You’ve got a good eye. Thank you.', 'Thanks. Put it down there, my hands are cold.', 'You’ve brought cheese to a dairy. I’m not angry, I’m just looking at you.'],
    up: { 1: ['Most people want the leanest piece. You ask what it’s for, and then you take the right one. So I’ll cut yours myself from now on, and not leave it to the boy.'], 2: ['We had twenty cows, up on the high pastures, my father and I. I knew every one of them. I still think that a butcher who doesn’t know the animal’s name should find other work.', 'Listen, you’ll pay the price that the farmers pay. It’s a tenth less. Don’t tell Alban, he’ll want to write it down.'], 3: ['This is what we ate up there, when the first snow had come and we couldn’t get down any more. Cabbage and mince and a lot of time.', 'My father said that you have to roll them like a letter that nobody else is supposed to read.'], 4: ['After my father died I had to bring the herd down. It was one of me and twenty of them, and there was already snow on the pass. The old one with the bell went first, and the rest of them just followed her. I was at the back, and I couldn’t see a thing. I only heard the bell.', 'That’s it. It’s been in a drawer for years, and a bell shouldn’t be in a drawer. Hang it up somewhere, so that somebody hears it.'] },
    perk: { 1: 'Cuts your meat herself, so it’s better', 2: 'Meat, milk and butter cost you a tenth less', 3: 'Gives you her recipe for cabbage rolls' } },
  kester: { bd: 55, at: 'The harbour, at the fish stall', love: ['pipe', 'd:compass', 'g:aquamarine', 'music'], like: ['tea', 'scarf', 'gloves', 'm:br', 'sweets'], hate: ['soap', 'candle'],
    g: ['Ha! That’s the best thing that anybody’s brought to this stall, and once somebody brought back a purse.', 'That’s good of you. I’ll take it out on the boat with me.', 'Cheers. That’s kind.', 'Soap. Is it that bad? It’s that bad, isn’t it.'],
    up: { 1: ['You’re the first one here who smells the fish before I’ve said anything. Come early, all right? I’ll keep the top box under the counter until eight.'], 2: ['She’s called the Merry Ada, my boat. After my mum. Mum says that she’s never been merry in her life and I should have asked. She does wave, though, when I go out.', 'Take a tenth off, from now on. If anybody asks, you’re my cousin.'], 3: ['I’ll tell you something that you can’t tell anybody. I don’t like fish. I never have. But crab’s not a fish, and what my mum does with a crab, well. I’ve written it down for you. She watched me do it, so it’s all in there.'], 4: ['You know that I go out alone. My brother used to be in the bow. That was seven years ago in October, and it was a flat calm. He went over for a net that wasn’t even worth it, and he laughed, and then he wasn’t there.', 'This is one of his floats. He carved a face into every one of them, so that we could tell which ones were ours. I’ve got four left on the net. I want this one to be somewhere dry.'] },
    perk: { 1: 'Keeps the top box for you: better fish', 2: 'Fish costs you a tenth less', 3: 'Gives you his mother’s recipe for crab cakes' } },
});
Object.assign(KEEPN, { posy: 'Grandfather Larkin’s straw hat', alban: 'The three-ounce weight', gudrun: 'The bell of the old lead cow', kester: 'A float with a face' });
Object.assign(prize9, { posy3: () => F$foodfolk.learn('pumpkinsoup', 'From Posy Larkin.'), alban3: () => F$foodfolk.learn('gingerbread', 'From Alban Grice.'), gudrun3: () => F$foodfolk.learn('cabbageroll', 'From Gudrun Thwaite.'), kester3: () => F$foodfolk.learn('crabcake', 'From Kester Doyle.') });
// What a friend does for you at the counter: [their price, how much better it is]
const DOES = { market: ['posy', 2, 1], grocer: ['alban', 1, 2], butcher: ['gudrun', 2, 1], harbour: ['kester', 2, 1], bakery: ['dorcas', 2, 3] };
F$foodfolk.hooks.friend = w => { const d = DOES[w]; return d ? [lvOf(d[0]) >= d[1] ? .9 : 1, lvOf(d[0]) >= d[2] ? .1 : 0] : [1, 0]; };

// ---------- talking to them ----------
const root = (k, t, o) => say(k, t, [...o, bye()]), sells = (k, t, w, note) => ({ t, note, fn: () => Kt.shop(w) });
Object.assign(TALK2, {
  posy() {
    const back = TALK2.posy; root('posy', mt('posy') ? 'Hello! Everything here was still in the ground last night. If you want to know whether something’s good, just pick it up. I don’t mind.' : pick('Morning! The carrots are very good today. It rained on Tuesday, and that’s all they ever want.', 'You’ve just missed the first cherries. No, I’m joking, there’s a box under the cloth.', 'I’ve been up since two. Ask me anything you like, but not anything hard.', 'If you see a horse eating my cabbages, he’s mine. He’s called Bishop, and he thinks that the stall is his breakfast.'),
      [sells('posy', 'See what’s on the stall', 'market', 'Vegetables, fruit and herbs. New every day'),
        topic('posy', 'Ask where it all comes from', 'From the farms beyond Hollin End. I go round with the cart in the evening and collect it, I sleep for four hours, and then I drive in. My cousins grow most of it. My gran and grandad had a farm out there too, the last one on the road. It’s empty now.', back),
        topic('posy', 'Ask how to tell when something is fresh', 'Bend it. A carrot has to snap, and a leek has to squeak. Tomatoes should smell of the plant, up here at the stalk. And if somebody has polished their apples, ask yourself why.', back)]);
  },
  alban() {
    const back = TALK2.alban; root('alban', mt('alban') ? 'Good day. Dry goods are on this side, and everything that has ever been alive is over there with Gudrun. Take your time. I only ask that nobody leans on the scales.' : pick('Good day. The tea came in this morning. I’ve only opened one of the chests, so it’s as fresh as tea can be.', 'Good day. You’ll find that the sugar has gone up by a farthing. I’m not happy about it either.', 'Ah, good. A customer who knows what they want. You do know what you want?', 'Good day. If you’re looking for lemons, you’ll have to ask on the ship. I had one crate, and the playhouse bought all of it.'),
      [sells('alban', 'See what’s in the drawers', 'grocer', 'Flour, sugar, spices, and cookbooks'),
        topic('alban', 'Ask about the old scales', 'They’re from the city granary. Brass and steel, and accurate to a grain of rice. I had them on loan for one winter, and nobody has ever asked for them back. I don’t use them any more. But I polish them on Sundays.', back),
        topic('alban', 'Ask why the two of them share a shop', 'Because the rent is high and she makes me laugh. I shouldn’t have said that so loudly. The line on the floor was my idea. On this side of it there’s no blood, and on that side of it there’s no cinnamon.', back)]);
  },
  gudrun() {
    const back = TALK2.gudrun; root('gudrun', mt('gudrun') ? 'Hello there. If you tell me what you’re cooking, I’ll tell you what you need. It’s quicker than pointing.' : pick('Hello. The milk’s from this morning, and it’s still a bit warm. Take some while you can.', 'There’s a good piece of shoulder today. It needs three hours, and then you can cut it with a spoon.', 'You again! Good. Everybody else has only bought two eggs today.', 'Mind the floor, I’ve just washed it. Alban walks round the wet part as if it was the sea.'),
      [sells('gudrun', 'See what she has', 'butcher', 'Meat, milk, butter and cheese'),
        topic('gudrun', 'Ask where the meat comes from', 'From four farms, and I go to all of them myself. I want to see how the animals live. It has to be quick at the end, and it has to be quiet, and I do that myself, too. Anybody who can’t look at that part shouldn’t be selling chops.', back),
        topic('gudrun', 'Ask about the cheese', 'The hard one’s been lying down there for fourteen months, and I turn it every Friday. The soft one’s from last week. If you’re cooking, take the hard one. If you’ve had a bad day, take the soft one and a spoon.', back)]);
  },
  kester() {
    const back = TALK2.kester; root('kester', mt('kester') ? 'Morning! Don’t mind the smell, you stop noticing it after a year or two. What can I get you?' : pick('Good catch last night. The herring were nearly jumping in by themselves.', 'There was fog out there this morning like wet wool. I found the harbour by the bell. But I’ve got cod, so I’m not complaining.', 'The crabs are lively today. Keep your sleeves out of the box.', 'If a gull comes, look it in the eye. They only steal from people who look away.'),
      [sells('kester', 'See what was in the nets', 'harbour', 'Fish, crabs and mussels'),
        topic('kester', 'Ask how he knows where the fish are', 'My dad told me to watch the birds, my grandad told me to watch the colour of the water, and Tobit told me that I should just ask him, because he can see them from up there. So I ask Tobit. I give him a herring for it.', back),
        topic('kester', 'Ask what to do with a mussel that stays shut', 'If it’s open before you cook it, knock on it. If it doesn’t shut, throw it away. If it’s shut after you’ve cooked it, throw it away. A mussel’s got two chances to be polite.', back)]);
  },
});

// ---------- what they like to eat ----------
// [the dish they love, another one, what they say when you ask]
const FAV = {
  josse: ['cheesetoast', 'onionsoup', 'Cheese on toast. I know, I know. But when you’ve been out in the wind since four in the morning, and there’s somebody at home who puts the pan on ... I still make it for two sometimes, and then I eat both.'],
  hesper: ['lemontart', 'risotto', 'Something with lemon. It has to be sharp, and it has to be exact. Most people put in too much sugar because they’re afraid.'],
  bram: ['pasty', 'beans', 'A pasty. You hold it by the crust, you eat the middle, and you throw the crust away because your hands are dirty. My wife says that I’ve never once thrown the crust away.'],
  corwin: ['beefstew', 'bangers', 'Beef stew, and there has to be enough for the next day. It’s always better on the next day. That’s the only thing that ever got better by being left on a stove.'],
  tamsin: ['lambrose', 'mintpea', 'Lamb with rosemary. We had it once a year, when all the cousins came, and there were nineteen of us at a table for eight. I still eat with my elbows in.'],
  perpetua: ['duckcherry', 'layercake', 'Duck, with cherries. My second husband proposed to me over a duck. He’d dropped the ring into the sauce, and he had to eat very quickly.'],
  ysolde: ['salmondill', 'pearblue', 'I like salmon. I like it plain, with some dill, and I like to eat it alone, with the door shut. I spend the whole day with people.'],
  gaunt: ['oysterice', 'beefwine', 'Oysters. One learns a lot about people by watching how they eat an oyster. I’ve called off sales because of it.'],
  voss: ['regentpie', 'chickensoup', 'At the palace? Everything arrives cold, because it has been carried down four corridors. If you want to do me a kindness, then bring me something hot.'],
  linnet: ['pancake', 'choccake', 'Pancakes! With the edges crispy. At home there are never enough, because there are so many of us, and Mum makes them one after the other and never gets one herself.'],
  agathe: ['chickensoup', 'vegsoup', 'Chicken soup. I give it to everybody in there, and then I’m too tired to cook any for myself. So I stand in the kitchen and eat it out of the ladle.'],
  wick: ['bangers', 'cinnabun', 'Sausages! Sausages and mash, and then more sausages. And a cinnamon bun, but only if somebody’s left one lying about. I didn’t mean that the way it sounded.'],
  nettie: ['seedcake', 'spicetea', 'Seed cake, love. Everybody thinks that it’s old-fashioned. It is old-fashioned, and so am I.'],
  leonie: ['cheesetoast', 'biscuits', 'Anything that I can eat with one hand. I turn the pages with the other one. There’s a bit of cheese in most of the novels, if you look.'],
  bettany: ['salad', 'pumpkinsoup', 'A salad that was still growing ten minutes ago. Oil, salt, and nothing else. When something’s that fresh, you don’t have to do anything to it.'],
  dorcas: ['onionsoup', 'pickles', 'Not bread! I’ve had enough of bread by six in the morning. Something with vinegar in it. Or Roz’s onion soup, I’d walk through snow for that, and I have.'],
  soraya: ['firepot', 'orangeduck', 'Something hot, so hot that your eyes water. On the ship we’ve got a pot for it that nobody’s ever washed. If you washed it, there’d be a mutiny.'],
  tobit: ['grillherring', 'fishstew', 'Herring from the grill, with the skin black. Kester brings me one when I’ve told him where they are. It’s an honest trade.'],
  odile: ['dresscrab', 'mussels', 'Crab. My husband used to crack them for me, because I needed my hands for the stones. I can do it myself now. It takes longer than you’d think.'],
  dilys: ['honeycake', 'jacket', 'A potato out of the fire. You have to wait until it’s nearly burnt, and then you’ve got to wait again until you can hold it. I never wait.'],
  florian: ['lemontart', 'mooncheese', 'I had a lemon tart in Sarn once, with little burnt peaks on top, and I’ve been unhappy with every tart since then. Isn’t that awful?'],
  marrow: ['eelmust', 'midnight', 'Eel. Smoked. You don’t need a fire for it, so nobody can see where you’re sitting.'],
  wren: ['cornfire', 'pasty', 'Corn! From the fire! You get it all over your face, and nobody’s allowed to say anything, because everybody else has it all over their face, too.'],
  roz: ['honeypud', 'roastchicken', 'Do you know that nobody’s ever asked me that? I cook all day. ... Roast chicken, that somebody else has made. It doesn’t even have to be good.'],
  barnaby: ['mushroom', 'capsteak', 'omelette', 'Oh, an omelette. It’s the only thing I can make, and it’s the only thing I burn. I start to read while the butter’s melting.'],
  philippa: ['cabbageroll', 'ricepud', 'Rice pudding with a skin on it. We’ve got a spoon in the museum that a queen ate rice pudding with. I think about that more often than about her crown.'],
  ottoline: ['choccake', 'cloudcake', 'Chocolate cake, darling, after the last curtain. Never before it. I once played a dying queen with a crumb on my chin, and they talked about nothing else.'],
  mina: ['cinnabun', 'gingerpear', 'My grandmother’s cinnamon buns. She rolled them on this counter. When I roll them, I put my hands where hers were. You can feel it in the wood.'],
  elias: ['beetsoup', 'glowsoup', 'I forget to eat. Then it’s three in the morning, and I’m standing there with a spoon and cold beetroot soup. It tastes best like that.'],
  cyprian: ['cheesetoast', 'saffronbun', 'Whatever stays warm in a coat pocket. It gets very cold up there when you leave the roof open.'],
  oona: ['applepie', 'cinnabun', 'Apple pie, and I use a fork. I’ve got white leather on the table all day long. You wouldn’t believe what one crumb of cinnamon can do.'],
  aske: ['porridge', 'chestsoup', 'Porridge. In the morning and in the evening. It doesn’t drip, it doesn’t crumble, and it can’t get into the files.'],
  osmund: ['bread', 'peasoup', 'Fresh bread, and somebody to share it with. That sounds like something a chaplain has to say. But it’s true, and there should be plenty of butter on it.'],
  sunniva: ['beefwine', 'beefstew', 'Meat. A lot of it, and slow. When you’ve been swinging a hammer all day you don’t want a salad. My brother once made me a salad. Once.'],
  philo: ['eggtoast', 'potgratin', 'Eggs! I boil them in the engine, in a sock. It works perfectly, apart from the sock.'],
  henrike: ['scones', 'spicetea', 'Scones, at four o’clock. Not at five past four.'],
  gerda: ['goosepie', 'chestsoup', 'Hunter’s pie. My mother made it when we’d brought a tree down, so that everybody could have some. The crust had a fir tree on it.'],
  wilm: ['venisonbil', 'wildeggs', 'Venison with bilberries. You find them in the same place, you know. As if somebody had thought about it.'],
  anselm: ['latkes', 'honeycarrot', 'Potato pancakes. My hands smell of glue the whole day, and then in the evening they smell of onions. It’s a good change.'],
  astrid: ['fishstew', 'samphcod', 'Fish stew. We’d put the pot in the mouth of the furnace in the morning, and by noon it was ready. Glassblowers never have to light a stove.'],
  dagny: ['rabbitmus', 'wildeggs', 'What I’ve shot myself. If it’s a bad day, that’s an egg.'],
  berit: ['peasoup', 'brothers', 'Pea soup on a Thursday. The whole village smells of it. If there’s one Thursday without pea soup, you can be sure that something’s wrong.'],
  hanne: ['porkplum', 'goathoney', 'Pork with plums, the way my aunt made it. It takes the whole afternoon, and you’re not allowed to open the oven. I always open the oven.'],
  sefa: ['berrytart', 'elderpunch', 'Berry tart. I eat half of the berries while I’m picking them, so it’s usually more of a tart than a berry tart.'],
  posy: ['pumpkinsoup', 'jam', 'Gran’s pumpkin soup. I’ve tried to make it. It’s always a good soup, but it’s never that one.'],
  alban: ['gingerbread', 'spicetea', 'Gingerbread that bites. It has to be hard on the first day and soft on the third. Patience is an ingredient, too.'],
  gudrun: ['cabbageroll', 'mooncheese', 'Vegetables. Everybody’s always surprised. I like cabbage, I like beans, and I like it when nobody asks me why.'],
  kester: ['crabcake', 'bangers', 'You mustn’t laugh. Sausages. I see enough fish.'],
};
FAV.barnaby = ['omelette', 'capsteak', FAV.barnaby[3]];
const low = r => DISH[r].n.charAt(0).toLowerCase() + DISH[r].n.slice(1);
kinds9.dish = {
  taste: (k, t) => t.x.q < .2 || DISH[t.x.r].s === 'none' ? 0 : FAV[k]?.slice(0, 2).includes(t.x.r) ? 3 : t.x.q >= .45 ? 2 : 1,
  word: (k, t) => FAV[k]?.slice(0, 2).includes(t.x.r) ? 'r:' + t.x.r : null, say: w => low(w.slice(2)), worth: t => DISH[t.x.r].v, name: t => DISH[t.x.r].n, plus: t => Math.max(0, (t.x.q - .4) * 13) + Math.min(5, Math.log2(1 + DISH[t.x.r].v / 12)),
  take: t => { const st = [F$foodfolk.home(), F$foodfolk.basket()].find(q => q.c.includes(t.x)); if (st) F$foodfolk.lose(st, t.x); },
  words: (k, t, s) => s === 3 ? pick('Is that ... How did you know? I haven’t had that in years!', 'I could smell it before you came round the corner. That’s my favourite. Thank you!', 'You made this? Sit down, sit down. No, you sit down, and I eat.') : s === 2 ? pick('That smells wonderful. Thank you, I haven’t had anything all day.', 'You cooked this yourself? For me? Thank you.', 'Then I don’t have to cook tonight. Thank you!') : s === 1 ? pick('That’s kind of you. I’ll have it later.', 'Thank you. It looks very ... filling.') : pick('What was it before? No, no. I’m sure that you meant well.', 'Oh. Thank you. I’ll just put it down over here.'),
  all: () => [...F$foodfolk.home().c, ...F$foodfolk.basket().c], empty: 'You haven’t got anything cooked with you.', cell: (x, fn) => K.cell(F$foodfolk.dpic(x.r), F$foodfolk.nameOf(x), Kt.GRADE(x.q), `${x.n} ${x.n > 1 ? 'portions' : 'portion'}`, fn), n: 'Dishes',
};

// ---------- recipes that people tell you ----------
const TELL = {
  bread: ['Ask how she makes her bread', ['The bread? That’s flour, water, salt, and your whole weight. Push it away from you, fold it, turn it, and go on until it pushes back.', 'And then leave it alone. That’s what the young ones can’t do. Put a cloth over it and go and do something else.']],
  honeycake: ['Ask about the cakes in her pocket', ['Honey cakes. They don’t go hard, not even after a week in a pocket. My gran took them up the mountain.', 'You’ve got to bake them until they’re a little too dark. Then they’re right.']],
  onionsoup: ['Ask how she makes the onion soup', ['The onion soup. My mum’s onion soup. All right, but only because it’s you. It’s onions, and it’s an hour. Everybody thinks that there’s a secret in it, and that’s the secret: it’s an hour.', 'They have to go brown, and I mean brown, like that beam up there. Then the stock, then the bread, and then the cheese, and then you put it under the fire and you don’t walk away.']],
  fishstew: ['Ask what’s in the fish stew', ['Saffron. That’s why it’s that colour, and that’s why it costs what it costs. Soraya brings me a little tin every other month.', 'Put the fish in last. Everybody puts it in first, and then they’ve got soup with threads in it.']],
  beans: ['Ask what the miners cook down there', ['Beans and bacon. You put the pan on the stove at the start of the shift, and when you’ve forgotten about it, it’s ready.', 'It’s kept this mine going for a hundred and twenty years. Don’t tell the owners, they think it was them.']],
  grillherring: ['Ask how he gets the herring so crisp', ['You have to have a very hot fire, and very little patience. A minute on this side, a minute on that side. Salt it before, not after.', 'And do it outside. I did it in the lamp room once. The ships could see me, but they could smell me first.']],
  hotchoc: ['Ask how she makes the chocolate', ['Slowly, with real cocoa, and a pinch of salt. People look at me when I say salt. Then they taste it, and then they look at me again.', 'It mustn’t boil. If it’s boiled, you’ve got brown milk.']],
  chickensoup: ['Ask what’s in the soup for the patients', ['A chicken, some carrots, an onion, and as much time as you’ve got. I don’t know why it helps. I’ve read everything that there is about it, and nobody knows.', 'But I’ve seen people sit up for it who hadn’t sat up in a week.']],
  lambrose: ['Ask about the lamb that her family makes', ['You make little cuts all over it, and you push the rosemary in, and the garlic. My cousins fight about how many cuts. It’s twenty.', 'Turn it often. If you stop turning it to argue with somebody, then it burns on one side. That happened every year.']],
  beetsoup: ['Ask what’s in the red pot', ['Beetroot. It grows down here if you give it a lamp. We’ve had it every second day for as long as I can remember.', 'You’ll want something sour in it, and something fat on top. Then it’s a feast. Without that, it’s a wet turnip.']],
  applepie: ['Ask about the pie', ['Sour apples. If the apples are sweet, then it’s jam in a coat. And the butter has to be cold, so do it early in the morning, or stand outside.', 'Put strips on top, not a lid. You want to see it bubble.']],
  porkplum: ['Ask what smells so good in her kitchen', ['Pork with plums. The plums go underneath, and they turn into the sauce by themselves. All that you have to do is keep the oven shut.', 'I’ll write it down for you. I’m writing “shut” in large letters.']],
  honeypud: ['Ask about the burnt pudding', ['You’ve noticed that I don’t put that one on the slate. It was my gran’s. She made it once a year, in her honour, whoever “she” was. Gran never said.', 'You burn the honey. On purpose. You take it off when you’re sure that you’ve ruined it, and not a second earlier. ... I’ve never given that to anybody.']],
};
ASKERS.push(w => {
  if (!w || !G) return []; const o = [], back = () => G.talkTo(w), on = F$foodfolk.cooks();
  if (on) for (const r in TELL) { const [k, l] = F$foodfolk.TELLS[r] || []; if (k !== w || F$foodfolk.knows(r) || lvOf(w) < l && FOLK[w]) continue; o.push({ t: TELL[r][0], note: 'A recipe', fn: () => chain(w, TELL[r][1], () => { F$foodfolk.learn(r, `From ${CAST[w].n}.`); G.save(); back(); }, 1) }); break; }
  if (on && FAV[w] && lvOf(w) > 0 && !(S.folk?.[w]?.know || []).includes('r:' + FAV[w][0])) o.push({ t: 'Ask about the best thing to eat', fn: () => { const f = fk(w); (f.know ||= []).push('r:' + FAV[w][0]); say(w, FAV[w][2], [{ t: 'Go on', fn: back }]); G.save(); } });
  if (w === 'dorcas') o.push({ t: 'Buy some bread', note: 'Still warm', fn: () => Kt.shop('bakery') });
  if (w === 'soraya' && lvOf(w) > 0) o.push({ t: 'Ask what there is to eat in the hold', note: 'Lemons, rice, spices', fn: () => Kt.shop('ship') });
  if (w === 'kester' && on && !S.ck.qo && !S.seen.bottle && !S.own.glass) o.push({ t: 'Ask whether you can gather something yourself', fn: () => chain(w, ['You can, and it doesn’t cost you a farthing. Go to the end of the quay, there’s a gate. It sticks, so give it a kick at the bottom.', 'Behind it is the shore. At low water you’ll find mussels on the stones, and crabs in the pools. Take the crabs from behind, or you’ll be sorry. And further up, where it’s only wet twice a day, there’s samphire growing.', 'There’s a board by the path that tells you when the water’s low. Don’t argue with it.'], () => { S.ck.qo = S.day; toast('The gate at the end of the quay is open to you now.', 'good', 6000); G.save(); back(); }, 1) });
  if (w === 'hanne') o.push({ t: 'Ask what people have brought in from the forest', note: 'Berries, mushrooms, game', fn: () => Kt.shop('village') });
  return o;
});
const SAYS = { FAV, TELL, XP: XP$foodfolk };
return { bind, FAV, SAYS };
})();
const Ff = $foodfolk;
// ---- glasstales.js
const $glasstales = (() => {
// The small stories of the glassworks, one after the other, with a few days between them. Somebody needs a thing that only glass can be.
// State: S.gl.ts = { n: the day when the next one may begin, done: { id: day }, cur: { id, k: part, a: asked already, w: wait until this day }, l: [[day, words for the morning]], ne: where Nele went, sea: what you wrote }














let G = null; const bind = g => { G = g; };
const st = () => { const t = (S.gl ||= {}).ts ||= {}; t.done ||= {}; t.l ||= []; return t; };
const has = d => S.glasses?.includes(d), cold = () => (S.up?.gcold || 0) > 0, cuts = p => cold() && S.gl.cp?.includes(p), wins = () => Wr.open?.(), all = () => [...glassIn(S.items), ...glassIn(S.stall || []), ...glassIn(S.shop || [])].filter(i => !i.heir), is = (d, q, f) => i => (Array.isArray(d) ? d.includes(i.design) : i.design === d) && i.q >= q - .004 && (!f || f(i)), lit = () => S.gl?.tl?.i >= 10, point = () => { cityTw().sp = (cityTw().sp || 0) + 1; };

// ---------- the stories ----------
// gate: when it can begin. hint: in the morning. p: the parts { ask, s: for the ledger, w: what they need, ok(item) or panes: n, say, pay: how much more than it's worth }. later: [days, words]
const T = {
  marble: { who: 'wick', gate: () => has('glstripe'), t: 'The best marble in town', hint: 'Pip Wick has been walking up and down the market since sunrise, with his eyes on the ground.', p: [{ ask: ['I’ve lost my best marble. It had a stripe in it that went all the way round, and I won it from a sailor. It was worth nine ordinary ones!', 'I’ve looked under the stalls, and in the fountain, and in the horse trough. That was cold.', 'You make glass now, don’t you? Could you make me one with a stripe? It doesn’t have to be the same. But it has to be good, because I’ve already told everybody that I found it again.'], s: 'Pip Wick has lost his best marble. He’d like one with a stripe.', w: 'A striped bead, judged 60 or better', ok: is('glstripe', .6), say: ['It’s got a hole in it! ... No, wait, that’s even better. Then I can wear it round my neck, and nobody can win it from me.', 'Here, that’s for you. I’ve saved it up. And if you ever lose something, you tell me, and I’ll look in the horse trough for you.'], pay: 1.5 }], later: [3, 'Pip Wick has won eleven marbles with a glass bead. The other children say that it isn’t fair, and he says that they should get a glassmaker, too.'] },
  tumbler: { who: 'ottoline', gate: () => has('gltumbler') && S.stat.glass >= 10, t: 'The end of the second act', hint: 'Ottoline Vane has sent you a note. “I need a glass. It doesn’t have to live long.”', p: [
    { ask: ['At the end of the second act I throw a glass against the wall. It’s the best moment in the whole play! Everybody holds their breath, and then it goes “dunk”, because it’s made of tin.', 'I can’t do it any longer. I need a real one. One for the first night, and then we’ll see.'], s: 'Ottoline Vane needs a tumbler that she can throw against the wall.', w: 'A tumbler', ok: is('gltumbler', 0), say: ['What a pretty thing. What a pity! Come on Friday and sit on the left. You’ll see it better from there.', 'No, not in the first row. Believe me.'], pay: 1.3, wait: 2, hint: 'Ottoline Vane was at your door before you were up. She has left the tumbler on the step. It isn’t broken.' },
    { ask: ['I threw it. I threw it with everything that I had! It hit the wall, and it came back, and it rolled across the whole stage to the prompter. He caught it, and he bowed. People are still talking about him.', 'You make them too well, that’s what it is. Could you make me a bad one? A really bad one. With thin places and thick places, so that it doesn’t hold together. I know that it’s hard to ask that of somebody like you.'], s: 'The tumbler didn’t break. Ottoline Vane needs one that’s really bad.', w: 'A tumbler, judged 55 or worse', ok: i => i.design === 'gltumbler' && i.q <= .554, say: ['Oh, that’s awful. It’s leaning to one side. It’s perfect!', 'A thousand pieces, that’s what I want to hear tonight. And if anybody asks who made it, I won’t say a word.'], pay: 6 }], later: [2, 'The new play at the theatre has everybody talking. At the end of the second act a glass breaks, and last night a lady in the third row screamed.'] },
  poison: { who: 'agathe', gate: () => has('glmed') && cold(), t: 'The wrong bottle', hint: 'Sister Agathe has sent you a note. “Nobody has come to any harm. But it could have ended differently. Could you come and see me?”', p: [{ ask: ['Last night I gave somebody the wrong bottle. It was dark, my candle had gone out, and they all feel the same. It was only cough syrup, and he slept very well. But next to it was the foxglove.', 'Three drops of that help a weak heart. A spoonful stops it. And I had my hand on it first.', 'I’d like to have a bottle that I can tell apart with my fingers. With grooves in it, or with ribs. Something that says, “Stop, not this one.”'], s: 'Sister Agathe needs a medicine bottle that she can recognise in the dark.', w: 'A medicine bottle with a cut pattern, judged 60 or better', ok: is('glmed', .6, i => i.cu), say: ['May I? ... Yes. I’ve got my eyes closed, and I know exactly which one this is. Thank you.', 'I’ll write to the other infirmaries about it. Every poison ought to be in a bottle like this one. Somebody should have thought of it a long time ago, and I mean myself.'], pay: 1.4 }], later: [6, 'Sister Agathe has had an answer from two other towns. They’d like to have bottles with grooves for their poisons, too.'] },
  dome: { who: 'dorcas', gate: () => has('gldome') || has('glcloche'), t: 'Only the cream', hint: 'Somebody saw a cat on the roof of the bakery this morning. She was very fat, and she was cleaning her whiskers.', p: [{ ask: ['She isn’t mine! She just lives here. And she eats the cream. Not the cake, only the cream. She licks it off, very neatly, and then I’m standing there with a cake that has a tongue mark on it.', 'I’ve tried it with a cloth, and with a lid, and with a bowl and a stone on top. She sits there and watches how I do it, and at night she does it the other way round.', 'I need something that’s heavy, and that people can look through, or they won’t buy the cake. Do you have anything like that?'], s: 'Dorcas Finch needs something to put over her cakes, because of the cat.', w: 'A glass dome or a garden bell, judged 60 or better', ok: is(['gldome', 'glcloche'], .6), say: ['Look at that, you can see every cherry! ... And now look at her. She’s put her paw on it, very politely. And now she’s looking at me.', 'Here, that’s for you, and take the cake with you. It’s yesterday’s. I’ve cut off the part with the tongue.'], pay: 1.2 }], later: [5, 'The cat at the bakery has learned how to lift a glass dome. She needs both paws for it. Dorcas Finch says that she’s earned it.'] },
  tea: { who: 'henrike', gate: () => has('glhour'), t: 'Four minutes', hint: 'You could hear Henrike Tack swear this morning, two streets away. It was about a cup of tea.', p: [{ ask: ['I’ve got sixty-one clocks in this shop, and I can’t make a decent cup of tea. I pour the water on, and then one of them needs me, and when I look up again, an hour has gone, and the spoon stands up by itself.', 'An alarm doesn’t help. There’s always something ringing in here. I don’t even hear it any more.', 'But an hourglass doesn’t make any noise. It’d just stand next to the cup, and when I look at it, I’d see it. I’ve never owned one. Don’t tell anybody at the guild.'], s: 'Henrike Tack needs an hourglass for her tea.', w: 'An hourglass, judged 65 or better', ok: is('glhour', .65), say: ['Four minutes and eleven seconds. ... No, leave it as it is! Then I’ll have to drink my tea eleven seconds stronger.', 'It’s strange. I’ve been looking at it for a while now, and I haven’t thought of a single thing that I’d want to improve.'], pay: 1.2 }], later: [4, 'Henrike Tack has put a sign on her door: “Back in four minutes.” The people in the street say that they’ve never seen her sit down before.'] },
  twelve: { who: 'perpetua', gate: () => S.q.f.pendant && has('glwine') && cuts('fan'), t: 'The twelfth glass', hint: 'Dame Perpetua Lisle has sent you a wooden box. There are eleven wine glasses in it, and room for twelve.', p: [{ ask: ['Twelve glasses, cut in Varno, with a row of fans all the way round. My second husband and I got them for our wedding. We used them every Sunday, and in twenty-six years we didn’t break a single one.', 'On the day after his funeral I washed them up myself. I wanted to do something with my hands. Well, now there are eleven. My eyes are poor, but I can still count.', 'I never have eleven guests, so nobody would notice. But I notice it, every time I open the cupboard. Could you make me the twelfth?'], s: 'Dame Perpetua Lisle is missing one glass out of twelve.', w: 'A wine glass cut with fans, judged 70 or better', ok: is('glwine', .7, i => i.cu?.p === 'fan'), say: ['Put it down between the others, and don’t tell me which one it is. ... No. No. ... This one. I can feel the edges, they’re still sharp. The others have had thirty years of fingers on them.', 'That’s all right, it’ll learn. I’m going to give a dinner on Sunday, for twelve. I have to think of eleven people that I like. It may take me until Saturday.'], pay: 1.5 }], later: [5, 'There was a dinner at Dame Perpetua Lisle’s house last night. People were still laughing in there after midnight. Nobody can remember when that last happened.'] },
  lightpanes: { who: 'tobit', gate: () => wins(), t: 'A whistle in the west wind', hint: 'There was a strange whistling over the harbour last night. It came from the lighthouse.', p: [{ ask: ['You’ve heard it too? That’s the paper. There are twenty-four panes round my light, and four of them are cracked, so I’ve glued paper over the cracks. When the wind comes from the west, the paper whistles.', 'I wrote to the harbour office about it in spring. They wrote back that they’d look into it. They can’t have looked very far, it’s only across the yard.', 'I don’t need anything fancy. They only have to let the light out and keep the rain from coming in.'], s: 'Tobit Gull needs four new panes for the lighthouse.', w: 'Four clear or green panes from the window room', panes: 4, h: ['clear', 'green'], say: () => ['I’ll put them in this evening, before I light it. Would you like to come up and hold them? No? Most people say no. It’s because of the stairs.', lit() ? 'And your light over there, on the chimney ... At first I was a bit cross about that, I’ll admit it. But it’s nice at night. There’s somebody to wave to now.' : 'If you’re awake tonight, look out of the window. I’ll cover the light for a moment, twice. That’s for you, and nobody else will know.'], sum: 460 }], later: [2, 'Tobit Gull says that he’s slept badly for two nights. It’s too quiet up there now.'] },
  washhouse: { who: 'nettie', gate: () => wins() && S.stat.glass >= 25, t: 'A roof for the washhouse', hint: 'Nettie Marsh has a jar standing on her barrow. It says “Roof” on it, and there’s nearly nothing in it.', p: [{ ask: ['You know the washhouse on the Commons. It hasn’t got a window. In winter we wash in the dark, and then we carry it all outside and find out what we’ve been washing.', 'Anselm’s people would put a frame into the roof for us, for nothing. But glass costs money, and we’ve only got what’s in the jar. It’s fourteen crowns, and a button.', 'It doesn’t matter what colour it is! We’d take whatever’s left over. Six pieces would be enough.'], s: 'The washhouse on the Commons needs six panes for its roof. The colour doesn’t matter.', w: 'Six panes of any colour from the window room', panes: 6, say: m => [m > 1 ? 'Six! And they aren’t all the same colour? Oh, that’s going to look lovely. Nobody on the Commons has got a window like that, not even the chapel!' : 'Six! And they all match! Oh, that’s going to look lovely. Nobody on the Commons has got a window like that, not even the chapel!', 'Here’s the jar. No, take it, please. I counted it three times.'], jar: 1, sum: 0 }], later: m => [3, m > 1 ? 'The washing on the Commons is hanging in coloured light. Nettie Marsh has to explain to everybody that the sheets are clean, and that they only look like that.' : 'The washhouse on the Commons has got a window in its roof. For the first time people can see what they’re washing, and some of them say that they’d rather not have known.'] },
  sea: { who: '', gate: () => S.stat.glass >= 12 && has('glbottle'), t: 'A bottle on the beach', hint: 'There was a strong east wind last night. Astrid Dorrit says that there’s always something on the shore after an east wind. You only have to go there at low water.' },
  nele: { who: 'nele', gate: () => wins() && works.taught?.() && S.stat.glass >= 40, t: 'A girl at the furnace', hint: 'There’s a girl standing in the glassworks. Astrid Dorrit says that she’s been there since six, and that she hasn’t blinked yet.' },
};
const ORDER = ['marble', 'sea', 'tumbler', 'dome', 'poison', 'lightpanes', 'tea', 'washhouse', 'twelve', 'nele'];
const cur = () => S.gl?.ts?.cur, part = () => T[cur().id].p?.[cur().k || 0], later = (n, w) => st().l.push([S.day + n, w]);

function morning(L) {
  if (!S.own.glass || !S.gl) return; const t = st(); for (const q of t.l.filter(q => q[0] <= S.day)) L.push(q[1]); t.l = t.l.filter(q => q[0] > S.day); if (t.ne) neleMorning(L); const c = t.cur;
  if (c) { if (c.w && S.day >= c.w) { c.w = 0; L.push(c.id === 'sea' ? 'The wind has turned to the east again. Perhaps there’s something on the shore, at low water.' : T[c.id].p[c.k - 1].hint); } return; }
  if (S.gl.lit && (S.stat.glass || 0) >= 6 && S.day >= (t.n ||= S.day + 2)) { const id = ORDER.find(k => !t.done[k] && T[k].gate()); if (id) { t.cur = { id, k: 0 }; L.push(T[id].hint); } }
}
function active() { const c = cur(); if (!c || c.w) return []; const q = T[c.id]; if (c.id === 'sea') return [{ id: 'gt', t: q.t, s: c.a ? 'Answer the letter from the bottle. You need a plain bottle that you’ve made yourself, and then you can throw it into the water on the beach below the glassworks.' : 'Look for something on the beach below the glassworks, at low water.', at: 'shore' }]; if (c.id === 'nele') return [{ id: 'gt', t: q.t, s: c.a ? 'Tell Nele where you think she should learn.' : 'Talk to the girl in the glassworks.', at: 'glassworks' }]; return [{ id: 'gt', t: q.t, s: c.a ? `${part().s} Needed: ${part().w[0].toLowerCase()}${part().w.slice(1)}.` : (c.k ? 'Talk to Ottoline Vane again.' : T[c.id].hint), at: q.who }]; }
function finish() { const t = st(), c = t.cur, q = T[c.id]; t.done[c.id] = S.day; t.cur = null; t.n = S.day + 3; if (q.later) later(...(typeof q.later === 'function' ? q.later(c.m || 1) : q.later)); gain$glasstales(XP$glasstales.favour); S.rep.renown += 2; sfx('quest'); changed('own'); G.save(); }

// ---------- what they say ----------
const fits = p => p.panes ? Object.keys(S.gl.pn || {}).filter(k => Wr.count(k) > 0 && (!p.h || p.h.includes(Wr.tone(k).h))) : all().filter(p.ok), enough = p => p.panes ? fits(p).reduce((a, k) => a + Wr.count(k), 0) >= p.panes : fits(p).length > 0;
function give(w, it) {
  const c = cur(), q = T[c.id], p = part(), m = p.panes ? c.m = fits(p).length : 1, L = typeof p.say === 'function' ? p.say(m) : p.say; let v = p.sum || 0; if (p.panes) { let n = p.panes; const K = fits(p); /* a bit of everything, if there are several colours */ while (n > 0) for (const k of K) if (n > 0 && Wr.count(k) > 0) { Wr.takePanes(k, 1); n--; } if (v) v = Math.round(v * (1 + .5 * rankAny())); } else { v = Math.max(20, Math.round(itemValue(it) * p.pay)); G.take(it); }
  const end = () => { if (v) { earn(v); sfx('coins', 5); toast(`${crowns(v)} for ${p.panes ? 'the panes' : itemName(it).toLowerCase()}.`, 'good', 5000); } warm$glasstales(w, 9); const h = homeOf(w); if (h) mood(h, 1); if (c.k + 1 < q.p.length) { c.k++; c.a = 0; c.w = S.day + (p.wait || 1); gain$glasstales(XP$glasstales.favour * .5); G.save(); } else finish(); };
  if (!p.jar) return chain(w, L, end); const jar = (t, k) => ({ t, fn: () => { end(); if (k) { earn(14); sfx('coin'); } else { mood('commons', 2); warm$glasstales(w, 6); } say(w, k ? 'Good. I’d have felt bad otherwise. You can keep the button as well.' : 'All of it? But then ... we could buy a stove for the winter with that. Well, a small one. Well, a stovepipe. Thank you!', [bye()]); } }); chain(w, L.slice(0, 1), () => say(w, L[1], [jar('Take the jar', 1), jar('Tell her to keep it', 0)]), 1);
}
ASKERS.push(w => {
  const c = cur(); if (!c || c.w || !w || T[c.id].who !== w || w === 'nele') return []; const p = part(), back = () => G.talkTo(w); if (!c.a) return [{ t: { marble: 'Ask what he’s looking for', tumbler: c.k ? 'Ask what happened to the glass' : 'Ask about the note', poison: 'Ask what happened', dome: 'Ask about the cat', tea: 'Ask about the tea', twelve: 'Ask about the box', lightpanes: 'Ask about the whistling', washhouse: 'Ask about the jar' }[c.id], note: 'New', fn: () => chain(w, p.ask, () => { c.a = 1; sfx('quest'); changed('own'); G.save(); back(); }, 1) }];
  const L = enough(p) ? fits(p) : []; return [{ t: L.length ? p.panes ? `Bring the ${p.panes === 4 ? 'four' : 'six'} panes` : L.length > 1 ? 'Show what you’ve made' : `Give ${itemName(L[0]).toLowerCase()}` : `Ask again what’s needed`, note: p.w, fn: () => !L.length ? say(w, p.ask[p.ask.length - 1], [{ t: 'Something else', fn: back }, bye()]) : p.panes || L.length === 1 ? give(w, L[0]) : G.choose('Which one?', [...L].sort((a, b) => itemValue(a) - itemValue(b)), it => give(w, it)) }];
});

// ---------- the letters in the bottle ----------
const LET = [
  () => ['The paper has been torn out of a school book, and it’s in very large letters.', '“To whoever finds this. My name is Signe, and I’m nine. I live on Sunnholm. That’s an island near Varno. There are fourteen people here, and I know all of them.', 'Is there somebody on the other side? What do you do all day? Please send the bottle back, because it belongs to my uncle.”'],
  a => [a === 'stones' ? '“You cut stones?! We’ve got a lot of stones. I’ve put one in for you. My uncle says that it’s only a pebble, but he says that about everything.' : a === 'glass' ? '“You make glass out of SAND? We’ve got sand here! I put some of it into the stove, but nothing happened, and now I’m not allowed near the stove.' : '“A town with a fountain and a cat on the roof? I’ve read it to everybody. We had to do it twice, because my grandfather was asleep the first time.', 'My uncle says that a bottle can’t do that, because of the current. But now he has to believe it. He’s looking for another bottle.', 'There’s a seal here who’s only got one eye. She comes when I sing. I haven’t given her a name yet. What would you call her?”'],
  (a, b) => [`“I’ve told her that her name is ${b} now. She went under the water and came up again, so I think that she agrees.`, 'This is the last letter for now. In winter the wind comes from the other side, and then the bottles only come back to me. I’ve tried it.', 'I’ve drawn you. I don’t know what you look like, so I gave you a hat. You’re the big one, and I’m standing next to you.', 'If you ever come to Sunnholm, you only have to ask for Signe. Everybody here knows me.”'],
];
const pickOne = (title, L) => P.sheet(title, '', () => [P.rows(...L.map(([n, sub, f]) => P.row(n, sub, null, btn('This one', () => { close(true); f(); }))))], { size: 'mid' });
function letter() {
  const t = st(), c = cur(), i = c.k || 0, A = t.sea ||= []; c.a = 1; const B = () => all().filter(is('glbottle', 0)).sort((x, y) => itemValue(x) - itemValue(y))[0], send = v => { const b = B(); if (!b) return toast('You need a plain bottle that you’ve made yourself.', 'bad', 5000); G.take(b); A[i] = v; c.k = i + 1; c.a = 0; c.w = S.day + 3; sfx('splash'); gain$glasstales(XP$glasstales.favour * .5); toast('You throw the bottle into the water, as far as you can. The tide is taking it out.', '', 6000); G.save(); };
  if (i === 2) return P.note('The third letter', LET[2](A[0], A[1]), () => { point(); finish(); toast('You’ve hung Signe’s picture up in the glassworks. And you have learned enough for one more skill point.', 'good', 9000); }, 'Keep the picture');
  P.note(i ? 'The second letter' : 'A letter from Sunnholm', LET[i](A[0]), () => B() ? pickOne(i ? 'What would you call her?' : 'What do you write back?', i ? [['Pearl', '', () => send('Pearl')], ['Captain', '', () => send('Captain')], ['Button', '', () => send('Button')]] : [['You cut stones', 'And you wear them on your nose while you do it, sometimes', () => send('stones')], ['You make glass out of sand', 'It’s true, even if nobody believes it', () => send('glass')], ['You live in a town', 'With a fountain, and a cat on the roof of the bakery', () => send('town')]]) : (toast('You need a plain bottle that you’ve made yourself. Then you can send an answer.', '', 7000), G.save()), B() ? 'Write back' : 'Keep the letter');
}
function picture() { // Signe's picture of you, in crayon
  const c = document.createElement('canvas'); c.width = 384; c.height = 288; const x = c.getContext('2d'); let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; x.fillStyle = '#efe6cf'; x.fillRect(0, 0, 384, 288); const cr = (col, w, pts) => { for (let k = 0; k < 3; k++) { x.strokeStyle = col; x.globalAlpha = .5; x.lineWidth = w * (.6 + r() * .5); x.lineCap = 'round'; x.beginPath(); pts.forEach(([a, b], i) => { const X = a + (r() - .5) * 3, Y = b + (r() - .5) * 3; i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.stroke(); } x.globalAlpha = 1; }, scrib = (col, x0, y0, w, h, st9 = 6) => { const P9 = []; for (let y = y0; y <= y0 + h; y += st9) P9.push([x0 + r() * 5, y], [x0 + w - r() * 5, y + st9 / 2]); cr(col, 5, P9); }, ring = (col, X, Y, R, w = 4) => cr(col, w, Array.from({ length: 15 }, (_, i) => [X + Math.cos(i / 14 * 6.28) * R, Y + Math.sin(i / 14 * 6.28) * R]));
  scrib('#3f78b8', 6, 206, 372, 74, 9); scrib('#5b9a4a', 30, 190, 210, 26, 6); ring('#e7b32c', 338, 42, 22, 8); scrib('#e7b32c', 324, 28, 28, 28, 5); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; cr('#e7b32c', 4, [[338 + Math.cos(a) * 30, 42 + Math.sin(a) * 30], [338 + Math.cos(a) * 46, 42 + Math.sin(a) * 46]]); }
  scrib('#b5483a', 44, 132, 60, 56, 7); cr('#5a3a24', 6, [[36, 134], [74, 98], [112, 134]]); cr('#5a3a24', 4, [[66, 188], [66, 160], [82, 160], [82, 188]]);
  const man = (X, Y, h, coat) => { ring('#6a4a34', X, Y - h * .80, h * .14, 3.4); scrib(coat, X - h * .15, Y - h * .64, h * .30, h * .36, 6); cr('#4a3a30', 4, [[X - h * .08, Y - h * .28], [X - h * .10, Y]]); cr('#4a3a30', 4, [[X + h * .08, Y - h * .28], [X + h * .10, Y]]); cr(coat, 4, [[X - h * .15, Y - h * .58], [X - h * .34, Y - h * .40]]); cr(coat, 4, [[X + h * .15, Y - h * .58], [X + h * .34, Y - h * .42]]); cr('#7a2a2a', 3, [[X - h * .05, Y - h * .77], [X, Y - h * .74], [X + h * .05, Y - h * .77]]); }; man(152, 196, 104, '#3a5a8a'); scrib('#2e2622', 130, 74, 46, 22, 5); cr('#2e2622', 6, [[118, 100], [188, 100]]); man(212, 196, 62, '#c2574a'); cr('#c8942c', 4, [[204, 144], [198, 160]]); cr('#c8942c', 4, [[220, 144], [226, 160]]);
  ring('#5a5f66', 300, 214, 17, 4); scrib('#5a5f66', 288, 202, 26, 24, 5); x.fillStyle = '#222'; x.beginPath(); x.arc(305, 210, 3, 0, 7); x.fill(); cr('#5a5f66', 3, [[286, 220], [270, 216]]); cr('#5a5f66', 3, [[314, 220], [330, 216]]); x.fillStyle = '#3b3f78'; x.font = '22px "Segoe Print", "Comic Sans MS", cursive'; x.fillText('YOU AND ME', 148, 30); return c;
}
works.post = I => { // the bottle in the sand, only when the water is low
  const c = cur(), sea = c?.id === 'sea' && !c.w, on = sea && !c.a && isLow(S.hour), k9 = on ? 1 : sea && c.a ? 2 : 0; if (I.po9 === k9) return; I.po9 = k9; I.unspot('post'); I.poG ||= (() => { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0x4f8f62, roughness: .07, transparent: true, opacity: .62, envMapIntensity: 1.6, side: THREE.DoubleSide }), b = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.040, 0], [.045, .02], [.045, .15], [.032, .19], [.015, .215], [.014, .27], [.018, .275], [.018, .285], [.013, .285]].map(([a, q]) => new THREE.Vector2(a, q)), 24), m), k = new THREE.Mesh(new THREE.CylinderGeometry(.013, .012, .035, 12), new THREE.MeshStandardMaterial({ color: 0x9a7448, roughness: .95 })), p = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, .13, 14), new THREE.MeshStandardMaterial({ color: 0xe6dcc0, roughness: .9 })); k.position.y = .285; p.position.y = .085; g.add(b, k, p); g.rotation.set(PI / 2 - .24, .9, 0); g.traverse(o => { o.castShadow = true; }); I.scene.add(g); return g; })(); let z = 0; const x = WORKS$glasstales.x - 9; while (z < 70 && land(x, z) > -.12) z += .4; I.poG.position.set(x, land(x, z) + .035, z); I.poG.visible = on; if (on) I.spot('post', x, land(x, z) + .25, z, 2.8, 'Pick up the bottle'); if (k9 === 2) { while (z > 0 && land(x, z) < .55) z -= .4; I.spot('post', x, land(x, z) + 1.1, z, 3.2, 'Answer Signe’s letter'); }
};
works.tale8 = I => { // her picture, on the wall of the hall
  if (I.eb9 || !st().done.sea) return; I.eb9 = 1; const a = 61 * PI / 180, R = 6.90, t = new THREE.CanvasTexture(picture()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(.46, .345, 10, 6), new THREE.MeshStandardMaterial({ map: t, color: 0xb4aa96, roughness: .95, side: THREE.DoubleSide })), g = m.geometry.attributes.position; for (let i = 0; i < g.count; i++) { const x = g.getX(i), y = g.getY(i); g.setZ(i, .012 * Math.pow(Math.abs(x) / .23, 3) * (y < 0 ? 1.6 : .5) + .004 * Math.sin(x * 14)); } m.geometry.computeVertexNormals(); m.position.set(Math.cos(a) * R, 1.62, Math.sin(a) * R); m.rotation.y = -a - PI / 2; m.receiveShadow = true; I.scene.add(m); for (const s of [-1, 1]) { const n = new THREE.Mesh(new THREE.SphereGeometry(.008, 10, 8), new THREE.MeshStandardMaterial({ color: 0x7a6a4a, metalness: .8, roughness: .4 })); n.position.set(s * .205, .152, .012); m.add(n); }
};

// ---------- Nele ----------
const NE = { ludo: 'She’s staying with Ludo Pym', astrid: 'Three days a week she’s with Astrid Dorrit', varno: 'She’s in Varno' };
works.nele = () => { const c = cur(), t = S.gl?.ts; return S.hour >= 7 && S.hour < 18.5 && (c?.id === 'nele' || t?.ne === 'astrid' && S.day % 3 !== 2); };
function neleMorning(L) { const t = st(), d = S.day - t.nd; if (t.ne === 'ludo' && d > 0 && d % 4 === 0) { Wr.addPanes('g', 3, .75); L.push('Nele has cut three panes for you and put them into the rack in the window room. There’s a note with them: “Only one was broken, and that was Mr Pym.”'); } if (t.ne === 'astrid' && d > 0 && d % 4 === 0 && works.gather9) { works.gather9(); L.push('Nele was on the shore before breakfast. There’s fresh sand, kelp and shell in the glassworks.'); } if (t.ne === 'varno' && d >= 9 && !t.nl) { t.nl = 1; const had = S.gl.cp?.includes('varno') || !S.gl.cp; if (had) point(); else S.gl.cp.push('varno'); L.push(`There’s a letter from Nele, from Varno. “They laughed at my hands on the first day. On the third day they didn’t laugh any more. I’ve drawn for you how they do it here. Please tell Mr Pym that I eat enough.” ${had ? 'You’ve learned enough from her drawings for one more skill point.' : 'Now you know how to cut the pattern from Varno.'}`); } }
TALK2.nele = () => {
  const back = TALK2.nele, c = cur(), t = st(); if (c?.id === 'nele' && !c.a) return chain('nele', ['Don’t mind me, I’m only looking. I’m Nele. I’m learning with Mr Pym, he’s a glazier. I cut glass, and I carry glass, and I sweep up glass. But I’ve never seen where it comes from!', 'It’s like honey. It’s like honey that’s angry. And then she just breathes into it, and it turns into a jug. How long does it take until you can do that?', 'Mr Pym is good to me, and I don’t want to run away from him. But I can’t think of anything else now. My mother says I should stay where I am. And there’s a school in Varno that takes girls, Ivar Holm told me about it. What would you do?'], () => { c.a = 1; G.save(); choose(); }, 1);
  if (c?.id === 'nele') return choose(); say('nele', t.ne === 'astrid' ? 'Look at my arm! That’s from carrying the pipe. It’s twice as thick as the other one.' : 'Good morning! I’m only looking.', [topic('nele', 'Ask what she’s learning', 'I’m allowed to blow bubbles. Only bubbles, for three weeks now. Astrid says that when I can make ten that are all the same, I can put a bottom on one. I’m at seven.', back), topic('nele', 'Ask about Ludo Pym', 'I’m with him on the other days. He’s told everybody that he sent me here himself, and that it was his idea. I haven’t said anything.', back), bye()]);
};
function choose() { const go = (k, L) => ({ t: { ludo: 'Stay with Ludo Pym, and finish what you’ve begun', astrid: 'Learn both: three days a week here, with Astrid', varno: 'Go to Varno. The school won’t wait' }[k], fn: () => chain('nele', L, () => { const t = st(); t.ne = k; t.nd = S.day; warm$glasstales('ludo', k === 'varno' ? 2 : 8); warm$glasstales('astrid', k === 'astrid' ? 8 : 2); point(); finish(); toast(`${NE[k]}. You have learned enough for one more skill point.`, 'good', 7000); }) }); say('nele', 'I can’t ask Mr Pym, because he’d say what’s good for me and not what he thinks. And I can’t ask my mother. So I’m asking you. What should I do?', [go('ludo', ['Finish it first. ... Yes. He’s taught me everything that I know, and I only know half of it so far.', 'But I can come and look, can’t I? On Sundays? And I’ll cut you some panes for it. Good ones!']), go('astrid', ['Both? Is that allowed? I thought that you have to decide on one thing.', 'I’ll ask Mr Pym today. If he says no, I’ll cry. I won’t, really. But he doesn’t know that.']), go('varno', ['Just like that? ... There’s a ship on Thursday. I’ve known that for two weeks. I didn’t tell anybody.', 'I’ll write to you. And I’ll tell Mr Pym myself, today, before somebody else does it. He’ll say that he’s got something in his eye.']), { t: 'Think about it', bye: 1, fn: () => G.close() }]); }

works.use8 = id => { if (id !== 'post') return false; letter(); return true; };
return { bind, st, ORDER, morning, active, picture };
})();
const Tales9 = $glasstales;
// ---- tree.js
const $tree = (() => {
// The skill tree as you see it: a wheel with all the branches, and a close look at one of them at a time. The rules are in skills.js.





let G = null; const bind = g => { G = g; };

// ---------- small pictures, drawn with lines, 24 by 24 ----------
const ICON = {
  cask: 'M6.500 3.500h11c1.800 5.500 1.800 11.500 0 17h-11c-1.800-5.500-1.800-11.500 0-17zM5.500 8.500h13M5.500 15.500h13M12 11.500v1', mug: 'M5 7h11v13H5zM16 10h2.500a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H16M5 7c-1.500-2 .5-4 2.200-3.200C8.500 2 11.500 2 12.800 3.500 15 2.800 17 4.800 16 7M8.700 10.500v6M12.300 10.500v6', still: 'M4 20h10M5 20c-2-5 0-8.500 2.500-9.500L8 7.500C7 5.500 11 5.500 10 7.500l.5 3c2.500 1 4.500 4.500 2.500 9.500M10 5.500c4-1.500 8 .5 8 5v4M16 17.500c0 1.300.9 2.200 2 2.200s2-.9 2-2.200-2-3-2-3-2 1.700-2 3', hop: 'M12 21c-4.500-2-6.500-5.500-5.500-9.500C8 10 10 9.500 12 11c2-1.500 4-1 5.500.5 1 4-1 7.500-5.500 9.500zM8 12.500c.5 3 2 4.500 4 5 2-.5 3.500-2 4-5M12 11V7M12 7c-2-3-5-3-7-2 1 2.500 4 4 7 2zM12 7c2-3 5-3 7-2-1 2.500-4 4-7 2z', bubble9: 'M9 15.500a4 4 0 1 0 0-8 4 4 0 0 0 0 8M17 9a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5M16.500 19.500a3 3 0 1 0 0-6 3 3 0 0 0 0 6M8 19.500v.1',
  pan: 'M3 10.500h12.500v2.500a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4zM15.500 11.500H22M6 7.500c-.8-1 .8-1.800 0-3M10 7.500c-.8-1 .8-1.800 0-3', spoon: 'M12 11v10M12 3c-2 0-3.200 2-3.200 4.200S10.300 11 12 11s3.200-1.600 3.200-3.800S14 3 12 3', bowl: 'M3 11h18a9 9 0 0 1-6 8.500H9A9 9 0 0 1 3 11zM9 8c-.8-1 .8-2 0-3.500M14.500 8c-.8-1 .8-2 0-3.500', basket: 'M3 10h18l-2.500 10h-13zM7 10c0-7.500 10-7.500 10 0M9.500 13v4M14.500 13v4', tray9: 'M2.500 18h19M5 18a7 7 0 0 1 14 0M12 11V9.500M12 9.500a1.200 1.200 0 1 0 0-2.400 1.200 1.200 0 0 0 0 2.400', cake: 'M4 20h16v-6H4zM4 14c0-2.500 1.500-3.500 4-3.500h8c2.500 0 4 1 4 3.500M4 16.500c2 1.500 3.500 0 5.300 0s3.200 1.500 5.300 0 3.500 1 5.400 0M12 10.500V7M12 4.500v.1',
  wheat: 'M12 21V8M12 8c-1.800-1.500-1.800-3.500 0-5.500 1.800 2 1.800 4 0 5.500M12 12c-2.500 0-4-1.200-4.500-3.500 2.500 0 4 1.200 4.500 3.500M12 12c2.500 0 4-1.200 4.500-3.500-2.500 0-4 1.200-4.500 3.500M12 16c-2.500 0-4-1.200-4.500-3.500 2.500 0 4 1.200 4.500 3.500M12 16c2.500 0 4-1.200 4.500-3.500-2.500 0-4 1.200-4.500 3.500', egg: 'M12 3.500c-3.500 0-6 5.500-6 9.500a6 6 0 0 0 12 0c0-4-2.500-9.500-6-9.500', cow: 'M7.500 8.500C4.500 9 3 7.500 2.500 5.500c2 0 3.500.5 5 1.500h9c1.500-1 3-1.500 5-1.500-.5 2-2 3.500-5 3M7.500 8.500L8.500 15h7l1-6.500M8.500 15a3.500 3.500 0 1 0 7 0M10 11v.1M14 11v.1M10.800 17v.1M13.200 17v.1', cheese: 'M3 12L16 5c3 .5 5 3 5 7zM3 12v7h18v-7M8 15.500v.1M13.500 16.500v.1M17 14.500v.1', pumpkin: 'M12 7.500c-6-2-9 1.500-9 6s3 7.500 9 6c6 1.500 9-1.500 9-6s-3-8-9-6M12 7.500c-3.500 3-3.500 9 0 12M12 7.500c3.500 3 3.500 9 0 12M12 7.500c0-2 .5-3.500 2.500-4.500',
  tree: 'M12 21.500v-5M12 2.500L6.500 9h3L5 15.500h14L14.500 9h3zM9 21.500h6', saw: 'M2.500 9l13-4.500v6L2.500 13zM4 13.500l1.200 1.600L6.500 13l1.300 1.500L9 12.500l1.300 1.400L11.500 12M15.500 5h5c1.500 0 1.500 5.500 0 5.500h-5M18 7.200h1.500', plane: 'M2.500 14.500h19v3.500h-19zM6 14.500l2.500-5h3l-1 5M14.500 14.500c0-3 1-4.500 3-4.500s2 2 1.500 4.500', axe: 'M6 21.500L15 6.500M12.500 4.500L18 8M12 5.500c1-2.500 5-3.500 8.500-1.500-1.200 1.800-1.500 3.800-1 6-2.200-1.300-4.500-2-6.500-1.300', logs: 'M7.500 13.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 1 0 0-7M16.500 13.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 1 0 0-7M12 5.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 1 0 0-7M7.500 16.200v1.600M16.500 16.200v1.600M12 8.200v1.600', joint: 'M3 7h10v3.500h-4v4h4V18H3zM21 7h-5.500v3.500h-3M21 18h-5.500v-3.500h-3M21 7v11', chair: 'M7 2.500v19M7 12.500h10v9M7 4h6.500v5H7M17 12.500V9',
  watch: 'M12 7a7 7 0 1 1 0 14 7 7 0 1 1 0-14zM10.6 7V4.8h2.8V7M12 4.8a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 1 1 0 3.4M12 10v4l2.8 1.8',
  cog: 'M12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7M10.600 2h2.800l.5 2.600 2 .8 2.200-1.500 2 2-1.500 2.200.8 2 2.600.5v2.800l-2.600.5-.8 2 1.500 2.200-2 2-2.200-1.500-2 .8-.5 2.600h-2.800l-.5-2.600-2-.8-2.200 1.500-2-2 1.500-2.200-.8-2L2 13.400v-2.800l2.600-.5.8-2-1.500-2.200 2-2 2.200 1.500 2-.8z', punch: 'M5 3.500h10.500L19 7v13.500H5zM8.500 8.500v.1M12 8.500v.1M8.500 12v.1M15.500 12v.1M12 15.500v.1M15.500 15.500v.1M8.500 15.500v.1', oil: 'M3 19.500h11V12H3zM6 12V9h5v3M14 14l6-7 1.500 1.300-7.500 9M8.500 9V6M6.500 6h4', valve: 'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14M12 10.500a1.500 1.500 0 1 0 0 3 1.500 1.500 0 0 0 0-3M12 5v5.500M12 13.500V19M5 12h5.500M13.500 12H19', steam: 'M4 20.500h16M6 20.500v-5h12v5M8 12.500c-1.500-1.500 1.500-2.500 0-4.500M12 12.500c-1.500-1.500 1.500-2.500 0-4.500s1.500-2.500 0-4.500M16 12.500c-1.500-1.500 1.500-2.500 0-4.500', tray: 'M2.500 15h19L19 19.500H5zM8 8.200a2.700 2.700 0 1 0 .1 0M16 8.200a2.700 2.700 0 1 0 .1 0',
  sword: 'M20.500 3.500l-1 4L9.500 17.500l-3-3L16.500 4.500zM4.500 12.500l7 7M7.500 16.500L3.500 20.500', anvil: 'M3 7h16.500c0 3-2.500 5-6 5.500v3l3.500 3.500H7l3.500-3.500v-3C6 12 4 10 3 7z',
  claw: 'M6 21c-.5-4 0-7 2-9.500C5.500 9 6.500 4.500 11 2.500c-1 2.500-.5 4 .8 5.200C13 5.500 15.500 4 18.500 4.500c1 4-1 7.500-4.500 8.500-1.500 2-2 4.500-1.500 8M9.500 15.500l3 1', pick: 'M3.5 9C8 3.5 16 3.5 20.5 9M12 5v16', hill: 'M2.5 18l4.5-7 3.5 3L15 6l6.5 12zM6 18l2-3 2 3M14 18l2-4 2.5 4', eye: 'M2 12c4-6.5 16-6.5 20 0-4 6.5-16 6.5-20 0zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6', pulse: 'M2.5 12.5h4l2-6 4 12 3-9 1.5 3h4.5', spark: 'M12 3l1.9 7.1L21 12l-7.1 1.9L12 21l-1.9-7.1L3 12l7.1-1.9zM19 3.5v3M17.5 5h3',
  hand: 'M8 13V6.3a1.35 1.35 0 0 1 2.7 0V11V4.7a1.35 1.35 0 0 1 2.7 0V11V5.6a1.35 1.35 0 0 1 2.7 0V12V8.2a1.35 1.35 0 0 1 2.7 0v6.3c0 3.7-2.6 6.2-5.9 6.2-3.2 0-4.7-1.4-6.1-3.9L4.5 13.5c-.6-1.5 1.2-2.3 2.1-1.2z', wind: 'M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7', nugget: 'M4.5 14.5l2-6 5-3.5 6 2.5 2 6.5-4 5H8zM9 11l3.5-1.5 3 2M9 15.5l3 1', gem: 'M6.5 5h11L22 10.5 12 20.5 2 10.5zM2 10.5h20M8.5 10.5L12 20.5l3.5-10M8.5 10.5L10.5 5M15.5 10.5L13.5 5',
  layers: 'M12 4l9 4.5-9 4.5-9-4.5zM3 12.5L12 17l9-4.5M3 16.5L12 21l9-4.5', twins: 'M3.5 7h6l2 3-5 6.5-5-6.5zM14.5 7h6l2 3-5 6.5-5-6.5zM1.5 10h10M12.5 10h10', drop: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11zM9 14.5a3 3 0 0 0 3 3', cart: 'M3 7.5h18l-2.5 8.5h-13zM8.5 19.5a1.5 1.5 0 1 0 0-.1M15.5 19.5a1.5 1.5 0 1 0 0-.1M7 7.5L9 5l2.5 2.5L14 4.5l3 3', target: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 8.7a3.3 3.3 0 1 0 0 6.6 3.3 3.3 0 0 0 0-6.6M12 1.8v4.4M12 17.8v4.4M1.8 12h4.4M17.8 12h4.4', who: 'M12 2.8l8 4.7v9L12 21.2l-8-4.7v-9zM9.3 9.8a2.7 2.7 0 1 1 3.7 2.5c-.8.4-1 .9-1 1.9M12 16.9v.2', crown: 'M3 8l4.5 4.5L12 5l4.5 7.5L21 8l-2 10.5H5zM5 15.5h14',
  boot: 'M8 3v9.5l-2 4V20h14v-2c0-2.3-2-2.7-5-3.8L14 3zM6 17h14', leaf: 'M5 19C4 9 10 4 20 4c0 10-5 16-13 14M5 21c1-6 4-9 9-11.5', fork: 'M7 3v6a3 3 0 0 0 3 3h4a3 3 0 0 0 3-3V3M12 3v18', seed: 'M12 21c-4-1.5-6-4.5-6-8.5C6 8 9 4.5 12 3c3 1.5 6 5 6 9.5 0 4-2 7-6 8.5zM12 8v8M9.5 11l2.5 2 2.5-2', bee: 'M12 9c-3 0-4.5 2-4.5 5s2 6 4.5 6 4.5-3 4.5-6-1.5-5-4.5-5zM7.8 13h8.4M8 16.5h8M10 9c-1-4-6-5-7.5-2.5S5 11.5 9 11M14 9c1-4 6-5 7.5-2.5S19 11.5 15 11M10.5 6L9.5 3.5M13.5 6l1-2.5', cup: 'M5 9.5h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 11h1.8a2.2 2.2 0 0 1 0 5H15.6M8 3.5c-1 1.2 1 2 0 3.5M12.5 3.5c-1 1.2 1 2 0 3.5', glow: 'M4 12c0-4.5 3.5-7.5 8-7.5s8 3 8 7.5zM10 12v5.5a2 2 0 0 0 4 0V12M9 8.5v.1M13 7.2v.1M15.8 9.6v.1M4 18.5l1.5-1M20 18.5l-1.5-1', bloom: 'M12 9.7a2.3 2.3 0 1 0 0 4.6 2.3 2.3 0 0 0 0-4.6M12 9.7c-3-2-2.6-6 0-6.4 2.6.4 3 4.4 0 6.4M14.2 11.3c1-3.500 5-4.200 6.100-1.800.4 2.600-3.100 4.400-6.100 1.800M13.400 13.900c3.500-.2 5.500 3.300 3.700 5.200-2.300 1.300-4.900-1.800-3.700-5.200M10.600 13.900c1.200 3.400-1.400 6.500-3.700 5.200-1.800-1.900.2-5.400 3.700-5.200M9.800 11.300c-3 2.600-6.500.8-6.100-1.800 1.100-2.400 5.100-1.700 6.100 1.800', bell: 'M5 17c2-2 2-4 2-7a5 5 0 0 1 10 0c0 3 0 5 2 7zM10 20a2 2 0 0 0 4 0M12 5V3', wave: 'M2 12c2-5 4-5 6 0s4 5 6 0 4-5 6 0M2 17.500c2-2.500 4-2.500 6 0s4 2.500 6 0 4-2.500 6 0', sigil: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 3l7.800 13.500H4.200zM12 9.500a2.700 2.700 0 1 0 0 5.400 2.700 2.700 0 0 0 0-5.400', coin: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10M12 9.5v5', map: 'M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14', chest: 'M4 11V9.5A4.5 4.5 0 0 1 8.5 5h7A4.5 4.5 0 0 1 20 9.5V11M4 11h16v8H4zM12 9.5v4.5', lift: 'M6 21V8l6-4.5L18 8v13zM12 18.5v-7M9 14l3-3 3 3', geode: 'M12 3.8a8.2 8.2 0 1 0 0 16.4 8.2 8.2 0 0 0 0-16.4M7.5 12l2-3.5L12 10l2.5-3 2 5-2 4.5-2.5-1-2.5 1.5z', bomb: 'M11 8.5a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4M14 9l2-3.5c1-1.7 3-1.2 3 .5M21 3.5l-1 1M22 7.5h-1.5M18 3l.3 1.3', candle: 'M9 11h6v9.5H9zM12 11V9M12 2.8c2.3 2.7 2.3 5 0 6.2-2.3-1.2-2.3-3.5 0-6.2M6 20.5h12', scroll: 'M7 4h11a2 2 0 0 1 2 2v2h-3.5M7 4a2 2 0 0 0-2 2v11a3 3 0 0 0 3 3h8.5V6A2 2 0 0 1 18.5 4M8.5 9h5M8.5 12h5M8.5 15h3', wall: 'M3 5h18v14H3zM3 9.7h18M3 14.3h18M9 5v4.7M15 5v4.7M6 9.7v4.6M12 9.7v4.6M18 9.7v4.6M9 14.3V19M15 14.3V19',
  stairs: 'M3 5h4.5v4.5H12V14h4.5v4.5H21M14 6.5h6M17.5 4L20 6.5 17.5 9', key: 'M7.5 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M11.5 12H21M17.5 12v3.5M20.5 12v2.5', compass: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M15.7 8.3l-2.2 5.2-5.2 2.2 2.2-5.2z', vault: 'M4 4h16v15H4zM6.5 19v2M17.5 19v2M12 8a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7M12 6v2M12 15v2M8.5 11.5h-2M17.5 11.5h-2', angle: 'M3.5 19.5h17M3.5 19.5L16.5 5M10.5 19.5a7 7 0 0 0-2.3-5.2', crumbs: 'M5 7.5l2-2 2 2-2 2zM13.5 5.5l2-2 2 2-2 2zM10 12.5l2.5-2.5 2.5 2.5-2.5 2.5zM17.5 13.5l2-2 2 2-2 2zM4 17l2-2 2 2-2 2zM13.5 19.5l2-2 2 2-2 2z', scale: 'M12 4v16M8 20h8M4.5 7h15M4.5 7L2 13.5h5zM19.5 7L17 13.5h5zM2 13.5a2.5 2.5 0 0 0 5 0M17 13.5a2.5 2.5 0 0 0 5 0', bolt: 'M13.5 2.5L5 13.5h6l-1 8 8.5-11.5h-6.2z', sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2', crack: 'M6.5 5h11L22 10.5 12 20.5 2 10.5zM12.5 5L10 9.5l3.5 2-2.5 4 1 5', book: 'M12 6.5C10 5 7 4.5 3.5 4.5v14c3.5 0 6.5.5 8.5 2 2-1.5 5-2 8.5-2v-14c-3.5 0-6.5.5-8.5 2zM12 6.5v14',
  flame: 'M12.5 3c.5 4 5 5.5 5 10.7a5.5 5.5 0 0 1-11 0c0-2.7 1.5-3.7 2.2-5.7 1.5.8 2.1 2 2.1 3.2C12.5 9 13 6.5 12.5 3z', split: 'M10 6.5H5L2.5 10l7.5 8.5zM14 6.5h5l2.5 3.5L14 18.5zM12 3v18.5', small: 'M9.5 9h5l2.5 2.8-5 5.2-5-5.2zM7 11.8h10M12 3v2.5M4.5 5l1.7 1.7M19.5 5l-1.7 1.7', star: 'M12 3l2.7 5.7 6.2.8-4.6 4.3 1.2 6.2L12 17l-5.5 3 1.2-6.2L3.1 9.5l6.2-.8z', sieve: 'M3.5 8h17l-2.5 6H6zM8 8v6M12 8v6M16 8v6M8.5 17v.1M12 18.5v.1M15.5 17v.1M10 21v.1M14 21v.1', pour: 'M4 5h10l-1.5 6.5h-7zM14 5.5l5 2.5v5M15.5 19c0-2 1.5-3 3.5-6 2 3 3.5 4 3.5 6z', thermo: 'M10 5a2 2 0 0 1 4 0v8.5a4.2 4.2 0 1 1-4 0zM12 9.5v7.5M17 6h2.5M17 9.5h2.5', broom: 'M19 3l-7.5 8.5M8.5 10l6 5-4 6.5L3 16zM6.5 13l5.5 4.5', dust: 'M4.5 19.5h15M7 16.5h10M9.5 13.5h5M12 10v.1M8.5 8.5v.1M15.5 8.5v.1M12 5.5v.1', bars: 'M7.5 7h9l2 4.5h-13zM3 14.5h8l1.5 4.5h-11zM13 14.5h8l1.5 4.5h-11z', glass: 'M7 3h10M7 21h10M8 3c0 5.5 8 5 8 9s-8 3.5-8 9M16 3c0 5.5-8 5-8 9s8 3.5 8 9', moon: 'M19.5 14.5A8.2 8.2 0 1 1 9.5 4.5a6.7 6.7 0 0 0 10 10z', coins: 'M5 7c0-1.5 3-2.5 7-2.5S19 5.5 19 7s-3 2.5-7 2.5S5 8.5 5 7zM5 7v5c0 1.5 3 2.5 7 2.5s7-1 7-2.5V7M5 12v5c0 1.5 3 2.5 7 2.5s7-1 7-2.5v-5',
  ring: 'M12 9.2a6 6 0 1 0 0 12 6 6 0 0 0 0-12M9 3.5h6l1.7 2.2L12 9.2 7.3 5.7z', mix: 'M9 6.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11M15 6.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11', meteor: 'M15 3l1.6 3.7 4 .4-3 2.7.9 4L15 11.7l-3.5 2.1.9-4-3-2.7 4-.4zM9 14l-6 7M13 16l-3.5 5M6.5 11.5L3 15', hammer: 'M4 6.5h10l4-1.5v7l-4-1.5H4zM8.5 10.5V21H12V10.5', file: 'M4 20l3.5-.5L20.5 6.5l-3-3L4.5 16.5zM15 6l3 3M12.5 8.5l3 3', torch: 'M4 20.5l7.5-7.5M10 11l3 3 2-1.5c4-.5 6-4 6-9-2 1.5-3 2-4.5 2.5-2 .7-4 1.5-4.5 3.5z', swirl: 'M3 18c5 0 5-7 9.5-7 3.5 0 3.5 4.5.5 4.5M21 6c-5 0-5 7-9.5 7M4 7c2.5 0 3.5 1.5 4.5 3.5M20 17c-2.5 0-3.5-1.5-4.5-3.5', three: 'M12 3l3 3-3 3.7L9 6zM6 12l3 3-3 3.7L3 15zM18 12l3 3-3 3.7-3-3.7zM10 9.5L7.5 12.5M14 9.5l2.5 3M9.5 16h5', band: 'M12 4.5a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8', lens: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13M15.5 15.5L21 21M7.5 10.5a3 3 0 0 1 3-3', pair: 'M7.5 5.5l4 4.5-4 5.5-4-5.5zM16.5 5.5l4 4.5-4 5.5-4-5.5zM5 19.5h14', snip: 'M6 4.5a2.5 2.5 0 1 0 .1 0M6 14.5a2.5 2.5 0 1 0 .1 0M8 8.5l12.5 9M8 15.5l12.5-9',
  first: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17M9.8 9.2L12.5 7.5v9M10 16.5h5', line: 'M3 18.5h18M5 18.5v-4h3.5v4M10.3 18.5v-4h3.5v4M15.6 18.5v-4h3.5v4M4 8h14M15 4.5L18.5 8 15 11.5', smile: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17M8.7 9.8v.4M15.3 9.8v.4M8 14c2 3 6 3 8 0', shop: 'M4.5 11.5V20h15v-8.5M3 9.5L5 4h14l2 5.5a2.25 2.25 0 0 1-4.5 0 2.25 2.25 0 0 1-4.5 0 2.25 2.25 0 0 1-4.5 0A2.25 2.25 0 0 1 3 9.5M10 20v-5h4v5', speech: 'M3.5 5h17v11h-9l-5 4.5V16h-3zM8 9h8M8 12h5', loop: 'M5 11.5a7 7 0 0 1 12.2-4.2L19.5 9.5M19.5 4.5v5h-5M19 12.5a7 7 0 0 1-12.2 4.2L4.5 14.5M4.5 19.5v-5h5', folk: 'M8.5 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6M3 19c0-4 2.5-6 5.5-6s5.5 2 5.5 6M16 6a2.5 2.5 0 1 1 0 5M16 13.5c3 0 5 2 5 5.5', purse: 'M9 7.5L7 3.5h10l-2 4M9 7.5h6c3 3 5 6 5 9a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4c0-3 2-6 5-9zM12 11v6M10 12.5h3a1.25 1.25 0 0 1 0 3h-3', boy: 'M12 6a4 4 0 1 0 0 8 4 4 0 0 0 0-8M4.5 21c0-4 3-5.5 7.5-5.5s7.5 1.5 7.5 5.5M7.5 8c0-4.5 9-4.5 9 0h3', graph: 'M4 4v16h16M7 15.5l4-4.5 3 2 5.5-6.5M15 6.5h4.5V11', door: 'M6 20.5V3.5h9v17zM12.5 12v.4M4 20.5h16M21 9l-3 3 3 3M18 12h4',
  coach: 'M2.5 14.5h4l2-6.5H15a4.5 4.5 0 0 1 4.5 4.5v2h2M9.5 11h5M7 16a2 2 0 1 0 .1 0M16.5 16a2 2 0 1 0 .1 0M9.5 17.5h4.5', pile: 'M9 4h6v6H9zM4.5 13h6v6h-6zM13.5 13h6v6h-6zM12 4v2.5M7.5 13v2.5M16.5 13v2.5', lamp: 'M8.5 9h7l1.5 9H7zM10 9V6.5h4V9M9 6.5a3 3 0 0 1 6 0M6 20.5h12M12 11.5c1.5 1.7 1.5 3.5 0 4.5-1.5-1-1.5-2.8 0-4.5', gavel: 'M13.5 3.5l6.5 6.5M9.5 7.5L16 14M15 5L11 9M18.5 8.5l-4 4M12 11L4 19M3.5 21.5h10', pen: 'M4 20.5l1-5L16.5 4l3.5 3.5L8.5 19zM14 6.5L17.5 10M12 20.5h8', chair: 'M7 3v10h10M17 13v8M7 13v8M7 17.5h10M7 6.5h1.5M7 9.5h1.5', list: 'M9 6h11.5M9 12h11.5M9 18h11.5M4.5 6v.1M4.5 12v.1M4.5 18v.1', part: 'M6 18L18 6M7.5 5.5a2 2 0 1 0 .1 0M16.5 14.5a2 2 0 1 0 .1 0', card: 'M7.5 4h9a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM12 8l2.7 4L12 16l-2.7-4z', wink: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17M7.5 10.3h3M15.3 9.8v.4M8 14.5c2.5 2 5.5 1.5 8-1', shield: 'M12 3l7.5 3v5.5c0 5-3.2 8-7.5 10-4.3-2-7.5-5-7.5-10V6zM8.5 12l2.5 2.5 4.5-5', horn: 'M4 10v4l10 4.5v-13zM6.5 15v4.5H9V16M17 9c1.5 1.5 1.5 4.5 0 6M19.5 6.5c3 3 3 8 0 11', gift: 'M4 8.5h16v4H4zM5.5 12.5v7.5h13v-7.5M12 8.5V20M12 8.5c-5 0-5.5-5-2.8-5S12 8.5 12 8.5s0-5 2.8-5S17 8.5 12 8.5', letter: 'M3 6h18v12.5H3zM3 6l9 7 9-7', house: 'M3.5 11.5L12 4l8.5 7.5M6 10v10h12V10M10 20v-5.5h4V20', clock: 'M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17M12 7.5V12l3.5 2', heart: 'M12 20.5C5 15.5 3 12 3 8.7A4.7 4.7 0 0 1 12 7a4.7 4.7 0 0 1 9 1.7C21 12 19 15.5 12 20.5z', shake: 'M2.5 7.5L6 6l6 2.5L18 6l3.5 1.5v7l-3 .5-5 4-5-2-4-2.5-2-.5zM12 8.5l-3.5 3.2c1 1.8 3 1.3 4.5.3l5.5 4.5',
};
const NS = 'http://www.w3.org/2000/svg', sv = (t, a = {}, ...k) => { const e = document.createElementNS(NS, t); for (const q in a) e.setAttribute(q, a[q]); for (const c of k.flat(3)) if (c) e.append(c); return e; };
const icon = (k, s = 24) => sv('svg', { viewBox: '0 0 24 24', width: s, height: s, class: 'ico', 'aria-hidden': 'true' }, sv('path', { d: ICON[k] || ICON.gem }));
const poly = (n, r, a0 = 0, sq = 1) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * Math.PI * 2; return [Math.cos(a) * r, Math.sin(a) * r * sq]; }), pts = P => P.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ');
// A cut stone, seen from above. Every kind of skill has a cut of its own: a plain one is an octagon, a power is round, a choice is a hexagon, a shared one is square, and the end of a branch is a star.
const CUTS = { plain: [8, 30, 18, Math.PI / 8, 8], act: [16, 30, 17, Math.PI / 16, 8], or: [6, 31, 19, Math.PI / 6, 6], both: [4, 34, 20, Math.PI / 4, 4], cap: [16, 39, 20, 0, 8] };
const kindOf = s => s.cap ? 'cap' : s.with ? 'both' : s.or ? 'or' : s.act ? 'act' : 'plain';
function stone(s) {
  const k = kindOf(s), [n, R, r, a, m] = s.top ? [16, 29, 19, 0, 8] : CUTS[k], out = k === 'cap' ? poly(n, R, a).map((p, i) => i % 2 ? p.map(v => v * .83) : p) : poly(n, R, a), inn = poly(m, r, a), g = sv('svg', { viewBox: '-42 -42 84 84', class: 'st' }), c2 = s.with && BRANCH[s.with].c;
  out.forEach((p, i) => { const q = out[(i + 1) % n], f = Math.floor(i / n * m), u = inn[f % m], v = inn[(f + (n === m ? 1 : i % (n / m) === n / m - 1 ? 1 : 0)) % m], mid = Math.atan2(p[1] + q[1], p[0] + q[0]), lit = .5 + .5 * Math.cos(mid + 2.2); const fc = sv('polygon', { points: pts([p, q, v, ...(u === v ? [] : [u])]), class: 'fc' }); fc.style.setProperty('--l', (12 + lit * 66).toFixed(0) + '%'); if (c2 && p[0] + q[0] > 0) fc.style.setProperty('--c', c2); g.append(fc); });
  if (n !== m) inn.forEach((p, i) => { const o = out[(i * n / m + (k === 'cap' ? 0 : 1)) % n]; g.append(sv('line', { x1: p[0], y1: p[1], x2: o[0], y2: o[1], class: 'ed' })); });
  g.append(sv('polygon', { points: pts(inn), class: 'tbl' }), sv('polygon', { points: pts(out), class: 'rim' })); const i = icon(s.i, 26); i.setAttribute('x', -13); i.setAttribute('y', -13); g.append(i); return g;
}
const state = s => { const r = sk$tree(s.id); return r >= s.m ? 'full' : ors(s).some(sk$tree) ? 'shut' : !open$tree(s.id) ? r ? 'some' : 'lock' : points() >= s.k ? r ? 'some can' : 'can' : r ? 'some' : 'near'; };

// ---------- the window ----------
let view = null, pick = null, fresh = null; // which branch is open, and which skill is chosen in it
function tree(b = view) {
  view = b && shown().includes(b) ? b : null; const body = el('div', 'tree'); let pn = null; const draw = () => { const q = into(), p = points(); body.replaceChildren(...(view ? near(draw) : wheel(draw, q, p))); const h = pn?.querySelector('header small'); if (h) h.textContent = sub(); };
  draw(); pn = panel('Skills', sub(), body, { size: 'treep' }); if (!S.seen.tree) S.seen.tree = 1;
}
/* The end of a branch stands in the sixth column, or behind the last skill when a branch has grown longer than that */
const capAt = b => { const A = seenIn(b).filter(s => !s.cap || s.top), m = Math.max(...A.map(s => s.c)); return m > 5 || A.some(s => s.c === 5 && (s.r === 1 || s.r === 2)) ? m + 1 : 5; }, colOf = s => s.cap && !s.top ? capAt(s.b) : s.c;
const sub = () => { const p = points(); return `Level ${into().l}. ${p ? `${p} ${p > 1 ? 'points' : 'point'} to spend` : 'No points to spend'}`; };
const chip = (b, on, fn) => { const B = BRANCH[b], k = btn('', fn, { cls: 'bch' + (on ? ' on' : '') }); k.style.setProperty('--c', B.c); k.append(icon(B.i, 20), el('span', '', B.n)); const n = spent(b); if (n) k.append(el('b', '', String(n))); k.setAttribute('aria-pressed', !!on); if (Object.values(SKILL).some(s => (s.b === b || s.with === b) && !lockOf(s.id))) k.classList.add('can'); return k; };

// All of it at once.
function wheel(draw, q, p) {
  const L = shown(), N = L.length, N8 = Math.max(8, N), R0 = 104 + (N8 - 8) * 9, E = R0 + 222, s = sv('svg', { viewBox: `${-E - 178} ${-E - 46} ${2 * E + 356} ${2 * E + 92}`, class: 'wheel' }), TAU = Math.PI * 2, at = (a, r) => [Math.cos(a) * r, Math.sin(a) * r], R = c => R0 + c * 41, ang = (b, r) => -Math.PI / 2 + L.indexOf(b) * TAU / N + (r - 1.5) * .172 * 8 / N8;
  for (let i = 0; i < 6; i++) s.append(sv('circle', { r: R(i), class: 'orb' })); s.append(sv('circle', { r: E + 5, class: 'orb o2' }), sv('circle', { r: E + 11, class: 'orb o2' })); for (let i = 0; i < 96; i++) { const [x, y] = at(i / 96 * TAU, E + 5), [u, v] = at(i / 96 * TAU + .033, E + 11); s.append(sv('line', { x1: x, y1: y, x2: u, y2: v, class: 'orb o2' })); }
  for (const b of L) {
    const a = ang(b, 1.5), B = BRANCH[b], g = sv('g', { class: 'sec', tabindex: 0, role: 'button', 'aria-label': B.n }); g.style.setProperty('--c', B.c); const w = TAU / N8 / 2 - .012, I = R0 - 22, [x0, y0] = at(a - w, I), [x1, y1] = at(a - w, E), [x2, y2] = at(a + w, E), [x3, y3] = at(a + w, I); g.append(sv('path', { d: `M${x0} ${y0}L${x1} ${y1}A${E} ${E} 0 0 1 ${x2} ${y2}L${x3} ${y3}A${I} ${I} 0 0 0 ${x0} ${y0}z`, class: 'wedge' }));
    const K9 = 5 / capAt(b), pos = k => { const r = k.cap && !k.top ? 1.5 : k.r; return at(ang(b, r), R(colOf(k) * K9) + (k.cap ? 2 : 0)); }; for (const k of seenIn(b)) for (const o of k.p) { if (SKILL[o].hid?.() && !sk$tree(o)) continue; const [x, y] = pos(SKILL[o]), [u, v] = pos(k); g.append(sv('line', { x1: x, y1: y, x2: u, y2: v, class: 'ln' + (sk$tree(o) && sk$tree(k.id) ? ' on' : '') })); }
    for (const k of seenIn(b)) { const [x, y] = pos(k), t = state(k); g.append(sv('circle', { cx: x, cy: y, r: (k.cap ? 12 : k.k > 1 ? 9 : 7.5) * (.4 + .6 * K9), class: 'nd ' + t })); }
    const [lx, ly] = at(a, E + 24), an = Math.abs(lx) < 40 ? 'middle' : lx > 0 ? 'start' : 'end', T = sv('text', { x: lx, y: ly + (ly > 60 ? 16 : ly < -60 ? 0 : 7), 'text-anchor': an, class: 'lb' }); T.textContent = B.n; g.append(T); g.addEventListener('click', () => { sfx('page'); view = b; pick = null; draw(); }); g.addEventListener('keydown', e => { if (e.key === 'Enter') g.dispatchEvent(new Event('click')); }); s.append(g);
  }
  L.forEach((b, i) => { const k = Object.values(SKILL).find(x => x.with && (x.b === b && x.with === L[(i + 1) % N] || x.with === b && x.b === L[(i + 1) % N])); if (!k) return; const a = -Math.PI / 2 + (i + .5) * TAU / N, [x, y] = at(a, R0 + 106), n = sv('rect', { x: x - 7, y: y - 7, width: 14, height: 14, transform: `rotate(45 ${x} ${y})`, class: 'nd ' + state(k) }); n.style.setProperty('--c', BRANCH[b].c); s.append(n); });
  for (const b of L) for (const [k, [c, r]] of slots(b, L)) if (c < 5 && r < 4) { const [x, y] = at(ang(b, r), R(c * 5 / capAt(b))), n = sv('rect', { x: x - 5, y: y - 5, width: 10, height: 10, transform: `rotate(45 ${x} ${y})`, class: 'nd ' + state(k) }); n.style.setProperty('--c', BRANCH[b === k.b ? k.with : k.b].c); s.append(n); } /* a skill that two branches share across the wheel shows up in both of them */
  const c = sv('g', { class: 'hub' }), o = poly(8, 58, Math.PI / 8), n = poly(8, 40, Math.PI / 8); o.forEach((v, i) => { const w = o[(i + 1) % 8], f = sv('polygon', { points: pts([v, w, n[(i + 1) % 8], n[i]]), class: 'fc' }); f.style.setProperty('--l', (16 + 60 * (.5 + .5 * Math.cos(Math.atan2(v[1] + w[1], v[0] + w[0]) + 2.2))).toFixed(0) + '%'); c.append(f); }); c.append(sv('polygon', { points: pts(n), class: 'tbl' }), sv('circle', { r: 70, class: 'xp0' }), sv('circle', { r: 70, class: 'xp1', 'stroke-dasharray': `${(q.f * 439.8).toFixed(1)} 439.8`, transform: 'rotate(-90)' })); const t1 = sv('text', { y: 14, 'text-anchor': 'middle', class: 'lv' }); t1.textContent = q.l; c.append(t1); s.append(c);
  const cost = respecCost(), any = spent() > 0;
  return [el('div', 'wh', s), el('div', 'side', el('div', 'bigv', `Level ${q.l}`), el('div', 'meter big', (() => { const i = el('i'); i.style.width = q.f * 100 + '%'; return i; })()), el('p', 'note', `${fmt(q.x)} of ${fmt(q.n)} to level ${q.l + 1}. Everything you do teaches you something: digging, melting, cutting, making and selling. You learn most from good work, and from things that you have not made before.`), el('p', p ? 'pt has' : 'pt', p ? `${p} ${p > 1 ? 'points' : 'point'} to spend` : 'No points to spend'), el('div', 'bchs', L.map(b => chip(b, false, () => { view = b; pick = null; draw(); }))), N < Object.keys(BRANCH).length ? el('p', 'note', 'There are more branches than these. Each one opens when you begin with that kind of work.') : null,
    el('p', 'note', 'Every level brings a point. Every fifth level brings one more, and so does every rank in the Guild. There is far more here than anybody could learn in one go, so choose what you like doing.'), any ? el('div', 'acts', btn(cost ? `Start the tree again, ${fmt(cost)} crowns` : 'Start the tree again, free this once', () => again(cost), { off: S.money < cost, note: 'You get every point back' })) : null)];
}
const again = cost => panel('Start again?', cost ? `It costs ${crowns(cost)}` : 'The first time is free', el('div', '', el('p', 'note', 'You get back every point that you have spent, and you can spend them on anything. Pieces and stones that you have already made keep what they are worth.'), el('div', 'acts', btn('Keep it as it is', () => tree(null), { pri: 1 }), btn('Start again', () => { if (respec()) { sfx('page'); toast('All of your points are back.', 'good'); G.save(); } tree(null); }))), { size: 'small' });

// Where the shared skills of a branch stand: at the end when the other branch is a neighbour, and otherwise in one of the free corners at the start
function slots(b, L) { const i = L.indexOf(b), N = L.length, prev = L[(i + N - 1) % N], next = L[(i + 1) % N], free = [...[[0, 3], [0, 0], [5, 0], [5, 3], [1, 2], [4, 0], [3, 1], [1, 3], [1, 0], [2, 0], [2, 3], [3, 0], [3, 2], [3, 3], [4, 3]].filter(([c, r]) => !inBranch(b).some(s => (!s.cap || s.top) && s.c === c && s.r === r)), [2, 4], [3, 4], [1, 4], [4, 4], [0, 4], [5, 4]] /* the corners first, then whatever else is empty, and then a fifth row */, M = new Map(), take = (s, c, r) => { const j = free.findIndex(q => q[0] === c && q[1] === r); if (j >= 0) M.set(s, free.splice(j, 1)[0]); }, B = bridges(b).filter(s => L.includes(s.b) && L.includes(s.with)), o = s => s.b === b ? s.with : s.b; for (const s of B) if (o(s) === prev) take(s, 5, 0); for (const s of B) if (!M.has(s) && o(s) === next) take(s, 5, 3); for (const s of B) if (!M.has(s) && free.length) M.set(s, free.shift()); return M; }

// One branch, close up.
function near(draw) {
  const b = view, B = BRANCH[b], A = shown(), at = slots(b, A), L = [...seenIn(b), ...at.keys()], pos = s => at.get(s) || [colOf(s), s.cap && !s.top ? 1.5 : s.r], end = capAt(b); if (!pick || !L.some(s => s.id === pick)) pick = (L.find(s => !lockOf(s.id)) || L.find(s => state(s) === 'near') || L[0]).id;
  const five = L.some(s => pos(s)[1] > 3), X = c => end > 5 ? 6.5 + c * 86 / end : 8.5 + c * 16.6, Y = r => five ? 15 + r * 18.6 : 17 + r * 22.6, map = el('div', 'grid2' + (five ? ' five' : '')); map.style.setProperty('--c', B.c); const g = sv('svg', { viewBox: '0 0 100 100', preserveAspectRatio: 'none', class: 'wires' }); map.append(g); const n = spent(b);
  GATE.forEach((t, c) => { if (c > 5 && c >= end) return; const h = el('span', 'opn' + (n >= t ? ' ok' : ''), t ? String(t) : ''); h.style.left = X(c) + '%'; if (t) { h.title = `This column opens when you have spent ${t} points in ${B.n}`; map.append(h); } });
  for (const s of L) for (const p of s.p) { if (!L.includes(SKILL[p])) continue; const [a, c] = pos(SKILL[p]), [d, e] = pos(s), x0 = X(a), y0 = Y(c), x1 = X(d), y1 = Y(e), m = (x0 + x1) / 2; g.append(sv('path', { d: a === d ? `M${x0} ${y0}L${x1} ${y1}` : `M${x0} ${y0}C${m} ${y0} ${m} ${y1} ${x1} ${y1}`, class: 'w' + (sk$tree(p) && sk$tree(s.id) ? ' on' : sk$tree(p) ? ' half' : '') })); }
  for (const s of L) for (const oid of ors(s)) if (s.r < SKILL[oid].r && (!Array.isArray(s.or) || SKILL[oid].r - s.r === 1)) { const [a, c] = pos(s), [, e] = pos(SKILL[oid]), t = el('span', 'orl', 'or'); t.style.left = X(a) - 3.4 + '%'; t.style.top = (Y(c) + Y(e)) / 2 + '%'; map.append(t); }
  for (const s of L) {
    const [c, r] = pos(s), k = el('button', `sk ${kindOf(s)} ${state(s)}${s.id === pick ? ' sel' : ''}`), R = sk$tree(s.id); k.style.left = X(c) + '%'; k.style.top = Y(r) + '%'; k.style.setProperty('--c', BRANCH[s.b].c); k.append(stone(s), el('span', 'pips', Array.from({ length: s.m }, (_, j) => el('i', j < R ? 'on' : '')))); k.setAttribute('aria-label', `${s.n}, ${R} of ${s.m}`); k.onclick = () => { sfx('click'); pick = s.id; draw(); };
    if (fresh === s.id) { fresh = null; k.classList.add('pop'); const f = el('span', 'burst', Array.from({ length: 14 }, (_, j) => { const e = el('i'); e.style.setProperty('--a', j / 14 * 360 + 'deg'); return e; })); k.append(f); } map.append(k);
  }
  const s = SKILL[pick], r = sk$tree(s.id), why = lockOf(s.id), tag = s.cap ? 'The end of the branch' : s.with ? `Shared by ${BRANCH[s.b].n} and ${BRANCH[s.with].n}` : s.or ? `A choice: this or ${ors(s).map(o => SKILL[o].n).join(' or ')}` : s.act ? 'A power' : '', cost = s.k > 1 ? `${s.k} points` : '1 point';
  const side = el('div', 'side', el('div', 'sh', el('div', 'pic', stone(s)), el('div', '', el('div', 'bigv', s.n), el('small', '', [tag, s.m > 1 ? `Learned ${r} of ${s.m}` : r ? 'Learned' : ''].filter(Boolean).join('. ')))), r ? el('p', 'nowt', el('b', '', s.m > 1 ? 'Now' : 'You have this'), s.d(r)) : null, r < s.m ? el('p', '', el('b', '', r ? 'Next' : s.m > 1 ? 'First' : 'What it does'), s.d(r + 1)) : null, !r && s.m > 1 ? el('p', 'dimt', el('b', '', 'In the end'), s.d(s.m)) : null, s.how ? el('p', 'dimt', el('b', '', 'Where'), s.how) : null,
    el('div', 'acts', r >= s.m ? el('p', 'okay', 'You know all of it.') : btn(`Learn it, ${cost}`, () => { if (!learn(s.id)) return; fresh = s.id; sfx(s.cap ? 'done' : 'gem'); if (s.k > 1) sfx('quest'); G.learned?.(s.id); G.save(); draw(); }, { pri: 1, key: 'E', code: 'KeyE', off: !!why }), why && r < s.m ? el('p', 'warn', why + '.') : null), seenIn(b).length < inBranch(b).length ? el('p', 'dimt', 'There are more skills in this branch. They show up once you have a place at the clock workshop.') : null);
  side.style.setProperty('--c', BRANCH[s.b].c); side.querySelector('.pic').className = `pic sk ${kindOf(s)} ${state(s)}`;
  const line = el('div', 'bchs line', A.map(k => chip(k, k === b, () => { view = k; pick = null; draw(); }))); requestAnimationFrame(() => { const o = line.querySelector('.on')?.getBoundingClientRect(), r = line.getBoundingClientRect(); if (o) line.scrollLeft += o.left + o.width / 2 - r.left - r.width / 2; }); // on a phone the row is wider than the screen
  return [el('div', 'tbar', btn('The whole tree', () => { view = null; draw(); }, { cls: 'back' }), line), el('div', 'two', map, side)];
}
void close; void LINK; void far;
return { bind, icon, tree };
})();
const { tree, bind: bindTree } = $tree;
// ---- quarrels.js
const $quarrels = (() => {
// Quarrels between the guilds. Now and then two guild heads stop talking to each other, and both of them would like to know what you think.
// You can take one side or the other, or find a third way that costs you something and that both of them can live with. For ten days it shows in what they charge you (guildOff in state.js reads S.qr.fx).
// State: S.qr = { n: day from which the next one may start, past: [id], cur: { id, d: first day, a, b: 1 when you have heard that side, out: 'a' | 'b' | 'c', by: whom you told, oth: 1 when the other one knows }, fx: { guild: how much better }, fd: last day of that }









let G = null; const bind = g => { G = g; };
const LAST = 10, GAP = 11, st = () => { const q = S.qr ||= {}; q.past ||= []; return q; };

// a, b: the two guilds. t: what it is about. m: the line in the morning. A, B: their side of it. o: what you can say. c: what the third way costs you: hours, or money
// ra: a, when you were on their side. sa: a, when you were not. ta: a, about the third way. The same for b
const QU = {
  coal: { a: 'smith', b: 'mine', t: 'The coal', m: 'Sunniva Garrow has sent a whole cartload of coal back to the mine. Bram Tolliver has sent it down to her again.', o: ['The smiths only pay for lumps', 'The smiths pay for the whole cart', 'Buy a sieve for the mine yard'], c: { m: 1 },
    A: ['Have you seen what they sell us as coal? Half of it is dust. I put a shovelful on the fire, and it goes straight up the chimney. I can’t get a blade hot with that.', 'I’ve told Bram that I’ll only pay for lumps from now on. And he’s told me that I can come and pick them out myself. So now we’re not talking.'],
    B: ['Dust! Of course there’s dust in it, it’s coal. It comes up a shaft, and then it gets shovelled four times. What does she think we do, carry it up in a napkin?', 'If my lot have to pick out the lumps, that’s two hours more every shift, and nobody’s going to pay them for it. She can pay for what’s in the cart, like everybody else.'],
    ra: 'Thank you. It’s not that I don’t like him, you know. I just want to see my steel turn yellow again before the winter.', sa: 'You too? Fine. Then I’ll burn dust, and my prices go up until I’ve got used to it. I’m not angry with you. Well, I’m a bit angry with you.', ta: 'A sieve! Why did neither of us think of that? The lumps come to me, and the dust goes to the brickworks. Bram even carried the first sack in himself.',
    rb: 'That’s fair, and I’ll tell them that it was you. You’ll get yours off the top of the cart from now on, that’s the good stuff.', sb: 'So that’s how it is. Well, the lads are out there picking lumps now, and they’ve got a few names for you. They’ll get over it. Ask me again in ten days.', tb: 'It shakes, it rattles, and the dust falls out at the bottom. The lads love it. And Sunniva sent up a cake. It was burnt, but she sent one.' },
  oak: { a: 'wood', b: 'forest', t: 'The oak at the ford', m: 'Somebody has painted a red cross on the old oak at the ford. Somebody else has scrubbed it off again.', o: ['The oak comes down', 'The oak stays where it is', 'Look for one that the wind has felled'], c: { h: 5 },
    A: ['There’s an oak at the ford that’s been standing there for four hundred years. It’s straight, it’s sound, and it would make new doors for the playhouse that last for another four hundred. I’ve never seen a tree like it.', 'Gerda won’t let me near it. She says that it isn’t timber, it’s a neighbour. I like trees too, you know. But I like them best when they’re doors.'],
    B: ['My grandfather taught me to climb on that oak. There are owls in it, and about nine thousand other things that live nowhere else. And he wants to make a door out of it.', 'He can have any tree that I’ve marked, and there are two hundred of them. But not that one, and I’ve told him so three times.'],
    ra: 'Thank you. We’ll take it down carefully, and I’ll use every bit of it. And I’ll plant ten new ones, you can hold me to that.', sa: 'Well, then the playhouse gets doors made of pine, and in thirty years somebody makes new ones. It won’t be me, so I don’t know why I’m upset.', ta: 'You found that yourself? It’s been lying there for two winters, and it’s dry right through. That’s better than the one at the ford, and don’t tell her that I said so.',
    rb: 'Good. Go and have a look at it when you’re up there, it’s worth the walk. And look up, there’s a young owl in the big fork.', sb: 'I heard it come down. You can hear that for miles. I’m not going to shout at you. Just give me a few days.', tb: 'That one came down in the big storm, and I’d forgotten all about it. He gets his doors, and I keep my owls. I could have thought of that before I started shouting.' },
  domes: { a: 'clock', b: 'glass', t: 'Forty glass domes', m: 'There is a crate with forty glass domes in front of Henrike Tack’s door, with a note from Astrid Dorrit. It says that she isn’t taking them back.', o: ['The glassworks makes forty new ones', 'The clockmakers keep the domes', 'Grind all forty of them to fit'], c: { h: 4 },
    A: ['I ordered forty domes for forty little clocks, and they’re all too narrow. Not by much, by about the thickness of a fingernail. But they don’t go over the clocks!', 'I gave her the measurements, and I wrote them down very carefully. And she says that she made them exactly like that. One of us must be wrong, and I’ve measured everything again twice.'],
    B: ['I made them the way it says on her piece of paper. I’ve still got it here, look. Forty of them! That was four days at the furnace, and I’ve never made forty of anything that were so much alike.', 'Glass gets a bit smaller when it cools down. I thought that she’d already allowed for that, and she thought that I would. And now she wants her money back.'],
    ra: 'Oh, thank you. I felt awful about it, but I can’t sell a dome without a clock in it. I’ll draw her the next one on a big sheet of paper, with arrows.', sa: 'Then I’ll have to file a bit off the base of every clock. Forty of them. It’s not the end of the world, it only feels a bit like it.', ta: 'They fit! All forty of them! You must have been at it for hours. Astrid came over to look, and we had tea, and now we’re making a list of everything that shrinks.',
    rb: 'That’s such a relief, I’d already spent the money on sand. I’ll write on every order from now on how much it shrinks, I promise.', sb: 'Forty new ones. All right. I’ll think of you every time that I pick up the pipe. No, it’s fine. It really is. Nearly.', tb: 'You ground them all out yourself? I’d have helped you, you know. Henrike says that they sit like a hat on a head. Like a hat that fits, I mean.' },
  soot: { a: 'garden', b: 'glass', t: 'Soot on the flowers', m: 'Bettany Reeve has put a white rose on Astrid Dorrit’s doorstep. It is grey.', o: ['The furnace burns low when the wind is wrong', 'The furnace stays as it is', 'Pay for coal that burns cleaner'], c: { m: 1.2 },
    A: ['Look at this. That’s a white rose. It was white yesterday! When the wind comes from the quay, the smoke from the glassworks lands on everything I’ve got, and nobody buys a grey flower.', 'I was so happy when the furnace was lit again, I really was. But now I have to wash every single leaf by hand. Couldn’t she just burn less when the wind is wrong?'],
    B: ['A furnace isn’t a candle, you can’t blow it out because the wind has turned. If it goes cold, the pot cracks, and that’s a month’s work. I’ve told her that, and she held a rose under my nose.', 'I do feel bad about her flowers. But that furnace was here long before her cart was. It’s been smoking for a hundred and fifty years, with a short break.'],
    ra: 'Thank you! I’ve already taken her some lavender, to say sorry. She put it in a jug, so I think that we’re all right. Nearly all right.', sa: 'Oh. Well, I do understand it. I’ll move the white ones to the back, and I’ll sell more red ones. You can’t see it on the red ones.', ta: 'Have you seen them? They’re white! I keep wiping the leaves, just out of habit, and nothing comes off.',
    rb: 'I’m glad that you see it like that. I’ll send her a crate of bottles for her cut flowers. She won’t want them today, I know.', sb: 'So now there’s a flag on the roof, and when it points to the town, I have to let the fire go down. I’ve never looked at a flag so much in my life.', tb: 'It’s the hard coal from deep down. It costs twice as much, and it hardly smokes at all. My father only bought it when visitors were coming.' },
  finds: { a: 'delve', b: 'trade', t: 'Who sees it first', m: 'Philippa Orme has sat down on a crate in front of the auction house, and she isn’t getting up until somebody opens it for her.', o: ['The museum sees everything first', 'The auction house sells when it likes', 'Draw everything in the crate yourself'], c: { h: 4 },
    A: ['There’s a whole crate of things from the old halls, and he’s going to put them in the next sale. Nobody has drawn them, and nobody has written down where they were lying. Once they’re sold, they’re on somebody’s mantelpiece, and that’s that.', 'I’m not saying that he can’t sell them. I only want to see everything first. For a week or so. Or two.'],
    B: ['The gentleman who found that crate has a family, and he’d like to be paid. He doesn’t want to wait for two weeks while Miss Orme counts the scratches. I can’t say that I blame him.', 'I’ve nothing against the museum. But if every lot has to go through Miss Orme’s hands first, I might as well close the house and sell tickets to watch her.'],
    ra: 'Oh, thank you! I’ve already found two things in there that belong together. He’d have sold them to two different people!', sa: 'I see. Then I’ll stand in the front row with my notebook, and I’ll draw as fast as I can. He can’t stop me from drawing.', ta: 'You’ve drawn all of it! Even the little hinge! I’ve put the pages in a folder with your name on it, and he can sell the rest. I don’t mind at all now.',
    rb: 'I’m obliged to you. The sale goes ahead, and I’ll see to it that Miss Orme gets a good seat.', sb: 'As you wish. The gentleman with the crate has been in here twice today. I’ve told him that it’s for science. He used a word that I won’t repeat.', tb: 'A very sensible solution. Miss Orme has her drawings, the gentleman has his money, and two people bid more because there was a drawing with it.' },
  steel: { a: 'clock', b: 'smith', t: 'The good steel', m: 'Henrike Tack went to the smithy to ask for a bar of good steel, and came back with a bag of ends.', o: ['The clockmakers get every third bar', 'The smiths keep the good steel', 'Make a bar for the clockmakers yourself'], c: { h: 4 },
    A: ['Every time that Sunniva makes a really good bar of steel, it turns into a sword. And I’m left with the ends. Have you ever tried to make a mainspring out of the end of a sword?', 'A spring has to bend ten thousand times, and come back every time. A sword only has to do it now and then. So who needs the better steel?'],
    B: ['A spring breaks, and the clock stops. A blade breaks, and somebody doesn’t come home. I’m not giving her the good bar so that a gentleman knows when it’s time for his lunch.', 'She can have the ends. They’re good ends! I’d make a knife out of them any day.'],
    ra: 'Every third bar! I’ve already cut the first one into strips. It bends like a blade of grass, do you want to see?', sa: 'Well, then I’ll go on sorting through the bag. Some of them are quite good, if you look for long enough. And I’ve got good eyes.', ta: 'You made that for me? It’s lovely steel. It even rings like a spring, listen. Sunniva wanted to know how you did it, and she had to ask me!',
    rb: 'I knew that you’d see it. You go down there yourself, you know what it’s like when something breaks in your hand.', sb: 'Every third one. So I’ll make three where I used to make two. My arm will remember you in the evening.', tb: 'I’ve had a look at your bar. Clean, even, and not a crack in it. If you do that now and then, she can have it, and I’ll keep my mouth shut.' },
  deer: { a: 'garden', b: 'forest', t: 'The deer', m: 'Something has eaten four rows of Bettany Reeve’s tulips in the night. It left hoofprints.', o: ['The foresters keep the deer away', 'The deer can walk where they like', 'Build a fence round the beds'], c: { h: 5 },
    A: ['They come out of the wood at night and eat my tulips. Only the heads! They walk along the row and take one after another, like guests at a wedding.', 'Gerda says that the deer were here first. That may be true, but the deer don’t have to pay rent. Couldn’t she keep them away a bit, at least in spring?'],
    B: ['She’s put her beds right across a path that they’ve been using for longer than this city has had walls. And now she’s surprised that somebody is walking on it.', 'I’m not going to shoot a deer because of a tulip. And if I chase them off, they go up to the road, and then the next cart hits one.'],
    ra: 'Thank you! Marit walks along the edge of the wood with a lantern every evening now. I gave her a bunch of whatever was left.', sa: 'Then I’ll plant daffodils. They don’t like daffodils. Nobody can say that I’m not learning anything.', ta: 'A real fence, with a gate! They stand there in the evening and look over it, so I’ve put out a bucket of old lettuce for them. Don’t tell Gerda.',
    rb: 'Thank you. I saw a doe with two fawns out there yesterday, right in the middle of the bed. I know, I know. But you should have seen them.', sb: 'So now Marit is out there every night, clapping her hands at deer. She’s told me what she thinks of it. I’d rather not repeat it.', tb: 'That’s a good fence. High enough, and there’s a gap on the side where their path goes. And I know about the lettuce, she needn’t think that I don’t.' },
  wall: { a: 'mine', b: 'delve', t: 'The room behind the wall', m: 'Work has stopped in one of the old galleries. Philippa Orme has drawn a chalk line across the floor, and nobody dares to step over it.', o: ['The miners go on digging', 'The miners wait until she has finished', 'Pay the miners to dig somewhere else'], c: { m: 1.4 },
    A: ['We broke through a wall the other day, and behind it there’s a room. Four walls, a bench, some scratches. And behind that there’s the best vein that I’ve seen in years.', 'And now she’s drawn a line on the floor, and nobody’s allowed to go past it. Twelve people are sitting on their lunch boxes, waiting for her to finish looking at a bench.'],
    B: ['They aren’t scratches, it’s writing! Somebody counted the days on that wall, every day for eleven years. I’ve only read the first three. Years, I mean.', 'They want to take the wall down to get at the vein. If they do that, nobody will ever know who it was. I only need a bit more time.'],
    ra: 'Right. I’ll see to it that they bring the bench up in one piece, at least. She can have that.', sa: 'All right, then we wait. The lads are playing cards down there. If she’s still reading at the end of the month, I’ll go in and read it to her.', ta: 'That’s decent of you. They’ve started on the other side, and it isn’t half bad. And now they go over to her in their break, to hear how the story goes on.',
    rb: 'Thank you! I’ve got as far as the seventh year. He had a mouse, did you know that? He drew it next to every single day.', sb: 'They brought me the bench. It’s a very nice bench. I’ve put it by the window, and I’ve written down everything that I could still remember.', tb: 'I can take as long as I like! And the miners come over at lunch, and I read to them. They want to know what happened to the mouse.' },
  brown: { a: 'brew', b: 'mine', t: 'The brown water', m: 'The well behind the brewhouse has been brown since yesterday. Somebody has hung a bucket of it on the gate of the mine.', o: ['The miners only pump at night', 'The miners pump whenever they need to', 'Pay for a wooden channel round the well'], c: { m: 1.3 },
    A: ['Look at that glass. No, hold it up to the window. That isn’t beer, that’s the water that I’d make the beer with.', 'They pump out the lower galleries and let it run down the hill, and a day later it’s in the well. You can’t brew with rust. I’ve told the foreman that. He told me that iron is good for the blood.'],
    B: ['I’ve got nine men standing up to their knees in it down there. If I stop the pumps, it’s up to their belts by the evening. So I’m not stopping the pumps.', 'It has to go somewhere! Water runs downhill, I didn’t invent that. And now there’s a bucket hanging on my gate, and the lads keep throwing coins in it.'],
    ra: 'So they pump at night, and by the morning it has settled. Good. I’ll send them a barrel. A small one.', sa: 'Then somebody will have to carry the water over from the fountain, two buckets at a time. I can’t carry buckets any more, so I’ll count them. Aloud.', ta: 'I had my chair carried out there, so that I could have a look at it. It’s a good channel. It doesn’t leak, and it goes round the well and not through it. The foreman was there too. We had a beer.',
    rb: 'Thank you. The lads will be glad, they’ve got dry boots now. And I’ll have that bucket sent back to him, with the coins in it. He can buy himself a lemonade.', sb: 'At night. So now I need a night shift for the pumps, and somebody who wants to do it. You wouldn’t like to, would you? No, I thought not.', tb: 'It’s two planks wide, and it goes straight down to the harbour. The lads raced walnut shells in it on the first day. And the old man gave me a beer and said that it wasn’t bad. The channel, he meant.' },
  petals: { a: 'cook', b: 'garden', t: 'The flowers in the salad', m: 'Something is missing from the window boxes in Guild Row. And there’s a new salad on the board at the Drowned Lantern, and it’s very colourful.', o: ['The cooks may pick what they need', 'Nobody picks anything without asking', 'Dig a flower bed just for the kitchen'], c: { h: 5 },
    A: ['They’re nasturtiums! You can eat them, they taste like pepper. I put three on a plate, and people order it who’ve never eaten anything green in their lives.', 'And they were hanging out over the street. I thought that it’s a bit like an apple on the wrong side of the fence. Bettany doesn’t see it like that.'],
    B: ['I planted those boxes in March. I watered them twice a day, because it’s so dry up there under the roofs. And then I came round the corner, and there were only stalks!', 'I wouldn’t even mind so much, you know. She could have asked me. I’d have said no, but she could have asked me.'],
    ra: 'You’re a treasure. I’ll only take every third one, and nobody will notice. And you get a salad from me.', sa: 'All right. Then it’s a salad with nothing on it, and I’ll write on the board whose fault that is. No, I won’t. But I did think about it.', ta: 'My own flower bed! It’s behind the kitchen, right next to the rain barrel. And Bettany comes over every morning to look at it, and then she stays for breakfast.',
    rb: 'Oh, thank you. She came and said sorry, and she’d brought the salad. I ate it. It was really good, and now I feel a bit bad about that.', sb: 'I see. Well, then I’ll plant something that tastes horrible. I’ve got a list. It’s quite a long list.', tb: 'We dug it together in the end, and she doesn’t know the first thing about plants! She wanted to put them in upside down. I haven’t laughed so much in weeks.' },
  carts: { a: 'farm', b: 'trade', t: 'The carts', m: 'There are eleven carts full of cabbages in front of the auction house. Lucian Gaunt has had to climb over one of them to get to his own door.', o: ['The carts stay where they are', 'No carts in front of the auction house', 'Clear the old yard behind the market for them'], c: { h: 5 },
    A: ['Where else are they supposed to stand? They’ve been on the road since three o’clock. The horses are tired, and the market is right there. So that’s where they stop.', 'He says that his customers have to walk through cabbage leaves. Well, so do mine. Mine don’t write letters about it.'],
    B: ['I have nothing against cabbages. I had one for supper. But yesterday a lady in white shoes came to look at a necklace, and she left again on the back of a cart. I don’t think that she meant to.', 'There’s a rule for this. No carts in front of the doors after eight o’clock. It’s from my grandfather’s time, and I’m told that the farmers took no notice of it then either.'],
    ra: 'Good. I’ll tell them to leave a gap for him, so that he can get to his door. A narrow one.', sa: 'Then they’ll have to unload at the gate and carry everything over. You can explain that to them yourself. They’re up at three, so you’ll have to get up early.', ta: 'There’s a trough for the horses in there, did you know that? Under all that rubbish! It’s the best place they’ve ever had. And Gaunt came to look at it, in his good shoes.',
    rb: 'I’m much obliged to you. I could walk to my own door this morning. I did it twice, and the second time was only for pleasure.', sb: 'As you wish. I’ve bought a pair of boots, and there’s a brush next to the door for the customers. One has to know when one has lost to a cabbage.', tb: 'An excellent solution. I walked over to see it, and somebody gave me a turnip. I didn’t know what to say. It’s on my desk now.' },
  chairs: { a: 'wood', b: 'trade', t: 'Chairs from abroad', m: 'There are two hundred chairs on the quay, and a sign that says that they cost nine crowns each. Somebody has already sat down on one of them, and it didn’t end well.', o: ['No more chairs from abroad', 'Everybody may sell what they like', 'Make a stamp for chairs that hold'], c: { h: 3 },
    A: ['Nine crowns for a chair! The wood alone costs more than that. I’ve had a look at one. It’s glued, it’s painted, and it’ll hold until somebody sits down on it after a good dinner.', 'The merchants bring them in by the shipload. And who’s going to pay a joiner for a chair now? There’s a law about weights, and there’s a law about bread. There ought to be one about chairs.'],
    B: ['There are a good many people in this city who have been sitting on crates. Now they can afford a chair. It’s not a good chair, I’ll give him that, but they can sit on it.', 'Nobody is forced to buy them. If Mr Birk’s chairs are better, and they are, people will notice. I’ve got two of his at home.'],
    ra: 'Thank you. I’ve already got two orders, and one of them is from somebody who bought one of those things. He brought me the pieces.', sa: 'Well, then they’ll learn it the hard way. I’ve put up a sign over my door that says “Repairs”. I think that I’m going to be busy.', ta: 'A little chair in a circle, and it only goes on the ones that hold. I sat down on every one of them myself. I haven’t sat down that much in forty years.',
    rb: 'Quite right, too. I’ll tell them to paint the price a little larger, and the word “sturdy” a little smaller.', sb: 'So two hundred chairs go back on the ship. The captain was very polite about it, and he charged us for both ways.', tb: 'An elegant solution. The cheap ones sell because they’re cheap, and the good ones sell because they’ve got your stamp on them. Everybody is making money, and it’s quiet again.' },
};
const WELL = { matthias: 'You’ve heard the foreman, and you’ve heard me. So?', roz: 'Go on, what do you think? I can take it.', gudrun: 'Well? You’ve talked to both of us. Say it straight.', sunniva: 'Well? You’ve heard both of us now. What do you think?', bram: 'Go on, then. You’ve heard her side too, so what do you say?', anselm: 'You’ve talked to both of us. So, what would you do?', gerda: 'I’m listening. What do you think?', henrike: 'I’d really like to know what you think. Even if you don’t agree with me!', astrid: 'So, what do you think? You can say it. I won’t throw anything.', bettany: 'You always see both sides of things. What would you do?', philippa: 'Tell me what you think. But tell me gently.', gaunt: 'I’d value your opinion. You’ve heard both of us, after all.' };
const back = k => rankOf(k) > 0, can = q => back(q.a) && back(q.b) && Math.max(rankOf(q.a), rankOf(q.b)) >= 2, money = q => Math.min(9000, Math.round((400 + S.rep.renown * 14) * q.c.m / 50) * 50), whoOf = k => GUILD[k].who, hoursOf = n => `${['', 'one', 'two', 'three', 'four', 'five', 'six'][n]} hours`;
const cur = () => { const c = S.qr?.cur; return c && QU[c.id] ? c : null; };

ASKERS.push(w => {
  const c = cur(); if (!c) return []; const Q = QU[c.id], me = w === whoOf(Q.a) ? 'a' : w === whoOf(Q.b) ? 'b' : null; if (!me) return []; const o = [];
  if (c.out) return c.oth || c.by === w ? [] : [{ t: 'Say how you settled it', note: 'New', fn: () => { c.oth = 1; end(); G.save(); say(w, Q[(c.out === 'c' ? 't' : c.out === me ? 'r' : 's') + me], [{ t: 'Something else', fn: () => G.talkTo(w) }, bye()]); } }];
  o.push({ t: `Ask about ${/^[A-Z]\w+ (glass|on|from|sees)/.test(Q.t) ? { domes: 'the forty glass domes', soot: 'the soot on the flowers', finds: 'the crate from the old halls', chairs: 'the chairs from abroad' }[c.id] : Q.t.replace(/^T/, 't')}`, note: c[me] ? null : 'New', fn: () => chain(w, Q[me.toUpperCase()], () => { c[me] = 1; sfx('quest'); G.save(); G.talkTo(w); }, 1) });
  if (c.a && c.b) o.push({ t: 'Say what you think about it', note: 'You have heard both sides', fn: () => settle(w) }); return o;
});
function settle(w) {
  const c = cur(), Q = QU[c.id], A = GUILD[Q.a], B = GUILD[Q.b], m = Q.c.m ? money(Q) : 0, late = Q.c.h && S.hour + Q.c.h > 26, go = out => decide(w, out);
  say(w, WELL[w], [{ t: Q.o[0], note: `The ${A.s} would like that`, fn: () => go('a') }, { t: Q.o[1], note: `The ${B.s} would like that`, fn: () => go('b') }, { t: Q.o[2], note: m ? `${crowns(m)}. Both can live with it` : late ? 'It’s too late for that today' : `It takes you ${hoursOf(Q.c.h)}. Both can live with it`, off: m ? S.money < m : late, fn: () => { if (m) pay(m); else G.clock(Q.c.h); go('c'); } }, { t: 'Something else', fn: () => G.talkTo(w) }]);
}
function decide(w, out) {
  const q = st(), c = cur(), Q = QU[c.id], me = w === whoOf(Q.a) ? 'a' : 'b', other = me === 'a' ? Q.b : Q.a; c.out = out; c.by = w; q.fx = out === 'c' ? { [Q.a]: .03, [Q.b]: .03 } : { [Q[out]]: .05, [out === 'a' ? Q.b : Q.a]: -.05 }; q.fd = S.day + LAST - 1;
  for (const k of [Q.a, Q.b]) { const good = out === 'c' ? 5 : Q[out] === k ? 8 : -5, h = homeOf(whoOf(k)); warm$quarrels(whoOf(k), good); if (h) mood(h, good / 4); } S.rep.renown += out === 'c' ? 4 : 1; gain$quarrels(XP$quarrels.favour * (out === 'c' ? 1.4 : 1)); S.stat.quarrels = (S.stat.quarrels || 0) + 1; (S.log ||= []).push(`Day ${S.day}. ${GUILD[Q.a].name} and ${GUILD[Q.b].name} had a quarrel, and you settled it: ${Q.o['abc'.indexOf(out)].toLowerCase()}.`); sfx(out === 'c' ? 'done' : 'quest'); changed('own'); changed('stock'); G.save();
  toast(out === 'c' ? `Both the ${GUILD[Q.a].s} and the ${GUILD[Q.b].s} give you 3% better prices for the next ${LAST} days.` : `For the next ${LAST} days, the ${GUILD[Q[out]].s} give you 5% better prices, and the ${GUILD[out === 'a' ? Q.b : Q.a].s} 5% worse ones.`, 'good', 9000); say(w, Q[(out === 'c' ? 't' : out === me ? 'r' : 's') + me], [bye()]); void other;
}
function end() { const q = st(); if (!q.cur) return; if (!q.past.includes(q.cur.id)) q.past.push(q.cur.id); q.cur = null; q.n = Math.max(q.n || 0, S.day + GAP); }

function morning(L) {
  const q = st(), c = q.cur; if (q.fx && q.fd < S.day) q.fx = null; if (c) { const Q = QU[c.id]; if (!Q || S.day - c.d >= 20 || c.out && S.day > q.fd) { if (Q && !c.out) L.push(`${GUILD[Q.a].name} and ${GUILD[Q.b].name} are talking to each other again. Neither of them wants to say how it ended.`); end(); } return; }
  if (q.n === undefined) { if (Object.values(QU).some(can)) q.n = S.day + 3; return; } if (S.day < q.n || S.day % 10 === 0) return; const K = Object.keys(QU).filter(k => !q.past.includes(k) && can(QU[k])); if (!K.length) return; const k = K[(S.day * 7 + K.length) % K.length], Q = QU[k]; q.cur = { id: k, d: S.day }; L.push(`${Q.m} You could ask ${GUILD[Q.a].name} and ${GUILD[Q.b].name} what happened.`);
}
function active() {
  const c = cur(); if (!c) return []; const Q = QU[c.id], A = GUILD[Q.a], B = GUILD[Q.b], X = c.out ? c.oth ? null : c.by === A.who ? B : A : !c.a ? A : !c.b ? B : A; if (!X) return []; return [{ id: 'quarrel', t: `A quarrel: ${Q.t.replace(/^(The|Forty|Who|Soot|Chairs)/, m => m.toLowerCase())}`, s: c.out ? `Tell ${X.name} how you settled it.` : c.a && c.b ? `You have heard both sides. Tell ${A.name} or ${B.name} what you think.` : `Ask ${X.name} about it.${c.a || c.b ? '' : ` And then ${B.name}.`}`, at: X.who }];
}
return { bind, QU, cur, morning, active };
})();
const Quarrel = $quarrels;
// ---- create.js
const $create = (() => {
// The screen where you make your character. You stand in dressing.js, and everything you change can be seen on you at once.
// open({ fresh, looks, done, back }): fresh: a new game is about to begin. looks: only your looks and your name, for a mirror at home













const pick = L => L[Math.floor(Math.random() * L.length)], rnd = (a, b) => a + Math.random() * (b - a), hex = v => '#' + v.toString(16).padStart(6, '0');
// ---------- what there is to choose from ----------
const SKINS = [0xf0c8ac, 0xe2b394, 0xd8a582, 0xd29b78, 0xc48b66, 0xb97e59, 0xa66e4a, 0x8d5a3b, 0x75492f, 0x5f3b27, 0x4a2d1e], EYES = [0x4a3018, 0x2c1a0e, 0x6a4a22, 0x4a5a2c, 0x3c6a4a, 0x4c6070, 0x3a6a9a, 0x7a8a92, 0x8a6a2a];
const HAIRC = [0x120d0a, 0x2a1c12, 0x3d2817, 0x553620, 0x6e4526, 0x8a5a30, 0xa87a42, 0xc79c5c, 0xdcc08a, 0x5e2814, 0x84401e, 0x6a655e, 0x9a948a, 0xd8d3c8];
const DYES = [0x5a4a38, 0x3a3028, 0x7a5a3c, 0x8a7a5c, 0xb8a684, 0xd8d0bc, 0x6a2620, 0x84422c, 0x8f6530, 0x4c5230, 0x34503e, 0x2f4e52, 0x2f4058, 0x4c5a70, 0x4a3650, 0x6c4452, 0x24242a, 0x5a5a5e];
const HAIRS = [['', 'None'], ['crop', 'Cropped'], ['short', 'Short'], ['short1', 'Parted'], ['slick', 'Combed back'], ['messy', 'Untidy'], ['afro', 'Round'], ['queue', 'Tied back'], ['bob', 'To the chin'], ['fringe', 'With a fringe'], ['slope', 'Longer in front'], ['shaggy', 'Shaggy'], ['curls', 'Curls'], ['long', 'Long'], ['wild', 'Long and wild'], ['braid', 'Braid'], ['bun', 'Bun'], ['braidbun', 'Braided bun']];
const BEARDS = [[0, 'None'], [1, 'Short'], [2, 'Full'], ['t', 'Moustache']], HEADS = [['', 'Even'], ['oval', 'Oval'], ['round', 'Round'], ['square', 'Square'], ['rectangular', 'Long'], ['invertedtriangular', 'Heart'], ['triangular', 'Pear'], ['diamond', 'Diamond']];
const OUTS = [['waist', 'Waistcoat'], ['coat', 'Coat'], ['apron', 'Apron'], ['dress', 'Dress'], ['robe', 'Robe']], HATL = [['', 'None'], ['cap', 'Cap'], ['brim', 'Wide brim'], ['straw', 'Straw hat'], ['scarf', 'Headscarf'], ['tricorn', 'Tricorn']];
const SCARS = [[0, 'None'], [1, 'Eyebrow'], [2, 'Cheek'], [3, 'Lip'], [4, 'Nose'], [5, 'Chin']];
// Every slider of the face: id, name, what it is called at either end, and the two shapes behind it. k: how strong it is at the end
const F = [
  ['Head', [['fh', 'Forehead', 'low', 'high', 'forehead-scale-vert-decr', 'forehead-scale-vert-incr', .6], ['ft', 'Temples', 'narrow', 'wide', null, 'forehead-temple-incr', .9], ['cb', 'Cheekbones', 'soft', 'strong', null, 'cheek-bones-incr', 1], ['cv', 'Cheeks', 'thin', 'full', 'cheek-volume-decr', 'cheek-volume-incr', .9], ['ci', 'Hollows', 'none', 'deep', null, 'cheek-inner-decr', .9]]],
  ['Eyes', [['es', 'Size', 'small', 'large', 'eye-scale-decr', 'eye-scale-incr', .9], ['et', 'Apart', 'close', 'wide', 'eye-trans-in', 'eye-trans-out', .8], ['ec', 'Corners', 'down', 'up', 'eye-corner2-down', 'eye-corner2-up', .9], ['eh', 'Opening', 'wide', 'narrow', null, 'eye-height2-decr', .9], ['ef', 'Eyelids', 'light', 'heavy', null, 'eye-eyefold-down', .9]]],
  ['Eyebrows', [['ba', 'Slant', 'worried', 'stern', 'eyebrows-angle-up', 'eyebrows-angle-down', .9], ['bt', 'Height', 'low', 'high', 'eyebrows-trans-down', 'eyebrows-trans-up', .8]]],
  ['Nose', [['nh', 'Width', 'narrow', 'broad', 'nose-scale-horiz-decr', 'nose-scale-horiz-incr', .9], ['nv', 'Length', 'short', 'long', 'nose-scale-vert-decr', 'nose-scale-vert-incr', .55], ['nd', 'Depth', 'flat', 'far out', null, 'nose-scale-depth-incr', .9], ['nc', 'Bridge', 'curved in', 'curved out', 'nose-curve-concave', 'nose-curve-convex', .9], ['nu', 'Hump', 'none', 'large', null, 'nose-hump-incr', .9], ['np', 'Tip', 'down', 'up', 'nose-point-down', 'nose-point-up', .9], ['nw', 'Tip width', 'fine', 'round', 'nose-point-width-decr', 'nose-point-width-incr', .9], ['nn', 'Nostrils', 'small', 'wide', null, 'nose-nostrils-width-incr', .9]]],
  ['Mouth', [['mh', 'Width', 'narrow', 'wide', 'mouth-scale-horiz-decr', 'mouth-scale-horiz-incr', .8], ['mu', 'Upper lip', 'thin', 'full', 'mouth-upperlip-volume-decr', 'mouth-upperlip-volume-incr', .9], ['ml', 'Lower lip', 'thin', 'full', null, 'mouth-lowerlip-volume-incr', .9], ['mt', 'Height', 'low', 'high', 'mouth-trans-down', 'mouth-trans-up', .7]]],
  ['Chin', [['cw', 'Width', 'pointed', 'wide', 'chin-width-decr', 'chin-width-incr', .9], ['ch', 'Height', 'short', 'long', 'chin-height-decr', 'chin-height-incr', .8], ['cp', 'Forward', 'receding', 'strong', 'chin-prominent-decr', 'chin-prominent-incr', .9], ['cj', 'Jaw', 'soft', 'angular', null, 'chin-bones-incr', .9]]],
  ['Ears', [['as', 'Size', 'small', 'large', 'ear-scale-decr', 'ear-scale-incr', .8], ['aw', 'Sticking out', 'flat', 'far', null, 'ear-wing-incr', .9], ['al', 'Lobes', 'small', 'long', null, 'ear-lobe-incr', .9]]],
], FL = F.flatMap(g => g[1]);
const SOFT = { cw: -.55, mu: .5, ml: .45, es: .6, nh: -.3, ch: -.35, bt: .3 }; // where a woman's face begins, as in figure.js
const NAMES = { she: ['Marit', 'Elspeth', 'Ada', 'Rosalind', 'Ines', 'Thea', 'Maud', 'Isolde', 'Katrin', 'Noor', 'Amara', 'Signe', 'Delphine', 'Yara'], he: ['Edmund', 'Anders', 'Jory', 'Lukas', 'Silas', 'Hugo', 'Rafe', 'Emeric', 'Idris', 'Bastian', 'Kofi', 'Leander', 'Tomas', 'Aldous'], they: ['Robin', 'Rowan', 'Sorrel', 'Merrit', 'Quin', 'Ellis', 'Ash', 'Sacha', 'Linden', 'Marlow'] }, SUR = ['Fairweather', 'Hallam', 'Ashdown', 'Pell', 'Winterbourne', 'Thackeray', 'Lowe', 'Hartley', 'Merriman', 'Skye', 'Aldridge', 'Brandvold', 'Carrow', 'Fenn', 'Stroud', 'Whitlock', 'Amsel', 'Norcross'];
// The shapes behind the sliders, as figure.js wants them. sl: { id: -1 to 1 }
function shapes(L) { const o = {}, s = L.sl || {}, base = L.f ? SOFT : {}; for (const [id, , , , a, b, k] of FL) { const v = clamp((base[id] || 0) + (s[id] || 0) * k, -1, 1); if (b) o[b] = v > 0 ? v : 0; if (a) o[a] = v < 0 ? -v : 0; } if (L.head) o['head-' + L.head] = .5; for (const k in o) if (!o[k] && !(k in KEEP)) delete o[k]; return o; }
const KEEP = { 'chin-width-decr': 1, 'mouth-upperlip-volume-incr': 1, 'mouth-lowerlip-volume-incr': 1, 'eye-scale-incr': 1, 'chin-bones-incr': 1, 'nose-scale-horiz-decr': 1, 'chin-height-decr': 1, 'eyebrows-trans-up': 1 }; // figure.js would put its own value there
const nearest = c => { let b = 0, d = 1e9; SKIN.forEach((s, i) => { const q = [16, 8, 0].reduce((a, h) => a + Math.abs((s >> h & 255) - (c >> h & 255)), 0); if (q < d) { d = q; b = i; } }); return b; };
function randomLook(f = Math.random() < .5 ? 1 : 0) {
  const tone = pick(SKINS), skin = nearest(tone), dark = skin > 2, age = Math.random() < .7 ? rnd(.2, .42) : rnd(.42, .8), L = { ...Me.FIRST, f, tone, skin, age, h: (f ? .955 : 1.02) + rnd(-.045, .045), w: rnd(.95, 1.1), belly: Math.random() < .3 ? rnd(.1, .6) : 0, mus: rnd(.1, .7), hair: age > .7 ? pick(HAIRC.slice(-3)) : pick(dark ? HAIRC.slice(0, 3) : HAIRC.slice(0, 11)), eye: pick(dark ? EYES.slice(0, 3) : EYES), smile: rnd(.12, .4), fr: Math.random() < .25 ? rnd(.3, 1) : 0, scar: Math.random() < .12 ? 1 + Math.floor(Math.random() * 5) : 0, brow: 1 + Math.floor(Math.random() * 4), beard: 0, tash: 0, hat: '', eth: [dark ? .9 : skin === 2 ? .2 : 0, Math.random() < .12 ? .8 : 0] };
  L.hs = pick(f ? ['short', 'bob', 'long', 'braid', 'bun', 'braidbun', 'wild', 'fringe', 'slope', 'shaggy', 'curls', ...(dark ? ['afro', 'crop'] : [])] : ['crop', 'short', 'short1', 'slick', 'messy', 'queue', ...(dark ? ['afro'] : ['long'])]); if (!f && Math.random() < .4) L.beard = pick([1, 2]); if (!f && !L.beard && Math.random() < .12) L.tash = 1;
  dressUp(L); faceUp(L); return L;
}
function dressUp(L) { L.out = pick(L.f ? ['dress', 'dress', 'waist', 'coat', 'apron'] : ['waist', 'waist', 'coat', 'apron']); const d = pick(DYES), e = pick(DYES.slice(0, 6)); L.c1 = d; L.c2 = L.out === 'dress' ? pick([d, e]) : e; L.c3 = pick([0xd8d0bc, 0xb8a684, 0x8a7a5c]); L.neckC = pick([0x6a2620, 0x2f4e52, 0x8f6530, 0xd8d0bc]); }
function faceUp(L) { L.sl = {}; const n = 9; for (let i = 0; i < n; i++) { const q = pick(FL); L.sl[q[0]] = Math.round((q[4] && Math.random() < .5 ? -1 : 1) * rnd(.2, .7) * 20) / 20; } L.head = pick(HEADS)[0]; L.fx = shapes(L); }

// Man and woman each have hair, a beard and clothes of their own. Whoever switches gets something that suits, and whoever switches back finds everything as it was
const OWN = ['head', 'hs', 'beard', 'tash', 'beardC', 'brow', 'out', 'c1', 'c2', 'c3', 'neck', 'neckC', 'hat', 'hatC', 'straw'];
function swap(L, f, own) {
  own[L.f] = { ...Object.fromEntries(OWN.filter(k => k in L).map(k => [k, L[k]])), tied: L.beardC === undefined || L.beardC === L.hair }; const o = own[f], dark = L.skin > 2; L.f = f;
  if (o) { for (const k of OWN) if (k in o) L[k] = o[k]; else delete L[k]; if (o.tied) delete L.beardC; return; }
  L.hs = pick((f ? ['long', 'braid', 'bun', 'braidbun', 'bob', 'curls', 'fringe', ...(dark ? ['afro'] : [])] : ['crop', 'short', 'short1', 'slick', 'messy', ...(dark ? ['afro'] : [])]).filter(k => k !== L.hs)); L.tash = 0; L.beard = !f && Math.random() < .4 ? pick([1, 2]) : 0; delete L.beardC; L.brow = f ? pick([1, 2]) : pick([3, 4]);
  if (f) { const c = L.c1; dressUp(L); L.out = 'dress'; L.c1 = c; L.c2 = pick([c, ...DYES.slice(0, 6)]); } else if (L.out === 'dress') { const c = L.c1; dressUp(L); L.c1 = c; } if (!f && L.hat === 'scarf') L.hat = ''; if (f && /^(square|rect|tri)/.test(L.head || '')) L.head = 'oval';
}
// ---------- the place ----------
class Create {
  constructor(o) {
    this.o = o; const m = S.me || {}; this.m = { n: m.n || '', s: m.s || '', p: m.p || '', look: null, tr: '', up: m.up || '', gifts: [...(m.gifts || [])], flaw: m.flaw || '', keep: m.keep || '', pick: m.pick || '' }; this.L = m.look ? structuredClone(m.look) : null;
    const h = S.hour; S.hour = 8.1; try { this.I = new Indoors(DRESSING, { use() { }, id: 'shop' }); } finally { S.hour = h; } this.scene = this.I.scene; this.camera = this.I.camera; this.zoom = this.z = 0; this.yaw = this.y = .42; this.spin = 0; this.at = V3(-.05, 0, -.18); this.t = 0; this.tale = o.fresh ? TALE : TALE.slice(1); this.pages = o.looks ? LOOKS.concat('name') : [...LOOKS, ...this.tale]; this.page = 'body'; this.mir = new Mirror(this.scene, { ...GLASS, far: 20 });
    if (!this.L) { this.L = { ...randomLook(), hat: '' }; } this.sure = !!m.p; if (!this.m.p) this.m.p = this.L.f ? 'she' : 'he'; if (!this.m.n) { this.m.n = pick(NAMES[this.m.p]); this.m.s = pick(SUR); this.auto = 1; } this.build();
  }
  enter() {
    const h = S.hour; S.hour = 8.1; try { this.I.enter(); } finally { S.hour = h; } input.wantLock = false; hud.dot(false); this.ui(); this.show(this.page);
  }
  // Nothing here moves with the hour
  photo() { this.I.photo(); }
  leave() { this.box?.remove(); this.box = null; this.camera.clearViewOffset(); }
  dispose() { this.leave(); this.p?.dispose(); if (this.p) forget(this.p.s); this.mir.dispose(); this.I.free(); }
  // The body is made anew after every change, which takes about a hundredth of a second
  build() {
    const L = this.L; L.fx = shapes(L); L.me = 1; const s = structuredClone(L); if (!s.hat) delete s.hat; const old = this.p, t0 = performance.now(), p = new Person(s, this.scene); p.place(this.at.x, 0, this.at.z, this.y); if (old) { p.t = old.t; p.ph = old.ph; p.ly = old.ly; p.lp = old.lp; p.blink = old.blink; old.dispose(); if (JSON.stringify(old.s) !== JSON.stringify(s)) forget(old.s); } p.update(0); this.p = p; this.cost = damp(this.cost ?? 20, performance.now() - t0, 1, .4); this.due = 0;
  }
  change(now) { if (now) return this.build(); this.due ||= performance.now() + Math.min(160, this.cost * 2.2); }
  update(dt) {
    this.t += dt; const I = this.I, C = this.camera, t = I.t += dt, p = this.p; if (this.due && performance.now() > this.due) this.build();
    this.z = damp(this.z, this.zoom, 5, dt); this.yaw += this.spin * dt; this.spin *= Math.exp(-4 * dt); this.y = damp(this.y, this.yaw, 12, dt); this.p.place(this.at.x, 0, this.at.z, this.y);
    const k = this.z, sc = p.root.scale.y, eye = p.K.J['l-eye'][1] * sc, wide = C.aspect > 1.9 ? 1 : 0, d = lerp(2.52, 1.06, k), y = lerp(.90 * sc, eye - .035, k), back = Math.sin(this.y) * .0; C.fov = lerp(wide ? 46 : 45, 25, k); C.position.set(this.at.x + back, lerp(1.28, eye + .02, k), this.at.z + d); C.lookAt(this.at.x, y, this.at.z + lerp(0, .06, k));
    const w = innerWidth, h = innerHeight, r = this.side?.getBoundingClientRect(), off = r && r.width < w * .9 ? Math.round((w - r.left) / 2) : 0; if (off !== this.off || w !== this.w0 || h !== this.h0) { this.off = off; this.w0 = w; this.h0 = h; C.setViewOffset(w, h, off, 0, w, h); } C.updateProjectionMatrix(); C.updateMatrixWorld();
    const f = Math.cos(this.y); p.look = f > .25 ? C.position : null; p.update(dt);
    for (const [i, q] of I.lamps.entries()) q.l.intensity = (q.on ?? q.k) * (.93 + .1 * noise3(t * 5, i * 9, 0)); for (const q of I.fl) { q.f.scale.set(q.s, q.s * (1 + .16 * noise3(t * 6, q.i * 5, 1)), q.s); q.f.quaternion.copy(C.quaternion); } if (Math.random() < dt * 9) { const q = I.size; I.dust.add((Math.random() - .5) * q.w * .8, .4 + Math.random() * 2, (Math.random() - .5) * q.d * .8, (Math.random() - .5) * .03, -.012, (Math.random() - .5) * .03, { life: 7, size: .006, c: [.9, .8, .6], a: .4, fadeIn: .3 }); } I.dust.update(dt); this.mir.draw(C, k < .5);
  }
  // ---------- the window at the side ----------
  ui() {
    this.box?.remove(); const stage = el('div', 'cstage'); this.side = el('div', 'cside'); this.box = el('div', 'creator' + (this.o.looks ? ' looks' : ''), stage, this.side); document.getElementById('ui').prepend(this.box); this.tip = el('div', 'ctip', input.touch ? 'Drag to turn. Pinch to look closer.' : 'Drag to turn. Scroll to look closer.'); this.eyeB = btn('Look closer', () => { this.zoom = this.zoom > .5 ? 0 : 1; this.label(); }); stage.append(this.tip, el('div', 'cview', btn('Turn', () => { this.yaw += PI / 2; }), this.eyeB));
    const P = new Map(); let pd = 0; stage.addEventListener('pointerdown', e => { if (e.target.closest('button') || e.button) return; P.set(e.pointerId, [e.clientX, e.clientY]); pd = 0; try { stage.setPointerCapture(e.pointerId); } catch { /* already lifted again */ } this.tip.classList.add('gone'); });
    stage.addEventListener('pointermove', e => { const q = P.get(e.pointerId); if (!q) return; if (P.size === 1) { const dx = e.clientX - q[0]; this.yaw += dx * .0085; } q[0] = e.clientX; q[1] = e.clientY; if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) { this.zoom = clamp(this.zoom + (d - pd) / 260); this.label(); } pd = d; } }); const up = e => { P.delete(e.pointerId); pd = 0; }; stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up); stage.addEventListener('wheel', e => { e.preventDefault(); this.zoom = clamp(this.zoom - Math.sign(e.deltaY) * .16); this.label(); }, { passive: false });
  }
  label() { const t = this.eyeB; if (t) t.textContent = this.zoom > .5 ? 'Step back' : 'Look closer'; }
  show(id, keep) {
    const top = keep ? this.body?.scrollTop || 0 : 0; this.page = id; const i = this.pages.indexOf(id), tale = TALE.includes(id), g = this.o.looks ? null : el('div', 'cgroup', ...[['How you look', LOOKS], ['Who you are', this.tale]].map(([n, L]) => { const b = btn(n, () => this.show(L[0])); b.classList.toggle('on', L.includes(id)); return b; })), set = this.o.looks ? this.pages : tale ? this.tale : LOOKS, last = i === this.pages.length - 1;
    const tabs = el('div', 'ctabs', set.map(q => { const b = btn(PAGE[q].n, () => this.show(q)); b.classList.toggle('on', q === id); if (this.need(q)) b.classList.add('need'); return b; })); if (!keep) { if (!tale || id === 'name') { this.zoom = id === 'face' || id === 'hair' ? 1 : 0; this.label(); } }
    this.body = el('div', 'cbody', PAGE[id].f(this)); this.side.replaceChildren(...[g, tabs, this.body, el('div', 'cfoot', PAGE[id].r ? btn('Surprise me', () => { PAGE[id].r(this); this.show(id, 1); }) : null, this.o.back && i === 0 ? btn('Back', () => this.o.back()) : i > 0 ? btn('Back', () => this.show(this.pages[i - 1])) : null, last || this.o.looks ? btn(this.o.fresh ? 'Begin' : 'Done', () => this.finish(), { pri: 1 }) : btn('Next', () => this.show(this.pages[i + 1]), { pri: 1 }))].filter(Boolean)); this.body.scrollTop = top;
  }
  again() { this.show(this.page, 1); }
  slots() { return 2 + (this.m.flaw ? 1 : 0); }
  // What is still missing on a page, in words
  need(q) { const m = this.m; if (this.o.looks && q !== 'name') return ''; if (q === 'trade' && !m.tr) return 'a trade'; if (q === 'up' && !m.up) return 'where you grew up'; if (q === 'gifts') { const n = this.slots() - m.gifts.length; if (n > 0) return n > 1 ? `${n} gifts` : 'one more gift'; if (m.gifts.includes('knew') && !m.pick) return 'the skill that you know already'; } if (q === 'keep' && !m.keep) return 'something that you brought with you'; if (q === 'name' && !m.n.trim()) return 'a name'; return ''; }
  finish() {
    const L = this.pages.filter(q => this.need(q)); if (L.length) { const w = L.map(q => this.need(q)); toast(`You still have to choose ${w.length > 1 ? w.slice(0, -1).join(', ') + ' and ' + w[w.length - 1] : w[0]}.`, '', 5000); return this.show(L[0]); }
    this.build(); const m = this.m, out = { ...(S.me || {}), n: m.n.trim(), s: m.s.trim(), p: m.p, look: structuredClone(this.L) }; if (!this.o.looks) Object.assign(out, { ...(this.o.fresh ? { tr: m.tr } : {}), up: m.up, gifts: m.gifts, flaw: m.flaw, keep: m.keep, pick: m.gifts.includes('knew') ? m.pick : '' }); sfx('quest'); this.o.done(out);
  }
}

// ---------- the pages ----------
const row = (n, a, b, v, min, max, step, fn) => { const i = el('input'); i.type = 'range'; i.min = min; i.max = max; i.step = step; i.value = v; i.setAttribute('aria-label', n); i.oninput = () => fn(+i.value); return el('label', 'csl', el('b', '', n), el('i', '', a), i, el('i', '', b)); };
const chips = (L, cur, fn, cls = '') => el('div', 'cchips ' + cls, L.map(([k, n]) => { const b = btn(n, () => fn(k)); b.classList.toggle('on', k === cur); return b; }));
const dots = (L, cur, fn, what) => el('div', 'cdots', L.map((c, i) => { const b = el('button', ''); b.style.background = hex(c); b.setAttribute('aria-label', `${what} ${i + 1}`); b.classList.toggle('on', c === cur); b.onclick = e => { e.stopPropagation(); b.blur(); sfx('click'); fn(c); }; return b; }));
const h4 = t => el('h4', '', t);
const set = (c, k, v, soft) => { c.L[k] = v; c.change(!soft); if (!soft) c.again(); };
const cards = (o, on, fn, more) => el('div', 'ccards', Object.entries(o).map(([k, q]) => { const b = el('button', 'ccard' + (on(k) ? ' on' : ''), el('b', '', q.n), el('span', '', q.d), ...(more?.(k, q) || []).map(t => el('small', '', t))); b.onclick = e => { e.stopPropagation(); b.blur(); sfx('click'); fn(k); }; return b; }));

const PAGE = {
  body: { n: 'Body', r: c => { const f = c.L.f, k = randomLook(f); Object.assign(c.L, { h: k.h, w: k.w, belly: k.belly, mus: k.mus, tone: k.tone, skin: k.skin, eth: k.eth, age: k.age }); c.change(1); }, f: c => { const L = c.L; return [
    h4('Body'), chips([[1, 'Woman'], [0, 'Man']], L.f, f => { if (f === L.f) return; const d = L.f ? .955 : 1.02; L.h = clamp(L.h - d + (f ? .955 : 1.02), .9, 1.09); swap(L, f, c.own ||= {}); if (!c.sure) { c.m.p = f ? 'she' : 'he'; if (c.auto) c.m.n = pick(NAMES[c.m.p]); } c.change(1); c.again(); }),
    row('Height', 'short', 'tall', L.h, L.f ? .89 : .94, L.f ? 1.03 : 1.09, .005, v => set(c, 'h', v, 1)), row('Build', 'slim', 'broad', L.w, .92, 1.2, .01, v => set(c, 'w', v, 1)), row('Belly', 'flat', 'round', L.belly || 0, 0, 1, .05, v => set(c, 'belly', v, 1)), L.f ? null : row('Muscles', 'few', 'many', L.mus ?? .3, 0, 1, .05, v => set(c, 'mus', v, 1)), row('Age', 'young', 'old', L.age, .19, .9, .01, v => set(c, 'age', v, 1)),
    h4('Skin'), dots(SKINS, L.tone ?? SKIN[L.skin], v => { L.tone = v; L.skin = nearest(v); const d = L.skin > 2; if (!L.ethOwn) L.eth = [d ? .9 : L.skin === 2 ? .2 : 0, L.eth?.[1] || 0]; c.change(1); c.again(); }, 'Skin'),
    h4('Features'), chips([['E', 'Northern'], ['A', 'Southern'], ['S', 'Eastern']], (L.eth?.[1] || 0) > .4 ? 'S' : (L.eth?.[0] || 0) > .4 ? 'A' : 'E', k => { L.eth = k === 'S' ? [0, .9] : k === 'A' ? [.9, 0] : [0, 0]; L.ethOwn = 1; c.change(1); c.again(); }),
  ]; } },
  face: { n: 'Face', r: c => { faceUp(c.L); c.L.eye = pick(c.L.skin > 2 ? EYES.slice(0, 3) : EYES); c.change(1); }, f: c => { const L = c.L; L.sl ||= {}; return [
    h4('Shape'), chips(HEADS, L.head || '', v => set(c, 'head', v)), h4('Colour of your eyes'), dots(EYES, L.eye, v => set(c, 'eye', v), 'Eyes'), row('Expression', 'serious', 'smiling', L.smile ?? .22, 0, .7, .02, v => set(c, 'smile', v, 1)),
    ...F.flatMap(([n, R]) => [h4(n), ...R.map(([id, t, a, b, neg]) => row(t, a, b, L.sl[id] || 0, neg ? -1 : 0, 1, .05, v => { if (v) L.sl[id] = v; else delete L.sl[id]; c.change(); }))]),
    h4('Freckles'), row('Freckles', 'none', 'many', L.fr || 0, 0, 1, .05, v => set(c, 'fr', v, 1)), h4('A scar'), chips(SCARS, L.scar || 0, v => set(c, 'scar', v)), el('div', 'acts', btn('Plain face again', () => { L.sl = {}; L.head = ''; L.fr = 0; L.scar = 0; c.change(1); c.again(); })),
  ]; } },
  hair: { n: 'Hair', r: c => { const k = randomLook(c.L.f); Object.assign(c.L, { hs: k.hs, hair: k.hair, beard: k.beard, tash: k.tash, brow: k.brow }); c.change(1); }, f: c => { const L = c.L; return [
    h4('Hair'), chips(HAIRS, L.hs, v => set(c, 'hs', v)), h4('Colour'), dots(HAIRC, L.hair, v => { if (L.beardC === L.hair) L.beardC = v; set(c, 'hair', v); }, 'Hair'), h4('Eyebrows'), chips([[1, 'Fine'], [2, 'Arched'], [3, 'Straight'], [4, 'Heavy']], L.brow ?? (L.f ? 1 : 3), v => set(c, 'brow', v)),
    h4('Beard'), chips(BEARDS, L.beard ? L.beard : L.tash ? 't' : 0, v => { L.beard = v === 't' ? 0 : v; L.tash = v === 't' ? 1 : 0; c.change(1); c.again(); }), ...(L.beard || L.tash ? [h4('Colour of your beard'), dots(HAIRC, L.beardC ?? L.hair, v => set(c, 'beardC', v), 'Beard')] : []),
  ]; } },
  wear: { n: 'Clothes', r: c => { dressUp(c.L); c.change(1); }, f: c => { const L = c.L, o = L.out; return [
    h4('What you wear'), chips(OUTS, o, v => set(c, 'out', v)), h4({ coat: 'Coat', waist: 'Waistcoat', apron: 'Neckerchief', dress: 'Dress', robe: 'Robe' }[o]), dots(DYES, o === 'apron' ? L.neckC : L.c1, v => { if (o === 'apron') { L.neckC = v; L.neck = 'kerchief'; } else L.c1 = v; c.change(1); c.again(); }, 'Colour'),
    ...(o === 'robe' ? [] : [h4(o === 'dress' ? 'Skirt' : 'Trousers'), dots(DYES, L.c2, v => set(c, 'c2', v), 'Colour')]), ...(o === 'coat' || o === 'apron' || o === 'dress' ? [h4({ coat: 'Waistcoat', apron: 'Shirt', dress: 'Blouse' }[o]), dots(DYES, L.c3, v => set(c, 'c3', v), 'Colour')] : []), ...(o === 'waist' ? [h4('Neckerchief'), dots(DYES, L.neckC, v => set(c, 'neckC', v), 'Colour')] : []),
    h4('Hat'), chips(HATL, L.hat || '', v => { L.hat = v; L.straw = v === 'straw' ? 1 : 0; if (v) L.hatC = v === 'straw' ? 0xc9a55e : L.hatC && L.hatC !== 0xc9a55e ? L.hatC : 0x3a3428; c.change(1); c.again(); }), ...(L.hat && L.hat !== 'straw' ? [h4('Colour of your hat'), dots(DYES, L.hatC, v => set(c, 'hatC', v), 'Colour')] : []),
  ]; } },
  trade: { n: 'Trade', r: c => { c.m.tr = pick(KEYS); }, f: c => [el('p', 'cp', 'What do you do for a living? That is how you begin, and you can learn all the others later. The dots say how hard the first weeks will be.'), cards(Object.fromEntries(KEYS.slice().sort((a, b) => TRADE[a].hard - TRADE[b].hard).map(k => [k, { n: TRADE[k].n, d: TRADE[k].day }])), k => c.m.tr === k, k => { c.m.tr = k; c.again(); }, k => [`${'\u25cf'.repeat(TRADE[k].hard)}${'\u25cb'.repeat(5 - TRADE[k].hard)} ${HARD[TRADE[k].hard]}`, TRADE[k].why])] },
  up: { n: 'Past', r: c => { c.m.up = pick(Object.keys(Me.UPS)); }, f: c => [el('p', 'cp', 'Where did you grow up? You learned something there, and somebody from those days lives in Caldmere now.'), cards(Me.UPS, k => c.m.up === k, k => { c.m.up = k; c.again(); }, (k, q) => [`You already know \u201c${SKILL[q.sk].n}\u201d (${BRANCH[SKILL[q.sk].b].n.toLowerCase()}). ${desc(q.sk)}`, q.w])] },
  gifts: { n: 'Gifts', r: c => { const L = Object.keys(Me.GIFTS).filter(k => k !== 'knew').sort(() => Math.random() - .5); c.m.gifts = L.slice(0, c.slots()); }, f: c => { const m = c.m, n = c.slots(); return [
    el('p', 'cp', `What are you good at? Choose ${n === 2 ? 'two. If you also choose a flaw, you may have a third.' : 'three.'}`), el('p', 'cnum', `${m.gifts.length} of ${n} chosen`), cards(Me.GIFTS, k => m.gifts.includes(k), k => { if (m.gifts.includes(k)) m.gifts = m.gifts.filter(q => q !== k); else { if (m.gifts.length >= n) m.gifts.shift(); m.gifts.push(k); } c.again(); }, (k, q) => Me.words(q.g)),
    ...(m.gifts.includes('knew') ? [h4('Which skill did you know already?'), known(c)] : []),
  ]; } },
  flaw: { n: 'Flaw', f: c => { const L = Object.fromEntries(Object.entries(Me.FLAWS).filter(([, q]) => c.o.fresh || !q.start)), m = c.m, off = () => { while (m.gifts.length > c.slots()) m.gifts.pop(); }; return [el('p', 'cp', 'Nobody is perfect. You don\u2019t have to choose one of these, but if you do, you get a third gift.'), cards({ '': { n: 'None', d: 'You can\u2019t think of any. That may be one.' }, ...L }, k => m.flaw === k, k => { m.flaw = k; off(); c.again(); }, (k, q) => q.e ? [q.e] : [])]; } },
  keep: { n: 'Keepsake', r: c => { c.m.keep = pick(Object.keys(Me.KEEPS)); }, f: c => [el('p', 'cp', 'What is the one thing from home that you would never sell?'), cards(Me.KEEPS, k => c.m.keep === k, k => { c.m.keep = k; c.again(); }, (k, q) => Me.words(q.g))] },
  name: { n: 'Name', r: c => { c.m.n = pick(NAMES[c.m.p] || NAMES.they); c.m.s = pick(SUR); c.auto = 1; }, f: c => { const m = c.m, inp = (k, t, max) => { const i = el('input', 'txt'); i.type = 'text'; i.maxLength = max; i.value = m[k]; i.spellcheck = false; i.autocomplete = 'off'; i.setAttribute('aria-label', t); i.oninput = () => { m[k] = i.value; if (k === 'n') c.auto = 0; }; i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') i.blur(); }; return el('label', 'cname', el('b', '', t), i); }; return [
    el('p', 'cp', 'What do they call you? Your name will be on the sign over your shop, and on the letters that you get.'), inp('n', 'First name', 18), inp('s', 'Surname', 20), h4('When people talk about you, they say'), chips([['she', 'She'], ['he', 'He'], ['they', 'They']], m.p, v => { m.p = v; c.sure = 1; if (c.auto) m.n = pick(NAMES[v]); c.again(); }), ...(c.o.looks ? [] : [h4('In short'), short9(c)]),
  ]; } },
};
const LOOKS = ['body', 'face', 'hair', 'wear'], TALE = ['trade', 'up', 'gifts', 'flaw', 'keep', 'name'], HARD = ['', 'The easiest start', 'A fairly easy start', 'Neither easy nor hard', 'A hard start', 'The hardest start'];
const desc = id => { const d = SKILL[id]?.d; try { return typeof d === 'function' ? d(1) : d || ''; } catch { return ''; } };
function known(c) { const L = Me.FIRSTS().filter(id => id !== Me.UPS[c.m.up]?.sk), s = el('select', ''); s.append(el('option', '', 'Choose a skill')); s.firstChild.value = ''; let g = null, b = ''; for (const id of L) { const q = SKILL[id]; if (q.b !== b) { b = q.b; g = el('optgroup'); g.label = BRANCH[b].n; s.append(g); } const o = el('option', '', q.n); o.value = id; g.append(o); } s.value = c.m.pick || ''; s.onchange = () => { c.m.pick = s.value; sfx('click'); c.again(); }; return el('div', 'cknown', s, c.m.pick ? el('p', '', desc(c.m.pick)) : null); }
const short9 = c => { const m = c.m, U = Me.UPS[m.up], L = []; if (c.o.fresh && TRADE[m.tr]) L.push(`You are ${TRADE[m.tr].one}.`); if (U) L.push(`You grew up ${U.n[0].toLowerCase() + U.n.slice(1)}.`); if (m.gifts.length) L.push('Your gifts: ' + m.gifts.map(k => Me.GIFTS[k].n.toLowerCase()).join(', ') + '.'); if (m.flaw) L.push(`Your flaw: ${Me.FLAWS[m.flaw].n.toLowerCase()}.`); if (m.keep) L.push(`You brought ${Me.KEEPS[m.keep].n.toLowerCase()}.`); return el('div', 'cshort', L.map(t => el('p', '', t))); };
return { shapes, randomLook, swap, Create };
})();
const { Create } = $create;
// ---- craft_filigree.js
const $craft_filigree = (() => {
// Filigree at the bench: draw the wire, twist it, lay it into the pattern, set the grains, and solder it all in one go.
// The patterns and how they sit on a piece are in filwork.js; who may do it, and what it costs, is in filbench.js.










const CY = 3.3, R = 1.92, H = R * .8, Y0 = R * .2, RW = H * .024, glow = (c, a = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), transparent: true, opacity: a, depthTest: false, side: THREE.DoubleSide }), TEAL = [.5, 1.9, 1.6];
const metal = (al, r = .2) => new THREE.MeshStandardMaterial({ metalness: 1, roughness: r, color: new THREE.Color(...al.c) });
const petal = (i, x, y) => { const a = i / 8 * TAU, r = Y0 + y * H, s = x * H; return [Math.sin(a) * r + Math.cos(a) * s, Math.cos(a) * r - Math.sin(a) * s]; };
// The same line with points at even distances
const even = (L, n) => { const D = [0]; for (let i = 1; i < L.length; i++) D.push(D[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); const all = D[D.length - 1], o = []; let j = 0; for (let i = 0; i <= n; i++) { const d = i / n * all; while (j < D.length - 2 && D[j + 1] < d) j++; const t = (d - D[j]) / Math.max(1e-6, D[j + 1] - D[j]); o.push([lerp(L[j][0], L[j + 1][0], t), lerp(L[j][1], L[j + 1][1], t)]); } o.len = all; return o; };

class Filigree extends Macro {
  // o: { it: the finished piece, al: its metal, wal: the metal of the wire, wc: what that is made of, p: pattern, home: at your own bench, name, sk, describe(r), onDone(r), onCancel(started) }
  constructor(o) {
    super({ fov: 32, set: !!o.home }); this.o = o; this.K = o.sk || (() => 0); this.A = FPAT[o.p]; this.score = {}; if (!o.home) this.cellar(); this.dofA = 8; { const l = new THREE.PointLight(0xffe2b8, 15, 22, 1.6); this.lamp = l; l.position.set(-4.6, 7.4, 4.6); this.scene.add(l); }
    this.steps = [['Draw the wire', this.sDraw], ['Twist it', this.sTwist], ['Lay the pattern', this.sLay], ['Set the grains', this.sGrain], ['Solder', this.sHeat]]; this.si = -1; ui.show('Filigree', `${this.A.n}, ${o.name}`, this.steps.map(q => q[0])); this.next();
  }
  cellar() { // the stone bench by the pillar in the great forge, and the light of the fire a long way behind it
    const s = this.scene, r = RNG(4); this.candles = []; const st = mat('flag', { vc: false, rep: [2.2, .8], color: 0x8a8378, id: 'filbench' }); add(s, rbox(26, 1.2, 9.4, .14, 3), st, 0, -.6, .6).receiveShadow = true; add(s, new THREE.PlaneGeometry(60, 30), new THREE.MeshStandardMaterial({ color: 0x14100d, roughness: 1 }), 0, 9, -16); for (const x of [-9.5, 9.5]) add(s, cyl(1.5, 1.5, 22, 28), mat('ashlar', { vc: false, rep: [3, 5], color: 0x6a6258, id: 'filpillar' }), x, 9, -9.5); const fl = new THREE.PointLight(0xff7a2a, 160, 40, 1.5); fl.position.set(3, 5, -13); s.add(fl); this.glow = fl;
    for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(.16 + r() * .12, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.1, .3).multiplyScalar(.5 + r()) })); m.position.set(-8 + i * 2 + r(), 4.6 + r() * 4.4, -14); s.add(m); } add(s, lathe([[0, 0], [.7, 0], [.74, .1], [.62, .9], [.7, 1.0], [.6, 1.02], [.5, .2], [0, .16]], 32), M.brass(), -5.2, 0, -1.4); for (let i = 0; i < 5; i++) add(s, cyl(.05, .06, 2.1, 8), i % 2 ? M.steel() : M.handle(), -5.2 + (r() - .5) * .5, 1.1, -1.4 + (r() - .5) * .5, (r() - .5) * .4, 0, (r() - .5) * .4);
  }
  btns(L = []) { ui.buttons([...L, { label: 'Put it down', fn: () => { if (!this.over) this.o.onCancel?.(this.si > 0); } }]); }
  next() { stopLoops(); this.tick = null; ui.clear(); input.lift = 0; this.G?.removeFromParent(); this.G = null; this.si++; ui.step(this.si); this.btns(); if (this.si >= this.steps.length) return this.show(); this.steps[this.si][1].call(this); }
  mark(k, v, good, bad) { v = clamp(v); v += (1 - v) * .08 * this.K('even'); this.score[k] = v = clamp(v); ui.flash(v > .82 ? good : v > .5 ? 'Good enough' : bad, v > .5 ? 'good' : 'bad'); sfx(v > .5 ? 'good' : 'bad'); }
  after(t, fn) { let k = t; this.tick = dt => { k -= dt; this.idle?.(dt); if (k <= 0) { this.idle = null; fn(); } }; }
  stage(y = 0) { const g = this.G = new THREE.Group(); g.position.y = y; this.scene.add(g); return g; }
  update(dt) { if (this.glow) this.glow.intensity = 150 + 30 * Math.sin(this.t * 7) * Math.sin(this.t * 3.1); this.tick?.(dt); this.base(dt); }

  // ---------- 1. through the draw plate, three times, and thinner every time ----------
  sDraw() {
    const G = this.stage(), wm = metal(this.o.wal), W = 1 + .15 * this.K('fildraw'), X1 = 4.1; this.cam([.1, 3.8, 12.6], [.1, 1.2, 0], 1); ui.hint(`Hold ${input.touch ? 'your finger down' : 'the mouse button'} to pull. Pull evenly: too fast, and the wire snaps.`);
    add(G, rbox(.9, .7, 3.4, .06), M.handle(), -1, .35, 0); add(G, rbox(.2, 2.1, 2.8, .04), M.steel(), -1, 1.55, 0); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) add(G, new THREE.TorusGeometry(.1 - i * .009, .02, 8, 22), M.brass(), -1 + s * .105, 1.95, 1.05 - i * .35, 0, PI / 2); for (const z of [-1.1, 1.1]) add(G, cyl(.09, .09, .3, 6), M.iron(), -1, .74, z);
    add(G, cyl(.62, .62, .1, 36), M.handle(), -4.5, 1.95, -.32, PI / 2); add(G, cyl(.62, .62, .1, 36), M.handle(), -4.5, 1.95, .32, PI / 2); const sp = add(G, new THREE.TorusGeometry(.38, .13, 10, 40), wm, -4.5, 1.95, 0); sp.scale.z = 1.7; for (const z of [-.45, .45]) add(G, rbox(.24, 2.0, .1, .03), M.iron(), -4.5, 1.0, z); add(G, rbox(1.2, .12, 1.2, .03), M.iron(), -4.5, .06, 0);
    const a = add(G, new THREE.CylinderGeometry(1, 1, 1, 12).rotateZ(PI / 2), wm, 0, 1.95, 0), b = add(G, new THREE.CylinderGeometry(1, 1, 1, 12).rotateZ(PI / 2), wm, 0, 1.95, 0), T = new THREE.Group(); G.add(T); for (const s of [-1, 1]) { const q = new THREE.Group(); T.add(q); q.rotation.z = s * .06; add(q, rbox(.7, .1, .2, .03), M.steel(), .2, s * .08, 0); add(q, rbox(2.2, .09, .15, .04), M.steel(), 1.55, s * .13, 0, 0, 0, s * .06); } add(T, cyl(.09, .09, .34, 16), M.brass(), .5, 0, 0, PI / 2); T.position.y = 1.95;
    let n = 0, x = 0, v = 0, ok = 0, all = 0, hot = 0, snap = 0, back = 0, far = 0; const LEN = X1 + .6, rad = k => [.105, .08, .06, .044][k], place = () => { const xa = -4.5, xb = -1.1, xc = -.9, xd = -.6 + x; a.position.x = (xa + xb) / 2; a.scale.set(xb - xa, rad(n), rad(n)); b.position.x = (xc + xd) / 2; b.scale.set(Math.max(.02, xd - xc), rad(n + 1), rad(n + 1)); T.position.x = xd; }; place(); this.probe = { v: () => v, z: () => z(), n: () => n };
    const z = () => { const m = .54 + .1 * Math.sin(far * 1.15 + n), w = (.135 - .018 * n) * W; return [m - w, m + w]; };
    this.tick = dt => {
      if (snap > 0) { snap -= dt; T.position.x += dt * 1.6; if (snap <= 0) { x = Math.max(0, x - 1.3); place(); } return; } if (back > 0) { back -= dt; x = damp(x, 0, 8, dt); place(); if (back <= 0) { x = 0; place(); } return; }
      const on = input.down; v = clamp(v + (on ? 1.05 : -1.25) * dt * (.55 + .45 * (on ? 1 - v * .5 : 1))); const [lo, hi] = z(), good = v >= lo && v <= hi; if (v > .02) { x += v * dt * 2.5; far += v * dt * 2; all += dt; ok += good ? dt : v > hi ? -.2 * dt : 0; } sp.rotation.z -= v * dt * 3; loop('grind', v > .05 ? .1 + v * .35 : 0); hot = v > .93 ? hot + dt : Math.max(0, hot - dt * 2); T.position.z = v > .8 ? Math.sin(this.t * 60) * .012 : 0;
      ui.gauge('v', { label: `Pull, ${['first', 'second', 'third'][n]} hole`, v, zone: [lo, hi], text: v < lo ? 'Too slow' : good ? 'Even' : 'Too fast' }); place(); if (hot > .3) { hot = 0; v = 0; snap = .7; all += 1.4; loop('grind', 0); sfx('dull'); ui.flash('It snapped', 'bad'); b.scale.x *= .6; return; }
      if (x >= LEN) { v = 0; n++; loop('grind', 0); sfx('tick'); if (n < 3) { n--; back = .7; n++; } else { n = 2; place(); this.mark('draw', ok / Math.max(.5, all) * 1.12, 'As thin as a hair', 'Thick here, thin there'); this.after(.9, () => this.next()); } }
    };
  }

  // ---------- 2. two wires become one cord ----------
  sTwist() {
    const G = this.stage(), wm = metal(this.o.wal), X0 = -3.2, X1 = 2.6, N = 180, KS = 7, r = .075, need = 13, W = 1 + .15 * this.K('fildraw'); this.cam([.3, 3.8, 10.4], [.3, 1.3, 0]); ui.hint(`Hold ${input.touch ? 'your finger down' : 'the mouse button'} to turn the crank. It goes on turning for a moment after you let go, so stop a little early.`);
    for (const [x, w] of [[X0 - .5, .9], [X1 + .9, 1.2]]) { add(G, rbox(w, .3, 1.8, .05), M.handle(), x, .15, 0); add(G, rbox(.34, 1.7, .5, .05), M.iron(), x, 1.0, 0); } add(G, new THREE.TorusGeometry(.17, .045, 10, 28, PI * 1.6), M.steel(), X0 - .12, 1.6, 0, 0, 0, PI * .2); const C = new THREE.Group(); C.position.set(X1, 1.6, 0); G.add(C); add(C, cyl(.1, .1, 1.7, 16), M.steel(), .85, 0, 0, 0, 0, PI / 2); add(C, new THREE.TorusGeometry(.13, .04, 8, 24), M.steel(), 0, 0, 0, 0, PI / 2); add(C, rbox(.14, 1.3, .2, .04), M.steel(), 1.7, .55, 0); add(C, cyl(.14, .16, .8, 18), M.handle(), 2.1, 1.1, 0, 0, 0, PI / 2);
    const mk = () => { const g = new THREE.BufferGeometry(), I = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * KS * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * KS * 3), 3)); for (let i = 0; i < N - 1; i++) for (let k = 0; k < KS; k++) { const a = i * KS + k, b = i * KS + (k + 1) % KS; I.push(a, a + KS, b, b, a + KS, b + KS); } g.setIndex(I); const m = add(G, g, wm, 0, 1.6, 0); m.frustumCulled = false; return g; }, g1 = mk(), g2 = mk();
    const form = tw => { const L = X1 - X0; for (const [g, o] of [[g1, 0], [g2, PI]]) { const P = g.attributes.position, Q = g.attributes.normal; for (let i = 0; i < N; i++) { const t = i / (N - 1), a = o + tw * TAU * t, d = lerp(.105, r * .98, smooth(0, 3, tw)) * (.35 + .65 * smooth(0, .05, Math.min(t, 1 - t))), sl = Math.atan(TAU * tw * d / L), cy = Math.cos(a) * d, cz = Math.sin(a) * d; for (let k = 0; k < KS; k++) { const f = k / KS * TAU, u = Math.cos(f), w = Math.sin(f), ny = u * Math.cos(a) - w * Math.sin(a) * Math.cos(sl), nz = u * Math.sin(a) + w * Math.cos(a) * Math.cos(sl), nx = w * Math.sin(sl); P.setXYZ(i * KS + k, X0 + L * t + nx * r, cy + ny * r, cz + nz * r); Q.setXYZ(i * KS + k, nx, ny, nz); } } P.needsUpdate = Q.needsUpdate = true; } }; form(0);
    let tw = 0, v = 0, st = 0, idle = 0; const Z = [(need - 1.0 * W) / 17, (need + 1.0 * W) / 17]; this.probe = { v: () => v, tw: () => tw, need };
    this.tick = dt => {
      const on = input.down; v = clamp(v + (on ? 1.1 : -1.5) * dt); if (on) { st = 1; idle = 0; } tw += v * dt * 5.2; C.rotation.x = tw * TAU; if (v > 0) form(tw); loop('grind', v > .05 ? .06 + v * .16 : 0); ui.gauge('t', { label: 'Turns', v: tw / 17, zone: Z, text: tw < Z[0] * 17 ? 'Still loose' : tw > Z[1] * 17 ? 'Too tight' : 'Tight and even' });
      if (tw > 16.4) { v = 0; loop('grind', 0); sfx('dull'); this.mark('twist', .2, '', 'It has kinks in it'); return this.after(.9, () => this.next()); }
      if (st && v <= 0) { idle += dt; if (tw > Z[0] * 17 - 2.4 && idle > .5) { loop('grind', 0); const e = Math.abs(tw - need) / W; this.mark('twist', 1 - Math.max(0, e - .35) * .42, 'A perfect cord', tw > need ? 'It has kinks in it' : 'It is still a little loose'); this.after(.9, () => this.next()); } }
    };
  }

  // ---------- the plate on its block of charcoal, for the last three steps ----------
  plate() {
    this.key.intensity = 5; const G = this.stage(CY); G.rotation.x = -.42; add(G, rbox(5.2, 5.0, .7, .12), new THREE.MeshStandardMaterial({ color: 0x141312, roughness: .97 }), 0, 0, -.5); add(G, rbox(5.6, .26, 1.1, .06), M.iron(), 0, -2.6, -.4); { const q = add(G, rbox(.5, 3.6, .3, .06), M.iron(), 0, -1.5, -2.35); q.rotation.x = .6; } this.pm = metal(this.o.al, .42); this.pm.color.multiplyScalar(.72); this.wm = metal(this.o.wal, .18); const p = add(G, cyl(R * 1.1, R * 1.1, .12, 88), this.pm, 0, 0, -.075, PI / 2); p.receiveShadow = true; add(G, new THREE.TorusGeometry(R * 1.1, .035, 10, 96), this.pm, 0, 0, -.02); for (const a of [.5, 2.6, 4.7]) add(G, cyl(.05, .05, .24, 10), M.steel(), Math.cos(a) * R * 1.17, Math.sin(a) * R * 1.17, -.03, PI / 2);
    for (const y of this.A.L) { const r = Y0 + y * H; add(G, flat([...Array(121)].map((_, i) => [Math.sin(i / 120 * TAU) * r, Math.cos(i / 120 * TAU) * r]), RW * 1.3), this.wm).castShadow = true; } add(G, new THREE.SphereGeometry(Y0 * .27, 20, 14), this.wm, 0, 0, Y0 * .12); return G;
  }
  // where you point, on the plate
  at() { this.G.updateMatrixWorld(); const n = V3(0, 0, 1).transformDirection(this.G.matrixWorld); this.plane.setFromNormalAndCoplanarPoint(n, V3().setFromMatrixPosition(this.G.matrixWorld)); this.ray.setFromCamera(input, this.camera); const p = this.ray.ray.intersectPlane(this.plane, V3()); return p ? this.G.worldToLocal(p) : null; }
  focusOn(x, y, d) { this.G.updateMatrixWorld(); const l = this.G.localToWorld(V3(x, y, 0)), c = this.G.localToWorld(V3(x * .8, y - .3, d)); this.cam(c.toArray(), l.toArray()); }

  // ---------- 3. follow the lines with the tweezers ----------
  sLay() {
    const G = this.plate(), touch = input.touch, k3 = this.K('fillay'), LIM = (touch ? .125 : .095) * (1 + .12 * k3), PULL = (touch ? .5 : .42) + .04 * k3, OFF = LIM * 3.2; this.focusOn(0, R * .62, 6.4); ui.hint(touch ? 'Put a finger down anywhere and slide it along the line. The wire goes the way your finger goes.' : 'Hold the mouse button and follow the line with the wire.');
    const L = this.A.S.map(s => { const q = s.map(p => petal(0, p[0], p[1])); return even(q, Math.max(14, Math.round(even(q, 40).len / .035))); }), laid = this.laid = []; const strip = (P, w, m, z) => { const n = P.length, a = new Float32Array(n * 6), I = []; for (let i = 0; i < n; i++) { const p = P[Math.max(0, i - 1)], q = P[Math.min(n - 1, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / l * w, ny = (q[0] - p[0]) / l * w; a.set([P[i][0] + nx, P[i][1] + ny, z, P[i][0] - nx, P[i][1] - ny, z], i * 6); if (i < n - 1) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); } m.geometry.dispose(); m.geometry = new THREE.BufferGeometry(); m.geometry.setIndex(I); m.geometry.setAttribute('position', new THREE.BufferAttribute(a, 3)); };
    const mk = (m, o) => { const q = new THREE.Mesh(new THREE.BufferGeometry(), m); q.renderOrder = o; q.frustumCulled = false; G.add(q); return q; }, ghost = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .62, depthWrite: false }); for (const s of L) { const q = mk(ghost, 1); strip(s, .016, q, .006); } const pale = this.o.al.c.reduce((a, b) => a + b, 0) > 1.2, TL = pale ? [.0, .36, .33] : TEAL /* it has to be seen on silver as well as on black metal */, wide = mk(glow(TL, pale ? .2 : .12), 6), rib = mk(glow(TL, .92), 7), tip = new THREE.Mesh(new THREE.CircleGeometry(.03, 18), glow([2.6, 2.6, 2.5], .9)); tip.renderOrder = 9; G.add(tip);
    const Tw = this.tweezers(G), wire = mk(this.wm, 0); wire.castShadow = true; let i = -1, P = null, n = 0, pr = 0, mode = 'go', wt = 0, T = [0, R * .5], F0 = T, Hd = [0, 0], held = 0, path = [], err = 0, m = 0, told = 0, lost = 0, lp = null, lift = .4, q8 = []; const sc = [];
    const start = () => { i++; P = L[i]; n = P.length - 1; pr = 0; mode = 'go'; wt = 0; F0 = [...T]; path = []; err = m = 0; strip(P, .013, rib, .012); strip(P, LIM, wide, .009); if (i === 1) ui.hint(''); this.btns([{ label: 'Leave it like this', key: 'F', code: 'KeyF', fn: () => fin() }]); }; start();
    const settle = () => { const g = flat(path.length > 3 ? path : P, RW); laid.push(g); for (let k = 0; k < 8; k++) q8.push([k * .045, g, k]); wire.geometry.dispose(); wire.geometry = new THREE.BufferGeometry(); };
    const fin = () => { if (mode === 'end') return; mode = 'end'; const did = sc.length / L.length; while (laid.length < sc.length) laid.push(flat(L[laid.length], RW)); this.nLaid = laid.length; wide.visible = rib.visible = tip.visible = Tw.visible = false; loop('grind', 0); this.focusOn(0, .1, 8.6); this.mark('lay', sc.length ? sc.reduce((a, b) => a + b, 0) / sc.length * Math.pow(did, .8) : 0, 'Every line where it belongs', 'The lines wander a little'); for (const [, g, k] of q8) this.put(g, k); q8 = []; this.after(1.5, () => this.next()); };
    this.probe = { mode: () => mode, i: () => i, T: () => T, ahead: k => P[Math.min(n, Math.round(pr + k / P.len * n))] };
    this.tick = dt => {
      q8 = q8.filter(q => { q[0] -= dt; if (q[0] > 0) return 1; this.put(q[1], q[2]); return 0; }); const p = this.at(), dn = input.down, dx = p && lp ? [p.x - lp[0], p.y - lp[1]] : [0, 0]; lp = p ? [p.x, p.y] : null; lift = damp(lift, mode === 'lay' && dn ? 0 : .3, 12, dt);
      if (mode === 'go') { wt += dt * 2.2; const e = smooth(0, 1, wt); T = [lerp(F0[0], P[0][0], e), lerp(F0[1], P[0][1], e)]; if (wt >= 1) { mode = 'lay'; held = 0; } }
      else if (mode === 'lay') {
        if (!dn) held = 0; else if (!held) { held = 1; Hd = [...T]; } else { Hd[0] += dx[0]; Hd[1] += dx[1]; }
        if (dn) {
          let b = Math.floor(pr), bd = 9; for (let j = b; j <= Math.min(n, b + Math.ceil(.22 / (P.len / n))); j++) { const d = Math.hypot(P[j][0] - Hd[0], P[j][1] - Hd[1]); if (d < bd) { bd = d; b = j; } }
          if (bd > OFF) { lost += dt; const k = 1 - Math.exp(-3 * dt); Hd[0] += (T[0] - Hd[0]) * k; Hd[1] += (T[1] - Hd[1]) * k; if (lost > .25 && this.t - told > 2.5) { told = this.t; sfx('dull'); ui.flash('Off the line', 'bad'); } }
          else { lost = 0; const X = lerp(Hd[0], P[b][0], PULL), Y = lerp(Hd[1], P[b][1], PULL), ex = X - T[0], ey = Y - T[1], d = Math.hypot(ex, ey), s = Math.min(d, (2.3 + .25 * k3) * dt); if (d > 1e-5) { T[0] += ex / d * s; T[1] += ey / d * s; } { const a = Hd[0] - T[0], e = Hd[1] - T[1], l = Math.hypot(a, e); if (l > .34) { Hd[0] = T[0] + a / l * .34; Hd[1] = T[1] + e / l * .34; } } let c = Math.floor(pr), cd = 9; for (let j = c; j <= Math.min(n, c + 5); j++) { const q = Math.hypot(P[j][0] - T[0], P[j][1] - T[1]); if (q < cd) { cd = q; c = j; } } if (c > pr) { err += Math.pow(clamp((cd - LIM * .16) / LIM), 1.2) * (c - pr); m += c - pr; pr = c; } const l = path[path.length - 1]; if (!l || Math.hypot(l[0] - T[0], l[1] - T[1]) > .03) { path.push([...T]); if (path.length > 3) { wire.geometry.dispose(); wire.geometry = flat(path, RW); } } loop('grind', s > .002 ? .05 : 0); }
          if (pr >= n - 2.5) { sc.push(clamp(1 - err / Math.max(1, m) * 1.25)); path.push([...P[n]]); settle(); sfx('tick'); if (i + 1 < L.length) start(); else { mode = 'wait'; wt = .5; loop('grind', 0); } }
        } else loop('grind', 0);
      } else if (mode === 'wait') { wt -= dt; if (wt <= 0) return fin(); }
      if (mode !== 'end') { tip.position.set(T[0], T[1], .03); Tw.position.set(T[0], T[1], .05 + lift); }
    };
  }
  put(g, k) { const m = new THREE.Mesh(g, this.wm); m.rotation.z = -k / 8 * TAU; m.castShadow = m.receiveShadow = true; this.G.add(m); return m; }
  tweezers(G) { const g = new THREE.Group(); for (const s of [-1, 1]) { const q = add(g, new THREE.CylinderGeometry(.012, .06, 2.6, 8).translate(0, -1.3, 0), M.steel(), 0, 0, 0); q.scale.z = .5; q.rotation.set(-2.2, 0, s * .035 + PI * .86, 'ZXY'); q.position.x = s * .012; } G.add(g); return g; }
  // everything that has been laid so far, on a fresh plate
  relay() { for (const g of this.laid || []) for (let k = 0; k < 8; k++) this.put(g, k); }

  // ---------- 4. the grains ----------
  sGrain() {
    const G = this.plate(); this.relay(); const k3 = this.K('fillay'), TOL = (input.touch ? .15 : .11) * (1 + .12 * k3), all = []; for (let k = 0; k < 8; k++) for (const [x, y, s] of this.A.G) all.push({ p: petal(k, x, y), s, k }); const by = q => Math.min(q.k, 8 - q.k) * 10 + (q.k > 4 ? 5 : 0), L = [...all].sort((a, b) => by(a) - by(b)).slice(0, 8), rest = all.filter(q => !L.includes(q)), ball = new THREE.IcosahedronGeometry(1, 2); this.grains = []; this.focusOn(0, R * .56, 6.4); if (input.touch) input.lift = 46; ui.hint(input.touch ? 'Hold a finger down to carry a grain, and let go when it is right above a ring.' : 'Click on every ring to set a grain of gold there.'.replace('gold', this.o.wname || 'metal'));
    const rm = glow([2.6, 1.9, .5], .95), Q = L.map(q => { const m = new THREE.Mesh(new THREE.RingGeometry(.062, .085, 28), rm); m.position.set(q.p[0], q.p[1], .1); m.renderOrder = 8; G.add(m); return { ...q, m, on: 1 }; }), Tw = this.tweezers(G), g0 = new THREE.Mesh(ball, this.wm); g0.scale.setScalar(.05); G.add(g0); let was = 0, sum = 0, n = 0, end = 0, wait = 0, q8 = []; const drop = (x, y, s) => { const m = new THREE.Mesh(ball, this.wm); m.scale.setScalar(.05 * s); m.position.set(x, y, .045 * s); m.castShadow = true; G.add(m); this.grains.push([x, y, s]); };
    this.probe = { Q, at: () => this.at() }; const fin = () => { if (end) return; end = 1; for (const q of Q) q.m.visible = false; Tw.visible = g0.visible = false; this.focusOn(0, .1, 8.6); rest.forEach((q, i) => q8.push([.1 + i * .025, q])); this.mark('grain', sum / Q.length, 'Like dew on a web', 'Some of them have rolled away'); }; this.btns([{ label: 'That is enough', key: 'F', code: 'KeyF', fn: fin }]);
    this.tick = dt => {
      if (end) { q8 = q8.filter(q => { q[0] -= dt; if (q[0] > 0) return 1; const e = (1 - this.score.grain) * .05; drop(q[1].p[0] + (Math.random() - .5) * e, q[1].p[1] + (Math.random() - .5) * e, q[1].s); return 0; }); end += dt; if (end > 2.9) this.next(); return; }
      const p = this.at(), dn = input.down, hit = input.touch ? was && !dn : dn && !was; was = dn; wait -= dt; if (p) { const z = hit || wait > 0 ? .06 : .16; Tw.position.set(p.x, p.y, z + .04); g0.position.set(p.x, p.y, z); g0.visible = wait <= 0; Tw.visible = true; }
      if (hit && p && wait <= 0) { let b = null, bd = 9; for (const q of Q) if (q.on) { const d = Math.hypot(q.p[0] - p.x, q.p[1] - p.y); if (d < bd) { bd = d; b = q; } } if (bd > TOL * 2.4) { sfx('dull'); ui.flash('Not there', 'bad'); } else { b.on = 0; b.m.visible = false; const v = clamp(1.12 - Math.pow(bd / TOL, 1.4) * .5); sum += v; n++; const k = .45; drop(lerp(p.x, b.p[0], k), lerp(p.y, b.p[1], k), b.s); sfx('tick'); wait = .16; if (n === 1) ui.hint(''); if (n >= Q.length) fin(); } }
      ui.gauge('n', { label: 'Grains', v: n / Q.length, text: `${n} of ${Q.length}` });
    };
  }

  // ---------- 5. the flame, and the one moment when the solder runs ----------
  sHeat() {
    const G = this.plate(); this.relay(); const ball = new THREE.IcosahedronGeometry(1, 1), GR = (this.grains || []).map(([x, y, s]) => { const m = new THREE.Mesh(ball, this.wm); m.scale.setScalar(.05 * s); m.position.set(x, y, .045 * s); m.castShadow = true; G.add(m); return m; }), W = 1 + .16 * this.K('filheat'), Z = [.7, .7 + .13 * W]; this.focusOn(0, -.1, 8.8); ui.hint(`Hold ${input.touch ? 'your finger down' : 'the mouse button'} to bring the flame closer. When the solder begins to shine, keep it there until it has run everywhere. A little too hot, and the wire melts.`);
    const To = new THREE.Group(); G.add(To); add(To, new THREE.CylinderGeometry(.09, .06, 2.4, 16).translate(0, 1.5, 0), M.brass()); add(To, cyl(.12, .12, .2, 16), M.brass(), 0, .36, 0); const fl = new THREE.Mesh(new THREE.ConeGeometry(.15, 1.6, 20, 1, true).rotateX(PI).translate(0, -.5, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(.35, .8, 2.4), transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })), fi = new THREE.Mesh(new THREE.ConeGeometry(.08, .8, 16, 1, true).rotateX(PI).translate(0, -.1, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 2.4, 3.2), transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false })); To.add(fl, fi); To.rotation.set(1.0, 0, -.7); const li = new THREE.PointLight(0x9fc8ff, 0, 8, 1.6); G.add(li);
    let T = .12, v = 0, run = 0, over = 0, t = 0, end = 0, near = 0; const NEED = 2.1, base = this.wm.color.clone(), rough = this.wm.roughness; this.probe = { T: () => T, v: () => v, Z, run: () => run };
    this.tick = dt => {
      if (end) { end += dt; T = damp(T, .1, 1.6, dt); near = damp(near, 0, 5, dt); } else { t += dt; const on = input.down; near = damp(near, on ? 1 : 0, 5, dt); v = damp(v, on ? .34 * (1.15 - T) + .06 : -.17 * T - .02, 3.4, dt); T = clamp(T + v * dt); const inn = T >= Z[0] && T <= Z[1]; if (inn) run += dt; else if (T > Z[1]) { over += dt * (1 + (T - Z[1]) * 9); if (!this.wn || this.t - this.wn > 1.6) { this.wn = this.t; ui.flash('The wire is melting', 'bad'); sfx('hiss', .3); } GR.forEach((m, i) => { m.position.y -= dt * .02 * (1 + i % 3); m.scale.z = Math.max(.02, m.scale.z - dt * .008); }); }
        loop('fire', .25 + near * .5); ui.gauge('h', { label: 'Heat', v: T, zone: Z, text: T < Z[0] - .12 ? 'Not yet' : T < Z[0] ? 'Nearly' : inn ? 'It runs!' : 'Too hot' }); ui.gauge('r', { label: 'Solder', v: run / NEED, text: run >= NEED ? 'Everywhere' : '' });
        if (run >= NEED || over > 3.2) { end = .001; loop('fire', 0); sfx('hiss', .5); ui.hint(''); this.steam(0, CY, .5, 16, 1.2); this.mark('heat', over > 3.2 ? .15 : 1 - over * .3 - Math.max(0, t - 22) * .01, 'It ran at exactly the right moment', 'Some of the wire has melted'); } }
      const h = smooth(.45, 1, T); for (const m of [this.pm, this.wm]) m.emissive.setRGB(h * .85, h * .17, h * .02); { const s = clamp((T - Z[0] + .05) / .08) * (end ? clamp(1 - end) : 1); this.wm.emissive.r += s * .5; this.wm.emissive.g += s * .36; this.wm.emissive.b += s * .12; this.wm.roughness = lerp(rough, .06, s); this.wm.color.copy(base).multiplyScalar(1 + s * .3); }
      const a = this.t * 1.7, x = Math.sin(a) * .9 * near, y = Math.cos(a * 1.3) * .7 * near; To.position.set(lerp(2.6, x + .5, near), lerp(2.6, y + .55, near), lerp(1.6, .75, near)); fl.scale.set(1 + .1 * Math.sin(this.t * 40), .9 + .12 * Math.sin(this.t * 33), 1); this.key.intensity = lerp(5, 1.6, h); if (this.lamp) this.lamp.intensity = lerp(15, 4, h); li.position.set(x, y, .8); li.intensity = near * 9; To.visible = near > .02 || !end; if (end > 1.7) this.next();
    };
  }

  // ---------- the finished piece ----------
  total() { const s = this.score, v = k => s[k] ?? 0; return clamp(v('draw') * .14 + v('twist') * .13 + v('lay') * .36 + v('grain') * .16 + v('heat') * .21); }
  show() {
    this.over = 1; this.key.intensity = 9; this.lamp.intensity = 15; ui.buttons([]); const q = this.total(), o = this.o, it = { ...o.it, fg: { p: o.p, c: o.wc }, sc: { ...o.it.sc, fil: q } }, g = itemGroup(it, { noChain: 1 }), b = new THREE.Box3().setFromObject(g), c = b.getCenter(V3()), sz = b.getSize(V3()), k = 4 / Math.max(sz.x, sz.y, sz.z), S = new THREE.Group(), T = new THREE.Group(); g.position.copy(c).negate(); T.add(g); T.scale.setScalar(k); T.position.y = .32 + sz.y * k / 2; S.add(T); this.scene.add(S); add(S, lathe([[0, 0], [1.2, 0], [1.26, .08], [1.14, .2], [.5, .3], [0, .32]], 56), M.handle()); this.cam([0, 7.2, 9.4], [0, 1.5 + sz.y * k * .12, 0]); const fz = ROOM[o.it.design]?.[0]?.n?.[2]; let st = 0; if (fz) T.rotation.set(-.14, fz > 0 ? 0 : PI, 0, 'YXZ'); this.tick = dt => { st += dt; if (fz) { T.rotation.y = (fz > 0 ? 0 : PI) + .62 * Math.sin(st * .7); T.rotation.x = -.14 * fz; } else T.rotation.y += dt * .5; }; /* something flat only turns to and fro, so that you always see its good side */ sfx(q > .8 ? 'quest' : 'good');
    const d = o.describe?.({ q }) || ''; ui.step(9); setTimeout(() => { if (this.gone) return; ui.reveal({ name: `${o.name}, ${this.A.n.toLowerCase()}`, grade: grade(q), bars: [['Wire', this.score.draw], ['Cord', this.score.twist], ['Lines', this.score.lay], ['Grains', this.score.grain], ['Solder', this.score.heat]].map(([n, v]) => [n, v ?? 0]), text: d, buttons: [{ label: 'Done', pri: 1, key: 'E', code: 'KeyE', fn: () => o.onDone({ q, s: this.score }) }] }); }, 1500);
  }
  dispose() { this.gone = 1; super.dispose(); }
}
return { Filigree };
})();
const { Filigree } = $craft_filigree;

// ---- startwords.js
const $startwords = (() => {
// What people say on your first days, depending on the trade that you came to Caldmere with. The rules are in starts.js, the letter is in trades.js.
// key: Josse, when you have seen the house and he gives you the key to a place where you can work. note: what lies on the table there (on paper, nobody reads it out). hi: the person who gave you the key, when you meet.
// ask, thanks: the favour that Josse asks of you. q: the goals on the screen, [title, what to do]. mark: how you make yourself known if you have nothing for a stall.
// What Ysolde Marchetti says to people who don't come as goldsmiths. hi: before you are in any guild. join: about the guild of your own trade. hall: why it only says "Guild Hall" over the door
const YS = {
  hi: {
    clock: 'You live in Thale’s house, don’t you? And you repair clocks. Henrike Tack told me about you. She doesn’t talk much, but she talked about you for quite a while.',
    glass: 'You live in Thale’s house, don’t you? And you work with glass. Astrid Dorrit told me about you. She doesn’t often praise anybody, so I was curious.',
    smith: 'You live in Thale’s house, don’t you? And you’re the new blacksmith on the Millstream. Sunniva Garrow says that you know how to hold a hammer. From her, that’s a lot.',
    wood: 'You live in Thale’s house, don’t you? And you have the woodworking shop in Linden Square. Anselm Birk told me. He’s very happy that somebody’s working in there again.',
    herb: 'You live in Thale’s house, don’t you? And you have the herb shop in Linden Square. Half of my apprentices were coughing last winter. I wish you’d been here then.',
    trade: 'You live in Thale’s house, don’t you? And you buy and sell goods. Lucian Gaunt told me about you. He thinks that you have a good eye for a price.',
    brew: 'You live in Thale’s house, don’t you? And you have the small brewhouse on the Millstream. When the wind is right, I can smell the malt up here. I like it.',
    inn: 'You live in Thale’s house, don’t you? And you have the cookshop in Linden Square. Two of my apprentices had their supper there yesterday. They told everybody about it.',
    farm: 'You live in Thale’s house, don’t you? And you have a field outside the gate. Gudrun Thwaite told me about you. We don’t see many farmers in here, and I think that’s a pity.',
    delve: 'You live in Thale’s house, don’t you? And you go down into the old cellars. Philippa Orme told me about you. Please be careful down there. I knew people who weren’t.',
  },
  hall: 'This was the hall of the goldsmiths once, and every other guild had a hall of its own. They sold them in the Hunger Winter, to buy grain. We were the only ones who kept ours. So I’ve had our name taken down from over the door. If one of the others ever comes back, it’ll need a place to meet, and this one is big enough for everybody.',
  join: {
    clock: 'You want to be in a guild for clockmakers? There isn’t one at the moment. Henrike Tack would have to start it again, and she hasn’t decided yet. But if you go on like this, I think that she’ll come to you herself.',
    glass: 'You want to be in a guild for glassmakers? There isn’t one at the moment. Astrid Dorrit would have to start it again, and she thinks that nobody would join. Make a few more things, and show her that she’s wrong.',
    smith: 'You want to be in a guild for blacksmiths? There isn’t one at the moment. Sunniva Garrow would have to start it again, and until now she had nobody to start it with. Make a few more things at your forge, and see what she says.',
    wood: 'You want to be in a guild for joiners? There isn’t one at the moment. Anselm Birk would have to start it again, and he’s waiting for somebody he can start it with. Make a few more things at your bench, and he’ll ask you. I know him.',
    herb: 'You want to be in a guild for apothecaries? There isn’t one at the moment. They shared one with the brewers, and Matthias Kroll was the last head of it. He’s old now, and he doesn’t go out much. But he always hears when somebody is good at it.',
    trade: 'You want to be in a guild for merchants? There isn’t one at the moment. Lucian Gaunt would have to start it again. He’ll want to see that you can sell things, and that you’re still here next month. After that, I think that he’ll ask you.',
    brew: 'You want to be in a guild for brewers? There isn’t one at the moment. Matthias Kroll was the last head of it. He’s old now, and he doesn’t go out much. But brew a few more barrels, and he’ll smell it. He always does.',
    inn: 'You want to be in a guild for cooks and innkeepers? There isn’t one at the moment. Roz Tarry would have to start it again, and she says that she has no time. Cook a little longer, and then ask her. I think that she’d like to.',
    farm: 'You want to be in a guild for farmers? There isn’t one at the moment. Gudrun Thwaite would have to start it again. Bring in a few more harvests. She wants to know that somebody means it before she does anything.',
    delve: 'You want to be in a guild for people who go down into the old halls? There isn’t one at the moment. Philippa Orme would have to start it again, at the museum. Go down a few more times, and come back up again. That’s what she wants to see.',
  },
  debt: 'I’m afraid that no guild may take you in while there’s a debt on the house. It’s an old rule, and it’s the same for everybody. Settle it with Miss Quill at the Assay House, and then come and see me.',
  after: 'Good morning. I walked past your banner just now, and I stopped for a moment. It’s good to see another one on that wall.',
};
const HOUSE = 'So, that’s the house. There’s a bed in it, and the roof doesn’t leak. It’ll be warmer once somebody lives in it.';
const LATER = 'Come and see me when you’ve settled in. I’m always here in the lane.';
const SW = {
  gold: {
    key: ['Your things came with the carter yesterday. I let him in, I hope that’s all right. He’s put the furnace by the chimney, and your bench is under the window, where Osric’s used to be.', 'It’s good to see a bench in there again. I stood in the door for a while, after he’d gone.'],
  },
  clock: {
    key: ['Henrike Tack looks after the big clock in the tower. She has a little shop in Linden Square, the house with the clock over the door, and she’s got no time for it.', 'I told her that you once sat up all night with somebody else’s watch, and didn’t want any money for it. She said that was foolish of you. And then she went and got the key.'],
    note: ['“The lamp by the bench smokes if you turn it up too far. There’s some brass on the shelf, that will do for the beginning.”', '“Build something small first, so that you get to know the tools. And wipe your feet. Dust is worse than rust. Henrike Tack”'],
    hi: ['So it’s you. Josse told me about that watch. Did it run afterwards? Yes? Good. That’s the only thing I wanted to know.', 'The shop’s yours, I won’t come and look over your shoulder. But if a wheel sticks and you can’t find out why, come up here. It’s nearly always the third one.'],
    ask: ['I walked past your shop last night, and it was ticking. I stood there for a bit. It’s nice when something else is awake.', 'We used to have a clock in the kitchen, Annis and I. When it said a quarter to six, she handed me my coat. In the Hunger Winter we sold it for flour, and since then I’ve been looking out of the window to see how dark it is.', 'Would you make me one? A small one will do. I only need to know when it’s a quarter to six.'],
    thanks: ['Listen to that! I’d forgotten that you can hear them from the next room.', 'A quarter to six. I’ll have to get my coat myself, but I’ll be on time. Here, this is for you. I’ve been saving up for it.'],
    q: { first: ['The first clock', 'Build a small clock at the bench in your shop. There’s brass on the shelf.'], sale: ['Clocks from other people', 'Look at the clocks on your wall that want mending, and take one of them on.'], fav: ['A clock for Josse', 'Build a small clock for Josse’s kitchen, and take it to him.'] },
  },
  glass: {
    key: ['Astrid Dorrit has a house on the Millstream, with a glass over the door. There’s a small furnace in it, but she works out on the shore, because she needs the space.', 'I told her about the lamp glass that you carried into the mine. She only asked whether it was still warm. And then she gave me the key.'],
    note: ['“The furnace draws well when the wind comes from the west. When it doesn’t, open the door at the back.”', '“Rods are in the box, and the lamp’s full. Make a bead. If the first one falls off, that’s normal. Astrid Dorrit”'],
    hi: ['You’re the one with the lamp glass. I wanted to see your hands. Yes, I thought so. You’ve got the same scars there as I have.', 'Coal costs more than sand, that’s all you need to know about this trade. Never let the fire burn for nothing. And come out here when you want to try something bigger.'],
    ask: ['There’s been a blue light in your window for a few evenings now. I noticed it straight away. I always notice lights.', 'My Annis had a string of glass beads. In the Hunger Winter she gave them away, one after the other, for milk. It was for the children next door. At the end she only had the string.', 'I’d like to put a bead on it again. Would you make me one? The colour doesn’t matter.'],
    thanks: ['Look, you can see the whole lane in it, upside down.', 'I’ll put it on the string, and then I’ll take it to her. She’s in the yard at St Orrin’s. Here, please, take this. I’ve been saving up for it.'],
    q: { first: ['The first bead', 'Make a glass bead at the lamp in your workshop.'], sale: ['What people would like', 'Somebody has written on your slate what they’d like to have. Make it, and hand it over.'], fav: ['A bead for Josse', 'Make a glass bead for Josse, and take it to him.'] },
  },
  smith: {
    key: ['Sunniva Garrow has the smithy next door. She’s also got a small forge on the Millstream, the house with the anvil over the door. Her uncle worked there, and it’s been cold since he died.', 'I told her how you came running up the hill with a hot iron bar. She didn’t say much. She went inside, and then she came back with the key.'],
    note: ['“There’s coal in the bin and some iron under the bench. The bellows squeak. They’ve always done that, so leave them.”', '“Start with a hook. Everybody can use a hook. Sunniva Garrow”'],
    hi: ['You’re the one with the iron bar. Did you burn yourself? Of course you did. Show me. ... That’s healed well.', 'My uncle’s forge is small, but the anvil’s better than mine. Don’t tell anybody. If you need iron, buy it before you run out, and not after.'],
    ask: ['I saw sparks coming out of your chimney last night, and I nearly rang the fire bell. And then I heard the hammer.', 'When Annis was alive, there was always a lantern hanging next to our door, so that I’d see it from far away when I came home. Then the hook broke off, and I never had it mended. There was nobody there any more to light the lantern.', 'But I’d like to have it there again. Would you make me a hook?'],
    thanks: ['That’s a good hook. That would hold the lantern, and the door as well.', 'I’ll put it up now, before my round. Then there’s a light on when I come home. Here, this is for you, I’ve put it aside.'],
    q: { first: ['The first hook', 'Forge a hook at the anvil. There’s some iron in your store.'], sale: ['What people need', 'Somebody has written on your slate what they need. Make it, and hand it over.'], fav: ['A hook for Josse', 'Forge a hook for the lantern next to Josse’s door, and take it to him.'] }, mark: 'There’s always something on the slate by your door.',
  },
  wood: {
    key: ['But you can’t saw planks in there. You’d be through the window with the first one. So I’ve asked around. Anselm Birk has a workshop in Linden Square, the house with the plane over the door, and he doesn’t use it any more.', 'He says that somebody who builds a sledge for a stranger can have the key. Here it is. And he’s left some wood there for you.'],
    note: ['“The bench is level, I checked it yesterday. The saw pulls to the left a little. There are boards in the rack, birch and pine, and they’re yours.”', '“Make a spoon first. Everybody needs one. Anselm Birk”'],
    hi: ['So you’re the one with the sledge! Josse told me. Two boards and a cord, in the dark, in the snow. And it held all the way down?', 'I built that workshop when I was twenty. I’m glad that somebody’s in it again. If you need wood, go to Gerda Holt. She’ll show you which trees you can have.'],
    ask: ['I went past your workshop last night. There was still a light on, and there were shavings all the way to the door.', 'My Annis had a wooden spoon from her mother. In the Hunger Winter we burned it, and the chairs too. It didn’t even make the kettle warm.', 'I’ve been eating with a tin one since then, and I don’t like it. Would you make me a wooden one?'],
    thanks: ['Oh, that’s smooth. And it’s so light! Hers was a bit flat on one side, because she always stirred the same way round.', 'I’ll have soup tonight. Here, take this. I’ve put it aside for you.'],
    q: { first: ['The first spoon', 'Make a wooden spoon at the bench in your workshop. The boards in the rack are yours.'], sale: ['Names on the slate', 'Somebody has written on your slate what they’d like to have. Make it, and hand it over.'], fav: ['A spoon for Josse', 'Make a wooden spoon for Josse, and take it to him.'] },
  },
  herb: {
    key: ['Bettany Reeve has a shop in Linden Square, the house with the mortar over the door. But she’d rather be outside with her flower cart, so it’s nearly always shut.', 'I told her that you sat with a stranger for three nights, and changed his bandages. She had to sit down for a moment. And then she gave me the key.'],
    note: ['“There’s thyme in the third drawer from the left, and honey on the shelf. Everything else has a label, and most of the labels are right.”', '“Half the town’s got a cough at the moment, so that’s where I’d start. Bettany Reeve”'],
    hi: ['It’s you! Josse told me about the three nights. Did you sleep at all? No, you didn’t, I can imagine.', 'I know a lot about plants, but not much about people. You’re better at that. So if you need something that grows, come to me. And I’ll send you everybody who’s got a sore throat.'],
    ask: ['You can always hear me coming, can’t you? It’s this cough. I’ve been breathing lamp smoke for fifty years.', 'Annis used to make me a syrup for it. There was thyme in it, and honey, and one more thing that she wouldn’t tell me. She thought it was funny that I couldn’t guess it.', 'Would you make me two bottles of something? It doesn’t have to be hers. I’d just like to sleep through the night again.'],
    thanks: ['Thyme. And honey. And what’s that, at the end? No, don’t tell me. She never did either.', 'Thank you. I think I’ll go to bed early tonight. Here, this is for you.'],
    q: { first: ['Something for a cough', 'Make two bottles of cough syrup at the bench in your shop.'], sale: ['The first bottles', 'Sell something that you’ve made. The slate in your shop says who needs what.'], fav: ['Syrup for Josse', 'Make two bottles of cough syrup for Josse, and take them to him.'] }, mark: 'The slate in your shop says who needs what.',
  },
  trade: {
    key: ['Lucian Gaunt from the auction house has a lock-up in Linden Square, the house with the scales over the door. There’s a cart in it, and a carter who hasn’t got enough to do.', 'I told him that you threw half your goods in the ditch, because somebody needed the space. He went quite pale. And then he said that he’d like to see what you do with the other half. Here’s the key.'],
    note: ['“You’ll find four sacks of salt and three boxes of candles. They belonged to somebody who couldn’t pay his rent, and now they belong to you.”', '“Read the prices before you sell anything, and then sell to somebody who needs it. Lucian Gaunt”'],
    hi: ['Ah, the pedlar with the empty cart! I’ve told that story at three dinners, and nobody believes me.', 'I’ll be honest with you. I don’t give keys away because I’m kind. I think that somebody who’ll be trusted by strangers can get rich in this town. Prove me right, would you?'],
    ask: ['I’ve heard that you’ve got a cart and a carter now! I’ve got a ladder.', 'That’s what I wanted to talk to you about. Annis spliced the rope on it for me, the year before she died. It’s thirty feet long, and about six feet of it are still any good. I should have changed it a long time ago, I know.', 'Would you get me a new one? A whole coil. I never know what things like that should cost.'],
    thanks: ['That’s proper rope. It smells of ships!', 'I’ll keep the good end of the old one, for the handle. Six feet are enough to hold on to. Here, this is for you.'],
    q: { first: ['The first deal', 'Look at the prices of the day in your lock-up, and sell the salt or the candles to somebody who needs them.'], sale: ['Buying and selling', 'Buy something that’s cheap here today, and sell it for more.'], fav: ['A rope for Josse', 'Buy a coil of rope for Josse’s ladder, and take it to him.'] }, mark: 'Buy what’s cheap here, and sell it where they’re short of it.',
  },
  brew: {
    key: ['Hamish Staveley makes barrels on the Millstream. He’s got a little brewhouse there as well, the one with the tankard over the door. But he says that he’s better at drinking it than at making it.', 'I told him how you put a malt sack round a stranger’s shoulders, so that he wouldn’t freeze. He laughed, and then he was quiet for a bit, and then he gave me the key.'],
    note: ['“The copper’s clean, I scrubbed it. There’s malt for one brew, and some hops. The tap on the left drips.”', '“Small ale’s the easiest, and everybody drinks it. You have to wait for it, though, that’s the hard part. Hamish Staveley”'],
    hi: ['It’s the one with the malt sack! Come here, let me look at you. I’d have thought you’d be bigger.', 'I make barrels, and you fill them. That suits me very well. And if you ever have one that’s turned out wrong, don’t pour it away. Bring it here, and we’ll decide together how wrong it is.'],
    ask: ['It smells of warm bread all along the Millstream when you’ve got the kettle on. I’ve changed my round, so that I come past there twice.', 'The lamplighters have a supper together, once a year. There used to be eleven of us, and now there are four. Annis always got us the barrel. Since she died we’ve been drinking water, and telling each other how healthy it is.', 'Would you brew us some small ale? Nothing strong. We all have to go up ladders afterwards.'],
    thanks: ['Can I try it? Only a mouthful. ... Oh, yes. That’s what it used to taste like.', 'I’ll roll it over there this evening. Come along, if you don’t mind four old men and their stories. Here, we’ve all put something in.'],
    q: { first: ['The first barrel', 'Brew a small ale, give it time to work, and fill it into barrels.'], sale: ['Somebody who’s thirsty', 'Sell a barrel. The book in your brewhouse says who would like one.'], fav: ['A barrel for Josse', 'Brew a barrel of small ale for the lamplighters’ supper, and tell Josse when it’s ready.'] }, mark: 'The book in your brewhouse says who would like a barrel.',
  },
  inn: {
    key: ['Roz Tarry has the Drowned Lantern, down at the harbour. And she’s got a little cookshop in Linden Square, the house with the bed over the door. Two tables and a range. But she can’t be in two places.', 'I told her that you took somebody in who couldn’t pay, and left his page in the book empty. She said that’s how you lose an inn. And then she wiped her eyes and gave me the key.'],
    note: ['“There’s a sack of vegetables in the cupboard, and the casks are full. The left ring gets hotter than the right one.”', '“Cook soup. Then open the door, so that they can smell it. They’ll come in by themselves, from eleven in the morning until eleven at night. Roz”'],
    hi: ['So you’re the one with the empty page! Come here, love. No, closer, I can’t hug you from there.', 'Two things, and then I’ll leave you alone. Be friendly to the ones who complain, they’re the ones who come back. And eat something yourself before you open, or you’ll be horrible by three o’clock.'],
    ask: ['I looked in at your window yesterday. There were people sitting in there, eating. I didn’t want to disturb you, so I just stood there and smelled it.', 'On Fridays, Annis made soup for everybody in the lane who was on their own. A big pot, and the door was open. After she died I tried it myself once. Nobody said anything. But nobody came the next week either.', 'Would you make it for us? Three bowls are enough. There aren’t so many of us left.'],
    thanks: ['It’s still hot! Wait, I’ll put a cloth round it. The two ladies from number nine have been sitting there with their spoons since four.', 'I’ll leave the door open, like she did. Here, take this, please. I know what vegetables cost.'],
    q: { first: ['The first pot of soup', 'Cook some vegetable soup in your cookshop. What you need is in the cupboard.'], sale: ['The first guests', 'People come in between eleven in the morning and eleven at night. Ask them what they’d like, and bring it to them.'], fav: ['Soup for Josse', 'Cook three bowls of vegetable soup for Josse and his neighbours, and tell him when it’s ready.'] }, mark: 'Your guests come between eleven in the morning and eleven at night.',
  },
  farm: {
    key: ['Gudrun Thwaite has got land behind the gate of the old Larkin farm, more than she can manage. She’s giving you four strips of it. Her store’s in Linden Square, the house with the wheat over the door, and the cart at the back takes you out there.', 'One of the strips is ripe, she says. I told her about the night in your barn, and she said that somebody who’s good to strangers will be good to her potatoes too. Here’s the key.'],
    note: ['“The potatoes have to come out of the ground this week. The other three strips are ploughed. Seeds are in the chest, pay me when you can.”', '“The mare knows the way. Don’t let her tell you that she’s hungry. Gudrun Thwaite”'],
    hi: ['Ah, the warm barn. Josse told me. Did he snore? They always snore when they’ve been cold.', 'You know what you’re doing, so I won’t tell you how to hold a hoe. But the soil here’s heavier than where you come from. Give it time to dry after the rain. That’s all.'],
    ask: ['You’ve got soil on your boots. No, leave it, I like that! It’s a long time since anybody brought a bit of field into this lane.', 'Every autumn Annis put potatoes in the ashes, down at the harbour, under the last lamp. And the children came running from everywhere. I’ve still got the pan that she used. I just never had any potatoes that were good enough.', 'Could I have a dozen of yours? The ones in the shops taste of cellar.'],
    thanks: ['Look at them, they’ve still got the field on them! You just rub it off with your thumb.', 'I’ll light the fire tonight, under the last lamp. If you hear children shouting, that’s us. Here, this is for you.'],
    q: { first: ['The first harvest', 'One of your four strips is ripe. The cart at the back of your store takes you there.'], sale: ['Off to market', 'Sell some of what you’ve brought in.'], fav: ['A dozen potatoes', 'Take Josse twelve of your potatoes.'] }, mark: 'Plant all four strips, and sell what you bring in.',
  },
  delve: {
    key: ['Philippa Orme from the museum has a house on the Millstream, with a lantern over the door. It’s got a hole in the floor. She says that’s the best thing about it.', 'I told her that you came through a wall with a rope, because somebody was knocking. She wants to meet you as soon as possible. And she’s sent you the key.'],
    note: ['“The shaft goes down to the old cellars. The first floor is mostly rats, and the second one mostly isn’t.”', '“There’s a sword on the rack, it’s from the museum, so please bring it back in one piece. Yourself as well. Come up while you still can. That’s the whole secret. Philippa Orme”'],
    hi: ['You’re the one who came through the wall! I’ve got a hundred questions. What was it made of? Was there any plaster on it? Did you keep a piece?', 'No? Next time, please. Everything that you find down there tells us something. I’ll pay you for whatever’s old, and even more if you can tell me where it was lying.'],
    ask: ['They tell me that you go down into the cellars on purpose. I’ve never understood that. I put lights up, and you go where there aren’t any.', 'But there used to be some. When I was a boy, my father looked after the lamps down there. He told me that there’s a bracket on the second floor, next to the stairs, with his letters scratched into it. I’ve never dared to go and look.', 'When you’re on the second floor one day, would you see whether it’s still there? You don’t have to bring it up. I’d just like to know.'],
    thanks: ['It’s still there? And the letters as well? He always said that he’d scratched them in for both of us.', 'Sixty years, and you could still hang a lamp on it. Here, take this. No, take it, I’ve wanted to ask somebody that since I was nine.'],
    q: { first: ['Down the shaft', 'Climb down the shaft in your house, look around on the first floor, and come back up on your own feet with something in your purse.'], sale: ['What it’s worth', 'Bring up something that somebody will pay for. The table with the maps says who’s looking for what.'], fav: ['The bracket on the second floor', 'Go down to the second floor of the old cellars, look for the bracket next to the stairs, and tell Josse about it.'] }, mark: 'Whatever you bring up from the cellars counts, and so do the jobs on the table with the maps.',
  },
};
return { YS, HOUSE, LATER, SW };
})();
const { SW, HOUSE, LATER: LATER$starts, YS } = $startwords;
// ---- picnic.js
const $picnic = (() => {
// A picnic for two, or with the whole family: down on the beach, or by the pond on your own farm. You need the picnic hamper, and two portions of something in it. Afterwards you skip stones over the water.
// What they say is in tabletalk.js. How you eat and pour is in dinner.js.

























let G = null, N = null; const K = P.kit, wait = ms => new Promise(r => setTimeout(r, ms)), NAME = k => short(k) || CAST[k].n;
const state9 = () => N;
// at: where the hamper stands. to: which way the water is. edge: where you stand to throw. len: how far a stone can go before there is land again
const SPOT = {
  shore: { n: 'The beach below the lighthouse', s: 'Sand, driftwood and a great deal of sky', at: [-9, 15], to: [0, 1], len: 34, go: () => G.toShore('beach') },
  farm: { n: 'The pond on your farm', s: 'You can hear the ducks from there', at: [-46, 12.4], to: [0, 1], len: 13.5, go: () => G.toFarm('start'), ok: () => Fm.own() },
};
const NEXT = 4, ck = () => F$picnic.ck(), packed = () => [...dishes('meal', [F$picnic.basket()]), ...dishes('snack', [F$picnic.basket()])];
const can = () => (S.ck?.bs || 0) >= 3 && packed().length > 0 && S.day >= (ck().pc || 0) && S.hour >= 8 && S.hour < 17;

// ---------- where you go, and what you take ----------
let pick9 = {};
function menu(k) {
  const y = YOUNG.has(k), fam = Court.partner() === k && kids().some(c => c.n && stageOf(c) > 0), D = () => drinks(y || fam).filter(q => q.bot).slice(0, 12); pick9 = { at: Fm.own() ? 'farm' : 'shore', main: packed()[0], sweet: null, drink: D()[0] || null, kids: fam };
  const cell9 = (q, key, draw) => K.cell(F$picnic.dpic(q.c.r), F$picnic.nameOf(q.c), Kt.GRADE(q.c.q), `${q.c.n} portions`, () => { pick9[key] = pick9[key]?.c === q.c && key !== 'main' ? null : q; if (key === 'main' && pick9.sweet?.c === q.c) pick9.sweet = null; draw(); }, pick9[key]?.c === q.c);
  P.sheet(`A picnic with ${NAME(k)}${fam ? ' and the children' : ''}`, 'You take what is in your basket, and you’re back in two hours', draw => {
    const L = packed(), p = pick9, W = L.filter(q => q.c !== p.main?.c && DISH[q.c.r].t === 'snack'), Q = D(); return [P.h4('Where to'), P.rows(...Object.entries(SPOT).filter(([, s]) => !s.ok || s.ok()).map(([id, s]) => P.row(s.n, s.s, null, p.at === id ? el('span', 'v', 'Here') : btn('Go there', () => { p.at = id; draw(); })))), P.h4('What you’ll eat'), P.grid(...L.slice(0, 16).map(q => cell9(q, 'main', draw))), W.length ? P.h4('And afterwards') : null, W.length ? P.grid(...W.slice(0, 12).map(q => cell9(q, 'sweet', draw))) : null,
      P.h4('To drink'), Q.length ? P.grid(...Q.map(q => K.cell(BB.pic(q.c.k), B.def(q.c.k).n, Kt.GRADE(clamp(q.c.q * Math.min(1.25, B.ageK(q.c.k, q.c.r)))), `${q.c.n} ${q.c.n === 1 ? 'bottle' : 'bottles'}`, () => { p.drink = p.drink?.c === q.c ? null : q; draw(); }, p.drink?.c === q.c))) : P.empty('You haven’t got a bottle that would do, so there’s water.'), el('div', 'acts', btn('Off you go', () => { close(true); start(k, { ...p }); }, { pri: 1 }))];
  }, { size: 'wide' });
}

// ---------- what stands there ----------
function plaid(c1, c2, c3, n = 6) { const [c, x] = canvas$picnic(512, 512), q = 512 / n; x.fillStyle = c1; x.fillRect(0, 0, 512, 512); x.globalAlpha = .62; x.fillStyle = c2; for (let i = 0; i < n; i++) { x.fillRect(i * q, 0, q / 2, 512); x.fillRect(0, i * q, 512, q / 2); } x.globalAlpha = .55; x.fillStyle = c3; for (let i = 0; i < n; i++) { x.fillRect(i * q + q * .72, 0, q * .06, 512); x.fillRect(0, i * q + q * .72, 512, q * .06); } x.globalAlpha = .10; for (let i = 0; i < 512; i += 3) { x.fillStyle = i % 2 ? '#000' : '#fff'; x.fillRect(0, i, 512, 1); x.fillRect(i, 0, 1, 512); } return tex$picnic(c, 1); }
const stuff = (map, o = {}) => new THREE.MeshStandardMaterial({ map, roughness: .95, side: THREE.DoubleSide, ...o });
// A hamper, woven like the baskets in room.js, but with corners. w, d, h: its size
function hamper(b, x, y, z, w, d, h) {
  const r = .07, a = w / 2 - r, c = d / 2 - r, L = 2 * (2 * a + 2 * c) + TAU * r, at = s => { s = ((s % L) + L) % L; const E = [[2 * a, u => [-a + u, c + r]], [PI / 2 * r, u => [a + Math.sin(u / r) * r, c + Math.cos(u / r) * r]], [2 * c, u => [a + r, c - u]], [PI / 2 * r, u => [a + Math.cos(u / r) * r, -c - Math.sin(u / r) * r]], [2 * a, u => [a - u, -c - r]], [PI / 2 * r, u => [-a - Math.sin(u / r) * r, -c - Math.cos(u / r) * r]], [2 * c, u => [-a - r, -c + u]], [PI / 2 * r, u => [-a - Math.cos(u / r) * r, c + Math.sin(u / r) * r]]]; for (const [l, f] of E) { if (s <= l) return f(s); s -= l; } return E[0][1](0); };
  const M = Math.round(h / .018), Q = Math.round(L / .045); b.geo('soft', grid$picnic(Q * 3, M * 2, (u, v) => { const [X, Z] = at(u * L), k = Math.sin(u * Q * PI) * (Math.floor(v * M) % 2 ? 1 : -1), f = 1 + (.05 * v + k * .006); return [X * f, v * h, Z * f, u * 8, v * h * 5, .66 + .28 * k + .16 * Math.abs(Math.sin(v * M * PI))]; }, { loop: 1, flip: 1, exact: 1 }), x, y, z, { c: [.70, .47, .25], ds: 1 });
  for (const q of [0, h]) b.geo('soft', grid$picnic(Q * 3, 6, (u, v) => { const [X, Z] = at(u * L), t = v * TAU, k = 1 + .25 * Math.sin(u * Q * 6 + t), f = 1.03 + (q ? .04 : 0) + Math.cos(t) * .028 * k; return [X * f, q + Math.sin(t) * .012 * k, Z * f, u * 6, v, .74 + .3 * (k - 1) / .25]; }, { loop: 1, flip: 1, exact: 1 }), x, y, z, { c: [.62, .40, .21] });
  for (const s of [-1, 1]) for (const e of [.30, -.30]) b.box('leather', x + e * w, y + h * .45, z + s * (d / 2 * 1.045 + .004), .035, h * .5, .008, { c: [.42, .22, .10] });
}
// The cloth on top: it hangs down on all four sides, in folds
function cloth(top, w, d, map) {
  const o = .15, g = new THREE.PlaneGeometry(w + 2 * o, d + 2 * o, 56, 44).rotateX(-PI / 2), p = g.attributes.position, a = w / 2 + .008, c = d / 2 + .008; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Z = p.getZ(i), ox = Math.max(0, Math.abs(X) - a), oz = Math.max(0, Math.abs(Z) - c), f = Math.hypot(ox, oz), s = smooth(0, .05, f), wv = Math.sin((X * (oz > ox ? 1 : 0) + Z * (ox >= oz ? 1 : 0)) * 30) * .010 * smooth(.02, .14, f); p.setXYZ(i, Math.sign(X) * (Math.min(Math.abs(X), a) + (ox ? .008 * s + wv + (oz ? .02 * s : 0) : 0)), top - Math.max(0, f - .006), Math.sign(Z) * (Math.min(Math.abs(Z), c) + (oz ? .008 * s + wv + (ox ? .02 * s : 0) : 0))); } g.computeVertexNormals(); const m = new THREE.Mesh(g, stuff(map)); m.castShadow = m.receiveShadow = true; return m;
}
function lay(I, s, o) { // C: the hamper; f: towards the water; r: to the right of you, when you look at the water
  const [cx, cz] = s.at, f = V3(s.to[0], 0, s.to[1]), r = V3(-f.z, 0, f.x), y0 = I.floor(cx, cz), g = new THREE.Group(), b = new Builder(12), yaw = Math.atan2(f.x, f.z), at = (u, v) => [cx + r.x * u + f.x * v, cz + r.z * u + f.z * v]; I.scene.add(g);
  { const G9 = new THREE.PlaneGeometry(2.7, 2.3, 60, 50).rotateX(-PI / 2), p = G9.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i), v = p.getZ(i), [x, z] = at(u, v), e = Math.max(Math.abs(u) / 1.35, Math.abs(v) / 1.15); p.setXYZ(i, x, I.floor(x, z) + .020 + .010 * noise3(u * 3, v * 3, 2) + .012 * Math.max(0, noise3(u * 7, 3, v * 7)) - .012 * smooth(.95, 1, e), z); } G9.computeVertexNormals(); const m = new THREE.Mesh(G9, stuff(plaid('#7c8f6a', '#3c5238', '#e8d9a8', 5))); m.receiveShadow = true; g.add(m); }
  const H9 = .44, w = .86, d = .54; b.at(cx, y0, cz, yaw); hamper(b, 0, 0, 0, w, d, H9); b.at(0, 0, 0, 0); const m = cloth(H9 + .022, w * 1.05, d * 1.05, plaid('#f2ece0', '#b3372c', '#b3372c', 9)); m.position.set(cx, y0, cz); m.rotation.y = yaw; g.add(m);
  // driftwood on the beach, a tree trunk at the pond
  const pale = s === SPOT.shore ? [1.9, 1.75, 1.55] : [1.05, .95, .85], seat = (u, v, len, R) => { const [x, z] = at(u, v), y = I.floor(x, z); log$picnic(b, x, y + .25, z, .25, len, { ry: yaw + PI / 2 + R, c: pale, seed: u * 7 + v }); return y; }; const y1 = seat(o.kids ? .28 : 0, .72, o.kids ? 1.9 : 1.25, .05), y2 = seat(0, -.94, 1.2, -.06);
  b.build(g, {}); return { g, f, r, at, yaw, top: y0 + H9 + .024, y0, y1, y2, C: V3(cx, y0, cz) };
}

// ---------- the scene ----------
const own9 = ['move', 'busyHands', 'live', 'extra'];
function take(I) { // the camera and the hands are ours for a while; works in every country scene
  const w = I.w, L = I.live; N.keep = [w.speed]; w.frozen = true; I.hands = 1; input.wantLock = false; if (document.pointerLockElement) document.exitPointerLock(); hud.show(false); I.busyHands = () => true; I.extra = () => null; const a = new THREE.Object3D();
  I.move = dt => { const c = I.camera, v = N?.view; if (!v) return; const k = v.snap ? 1 : 1 - Math.exp(-dt * 2.6); v.snap = 0; c.position.lerp(v.p, k); a.position.copy(c.position); a.lookAt(v.at); /* an object looks along +z, a camera along -z */ a.rotateY(PI); c.quaternion.slerp(a.quaternion, k); if (Math.abs(c.fov - v.fov) > .05) { c.fov = lerp(c.fov, v.fov, k); c.updateProjectionMatrix(); } c.updateMatrixWorld(); I.dome.position.copy(c.position); };
  I.live = function (dt) { L.call(I, dt); step(dt); };
}
function free(I) { for (const q of own9) delete I[q]; I.hands = 0; I.w.frozen = false; I.camera.fov = 66; I.camera.updateProjectionMatrix(); hud.show(true); input.wantLock = true; }
function step(dt) {
  if (!N) return; N.t += dt; N.laid?.step(dt); N.nod = Math.max(0, N.nod - dt * .9); const c = N.I.camera; for (const [p, act, i] of N.who) { p.look = N.sk ? N.sk.look || c.position : i ? N.t % 9 < 5 ? c.position : N.p.headPos() : c.position; if (p.act !== 'throw') p.act = N.eat && !N.sk ? 'eat' : act(); p.talk = !i && N.said && document.querySelector('.talk .opts:empty') ? .3 : 0; p.update(dt); }
  if (N.view && !N.sk) N.view.at.y = damp(N.view.at.y, N.L.y0 + .98 - .10 * N.nod - (N.laid?.job ? .14 : 0), 4, dt); N.sk?.step(dt);
}
async function start(k, M) {
  if (G.busy || N) return; const s = SPOT[M.at], back = whence(); G.busy = true; await fade(true); let gone = null; try {
    G.busy = false; await s.go(); G.busy = true; const I = G.cur, h9 = S.hour; if (I.floor === undefined) throw new Error('no picnic place'); gone = (x, z) => Math.hypot(x - s.at[0], z - s.at[1]) < 1.9; yard9.bare.push(gone); I._cells = null; N = { k, M, I, s, t: 0, nod: 0, who: [], h: h9 }; const L = N.L = lay(I, s, { kids: M.kids }), w = I.w, [mx, mz] = L.at(0, -.94); w.pos.set(mx, I.floor(mx, mz), mz); I.carpet?.(true);
    const Y = L.top, q = (u, v) => { const [x, z] = L.at(u, v); return V3(x, Y, z); }, dr = M.drink, ry = L.yaw + PI; N.laid = new Laid(I.scene, { main: M.main.c.r, at1: q(0, .13), at2: q(0, -.13), ry, d: dr ? dr.c.k : null, bot: true, gl1: q(-.20, .15), gl2: q(-.21, -.15), rest: q(-.33, 0) });
    const add = (spec, u, v, perch, act, i) => { const [x, z] = L.at(u, v), p = new Person(spec, I.scene); p.place(x, L.y1, z, Math.atan2(mx - x, mz - z)); p.act = act(); p.perch = perch; p.update(.5); glow(p, .02); N.who.push([p, act, i]); return p; }; N.p = add(CAST[k], 0, .70, -.01, () => 'sit', 0);
    if (M.kids) kids().filter(c => c.n && stageOf(c) > 0).slice(0, 2).forEach((c, i) => { const sp = specOf(c); add(sp, i ? 1.02 : .62, .72, .56 / sp.h - .515, () => 'sit', i + 1); });
    const e = L.at(.10, -1.02); N.view = { p: V3(e[0], L.y2 + 1.26, e[1]), at: V3(L.at(0, .62)[0], L.y0 + .98, L.at(0, .62)[1]), fov: 52, snap: 1 }; take(I);
  } catch (e) { console.error(e); drop(gone); G.busy = false; await fade(false); return; }
  while (modal()) await wait(150); G.busy = false; await fade(false); let hops = 0; try { hops = await meal(k, M); } catch (e) { console.error(e); } if (!N) return; G.busy = true; await fade(true); drop(gone); G.busy = false; await back(); G.clock?.(2); done(k, M, hops); G.save();
}
function drop(gone) { const n = N; N = null; G.face = null; ui.hide(); stopLoops(); const i = yard9.bare.indexOf(gone); if (i >= 0) yard9.bare.splice(i, 1); if (!n) { hud.show(true); return; } n.sk?.drop(); n.laid?.drop(); for (const [p] of n.who) p.dispose(); if (n.L) { n.I.scene.remove(n.L.g); n.L.g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material.map?.isCanvasTexture) { o.material.map.dispose(); o.material.dispose(); } } }); } n.I._cells = null; free(n.I); n.I.carpet?.(true); }
// Afterwards you're back where you asked
function whence() { const c = G.cur, w = c?.w?.pos, id = c?.def?.id, m = G.mode; if (m === 'city' && w) { const q = [w.x, w.z, c.w.yaw]; return () => G.toCity(q); } if (m === 'indoors' && id) return () => G.toRoom(id); if (m === 'hollin') return () => G.toHollin(); if (m === 'alder') return () => G.toAlder(); if (m === 'shore') return () => G.toShore('beach'); if (m === 'farm') return () => G.toFarm(); if (m === 'shop') return () => G.toShop('door'); return () => G.toCity(); }

async function meal(k, M) {
  const o = N, laid = o.laid, r = M.main.c.r; o.dq = 0; o.pq = 0; F$picnic.lose(F$picnic.basket(), M.main.c, 2); if (M.sweet) F$picnic.lose(F$picnic.basket(), M.sweet.c, 2); if (M.drink) { o.dk = M.dk = pourOut(M.drink); o.dq = o.dk.q; } changed('own'); await wait(900); if (N !== o) return 0;
  if (o.dk) o.pq = await pours(o, k); if (N !== o) return 0; o.eat = 1; await eat(o, 2, k, r); o.eat = 0; if (N !== o) return 0; o.said = 1; await speak9(k, PICNIC[k]); o.said = 0; if (N !== o) return 0; if (o.dk) { ui.show('', '', []); ui.hint(''); await laid.drink(o.I.camera); ui.hide(); } o.eat = 1; await eat(o, 2, k, r); o.eat = 0; if (N !== o) return 0;
  if (M.sweet) { sfx('set', .4); laid.swap(M.sweet.c.r); await wait(700); o.eat = 1; await eat(o, 2, k, M.sweet.c.r); o.eat = 0; if (N !== o) return 0; }
  return await skip(o, k);
}

// ---------- skipping stones ----------
const STONE = [['A lump', 'It’ll sink at once.'], ['Rather round', 'That won’t go far.'], ['Fairly flat', 'That could work.'], ['Flat and smooth', 'That’s a good one.'], ['As flat as a coin', 'You won’t find a better one.']];
const hopsOf = (flat, q, r = Math.random()) => Math.max(q > .15 ? 1 : 0, Math.round((1 + flat * 2.4) * (.18 + .82 * q * q) * (.9 + .2 * r)));
class Skip {
  constructor(o, k) {
    this.o = o; this.k = k; this.I = o.I; this.n = 0; this.best = 0; this.them = 0; this.t = 0; this.fly = null; this.rings = []; const { I, L, s } = o; this.wy = I.def.water.y; let v = 1.5; for (; v < 58; v += .1) { const [x, z] = L.at(.5, v); if (I.floor(x, z) < this.wy + .07) break; } this.v0 = v; const E = (u, w) => { const [x, z] = L.at(u, w); return V3(x, Math.max(I.floor(x, z), this.wy - .1), z); }; this.me = E(.9, v - 2.4); this.it = E(-.95, v - .35);
    const p = o.p; p.place(this.it.x, this.it.y, this.it.z, L.yaw); p.perch = 0; o.who[0][1] = () => this.act || 'idle'; p.act = 'idle'; o.who.slice(1).forEach(([q], i) => { const e = E(-1.95 - i * .6, v - .5 + i * .2); q.place(e.x, e.y, e.z, L.yaw); q.perch = 0; o.who[i + 1][1] = () => 'idle'; }); o.laid.drop(); o.laid = null; I.w.pos.set(this.me.x, this.me.y, this.me.z); I.carpet?.(true);
    this.mat = new THREE.MeshStandardMaterial({ color: 0x6d6a63, roughness: .55 }); this.rm = new THREE.MeshBasicMaterial({ color: 0xdfe8ea, transparent: true, opacity: .5, depthWrite: false, depthTest: false }); this.stone = new THREE.Mesh(this.shape(2), this.mat); this.stone.castShadow = true; I.scene.add(this.stone); this.view(); this.next(1);
  }
  shape(f, sd = Math.random() * 90) { const g = new THREE.SphereGeometry(1, 36, 24), p = g.attributes.position, h = [.74, .56, .40, .27, .19][f]; for (let i = 0; i < p.count; i++) { const v = V3(p.getX(i), p.getY(i), p.getZ(i)), n = 1 + (f < 2 ? .22 : .10) * noise3(v.x * 1.3 + sd, v.y * 1.3, v.z * 1.3); p.setXYZ(i, v.x * n * .040, v.y * n * h * .040, v.z * n * .033); } g.computeVertexNormals(); return g; }
  view() { this.o.view = { p: this.me.clone().add(V3(0, 1.62, 0)), at: this.home(), fov: 58 }; } home() { const { L } = this.o; return this.me.clone().addScaledVector(L.f, 7).add(V3(0, .60, 0)).addScaledVector(L.r, -1.1); }
  look9(f) { this.flat = f; this.stone.geometry.dispose(); this.stone.geometry = this.shape(f); const q = V3(.35 + Math.random() * .25, .35 + Math.random() * .2, .35 + Math.random() * .2); this.mat.color.setRGB(q.x * .5, q.x * .48, q.x * .44); }
  next(first) { this.left = 3; this.look9(first ? 2 : Math.floor(Math.random() * 3.4)); this.ph = 'pick'; this.p = 0; this.show(); }
  show() { const [n, s] = STONE[this.flat]; ui.gauge('p', null); ui.show('Skipping stones', `Stone ${this.n + 1} of 3`, []); ui.hint(`${n}. ${s} The flatter it is, the better.`); ui.buttons([{ label: 'Take this one', key: 'E', code: 'KeyE', pri: 1, fn: () => { if (this.ph !== 'pick') return; sfx('take', .5); this.ph = 'aim'; this.w = .4; ui.buttons([]); ui.hint(input.touch ? 'Hold your finger down to swing back, and let go at the mark.' : 'Hold the mouse button to swing back, and let go at the mark.'); } }, ...(this.left > 0 && this.flat < 4 ? [{ label: 'Look for another one', key: 'Q', code: 'KeyQ', fn: () => { if (this.ph !== 'pick') return; this.left--; sfx('dig', .3); this.look9(Math.min(4, Math.floor(Math.random() * 4.6))); this.show(); } }] : []), { label: 'Pack up', key: 'Esc', code: 'Escape', fn: () => { if (this.ph !== 'pick') return; this.ph = 'end'; this.stone.visible = false; ui.buttons([]); this.end?.(this.n ? this.best : null); } }]); }
  hand(v) { const c = this.I.camera, u = V3(lerp(.20, .36, this.p), lerp(-.16, -.21, this.p), lerp(-.42, -.20, this.p)); return v.copy(u).applyQuaternion(c.quaternion).add(c.position); }
  ring(x, z, s) { const m = new THREE.Mesh(Skip.RG ||= new THREE.RingGeometry(.84, 1, 44).rotateX(-PI / 2), this.rm.clone()); m.position.set(x, this.wy + .05, z); m.renderOrder = 3; m.userData = { t: 0, s }; this.I.scene.add(m); this.rings.push(m); }
  // from: where it leaves the hand. n: how often it hits the water before it sinks
  launch(from, n, me) { const { L, s } = this.o, d = me ? 4.7 : 3, end = Math.min(s.len + (me ? 1.2 : -1), d + n * 2.5), W = []; let a = 1, sum = 0; for (let i = 0; i < n; i++) { W.push(a); sum += a; a *= .86; } const dir = L.f.clone().addScaledVector(L.r, me ? .02 + (Math.random() - .5) * .10 : -.06 + (Math.random() - .5) * .08).normalize(), at0 = d; let x = at0; const pts = [x]; for (let i = 0; i < n - 1; i++) { x += (end - at0) * W[i] / sum; pts.push(x); } this.fly = { me, from: from.clone(), dir, pts, i: 0, u: 0, n, o: me ? this.me : this.it, spin: 0 }; this.stone.visible = true; if (!me) this.stone.scale.setScalar(1); sfx('swish', .5); }
  splash(p, last) { const fx = this.I.dust, n = last ? 16 : 9; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = .3 + Math.random() * (last ? .9 : .7); fx.add(p.x, this.wy + .03, p.z, Math.cos(a) * v, .8 + Math.random() * (last ? 2.0 : 1.3), Math.sin(a) * v, { life: .6, size: .10, grav: 6, c: [.95, 1, 1.04], a: .9 }); } this.ring(p.x, p.z, last ? 2.2 : 1.5); if (last) this.ring(p.x, p.z, 1.2); sfx(last ? 'plunge' : 'drip', last ? .35 : .8); }
  step(dt) {
    this.t += dt; for (const m of this.rings) { const u = m.userData.t += dt; m.scale.setScalar(.06 + u * m.userData.s * .9); m.material.opacity = .5 * (1 - u / 1.5); } this.rings = this.rings.filter(m => m.userData.t < 1.5 || (m.removeFromParent(), m.material.dispose(), false));
    const st = this.stone; if (this.ph === 'pick' || this.ph === 'aim') { this.hand(st.position); st.visible = true; st.quaternion.copy(this.I.camera.quaternion); st.rotateX(.55); st.rotateZ(.25 + this.p * .5); if (this.ph === 'pick') st.rotateY(Math.sin(this.t * .9) * .6); }
    if (this.ph === 'aim') { this.w -= dt; const hold = this.w <= 0 && (input.down || input.press); if (hold) { this.held = 1; this.p = Math.min(1.12, this.p + dt * (.62 + .5 * this.p)); } const Z = [.80, .93]; ui.gauge('p', { label: 'Swing', v: Math.min(1, this.p), zone: Z }); if (this.held && !hold) { this.held = 0; if (this.p < .15) { this.p = 0; } else { const c = this.p, off = c < Z[0] ? (Z[0] - c) / .7 : c > Z[1] ? (c - Z[1]) / .3 : 0, q = clamp(1 - off); this.ph = 'fly'; this.p = 0; ui.gauge('p', null); ui.hint(''); this.hand(st.position); this.launch(st.position, hopsOf(this.flat, q), 1); } } }
    if (this.ph === 'them') { this.w -= dt; const p = this.o.p; p.act = 'throw'; p.hold = smooth(.75, .25, this.w); if (this.w < .42 && !this.gone) { this.gone = 1; const h = this.it.clone().add(V3(0, .95, 0)).addScaledVector(this.o.L.r, .42).addScaledVector(this.o.L.f, .4); this.look9(2 + Math.floor(Math.random() * 2.2)); this.launch(h, 1 + Math.floor(Math.random() * 5.4), 0); } if (this.w < -.35) { p.act = 'idle'; this.act = null; } }
    const f = this.fly; if (f) this.sail(f, dt); this.look = f ? st.position : null; const v = this.o.view, out = f ? Math.hypot(st.position.x - f.o.x, st.position.z - f.o.z) : 0; v.fov = f?.me && out > 3 ? 32 : 58; if (f) st.scale.setScalar(1 + clamp(out / 9) * 1.1); else st.scale.setScalar(1); if (f) { v.at.lerp(st.position.clone().setY(this.wy + .35), 1 - Math.exp(-dt * (f.me ? 3.4 : 1.6))); } else if (this.ph !== 'end') { v.at.lerp(this.home(), 1 - Math.exp(-dt * 2)); }
  }
  sail(f, dt) {
    const st = this.stone, y9 = this.wy + .02, P9 = d => V3(f.o.x + f.dir.x * d, 0, f.o.z + f.dir.z * d); f.spin += dt * 22; const a = f.i ? P9(f.pts[f.i - 1]).setY(y9) : f.from, b = P9(f.pts[Math.min(f.i, f.pts.length - 1)]).setY(y9), L = Math.hypot(b.x - a.x, b.z - a.z), sp = Math.max(5, 11.5 - f.i * .8); if (f.sink !== undefined) { f.sink += dt; st.position.y = y9 - f.sink * .5; if (f.sink > .3) st.visible = false; if (f.sink > 1.1) { this.fly = null; this.after(f); } return; } f.u += dt * sp / Math.max(.3, L); const u = Math.min(1, f.u), h = f.i ? Math.min(.42, L * .13) : .10; st.position.set(lerp(a.x, b.x, u), lerp(a.y, b.y, f.i ? u : u * u * .5 + u * .5) + Math.sin(u * PI) * h, lerp(a.z, b.z, u)); st.rotation.set(.12, f.spin, .10);
    if (f.u >= 1) { f.i++; f.u = 0; const last = f.i >= f.n; this.splash(st.position, last); if (f.me && f.i > 1) ui.flash(String(f.i), f.i > 4 ? 'good' : ''); if (last || !f.n) f.sink = 0; }
  }
  after(f) {
    if (f.me) { this.n++; this.best = Math.max(this.best, f.n); const c = ck(), rec = f.n > (c.sk || 0) && f.n > 1; if (rec) { c.sk = f.n; if (f.n >= 5) { sfx('good'); ui.flash(`${f.n}! Your best so far`, 'good'); } } if (f.n >= 7 && !c.sk7) { c.sk7 = 1; gain$picnic(XP$picnic.favour); } this.ph = 'them'; this.gone = 0; this.w = 1.3; ui.sub(`${NAME(this.k)}’s turn`); ui.hint(f.n ? `${f.n} ${f.n === 1 ? 'hop' : 'hops'}.` : 'It went straight down.'); return; }
    this.them = Math.max(this.them, f.n); this.o.p.act = 'idle'; if (this.n < 3) return this.next(); this.ph = 'end'; this.stone.visible = false; ui.hint(`${NAME(this.k)}: ${f.n} ${f.n === 1 ? 'hop' : 'hops'}.`); setTimeout(() => this.end?.(this.best), 1500);
  }
  drop() { for (const m of this.rings) { m.removeFromParent(); m.material.dispose(); } this.stone.removeFromParent(); this.stone.geometry.dispose(); this.mat.dispose(); this.rm.dispose(); }
}
const skip = async (o, k) => { G.busy = true; await fade(true); if (N !== o) return 0; const j = o.sk = new Skip(o, k); o.view.snap = 1; G.busy = false; await fade(false); return new Promise(r => { j.end = r; }); };

// ---------- what comes of it ----------
function done(k, M, hops) {
  const { main, sweet } = M, s = taste(k, { kind: 'dish', x: main.c }); F$picnic.eat(main.c.r, main.c.q, { quiet: 1 }); if (sweet) F$picnic.eat(sweet.c.r, sweet.c.q, { quiet: 1 }); if (M.dk) BB.drunk(M.dk); const n = Math.round(7 + [-2, 1, 4, 8][s] + main.c.q * 4 + (sweet ? 1 + sweet.c.q * 3 : 0) + (M.dk ? M.dk.q * 3 : 0) + (hops >= 5 ? 2 : 0)); hello(k); if (FOLK[k]) warm$picnic(k, n); G.loved?.(k, n, s); if (s > 2 && FOLK[k]) { const f = fk(k); if (!(f.know ||= []).includes('r:' + main.c.r)) f.know.push('r:' + main.c.r); } gain$picnic(Math.round(XP$picnic.favour * .4)); ck().pc = S.day + NEXT; ck().pn = (ck().pn || 0) + 1; changed('wear');
  P.note(`A picnic with ${NAME(k)}`, [s > 2 ? `${DISH[main.c.r].n}, out in the open! ${NAME(k)} talks about it all the way home.` : s > 1 ? 'You take an empty hamper home, and that’s how it should be.' : 'You take quite a lot of it home again. But it was a nice afternoon.', hops === null ? 'You didn’t feel like throwing stones today. You looked at the water for a while instead.' : hops ? `Your best stone hopped ${hops === 1 ? 'once' : hops === 2 ? 'twice' : hops + ' times'}${hops >= (ck().sk || 0) && hops > 2 ? '. You’ve never managed more than that' : ''}.` : 'None of your stones wanted to hop today.', M.kids ? 'The children fall asleep before you’re home, with sand in their pockets.' : `You know ${NAME(k)} better now.`]);
}

// ---------- who you can ask ----------
const ask = k => { if (!S.ck || !PICNIC[k] || !can()) return []; const sw = Court.hearts(k) > 0; return sw || lvOf(k) >= 2 ? [{ t: 'Would you like to come on a picnic?', note: 'You’re back in two hours', fn: () => menu(k) }] : []; };
function bind(g) { G = g; ASKERS.push(k => Court.partner() === k ? [] : ask(k)); homeMore.push(k => ask(k)); }
return { state9, can, menu, hopsOf, bind };
})();
const Pic9 = $picnic;
// ---- firsts.js
const $firsts = (() => {
// Josse's sheet: everything that somebody new in town should have done once, in an order that makes sense. It is the guided part of the game, and nobody has to follow it.
// S.js9 = { pt: skill points from it, at: rooms you have been in, n: things you have looked at, d: steps that are done (once done, always done), c: chapters that are done, skip: chapters you know already, told: whoever has explained theirs, line: what you wrote at the bottom }
// A chapter: who explains it, when it makes sense (open), what they say, and its steps. ok() reads the ordinary save, so an old save ticks itself off.












let G = null, last = 0;
const went = n => (S.stat?.sold || 0) >= n || (S.stat?.earned || 0) >= n * 60, goods = () => S.own.bench || S.own.wood || S.own.clocks || S.own.glass || ['wood', 'clock', 'glass'].some(k => S.sm?.[k]); // goods: you make something that can lie on a table
const any = o => Object.values(o || {}).some(v => v && (typeof v !== 'object' || Object.keys(v).length)), been = (...L) => L.some(k => S.js9?.at?.[k] || S.tw?.been?.[k]), looked = k => !!S.js9?.n?.[k];
const lr = k => S.lr?.[k]?.st || 0, sold = () => S.stat?.sold || 0, up = (...L) => L.some(k => (S.up?.[k] || 0) > 0), OTHER = ['wood', 'clock', 'glass', 'smith', 'herb', 'brew', 'inn', 'farm', 'trade', 'delve'];
const second = () => OTHER.some(k => k !== cameAs(S) && has9(k)), days = () => OTHER.some(k => k !== cameAs(S) && (lr(k) >= 3 || has9(k))), SHOPS = ['wlock', 'wfitter', 'wstove', 'wcooper', 'wpotter', 'wtools', 'wbuild'];
const key = (k, t) => input.touch ? `Tap ${t} at the top of the screen` : `Press ${k}`;

// ---------- the chapters ----------
// What two of them say to everybody who didn't begin in Tinker's Lane
const gold9 = () => cameAs(S) === 'gold', ELSE9 = {
  posy: 'You must be the new one! Josse said that you’d come and see me. So, selling. You put it on the table, you write a price on it, and then you talk to people. Most of them get nervous about the talking.',
  bettany: 'There’s a yard behind your house, isn’t there? They’re all full of brambles, those yards. Let Gideon Plumb clear yours, and you’ve got yourself a garden.' };
const words = c => gold9() ? c.say : c.id === 'sell' ? [ELSE9.posy, ...c.say.slice(1)] : c.id === 'green' ? [...(['farm', 'herb'].includes(cameAs(S)) ? [] : [c.say[0]]), ELSE9.bettany, c.say[2]] : c.say;
const LIST = [
  { id: 'sell', who: 'posy', t: 'A table on Market Square', open: () => goods() && (sold() > 0 || (S.stat.made || 0) > 0) || S.own.stall, why: 'She sells vegetables on Market Square, and she knows how to talk to people.', say: [
    'You’re the one from Tinker’s Lane! Josse said that you’d come and see me. So, selling. You put it on the table, you write a price on it, and then you talk to people. Most of them get nervous about the talking.',
    'If somebody says that it’s too dear, don’t give in straight away. Ask them who it’s for. When they start telling you about their sister, they’ve nearly bought it.',
    'And have a look at what’s on the other tables. When everybody’s got leeks, I bring carrots.'], steps: [
    { id: 'a', t: 'Rent a stall', s: 'Tamsin Reeve lets the stalls on Market Square.', at: 'tamsin', ok: () => S.own.stall || S.own.shop },
    { id: 'b', t: 'Put three things on it', s: 'Three things on the table look like a shop. One looks as if you’d lost it there.', at: 'stall', ok: () => (S.stall?.length || 0) >= 3 || sold() >= 3 },
    { id: 'c', t: 'Sell three things', s: () => `You’ve sold ${Math.min(3, sold())} of 3.`, at: 'stall', ok: () => sold() >= 3 }] },
  { id: 'order', who: 'dorcas', t: 'Something for somebody', open: () => S.own.stall || S.own.shop, why: 'She bakes, and she’s been taking orders for longer than anybody else in town.', say: [
    'You’re doing well over there! Can I tell you something? At the beginning I only baked what I liked myself. Half a year of poppy seed rolls. Nobody here eats poppy seeds.',
    'When somebody asks you for something, write it down: what it is, what it’s made of, and when they need it. And then don’t be late. They forget what they paid. They don’t forget that they had to wait.'], steps: [
    { id: 'a', t: 'Take an order', s: 'People stop at your table and ask for things that you haven’t got. Say yes to one of them.', at: 'stall', ok: () => (S.orders?.length || 0) > 0 || (S.tr?.orders || 0) > 0 },
    { id: 'b', t: 'Hand it over in time', s: 'Everything that you’ve promised is in the ledger, under Orders. Make it, and hand it over at your table or in your shop.', at: 'stall', ok: () => (S.tr?.orders || 0) > 0 || (S.stat.favours || 0) > 3 }] },
  { id: 'keep', who: 'sidonie', t: 'A place for everything', open: () => went(3) || S.money > 300 || S.own.shop, why: 'She has the shop with the locks.', say: [
    'Come in, and push the door until it clicks. No, push it. There.',
    'Everybody who starts out keeps their money in a jar on the shelf. Everybody in Caldmere knows that. So think about who else does.',
    'Get yourself something that locks. And give your metal and your stones a proper place too. You’ll be quicker when you don’t have to look for things.'], steps: [
    { id: 'a', t: 'Something that locks', s: 'Sidonie sells boxes and chests for your money, in every size.', at: 'sidonie', ok: () => (S.st?.coin || 0) > 0 },
    { id: 'b', t: 'Shelves and bins', s: 'Jasper Sedge makes racks and cabinets, and Hamish Staveley makes bins. Whatever they make for you stands in your workshop the next day.', at: 'jasper', ok: () => ['ingot', 'ore', 'gem', 'piece'].some(k => (S.st?.[k] || 0) > 0) }] },
  { id: 'tools', who: 'josse', t: 'Who makes what', open: () => went(3) || S.own.shop, why: 'He walks past every shop in town, twice a day.', say: [
    'I can hear you swearing at your tools from down here in the lane. You don’t have to put up with them, you know.',
    'Ulrike Harth builds stoves and furnaces. Jasper Sedge does shelves and cupboards. Dorothea Whetstone makes tools, Nerys Cobbold makes everything that’s fired in a kiln, and if there’s a hoop on it, it’s from Hamish Staveley. Their shops are over on Linden Square and by the Millstream.',
    'Just go in and look round. They like it when somebody comes in who works with their hands.'], steps: [
    { id: 'a', t: 'Look into one of the shops', s: 'Dorothea Whetstone has tools for every trade.', at: 'dorothea', ok: () => been(...SHOPS) || any(S.sh9?.n) },
    { id: 'b', t: 'Have something made for your workshop', s: 'A better furnace, a better hammer, a finer blade: whatever slows you down the most. Every shop has a list of what it can do for you.', at: 'dorothea', ok: () => any(S.sh9?.n) || up('furnace', 'hammer', 'torch', 'wheel', 'mould', 'forge', 'fanvil', 'fhammer', 'wsaw', 'wplane', 'gpipe', 'gpot', 'cutter', 'burin') }] },
  { id: 'skill', who: 'barnaby', t: 'Getting better at it', open: () => level() >= 2, why: 'He looks after the library.', say: [
    'Shh. No, it’s all right, there’s nobody here. I only say it out of habit.',
    'You’ve learned a few things since you came here, and I don’t think you’ve noticed. Sit down in the evening and decide what you’d like to be better at. One thing at a time! I started Greek and the trombone in the same winter, and my landlady moved out.',
    'And read something now and then. There’s a chair by the window, and nobody minds if you fall asleep in it.'], steps: [
    { id: 'a', t: 'Learn your first skill', s: () => `${key('K', 'Skills')} and choose something that helps you with what you do every day.`, at: 'home', ok: () => any(S.sk) },
    { id: 'b', t: 'Read a book', s: 'Leonie Pagett sells them, and whoever finishes one keeps something of it for good. Barnaby Quill can tell you which ones are worth it.', at: 'leonie', ok: () => any(S.bk?.read) }] },
  { id: 'guild', who: 'ysolde', t: 'Your name on the board', open: () => went(5) || S.own.shop, why: 'She looks after the Guild Hall, and she’ll tell you about all of them.', say: [
    'People think that a guild is a room full of old men who drink wine. That’s only on Thursdays.',
    'What you get from it is this. We buy together, so it’s cheaper. We help when one of us falls ill. And when your name’s on our board, doors on Guild Row open that you’ve never even knocked at.',
    'It doesn’t have to be mine. Every trade in town has got a guild. Go to the one whose work you do best, and show them something that you’ve made.'], steps: [
    { id: 'a', t: 'Be taken into a guild', s: 'The Guild Hall is on Guild Row. The rolls on Ysolde Marchetti’s desk say what each of them wants to see.', at: 'guildhall', ok: () => rankAny() > 0 },
    { id: 'b', t: 'Reach the second rank', s: 'What you still need for it is in the ledger, under Standing. With that rank you can have a shop on Guild Row, whichever guild you’re in.', at: 'guildhall', ok: () => rankAny() >= 2 }] },
  { id: 'mine', who: 'bram', t: 'Down the mine', open: () => true, why: 'He’s the foreman, and he stands at the gate of the mine.', say: [
    'You want to go down? Good. Then listen for a minute, it’s quieter up here.',
    'Look at the timber before you look at the gold. If it creaks, you go. Nobody’s ever been sorry that they came up too early.',
    'And don’t fill your bag with copper on the first day. You carry it all the way up, and then you get four crowns for it. Take less, and take better.'], steps: [
    { id: 'a', t: 'Dig something out', s: 'Whatever you dig yourself, you don’t have to buy.', at: 'mine', ok: () => (S.stat.mined || 0) > 0 || (S.permit || 0) > 0 },
    { id: 'b', t: 'A better pick or a better lamp', s: 'Bram Tolliver sells both at the gate of the mine.', at: 'bram', ok: () => up('pick', 'lamp') },
    { id: 'c', t: 'Go one level deeper', s: 'You need a permit for every level. Bram Tolliver has those too.', at: 'bram', ok: () => (S.permit || 0) > 0 }] },
  { id: 'more', who: 'tamsin', t: 'What other people do', open: () => rankAny() > 0 || went(12) || S.own.shop, why: 'There’s a board in the Commons Hall that she would like you to see.', say: [
    'I was hoping that you’d come by! I’ve got a board here, and nobody ever looks at it, because it hangs behind the coats.',
    'Half the people in this town could do with another pair of hands, and they’ll show you what they know while you’re at it. Nobody minds that you’ve already got a trade. My uncle was a cobbler, and on Sundays he pulled teeth.',
    'You go for a day. If you don’t like it, you’ve had a day out. If you do like it, they’ll have a bit of work for you, and after that you can rent a little place and do it yourself.'], steps: [
    { id: 'a', t: 'Look at the board behind the coats', s: 'It’s in the Commons Hall, next to the people who are looking for work.', at: 'commons', ok: () => looked('board') || OTHER.some(k => lr(k) > 0) || second() },
    { id: 'b', t: 'Spend a day with somebody', s: 'Go and see one of the people from the board. You can also just ask anybody whose work you’d like to learn.', at: 'commons', ok: days },
    { id: 'c', t: 'A small place of your own', s: 'Do the jobs that they have for you. Then you can take over a little house with everything in it that you need for the start.', at: 'gideon', ok: second }] },
  { id: 'green', who: 'bettany', t: 'Something that grows', open: () => S.own.stall || S.own.shop || went(6), why: 'She sells seeds and flowers.', say: [
    'Have you ever had your hands in the soil? You’ve got the right fingernails for it.',
    'There’s a garden behind your workshop, with a wall round it. It gets the sun until four, and nobody’s dug there for years.',
    'I’d start with marigolds. They forgive you everything. Water them in the evening, and pick them when they’re wide open.'], steps: [
    { id: 'a', get t() { return gold9() ? 'The key to the garden' : 'A garden of your own'; }, s: () => gold9() ? 'Bettany Reeve has it. Her flower cart is on Market Square.' : 'Gideon Plumb builds on to your home: first a bedroom and a storeroom, and then the yard with the garden.', get at() { return gold9() ? 'bettany' : 'gideon'; }, ok: () => !!S.gd?.own },
    { id: 'b', t: 'Pick something that you’ve grown', s: 'Sow it in one of your beds, water it, and come back after a few days.', at: 'home', ok: () => (S.gd?.n || 0) > 0 || any(S.gb?.g) || has9('herb') }] },
  { id: 'wood', who: 'gerda', t: 'Outside the wall', open: () => S.day >= 6 && (rankAny() > 0 || S.own.shop), why: 'She looks after the forest. The way there is through the gate on the Miners’ Road.', say: [
    'So you’ve come to see what’s on the other side of the wall. Most people in town never do. They think it’s dark in here. It’s only green.',
    'If you’re going to cut anything, look up first and see which way it leans. Then make sure that you’re standing somewhere else.',
    'And take mushrooms if you like, but leave the small ones. They want to be big ones too.'], steps: [
    { id: 'a', t: 'Go out to Hollin End', s: 'Through the gate on the Miners’ Road.', at: 'gerda', ok: () => been('hollin', 'forest', 'joinery') || (S.fo?.st || 0) > 0 || S.own.wood },
    { id: 'b', t: 'Fell a tree', s: 'You need an axe for it, and Gerda tells you which trees you may take.', at: 'gerda', ok: () => (S.fo?.trees || 0) > 0 || Object.values(S.wd?.lg || {}).some(h => h.n > 0) || (S.stat.wood || 0) > 0 }] },
  { id: 'plate', who: 'roz', t: 'What’s on the plate', open: () => went(5) || S.own.shop, why: 'The Drowned Lantern is hers, down at the harbour.', say: [
    'Sit down, love, you look as if you’d forgotten to eat again. Everybody does, in their first weeks here.',
    'Have you ever thought about where it comes from? Gudrun ploughs, Hamish keeps the beer going, and I stand here with a spoon. Go and help one of us for a day, and you’ll never complain about the price of a pie again.'], steps: [
    { id: 'a', t: 'Sit down at the Drowned Lantern', s: 'It’s at the harbour.', at: 'roz', ok: () => been('tavern') },
    { id: 'b', t: 'A day in a field, a kitchen or a brewery', s: 'Gudrun Thwaite, Rosamund Tarry and Hamish Staveley can all do with some help. Ask one of them whether they’d show you.', at: 'gudrun', ok: () => ['farm', 'inn', 'brew'].some(k => lr(k) >= 3 || has9(k)) }] },
  { id: 'old', who: 'philippa', t: 'Under the town', open: () => rankAny() > 0 || S.own.shop, why: 'She keeps the museum, at the top of Guild Row.', say: [
    'Do you know what this town stands on? Another town. And under that one there’s a bit of a third. Every time somebody digs a cellar, I get a letter.',
    'I go down there myself when my knee lets me. It’s dark, it smells of wet dog, and not everything that lives there is glad to see you. But two weeks ago I found a comb that’s eight hundred years old, and it still had a hair in it!',
    'If you’d like to come along, just say so. We’ll start with the easy cellars.'], steps: [
    { id: 'a', t: 'See what they’ve found so far', s: 'The museum is at the top of Guild Row.', at: 'museum', ok: () => been('museum') },
    { id: 'b', t: 'Go down into the old cellars', s: 'Ask Philippa Orme whether she’d show you how it’s done.', at: 'philippa', ok: () => lr('delve') >= 3 || has9('delve') || (S.hl?.n || 0) > 0 || any(S.hl?.deep) }] },
  { id: 'crew', who: 'hesper', t: 'Not everything yourself', open: () => S.own.shop && rankAny() >= 2, why: 'She works at the Assay House.', say: [
    'You look tired. Last week you put a bar on my scales, and you’d fallen asleep before the needle stopped.',
    'Take somebody on. There are people in the Commons Hall who are looking for work, and some of them are better than they say. Pay them properly, and put them where they like to be. My father did it like that, and nobody ever left him.'], steps: [
    { id: 'a', t: 'Take somebody on', s: 'The people who are looking for work are at the Commons Hall.', at: 'commons', ok: () => (S.crew?.L?.length || 0) > 0 },
    { id: 'b', t: 'Give them a place to work', s: 'In the ledger, under Staff, you decide who works where.', at: 'commons', ok: () => (S.crew?.L || []).some(p => p.post) }] },
  { id: 'sale', who: 'gaunt', t: 'Hammer and harbour', open: () => rankAny() > 0 || S.own.shop, why: 'He leads the sales at the auction house.', say: [
    'Have you ever sat in on a sale? You don’t need to buy anything. Just sit at the back, and keep your hands still. Last month a gentleman scratched his ear, and went home with a stuffed pike.',
    'Every third day there’s something under the hammer. And when the Magpie’s in the harbour, go on board and look at what they’ve brought. The good things are never in the front row, neither there nor here.'], steps: [
    { id: 'a', t: 'Sit in on an auction', s: 'There’s a sale every third day. The dates are on the noticeboard.', at: 'auction', ok: () => !!S.auc || looked('auction') || S.q?.done?.includes?.('askbox') },
    { id: 'b', t: 'Go on board the Magpie', s: 'She’s in the harbour every few days. You can see her masts from Market Square.', at: 'capt', ok: () => !!S.folk?.capt?.met || !!S.folk?.drake?.met || looked('ship') }] },
];
// what you can write at the bottom, for whoever comes next
const LINES = ['Ask people about their work. They’ll tell you for an hour.', 'Finish one thing before you start the next.', 'Buy your bread from Dorcas before nine.', 'It gets easier after the first week.'];
const JOSSE = { first: ['Wait a moment, I’ve got something for you. It’s in this pocket. No, the other one.', 'Everybody who’s new here comes to me with the same questions. So one winter I wrote it all down. I’ve crossed things out since then, and added some. The brown ring is from a cup.', 'It’s what I’d want to know if I were new here: who to talk to, and more or less in which order. You don’t have to do any of it. But if you don’t know where to go next, have a look at it.'],
  late: ['I was clearing out my coat, and look what I’ve found! I wrote this for you when you arrived, and then I forgot to give it to you.', 'You hardly need it any more. I’ve ticked off everything that I know about. But there are one or two things on it that I don’t think you’ve ever done, and I think you’d enjoy them.'],
  all: ['I was clearing out my coat, and look what I’ve found! I wrote this for you when you arrived, and then I forgot to give it to you.', 'And now you’ve done all of it without me. I don’t know whether I should be proud of you or a bit offended.'],
  end: ['Is that my sheet? You’ve still got it! And look at all those ticks.', 'There’s room for one more line at the bottom. What would you tell somebody who gets off the coach here tomorrow, with one bag, and doesn’t know anybody?'],
  thanks: 'That’s good. I’ll copy it out tonight, in my best handwriting. The next one who comes here will get it, and they won’t know that it’s from you. But I will.' };

// ---------- how far you are ----------
const fi = () => { const f = S.js9 ||= {}; for (const k of ['at', 'n', 'd', 'c', 'skip', 'told']) f[k] ||= {}; return f; }, val = v => typeof v === 'function' ? v() : v;
const has = () => !!S?.js9?.on, over = c => !!(S.js9?.c?.[c.id] || S.js9?.skip?.[c.id]), left = () => LIST.filter(c => !over(c)), stepOf = c => c.steps.find(s => !S.js9.d[c.id + s.id]);
const now = () => { if (!has()) return null; const L = left().filter(c => c.open()); return L.find(c => c.id === S.js9.cur) || L[0] || null; }, finished = () => has() && !left().length;
const ready = () => !!S && !S.js9?.on && (S.q?.done?.includes?.('band') || S.q?.done?.includes?.('fav9') || S.own.stall || S.own.shop || sold() >= 3);
function saw(k) { if (S) fi().n[k] = 1; }
// Steps are ticked off as soon as they are true, whether anybody has asked for them or not. quiet: when the sheet is new, what you did long ago is no news
function check(quiet) {
  const f = fi(); for (const c of LIST) { if (over(c)) continue; for (const s of c.steps) if (!f.d[c.id + s.id] && s.ok()) { f.d[c.id + s.id] = 1; if (!quiet && has() && f.told[c.id] && stepOf(c)) { sfx('page', .6); toast(`Ticked off: ${s.t.charAt(0).toLowerCase() + s.t.slice(1)}.`, 'good', 4000); } } if (!stepOf(c)) done(c, quiet); }
}
function done(c, quiet) { const f = fi(); f.c[c.id] = S.day; if (quiet || !has()) return; sfx('quest'); gain$firsts(step9(level()) * .15); warm$firsts(c.who, 6); const n = Object.keys(f.c).length, extra = n % 5 === 0; if (extra) f.pt = (f.pt || 0) + 1; toast(`Josse’s sheet: “${c.t}” is ticked off.${extra ? ' You’ve got a skill point for it.' : ''}`, 'good', 7000); G.save?.(); }
function tick() { const t = performance.now(); if (!S || t - last < 900) return; last = t; const id = G.mode === 'indoors' ? G.cur?.def?.id : G.mode; if (id && S.js9?.at?.[id] === undefined) fi().at[id] = S.day; if (has()) check(false); else if (G.mode === 'city' && ready() && !fi().hint) { fi().hint = S.day; toast('Josse Bellwether has something for you. You’ll find him in Tinker’s Lane.', '', 9000); } }
function active() {
  if (!S) return []; if (ready()) return [{ id: 'sheet', t: 'Something from Josse', s: 'Josse Bellwether has a sheet of paper for you.', at: 'josse' }]; if (!has() || S.js9.line !== undefined) return [];
  if (finished()) return [{ id: 'sheet', t: 'The last line', s: 'Everything on Josse’s sheet is ticked off. Show it to him.', at: 'josse' }]; const c = now(); if (!c) return [];
  const s = stepOf(c); return [S.js9.told[c.id] ? { id: 'sheet', t: c.t, s: `${s.t}. ${val(s.s)}`, at: s.at } : { id: 'sheet', t: c.t, s: `Talk to ${CAST[c.who].n}. ${c.why}`, at: c.who }];
}

// ---------- the people ----------
function start() { const f = fi(), old = S.own.shop || rankAny() > 1; f.on = S.day; check(true); const L = !left().length ? JOSSE.all : old ? JOSSE.late : JOSSE.first; f.on = 0; chain('josse', L, () => { f.on = S.day; sfx('page'); if (!S.q.pin && !old) Follow.pick({ ...active()[0], src: 'firsts' }); G.hud?.(); G.save?.(); open(); }); }
function explain(c) { const f = fi(), L9 = words(c), rest = () => L9.length > 1 ? chain(c.who, L9.slice(1), end) : end(), end = () => { f.told[c.id] = S.day; check(false); G.hud?.(); G.save?.(); const s = stepOf(c); if (s) toast(`${s.t}. ${val(s.s)}`, '', 8000); };
  say(c.who, L9[0], [{ t: 'Go on', fn: rest }, { t: 'Say that you know all about it', fn: () => { skip(c); close(true); } }]); }
function skip(c) { fi().skip[c.id] = S.day; sfx('page'); G.hud?.(); G.save?.(); }
function lastLine() { chain('josse', JOSSE.end.slice(0, 1), () => say('josse', JOSSE.end[1], LINES.map((t, i) => ({ t: `“${t}”`, fn: () => { const f = fi(); f.line = i; f.pt = (f.pt || 0) + 1; warm$firsts('josse', 15); gain$firsts(step9(level()) * .3); say('josse', JOSSE.thanks, [{ t: 'Goodbye', fn: () => { close(true); sfx('quest'); toast('Josse’s sheet is finished. You’ve got a skill point for it.', 'good', 7000); G.hud?.(); G.save?.(); } }]); } }))), 1); }

// ---------- the sheet itself ----------
function open() {
  if (!has()) return; const f = fi(); P.sheet('Josse’s sheet', 'What I’d want to know if I were new here', draw => { const cur = now(); return [
    el('p', 'note', finished() ? f.line !== undefined ? `At the bottom, in your own handwriting: “${LINES[f.line]}”` : 'Everything is ticked off. Josse would like to see it.' : 'You don’t have to do it in this order, and you don’t have to do all of it. What you’ve done already is ticked off by itself.'),
    P.rows(...LIST.filter(c => over(c) || c.open()).map(c => { const o = over(c), told = f.told[c.id], s = o ? null : stepOf(c); return P.row(`${o ? '✓ ' : ''}${c.t}`, o ? f.c[c.id] ? c.steps.map(q => q.t).join(', ') : 'You know about that already.' : el('span', '', ...c.steps.flatMap((q, i) => [i ? el('br') : null, el('span', f.d[c.id + q.id] ? 'fon' : '', `${f.d[c.id + q.id] ? '✓ ' : '· '}${q.t}`)]).filter(Boolean), el('br'), el('i', 'whr', told ? val(s.s) : `${CAST[c.who].n} can tell you about it.`)), null,
      o ? null : el('span', 'acts', S.js9.cur === c.id && Follow.is(active()[0] && { ...active()[0], src: 'firsts' }) ? el('span', 'fon', 'On screen') : btn('Show me the way', () => { f.cur = c.id; Follow.pick({ ...active()[0], src: 'firsts' }); G.hud?.(); close(true); }, { pri: c === cur }), btn('I know that already', () => { skip(c); draw(); }))); })),
    LIST.some(c => !over(c) && !c.open()) ? el('p', 'note', 'Further down, the writing gets smaller. That can wait until you’ve settled in a bit more.') : null]; }, { size: 'wide' });
}
function bind(g) {
  G = g; g.sheet9 = open; g.saw9 = saw;
  manners.push(k => { if (!S) return false; if (k === 'josse' && ready() && S.q.id !== 'arrive') { start(); return true; } if (!has()) return false; if (k === 'josse' && finished() && S.js9.line === undefined) { lastLine(); return true; } const c = LIST.find(q => q.who === k && !over(q) && !S.js9.told[q.id] && q.open()); if (!c) return false; explain(c); return true; });
}
return { LIST, LINES, has, left, over, stepOf, finished, now, saw, tick, active, open, bind };
})();
const Firsts = $firsts;
// ---- craft_facet.js
const $craft_facet = (() => {
// The lapidary: set the angle, lower the stone to the lap, cut every facet for real, then polish.



 
 



const std = (c, r = .6, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const WA = 30, WR = 9;
class Facet extends Macro {
  // o: {rough:{gem, ct, clarity, seed}, cut, manual: facets by hand before the stop is set, onDone, onCancel}
  constructor(o) {
    super({ fov: 30 }); this.o = o; const K = this.K = o.sk || (() => 0); /* the skills that count at the wheel */ this.tol = 1 + .08 * K('soft') + K('w:wheel'); this.vk = 1 + K('w:spin') + K('w:haste'); this.aim = 1 + .15 * K('angle'); this.col = Math.min(1, colourOf(o.rough) + .03 * K('light')); this.fz = 0; this.run = 0; this.fzN = 0; const g = GEMS$craft_facet[o.rough.gem], s = this.scene; this.tiers = CUTS$craft_facet[o.cut].tiers(); this.err = { ang: [], dep: [] }; this.gz = .7; this.pace = 1; /* where the green is on the bar */ this.cutP = []; const fit = fitCut(o.rough.gem, o.rough.seed, o.cut, o.rough.ch); this.keep = Math.min(.97, fit.keep * (1 + .015 * K('keep')) * (1 + K('w:keep'))); const k = this.k = wheelSize(o.rough.ct * fit.keep, o.cut); /* a large stone looks large */ this.rough = fit.planes.map(p => ({ ...p })); void roughPlanes; this.faces = polyhedron(this.rough); this.v0 = volume(this.faces); this.V1 = volume(cutFaces(o.cut));
    this.lap = new THREE.Group(); s.add(this.lap); this.lap.position.set(3.1, 0, -.6); this.lapM = new THREE.MeshStandardMaterial({ metalness: 1, roughness: .34, color: [0xb8764c, 0x9aa0a4, 0x46688e, 0x322a4c][o.wheel || 0] }); this.lapM.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOb;').replace('#include <roughnessmap_fragment>', 'float rr=length(vOb.xz);float roughnessFactor=roughness+.05*sin(rr*210.)+.05*sin(rr*61.)+.04*sin(rr*7.);diffuseColor.rgb*=.95+.035*sin(rr*133.)+.03*sin(rr*9.);'); q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOb;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOb=position;'); };
    add(this.lap, cyl(5.6, 5.6, .3, 96), this.lapM, 0, -.15, 0); add(this.lap, cyl(5.1, 5.6, .5, 64), M.iron(), 0, -.55, 0); add(this.lap, cyl(.5, .5, .5, 6), M.steel(), 0, .2, 0); this.tub = add(s, cyl(6.9, 6.5, .9, 80), std(0x7a4a32, .5, .85), 3.1, -1.05, -.6); this.rimT = add(s, new THREE.TorusGeometry(6.7, .16, 10, 90), std(0x8e5a3c, .4, .9), 3.1, -.25, -.6, PI / 2); this.table.position.y = -1.4;
    const G = this.gem = new THREE.Group(); G.scale.setScalar(k); this.rr = .24 * (.55 + .45 * k) / k; s.add(G); this.mesh = gemMesh(o.rough.gem, this.faces, { clarity: o.rough.clarity, seed: o.rough.seed % 97, col: colourOf(o.rough), cr: o.rough.cr }); this.u = this.mesh.material.uniforms; this.u.uWet.value = .35; G.add(this.mesh); this.dop = new THREE.Group(); G.add(this.dop); { // the wax takes the shape of whatever it grips, and the rod starts in the wax
      const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.BufferAttribute(new Float32Array((WA + 1) * (WR + 1) * 3), 3)); const I = []; for (let j = 0; j < WR; j++) for (let i = 0; i < WA; i++) { const q = j * (WA + 1) + i, w = q + WA + 1; I.push(q, w, w + 1, q, w + 1, q + 1); } wg.setIndex(I); this.wax = add(this.dop, wg, new THREE.MeshStandardMaterial({ color: 0x4e2013, roughness: .36, side: THREE.DoubleSide }), 0, 0, 0); this.wax.frustumCulled = false;
      const R = this.rod = new THREE.Group(); R.scale.set(this.rr / .24, 1 / k, this.rr / .24); this.dop.add(R); add(R, lathe([[0, 0], [.22, 0], [.24, .03], [.24, 3.2], [.3, 3.22], [.3, 3.34], [.26, 3.36]], 28), M.brass()); add(R, lathe([[.26, 3.3], [.42, 3.32], [.46, 3.38], [.46, 4.5], [.4, 4.6]], 32), M.steel()); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; add(R, box(.05, .5, .05), M.steel(), Math.cos(a) * .46, 3.95, Math.sin(a) * .46, 0, -a, 0).castShadow = false; } add(R, lathe([[.3, 4.5], [.86, 4.52], [.9, 4.56], [.9, 4.7], [.86, 4.74], [.3, 4.76]], 56), M.brass()); add(R, rbox(1.1, 6, 1.1, .1), M.iron(), 0, 7.7, 0); }
    this.grip(-1);
    this.far = 1 + (k > 1 ? .3 : .1) * (k - 1); this.ty = .95 * lerp(1, k, .6); this.frame(true); this.ti = -1; this.lift = 1; this.h = 1; this.side = -1; this.spinG = 0; this.q0 = new THREE.Quaternion(); this.key.position.set(-5, 13, 8); this.key.intensity = 7; this.dofA = 7;
    ui.show(CUTS$craft_facet[o.cut].name, `${g.name}, ${o.rough.ct.toFixed(1)} carats in the rough. ${roughName(o.rough)}, ${Math.round(this.keep * 100)}% to keep.`, [...this.tiers.map(t => t.name), 'Polish']); this.map = document.createElement('canvas'); this.map.width = this.map.height = 460; this.map.className = 'facetmap'; this.back = [{ label: 'Leave the bench', fn: () => o.onCancel?.(this.cutP.length > 3) }]; this.nextTier();
  }
  // Where the stone begins under the holder, all the way round, so that the wax always touches it
  grip(side) {
    if (this.gF === this.faces && this.gS === side) return; this.gF = this.faces; this.gS = side; const pl = this.faces.map(f => f.plane), top = (x, z) => { let lo = -9, hi = 9; if (side > 0) z = -z; for (const p of pl) { const a = p.d - p.n[0] * x - p.n[2] * z, y = p.n[1]; if (y > 1e-4) hi = Math.min(hi, a / y); else if (y < -1e-4) lo = Math.max(lo, a / y); else if (a < 0) return null; } return lo > hi || hi > 8 || lo < -8 ? null : side > 0 ? -lo : hi; };
    const foot = []; let tip = top(0, 0) ?? .8; for (let i = 0; i <= WA; i++) { const a = i / WA * TAU, c = Math.cos(a), s = Math.sin(a); let r = .5, y = null; for (; r > .1; r -= .04) { if (top(c * r * 1.25, s * r * 1.25) === null) continue; y = top(c * r, s * r); if (y !== null) break; } if (y === null) { r = .1; y = tip; } foot.push([r, y, c, s]); for (let q = .1; q < r; q += .1) { const h = top(c * q, s * q); if (h !== null && h > tip) tip = h; } }
    const y1 = tip + .34, P = this.wax.geometry.attributes.position; for (let j = 0; j <= WR; j++) { const t = j / WR; for (let i = 0; i <= WA; i++) { const [r, y, c, s] = foot[i], q = this.rr + .02, R = q + (r + .02 - q) * (1 - t) ** 2 + .05 * Math.sin(t * PI) * (1 - t), Y = lerp(y - .035, y1, t); P.setXYZ(j * (WA + 1) + i, c * R, Y, s * R); } } P.needsUpdate = true; this.wax.geometry.computeVertexNormals(); this.rod.position.y = tip + .06;
  }
  // Far enough back to see all of the stone, and nearer again as the waste comes off
  frame(snap) { let r = 0; for (const f of this.faces) for (const v of f.poly) r = Math.max(r, Math.hypot(...v)); const f = Math.max(this.far, r * this.k / 1.62), ty = this.ty * Math.max(1, f / this.far * .92); this.cam([-.4 * f, ty + 1.55 * f, 8.4 * f], [0, ty, 0], snap); }
  buttons(l = []) { ui.buttons([...l, ...(this.o.heart && !this.own && this.mode !== 'polish' ? [{ label: 'Finish it by heart', note: `It comes out at ${Math.round(this.o.heart * 100)}`, fn: () => this.byHeart() }] : []), ...this.back]); }
  // You have cut this style so often that your hands can do it without you. The offer is gone as soon as you have put the stone to the wheel yourself (a stray tap does not count).
  byHeart() { if (this.mode === 'reveal' || this.own) return; this.sure = this.o.heart; this.fz = 0; this.wait = 0; this.cutP = this.tiers.flatMap((t, i) => t.f.map(f => ({ ...planeOf(f), f: 0, t: i }))); for (const p of this.rough) { p.f = 0; p.rough = 0; } this.apply(); this.dop.visible = false; this.startReveal(); }
  // Ten clean facets in a row, and your hands run ahead of you for two seconds or so (nine facets go by in each of them). It must stay a burst: most of a stone is cut by hand.
  clean(ok) { const K = this.K, f = K('frenzy'); this.run = ok ? this.run + 1 : 0; if (!f || !ok) return; if (this.fz > 0) { this.run = 0; /* what you cut during one never counts towards the next */ const s = K('spark') * .1; if (s && this.fzX < .3 * K('spark') - .01) { this.fz += s; this.fzX += s; } return; } if (this.run < (this.fzN ? 15 : 10)) return; this.fzN = 1; this.run = 0; this.fzX = 0; this.fz = this.fz0 = [0, 1.2, 1.6, 2][f]; ui.flash('Facet frenzy', 'good'); sfx('quest'); this.shake = .08; }
  nextTier() {
    this.ti++; ui.clear(); ui.step(this.ti); if (this.ti >= this.tiers.length) return this.startPolish(); if (this.ti) this.frame(); const T = this.tier = this.tiers[this.ti]; this.fi = 0; this.locked = this.o.manual ? null : 0; this.derr = []; this.set = null; this.pr = 0; ui.extra(this.map); this.drawMap(); const nf = T.f[0].side; if (T.girdle) { this.mode = 'girdle'; this.dA = 0; this.pr = 0; this.startSup = T.f.map(f => support(this.faces, planeOf(f).n)); ui.hint('Hold the stone against the wheel and let it turn until the outline is true.'); this.buttons(); return; }
    if (T.ang === 0) { this.dA = 0; this.begin(); return; } this.mode = 'angle'; this.dA = (Math.random() < .5 ? -1 : 1) * (4 + Math.random() * 6); this.dT = this.dA; ui.hint(`Set the angle for the ${T.name.toLowerCase()}: ${T.ang.toFixed(1)}°. Scroll, or use W and S, then lock it.`); this.buttons([{ label: 'Lock the angle', pri: 1, key: 'Space', code: 'Space', fn: () => this.lockAngle() }]);
  }
  lockAngle() { if (this.mode !== 'angle') return; const e = Math.abs(this.dT) / this.aim; this.dA = this.dT; this.err.ang.push(e); sfx('snap'); ui.flash(e < .15 ? 'Dead on' : e < .6 ? 'Close enough' : 'A little off', e < .6 ? 'good' : 'bad'); this.begin(); }
  begin() { this.mode = 'cut'; ui.gauge('a', null); this.load(); this.buttons(); ui.hint(this.tier.f.length === 1 ? 'Hold to lower the stone. Let go when the needle is in the green.' : !this.o.manual ? 'The stop is set already, the way Odile showed you. Hold, and let the wheel do the work.' : `Hold to cut, let go in the green. It moves a little with every facet. After ${Math.min(this.o.manual, this.tier.f.length)} good ${Math.min(this.o.manual, this.tier.f.length) > 1 ? 'facets' : 'facet'} the stop is set and you can simply hold.`); }
  load() { const f = this.tier.f[this.fi]; this.F = f; this.P = planeOf(f, this.dA); this.d0 = support(this.faces, this.P.n); this.travel = Math.max(.02, this.d0 - this.P.d); this.pr = 0; this.active = null; this.shift(); }
  // Every facet takes off a different amount, so the green sits a little further along the bar, or a little nearer, each time, and the stone takes longer or shorter to get there.
  // Near the green the pace is always the same: about three tenths of a second to let go in, wherever it is.
  shift() { const by = .05 + Math.random() * .06, up = this.gz + by > .82 ? -1 : this.gz - by < .56 ? 1 : Math.random() < .5 ? -1 : 1; this.gz += by * up; this.pace = Math.pow(.7 / this.gz, 2.2); }
  apply(extra) { this.faces = polyhedron([...this.rough, ...this.cutP, ...(extra || [])]); this.mesh.userData.update(this.faces); }
  // press pose: facet normal straight down. inspect pose: facet normal toward the camera
  orient(f, dA, insp, out = new THREE.Quaternion()) { const a = (f.ang + (dA || 0)) * PI / 180, y = new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), f.az), ga = -PI / 2 - Math.atan2(f.side * Math.cos(a), Math.sin(a)); out.setFromAxisAngle(V3(0, 0, 1), ga).multiply(y); if (insp) out.premultiply(new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), -1.15 * insp)); return out; }
  // How good the cut is so far, and what the stone would sell for if you carried on like this.
  qual() { const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0, ea = avg(this.err.ang), ed = avg(this.err.dep); return clamp(1 - Math.max(0, ea - .1) * .16 - Math.max(0, ed - .035) * 3.2, .12, 1); }
  worth() { const n = this.err.ang.length * 99 + this.err.dep.length; if (this.wn !== n) { this.wn = n; const r = this.o.rough, v = q => gemValue({ gem: r.gem, cut: this.o.cut, ct: Math.max(.1, Math.round(r.ct * this.keep * 100) / 100), clarity: r.clarity, col: this.col, quality: q, seed: r.seed, cr: r.cr }); this.wv = v(this.qual()); this.wk = this.wv / Math.max(1, v(1)); } ui.gauge('v', { label: n ? 'Worth, cut like this' : 'Worth, cut perfectly', v: this.wk, text: crowns(this.wv) }); }
  score(e) { return clamp(1 - Math.max(0, Math.abs(e) - .01) / .16); }
  update(dt) {
    const T = this.tier, G = this.gem; let want = 1.3, insp = .9, f = this.F || T?.f[0], grinding = 0; if (this.fz > 0 && (this.mode === 'cut' || this.mode === 'girdle')) { this.fz -= dt; if (this.fz <= 0) { this.fz = 0; ui.gauge('z', null); this.wait = Math.max(this.wait || 0, .25); } else ui.gauge('z', { label: 'Facet frenzy', v: this.fz / Math.max(this.fz0, this.fz), text: `${this.fz.toFixed(1)} s` }); } const hot = this.fz > 0; this.lapM.emissive.setRGB(hot ? .32 + .1 * Math.sin(this.t * 14) : 0, hot ? .14 : 0, hot ? .03 : 0); this.lap.rotation.y -= dt * 7; if (this.mode !== 'reveal') this.worth();
    if (this.mode === 'angle') { input.pad = 'Angle'; const k = input.k; let v = 0; if (input.dial) { const q = Math.floor(this.dT * 2); this.dT += input.dial; if (Math.floor(this.dT * 2) !== q) sfx('tick'); } if (k.KeyW || k.ArrowUp) v += 1; if (k.KeyS || k.ArrowDown) v -= 1; this.hold = v ? (this.hold || 0) + dt : 0; this.dT = clamp(this.dT + v * dt * (this.hold > .6 ? 5 : 1.6) - input.wheel * .5, -14, 14); if (Math.abs(this.dT) < .07 && !v && !input.touch) this.dT = 0; this.dA = damp(this.dA, this.dT, 16, dt); f = T.f[0]; insp = 0; want = .5; const a = T.ang + this.dT; ui.gauge('a', { label: 'Quill angle', v: .5 + this.dT / 24, zone: [.5 - .3 * this.aim / 24, .5 + .3 * this.aim / 24], text: a.toFixed(1) + '°, target ' + T.ang.toFixed(1) + '°' }); if (input.wheel || (v && Math.floor(this.t * 14) !== this.lt)) { this.lt = Math.floor(this.t * 14); sfx('tick'); } }
    else if (this.mode === 'girdle') { f = T.f[0]; insp = 0; want = 0; this.spinG = (this.spinG || 0) + dt * (input.down ? 5 : 1.4); if (input.down) { this.pr = Math.min(1, this.pr + dt / 2.6 * (hot ? 3 : 1)); grinding = 1; if (this.t - (this.lu || 0) > .05) { this.lu = this.t; this.apply(T.f.map((q, i) => { const p = planeOf(q); p.d = lerp(Math.max(p.d, this.startSup[i]), p.d, smooth(0, 1, this.pr)); return p; })); } } ui.gauge('d', { label: 'Outline', v: this.pr, text: Math.round(this.pr * 100) + '%' }); if (this.pr >= 1) { this.cutP.push(...T.f.map(q => ({ ...planeOf(q), t: this.ti }))); this.apply(); sfx('good'); this.nextTier(); this.base(dt); return; } }
    else if (this.mode === 'cut') {
      const lockd = hot || this.locked !== null, stop = hot ? 0 : this.locked, tol = .06 * this.tol; if (input.down && !this.wait) { const v = lockd ? hot ? 10.8 : 3.6 * this.vk : .42 + 1.25 * this.vk * this.pace * (1 - Math.min(1, this.pr)); this.pr += v * dt; grinding = 1; if (lockd && this.pr >= 1 + stop) { this.pr = 1 + stop; this.finishFacet(true); } else if (this.pr > Math.min(1.35, 1 / this.gz)) this.finishFacet(); } else if (input.release && !this.wait && !lockd && this.pr > .9) this.finishFacet();
      if (this.mode === 'cut' && !this.wait) { if (this.pr > 0 && grinding) { const d = this.depth(this.pr); this.apply([{ n: this.P.n, d, f: 1 }]); } want = grinding || this.pr > 0 ? 0 : .22; insp = 0; } if (this.wait) { this.wait -= dt; insp = 1; want = 1.15; if (this.wait <= 0) { this.wait = 0; this.advance(); if (this.tier !== T || this.mode !== 'cut') { this.base(dt); return; } } }
      if (T.f.length > 1 || !this.wait) ui.gauge('d', { label: lockd ? 'Depth, stop set' : 'Depth', v: this.pr * this.gz, zone: [(1 - tol) * this.gz, (1 + tol) * this.gz], text: this.pr < 1 - tol ? 'Cutting' : this.pr < 1 + tol ? 'Now' : 'Too deep' }); ui.gauge('n', { label: 'Facets', v: this.fi / T.f.length, text: `${this.fi} of ${T.f.length}` });
    } else if (this.mode === 'polish') { this.polish(dt); this.base(dt); return; } else if (this.mode === 'reveal') { this.reveal(dt); this.base(dt); return; }
    this.lift = damp(this.lift, want, 11, dt); this.ins = damp(this.ins || 0, insp, 9, dt); const q = this.orient(f, this.mode === 'girdle' ? 0 : this.dA, this.ins); if (this.mode === 'girdle') { q.multiply(new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), this.spinG)); } G.quaternion.slerp(q, 1 - Math.exp(-dt * (this.mode === 'girdle' ? 40 : 15))); const down = V3(0, -1, 0).applyQuaternion(G.quaternion.clone().invert()), sup = support(this.faces, [down.x, down.y, down.z]) * this.k; G.position.y = damp(G.position.y, sup + this.lift, 26, dt); G.position.x = noise3(this.t * 30, 0, 0) * .012 * grinding; this.dop.rotation.x = f.side > 0 ? PI : 0; this.grip(f.side > 0 ? 1 : -1); this.dop.visible = true;
    if (grinding && !this.own && (this.ownT = (this.ownT || 0) + dt) > .15) { this.own = true; if (this.o.heart) this.buttons(); }
    if (grinding) { const c = GEMS$craft_facet[this.o.rough.gem].tint; for (let i = 0; i < (hot ? 9 : 3); i++) this.sparks.add((Math.random() - .5) * .9, .04, .3 + Math.random() * .4, -1.5 - Math.random() * 3.4, .4 + Math.random() * 1.6, 1 + Math.random() * 1.6, { life: .3 + Math.random() * .4, size: .035, c: c.map(v => .25 + v * .5), grav: 9, a: .7 }); if (Math.random() < .3) this.dust.add(0, .1, .5, -1, .5, 1, { life: .5, size: .15, size1: .7, c: [.7, .75, .78], a: .07 }); } loop('grind', grinding ? .8 : .08, .8 + this.pr * .5); this.shake = Math.max(this.shake, grinding * .012); this.base(dt);
  }
  depth(p) { return p <= 1 ? lerp(this.d0, this.P.d, p) : this.P.d - (p - 1) * .13; }
  finishFacet(auto) { const T = this.tier, e = this.pr - 1; this.cutP.push({ n: this.P.n, d: this.depth(this.pr), f: 1, t: this.ti }); this.apply(); this.err.dep.push(Math.abs(e) / this.tol); this.clean(Math.abs(e) < .06 * this.tol); if (!auto) { this.derr.push(e); const a = Math.abs(e) / this.tol; ui.flash(a < .06 ? 'Clean' : e < 0 ? 'Shallow' : 'Too deep', a < .06 ? 'good' : 'bad'); sfx(a < .06 ? 'set' : 'crack'); if (this.derr.length >= this.o.manual && T.f.length > this.derr.length) { this.locked = clamp(this.derr.reduce((x, y) => x + y, 0) / this.derr.length, -.05, .12); ui.hint('The stop is set. Hold and let the wheel do the rest.'); } } else sfx('tick'); this.wait = this.fz > 0 ? .02 : auto ? .06 : .42; this.fi++; this.drawMap(); }
  advance() { if (this.fi >= this.tier.f.length) { sfx('good'); this.nextTier(); } else this.load(); }
  drawMap() { // plan of the finished stone, filled in as facets are cut
    const x = this.map.getContext('2d'), S = 460; x.clearRect(0, 0, S, S); const all = this.tiers.flatMap((t, i) => t.f.map((f, k) => ({ ...planeOf(f), i, k }))), F = this._mf ||= polyhedron(all), side = this.tier.f[0].side, c = GEMS$craft_facet[this.o.rough.gem].css; const cur = this.ti; F.forEach(f => { const p = f.plane; if (this.tiers[p.i].girdle ? true : (p.n[1] > 0 ? 1 : -1) !== side) { return; } x.beginPath(); f.poly.forEach((v, i) => { const X = S / 2 + v[0] * S * .46, Y = S / 2 + v[2] * S * .46; i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.closePath(); const done = p.i < cur || (p.i === cur && p.k < this.fi), now = p.i === cur && p.k === this.fi; x.globalAlpha = done ? .85 : now ? 1 : .16; x.fillStyle = now ? '#7ff0d4' : done ? c : '#efe6d8'; x.fill(); x.globalAlpha = 1; x.strokeStyle = p.i === cur ? '#f6ecdb' : 'rgba(246,236,219,.45)'; x.lineWidth = p.i === cur ? 3 : 1.5; x.stroke(); });
  }
  // ---------- polish ----------
  startPolish() { this.mode = 'polish'; this.pp = 0; this.fz = 0; ui.clear(); ui.hint('Hold the stone to the polishing lap. Watch the frost clear, facet by facet.'); this.buttons(); this.lapM.color.set(0xd8cdb0); this.lapM.metalness = .1; this.lapM.roughness = .5; this.cam([-.3 * this.far, this.ty + 1.25 * this.far, 6.6 * this.far], [0, this.ty + .1, 0]); this.tier = this.tiers[0]; }
  polish(dt) {
    const dn = input.down; if (dn) this.pp = Math.min(1, this.pp + dt / 6.5 * (1 + .3 * this.K('wet'))); const a = this.t * (dn ? 2.4 : .8), n = this.cutP.length; const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.55 + Math.sin(a * .7) * .5, a, Math.cos(a * .5) * .35, 'XYZ')); if (this.pp > .5) q.multiply(new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), smooth(.5, .62, this.pp) * .4)); this.gem.quaternion.slerp(q, 1 - Math.exp(-dt * 6)); const down = V3(0, -1, 0).applyQuaternion(this.gem.quaternion.clone().invert()); this.gem.position.y = damp(this.gem.position.y, support(this.faces, [down.x, down.y, down.z]) * this.k + (dn ? 0 : .5), 14, dt); this.dop.visible = false; const fr = this.mesh.geometry.attributes.frost, arr = fr.array; let v = 0; this.faces.forEach(f => { const i = this.cutP.indexOf(f.plane), k = i < 0 ? 1 : i / n; const w = f.plane.rough && i < 0 ? smooth(.8, 1, this.pp) : smooth(k * .82, k * .82 + .18, this.pp); const val = 1 - w; f.plane.f = val; for (let j = 0; j < (f.poly.length - 2) * 3; j++) arr[v++] = val; }); fr.needsUpdate = true; this.u.uWet.value = .5; loop('buff', dn ? 1 : .2, 1.5); if (dn) { if (Math.random() < .5) this.dust.add((Math.random() - .5), .1, .4, -1 - Math.random(), .5, 1, { life: .6, size: .1, size1: .5, c: [.85, .82, .72], a: .08 }); if (this.pp > .3 && Math.random() < this.pp * .5) { const w = V3((Math.random() - .5) * 1.6, 1 + (Math.random() - .5) * .8, .8).multiplyScalar(this.k); this.sparks.add(w.x, w.y, w.z, 0, 0, 0, { life: .28, size: .16, c: [3, 3, 3], fadeIn: .3 }); } } ui.gauge('p', { label: 'Polish', v: this.pp, text: Math.round(this.pp * 100) + '%' }); if (this.pp >= 1) this.startReveal();
  }
  startReveal() {
    this.mode = 'reveal'; this.rt = 0; stopLoops(); ui.clear(); const o = this.o, q0 = this.sure ?? this.qual(); this.lapM.emissive.setRGB(0, 0, 0); const yieldR = clamp(volume(this.faces) / this.v0 * 1.02, .2, .8), ct = Math.max(.1, Math.round(o.rough.ct * this.keep * clamp(yieldR * this.v0 / this.V1, .75, 1) * 100) / 100); const st = this.res = { gem: o.rough.gem, cut: o.cut, ct, clarity: o.rough.clarity, quality: Math.round(q0 * 100) / 100, col: Math.round(this.col * 100) / 100, seed: o.rough.seed, ...(o.rough.cr ? { cr: o.rough.cr } : {}), planes: this.faces.map(f => [...f.plane.n, f.plane.d].map(v => Math.round(v * 1e4) / 1e4)) }; this.offcut = Math.max(1, Math.round(o.rough.ct * (1 - yieldR) * 1.4 * (1 + .25 * this.K('crumbs')) * (1 + this.K('w:melee')))); const more = o.finish?.(st, !!this.sure) || '', q = st.quality; sfx('done');
    this.lap.visible = this.tub.visible = this.rimT.visible = false; this.table.position.y = -.3; this.lapD = add(this.scene, cyl(2.4, 2.6, .4, 64), mat('velvet', { vc: false, rep: [6, 2], color: 0x141a22 }), 0, -.1, 0); this.cam([0, 3.9 * this.far, 7.6 * this.far], [0, .95, 0]); this.key.intensity = 10; const w = q > .93 ? 'Exceptional cut' : q > .82 ? 'Excellent cut' : q > .66 ? 'Good cut' : q > .45 ? 'Fair cut' : 'Poor cut';
    ui.steps([]); ui.reveal({ name: `${st.ct.toFixed(2)} carat ${GEMS$craft_facet[st.gem].name.toLowerCase()}`, grade: w, text: `${CUTS$craft_facet[o.cut].name}. Kept ${st.ct.toFixed(2)} of ${o.rough.ct.toFixed(1)} carats. ${clarityGrade(st.clarity)}, ${colourGrade(st.gem, st.col).toLowerCase()} colour. ${st.cr ? 'The ' + (st.cr > 1 ? 'cracks' : 'crack') + ' from the mine still shows. ' : ''}Worth about ${crowns(gemValue(st))} loose. ${more}${this.offcut} small stones saved from the offcuts.`, buttons: [{ label: 'Take the stone', pri: 1, key: 'E', code: 'KeyE', fn: () => o.onDone(st, this.offcut) }] });
  }
  reveal(dt) { this.rt += dt; this.u.uWet.value = 0; const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(.32 + Math.sin(this.rt * .8) * .3, this.rt * .7, Math.sin(this.rt * .53) * .22, 'XYZ')); this.gem.quaternion.slerp(q, 1 - Math.exp(-dt * 5)); this.gem.position.y = damp(this.gem.position.y, 1.75, 4, dt); this.gem.position.x = 0; }
}
return { Facet };
})();
const { Facet } = $craft_facet;
// ---- craft_enamel.js
const $craft_enamel = (() => {
// Enamel at the bench: fill the cells with wet glass powder, one colour after the other, melt it in the small kiln, and rub it level afterwards.
// The patterns and how they sit on a piece are in enamelwork.js; who may do it, and what it costs, is in enamel.js.












const CY = 3.3, R = 1.92, H = R * .8, Y0 = R * .2, RW = .034, KX = 16, VX = -40, NS = 24, NG = 26;
const turn = (i, x, y) => { const a = i / 8 * TAU, r = Y0 + y * H, s = x * H; return [Math.sin(a) * r + Math.cos(a) * s, Math.cos(a) * r - Math.sin(a) * s]; };
const shapeOf = L => { const s = new THREE.Shape(); L.forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); s.closePath(); return new THREE.ShapeGeometry(s, 1); };
const inPoly = (L, x, y) => { let c = false; for (let i = 0, j = L.length - 1; i < L.length; j = i++) { const a = L[i], b = L[j]; if (a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const near2 = (L, x, y) => { let m = 9; for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length], dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)); m = Math.min(m, Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y)); } return m; };

// o: { it, al: its metal, p, c: [three colours], names: [three names], name, steady 0 to 1, watch 0 to 1, describe(res), onDone(res), onCancel }. res: { fill, fire, rub, q }
class EnamelBench extends Cold {
  constructor(o) {
    super({ fov: 32 }); this.o = o; this.sc = {}; const s = this.scene, l = this.lamp = new THREE.PointLight(0xffe2b8, 15, 22, 1.6); l.position.set(-4.6, 7.4, 4.6); s.add(l); this.key.intensity = 5; this.dofA = 8;
    const metal = (r, k = 1) => { const m = new THREE.MeshStandardMaterial({ metalness: 1, roughness: r, color: new THREE.Color(...o.al.c) }); m.color.multiplyScalar(k); return m; }; this.wm = metal(.2); this.pm = metal(.46, .72 / Math.max(1, (o.al.c[0] + o.al.c[1] + o.al.c[2]) / 1.75)); /* silver would be too bright under the lamp */
    const G = this.G = new THREE.Group(); G.position.y = CY; G.rotation.x = -.42; s.add(G); const st = this.stand = new THREE.Group(); G.add(st); add(st, rbox(5.2, 5.0, .7, .12), new THREE.MeshStandardMaterial({ color: 0x141312, roughness: .97 }), 0, 0, -.5); add(st, rbox(5.6, .26, 1.1, .06), M.iron(), 0, -2.6, -.4); add(st, rbox(.5, 3.6, .3, .06), M.iron(), 0, -1.5, -2.35).rotation.x = .6; for (const a of [.5, 2.6, 4.7]) add(st, cyl(.05, .05, .24, 10), M.steel(), Math.cos(a) * R * 1.17, Math.sin(a) * R * 1.17, -.03, PI / 2);
    const Pl = this.pl = new THREE.Group(); G.add(Pl); add(Pl, cyl(R * 1.1, R * 1.1, .12, 88), this.pm, 0, 0, -.075, PI / 2).receiveShadow = true; add(Pl, new THREE.TorusGeometry(R * 1.1, .035, 10, 96), this.pm, 0, 0, -.02); const ring = r => add(Pl, flat([...Array(121)].map((_, i) => [Math.sin(i / 120 * TAU) * r, Math.cos(i / 120 * TAU) * r]), RW * 1.2), this.wm); ring(Y0); ring(Y0 + H);
    // the cells. The field between them is cut into sectors, and lies a little lower, so the shapes always stand out
    const E = EPAT[o.p], C = this.C = []; this.fm = [0, 1, 2].map(k => new THREE.MeshPhysicalMaterial({ color: this.wet(o.c[k]), roughness: .96, clearcoat: 0, clearcoatRoughness: .05, metalness: 0, envMapIntensity: .8, emissive: 0xff5a18, emissiveIntensity: 0 })); this.c0 = this.fm.map(m => m.color.clone()); this.c1 = o.c.map(c => new THREE.Color(c));
    const cell = (k, L, z, small) => { const m = add(Pl, shapeOf(L), this.fm[k], 0, 0, .004); m.castShadow = false; m.visible = false; C.push({ k, L, m, z, h: 0, c: [L.reduce((a, p) => a + p[0], 0) / L.length, L.reduce((a, p) => a + p[1], 0) / L.length], small }); };
    for (let i = 0; i < NS; i++) { const a = i / NS * TAU, b = (i + 1) / NS * TAU, L = []; for (let j = 0; j <= 6; j++) { const q = lerp(a, b, j / 6); L.push([Math.sin(q) * Y0, Math.cos(q) * Y0]); } for (let j = 6; j >= 0; j--) { const q = lerp(a, b, j / 6); L.push([Math.sin(q) * (Y0 + H), Math.cos(q) * (Y0 + H)]); } cell(2, L, .012); C.at(-1).field = 1; }
    { const L = [...Array(36)].map((_, i) => [Math.sin(i / 36 * TAU) * Y0, Math.cos(i / 36 * TAU) * Y0]); cell(1, L, .020); }
    E.C.forEach(([k, L, half], n) => { for (let i = 0; i < 8; i++) { const Q = L.map(p => turn(i + (half ? .5 : 0), p[0], p[1])); cell(k, Q, .020 + n * .0015, 1); add(Pl, flat([...Q, Q[0]], RW * .72), this.wm).castShadow = true; } }); for (const S of E.S) for (let i = 0; i < 8; i++) add(Pl, flat(S.map(p => turn(i, p[0], p[1])), RW * .72), this.wm);
    this.quill(); this.kiln(); this.at9 = [0, 2.4]; this.lp = [0, 2.4]; this.k = -1;
    ui.show('Enamel', `${E.n}, ${o.name}`, [...o.names.map(n => `Fill in the ${n}`), 'Melt it', 'Rub it level', 'Look at it']); this.nextColour();
  }
  // Wet powder is paler and duller than the glass it will become
  wet(c) { const q = new THREE.Color(c); return q.lerp(new THREE.Color(.78, .76, .72), .46); }
  quill() { const q = this.qu = new THREE.Group(); this.G.add(q); const w = std(0xefe8d6, .6); add(q, new THREE.CylinderGeometry(.045, .012, 1.5, 12).translate(0, .75, 0), w); add(q, new THREE.CylinderGeometry(.02, .045, 1.9, 10).translate(0, 2.4, 0), w); const V = new THREE.Shape(); V.moveTo(0, 1.35); V.bezierCurveTo(.42, 1.6, .5, 2.7, .10, 3.6); V.lineTo(0, 3.7); V.bezierCurveTo(-.30, 2.9, -.26, 1.8, 0, 1.35); const v = add(q, new THREE.ShapeGeometry(V, 20), new THREE.MeshStandardMaterial({ color: 0xd8d2c4, roughness: .9, side: THREE.DoubleSide })); v.rotation.y = .5; this.gr = add(q, new THREE.SphereGeometry(.07, 16, 12), new THREE.MeshStandardMaterial({ roughness: 1 }), 0, .02, 0); q.rotation.set(1.05, 0, -.55, 'ZXY'); q.visible = false; }
  // The plate under your finger, in its own measure. On a phone the tip of the quill is a little above your finger, so that you can see it
  at() { this.G.updateMatrixWorld(); const n = V3(0, 0, 1).transformDirection(this.G.matrixWorld); this.plane.setFromNormalAndCoplanarPoint(n, V3().setFromMatrixPosition(this.G.matrixWorld)); this.ray.setFromCamera(input, this.camera); const p = this.ray.ray.intersectPlane(this.plane, V3()); if (!p) return null; this.G.worldToLocal(p); return [p.x, p.y + (input.touch ? .34 : 0)]; }
  see(y, d) { this.G.updateMatrixWorld(); this.cam(this.G.localToWorld(V3(0, y - .3, d)).toArray(), this.G.localToWorld(V3(0, y, 0)).toArray(), this.k < 1); }

  // ---------- 1. three colours, cell by cell ----------
  nextColour() {
    this.k++; ui.clear(); if (this.k > 2) return this.toKiln(); this.ph = 'fill'; ui.step(this.k); this.btns(); this.see(0, 7.6); this.gr.material.color.copy(this.c0[this.k]); this.mine = this.C.filter(c => c.k === this.k); this.qu.visible = true; this.done9 = 0; this.pulse = 0;
    ui.hint(this.k ? this.k === 1 ? 'Now the second colour. Leave a cell as soon as it’s full, or the powder runs over the wire.' : 'Now everything that is still empty.' : `Hold ${input.touch ? 'your finger down' : 'the mouse button'} and move the quill over the cells that glow. Each one fills up while you’re in it. Leave it as soon as it’s full.`);
  }
  hitCell(x, y) { let b = null; for (const c of this.mine) if (inPoly(c.L, x, y)) return c; if (this.k < 2) { let d = input.touch ? .10 : .06; for (const c of this.mine) { const q = near2(c.L, x, y); if (q < d) { d = q; b = c; } } } return b; } // a small cell also counts when you are just beside it
  u_fill(dt) {
    const p = this.at(), dn = input.down && !!p, T = p || this.lp; this.pulse += dt; this.at9[0] = damp(this.at9[0], T[0], 18, dt); this.at9[1] = damp(this.at9[1], T[1], 18, dt); this.lp = T; const [x, y] = this.at9, cover = this.k === 2 ? this.C.find(c => c.small && inPoly(c.L, x, y)) : null; let c = dn && !this.done9 ? this.hitCell(x, y) : null; const st = this.o.steady || 0;
    this.qu.position.set(x, y, damp(this.qu.position.z, dn ? .03 : .22, 14, dt)); this.gr.visible = !this.done9;
    if (c && !cover) {
      const was = c.h; c.h += dt * (c.h < 1 ? c.small ? 3.1 : 4.6 : .85 * (1 - .35 * st)); if (was < 1 && c.h >= 1) { sfx('tick', .7); c.fl = 1; } if (c.h > 1.42 && !c.sp) { c.sp = 1; sfx('dull', .5); ui.flash('It runs over the wire', 'bad'); this.blot(c); }
      if (Math.random() < dt * 26) this.speck(x, y, this.c0[this.k]); loop('saw', .05);
    } else loop('saw', 0);
    for (const q of this.mine) { q.fl = Math.max(0, (q.fl || 0) - dt * 2.5); q.m.visible = true; const f = clamp(q.h); q.m.position.z = q.z * smooth(0, .5, f) + .004 + .012 * Math.max(0, q.h - 1); q.m.scale.setScalar(1); if (f < 1) { q.gm ||= this.ghost(q); q.gm.visible = true; q.gm.material.opacity = f > .02 ? .25 * (1 - f) : .20 + .16 * Math.sin(this.pulse * 5); } else if (q.gm) q.gm.visible = false; q.m.visible = f > .04; if (q.m.visible) this.grow(q, f); }
    const full = this.mine.filter(q => q.h >= .92).length, n = this.mine.length; ui.gauge('f', { label: this.o.names[this.k][0].toUpperCase() + this.o.names[this.k].slice(1), v: full / n, text: `${full} of ${n}` });
    if (full === n && !this.done9) this.done9 = .001; if (this.done9 && (this.done9 += dt) > .6 && (!input.down || this.done9 > 1.6)) { loop('saw', 0); this.nextColour(); }
  }
  ghost(q) { const m = new THREE.Mesh(q.m.geometry, new THREE.MeshBasicMaterial({ color: new THREE.Color(.5, 1.9, 1.6), transparent: true, opacity: .3, depthWrite: false })); m.position.z = .003; m.renderOrder = 3; this.pl.add(m); return m; }
  // While it fills, the powder spreads from the middle of the cell to its edges
  grow(q, f) { const k = f >= 1 ? 1 : .35 + .65 * Math.sqrt(f); q.m.scale.set(k, k, 1); q.m.position.x = q.c[0] * (1 - k); q.m.position.y = q.c[1] * (1 - k); }
  speck(x, y, c) { this.G.updateMatrixWorld(); const p = this.G.localToWorld(V3(x + (Math.random() - .5) * .1, y + (Math.random() - .5) * .1, .1)); this.dust.add(p.x, p.y, p.z, (Math.random() - .5) * .3, -.3, .2, { life: .4, size: .03, size1: .02, c: [c.r, c.g, c.b], a: .9, drag: 1 }); }
  blot(c) { const r = RNG(Math.round(c.c[0] * 99 + c.c[1] * 999)); for (let i = 0; i < 7; i++) { const a = r() * TAU, d = .10 + r() * .13, m = add(this.pl, new THREE.CircleGeometry(.012 + r() * .022, 10), this.fm[c.k], c.c[0] + Math.cos(a) * d * 1.6, c.c[1] + Math.sin(a) * d * 1.6, .040); m.castShadow = false; } }
  fillScore() { const L = this.C; return clamp(L.reduce((a, c) => a + (c.sp ? .25 : c.h < .9 ? c.h * .7 : clamp(1.06 - Math.max(0, c.h - 1.12) * 1.6)), 0) / L.length); }

  // ---------- 2. the kiln ----------
  kiln() {
    const g = this.kg = new THREE.Group(); g.position.x = KX; this.scene.add(g); const br = mat('brick', { vc: false, rep: [2.4, 3.2], color: 0xc9b3a2, id: 'enkiln2' }); add(g, rbox(1.5, 5.4, 4.6, .08), br, -2.75, 2.7, -2.4); add(g, rbox(1.5, 5.4, 4.6, .08), br, 2.75, 2.7, -2.4); add(g, rbox(7.0, 1.5, 4.6, .08), br, 0, 5.9, -2.4); add(g, rbox(7.0, .9, 4.6, .08), br, 0, .45, -2.4); for (const x of [-2.1, 2.1]) add(g, rbox(.18, 4.4, .3, .04), M.iron(), x, 3.0, -.05); add(g, rbox(4.4, .18, .3, .04), M.iron(), 0, 5.12, -.05); add(g, rbox(4.4, .18, .3, .04), M.iron(), 0, .95, -.05);
    const dr = new THREE.Group(); dr.position.set(2.2, 3.0, .10); dr.rotation.y = 1.95; g.add(dr); add(dr, rbox(4.1, 4.1, .22, .05), M.iron(), -2.05, 0, 0); add(dr, cyl(.10, .10, .7, 12), M.brass(), -3.7, 0, .25);
    const hc = document.createElement('canvas'); hc.width = hc.height = 128; { const x = hc.getContext('2d'), r = RNG(6); x.fillStyle = '#7a2c0c'; x.fillRect(0, 0, 128, 128); for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { const q = 150 + r() * 70; x.fillStyle = `rgb(${q + 30},${q * .55},${q * .28})`; x.fillRect(i * 32 + (j % 2) * 16 + 1.5, j * 16 + 1.5, 29, 13); } const g = x.createRadialGradient(64, 74, 6, 64, 70, 92); g.addColorStop(0, 'rgba(255,220,150,.75)'); g.addColorStop(.5, 'rgba(255,170,80,.25)'); g.addColorStop(1, 'rgba(60,10,0,.55)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } const ht = new THREE.CanvasTexture(hc); ht.colorSpace = THREE.SRGBColorSpace; (this.tx ||= []).push(ht); const hot = this.hot = new THREE.MeshBasicMaterial({ map: ht, color: new THREE.Color(2.4, .72, .14) }), w = (sx, sy, x, y, z, ry = 0, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sy), hot); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); g.add(m); }; w(4.1, 4.4, 0, 3.0, -4.4); w(4.4, 4.4, -1.99, 3.0, -2.3, PI / 2); w(4.4, 4.4, 1.99, 3.0, -2.3, -PI / 2); w(4.1, 4.4, 0, .92, -2.3, 0, -PI / 2); w(4.1, 4.4, 0, 5.13, -2.3, 0, PI / 2); this.kl = new THREE.PointLight(0xff7a2a, 0, 16, 1.4); this.kl.position.set(0, 3.2, -2.0); g.add(this.kl);
    const f = this.fork = new THREE.Group(); g.add(f); for (const s of [-1, 1]) { add(f, cyl(.05, .05, 5.0, 10), M.iron(), s * .9, 1.18, 1.4, PI / 2); add(f, cyl(.045, .045, 1.2, 10), M.iron(), s * .9, 1.7, -1.0, -.18); } add(f, cyl(.05, .05, 1.8, 10), M.iron(), 0, 1.18, 3.9, 0, 0, PI / 2); add(f, cyl(.09, .11, 3.0, 14), M.handle(), 0, 1.18, 5.3, PI / 2); g.visible = false;
  }
  toKiln() { this.sc.fill = this.fillScore(); this.ph = 'fire'; ui.step(3); this.btns(); this.qu.visible = false; this.kg.visible = true; this.G.visible = false; this.fork.add(this.pl); this.pl.position.set(0, 3.0, -1.05); this.pl.rotation.x = -.16; this.pl.scale.setScalar(.80); this.cam([KX, 4.6, 11.4], [KX, 2.9, -1], 1); this.x = 0; this.v = 0; this.T = 0; this.wt = 1; this.g = 0; this.sp9 = 0; this.top = 0; this.lamp.position.x = KX - 4.6; this.key.position.x = KX - 6; this.key.target.position.x = KX; this.candles.forEach(c => { c.visible = false; }); ui.hint(`Hold ${input.touch ? 'your finger down' : 'the mouse button'} to push the plate into the kiln, and let go to draw it back. First let it dry in front of the opening, until it stops steaming.`); this.said = 0; }
  u_fire(dt) {
    const on = input.down && !this.out, w = this.o.watch || 0; this.v = damp(this.v, on ? .42 : this.x > 0 ? -.85 : 0, 5, dt); this.x = clamp(this.x + this.v * dt); if (this.x <= 0) this.v = Math.max(0, this.v); this.fork.position.z = lerp(4.4, -1.1, this.x); const air = .14 + .92 * smooth(.25, .95, this.x); this.T = damp(this.T, air, air > this.T ? .62 : .95, dt);
    if (this.wt > 0) { const f = smooth(.10, .34, this.T); this.wt = Math.max(0, this.wt - dt * (.10 + .34 * f)); if (Math.random() < dt * 26 * f * (this.wt + .3)) this.puff(); if (this.T > .44 && this.wt > .12) { this.spit = (this.spit || 0) - dt; if (this.spit <= 0) { this.spit = .55; this.sp9++; sfx('hiss', .35); this.pop(); ui.flash('It spits! It’s still wet', 'bad'); } } if (!this.wt) { sfx('good', .4); ui.hint('It’s dry. Now push it all the way in, and watch the surface: first it’s like sugar, then like the skin of an orange, and then it shines. That’s when it has to come out.'); } }
    if (this.T > .66 && !this.wt) this.g += (this.T - .60) * dt * .62; this.top = Math.max(this.top, this.g); const g = this.g, burn = smooth(1.35 + .15 * w, 2.0, g); this.look9(this.T, g, burn); loop('fire', .25 + this.x * .35);
    const t = this.wt > .02 ? 'Steaming' : g < .30 ? 'Like sugar' : g < .92 ? 'Like the skin of an orange' : g < 1.35 + .15 * w ? 'It shines!' : 'It’s turning black'; ui.gauge('s', { label: 'The surface', v: this.wt > .02 ? (1 - this.wt) * .22 : .22 + clamp(g / 1.7) * .78, zone: this.wt > .02 ? undefined : [.22 + .92 / 1.7 * .78, .22 + (1.35 + .15 * w) / 1.7 * .78], text: t });
    if (g > .92 && this.said < 1) { this.said = 1; sfx('glint'); } if (g > 1.5 + .15 * w && this.said < 2) { this.said = 2; ui.flash('Out with it!', 'bad'); }
    if ((this.x < .06 && g >= .75) || g > 2.3) { this.out = (this.out || 0) + dt; if (this.x < .06 && this.out > 1.6) this.endFire(); }
  }
  endFire() { const w = this.o.watch || 0, g = this.top; this.sc.fire = clamp((g < .92 ? .45 + .55 * smooth(.6, .92, g) : 1 - .85 * smooth(1.35 + .15 * w, 2.1, g)) - Math.min(.5, this.sp9 * .13)); this.burn = smooth(1.35 + .15 * w, 2.0, g); loop('fire', 0); this.toRub(); }
  // What it looks like: T how hot, g how far it has melted, b how much of it is burnt
  look9(T, g, b) { const s = smooth(.55, 1.0, g), hot = smooth(.45, 1.0, T); this.fm.forEach((m, k) => { m.color.copy(this.c0[k]).lerp(this.c1[k], smooth(.15, 1, g)); m.color.multiplyScalar(1 - .75 * b); m.roughness = lerp(.96, .10, s); m.clearcoat = s; m.emissiveIntensity = hot * .85; }); { const f = 1.7 + .12 * Math.sin(this.t * 7) * Math.sin(this.t * 3.3); this.hot.color.setRGB(f * 1.15, f * .92, f * .72); } this.kl.intensity = 24 + 4 * Math.sin(this.t * 9); this.wm.emissive.setHex(0xff4a10); this.wm.emissiveIntensity = hot * .5; this.pm.emissive.setHex(0xff3a08); this.pm.emissiveIntensity = hot * .45; }
  puff() { const a = Math.random() * TAU, r = Math.random() * 1.4, z = this.fork.position.z - .9; this.dust.add(KX + Math.cos(a) * r, 3.0 + Math.sin(a) * r, z, (Math.random() - .5) * .3, .9 + Math.random(), .3, { life: 1.1, size: .16, size1: .9, c: [.8, .82, .85], a: .13, drag: 1, fadeIn: .15 }); }
  pop() { const a = Math.random() * TAU, r = .5 + Math.random() * .9; this.spray(KX + Math.cos(a) * r, 3.0 + Math.sin(a) * r, this.fork.position.z - .9, 14, { v: 2.2, c: [1.6, 1.5, 1.3], life: .6, size: .03 }); const m = add(this.pl, new THREE.CircleGeometry(.045, 12), new THREE.MeshStandardMaterial({ color: 0x1a1512, roughness: 1 }), Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.1, .042); m.castShadow = false; }

  // ---------- 3. a flat stone and a lot of water ----------
  toRub() {
    this.ph = 'rub'; ui.clear(); ui.step(4); this.btns(); this.kg.visible = false; this.G.visible = true; this.G.add(this.pl); this.pl.position.set(0, 0, 0); this.pl.rotation.x = 0; this.pl.scale.setScalar(1); this.look9(.1, Math.min(1.2, this.top), this.burn || 0); this.lamp.position.x = -4.6; this.key.position.x = -6; this.key.target.position.x = 0; this.kl.intensity = 0; this.candles.forEach(c => { c.visible = true; }); this.k = 0; this.see(0, 7.6);
    const n = NG * NG, cv = document.createElement('canvas'); cv.width = cv.height = 208; this.cx = cv.getContext('2d'); this.tx9 = new THREE.CanvasTexture(cv); (this.tx ||= []).push(this.tx9); this.cov = new Float32Array(n); this.inn = [...Array(n)].map((_, i) => Math.hypot(this.gx(i % NG), this.gx(Math.floor(i / NG))) < R * .98 ? 1 : 0); this.haze = add(this.pl, new THREE.CircleGeometry(R * 1.0, 72), new THREE.MeshStandardMaterial({ map: this.tx9, transparent: true, roughness: 1, depthWrite: false }), 0, 0, .055); this.haze.castShadow = false; this.haze.renderOrder = 4;
    this.st9 = add(this.G, rbox(.62, .34, .16, .05), std(0x8c94a0, .95), 0, 2.2, .16); this.vx = 0; ui.hint('Rub the stone over the whole plate, in small circles, until everything is equally dull and all the wires are bare. Keep moving, or it gets hollow.');
  }
  gx(i) { return (i + .5) / NG * 2 * R - R; }
  u_rub(dt) {
    const p = this.at(), dn = input.down && p && Math.hypot(...p) < R * 1.25, T = p || this.lp, x0 = this.at9[0], y0 = this.at9[1]; this.lp = T; if (p) { this.at9[0] = damp(x0, T[0], 20, dt); this.at9[1] = damp(y0, T[1], 20, dt); } const [x, y] = this.at9, d = Math.hypot(x - x0, y - y0); this.st9.position.set(x, y, damp(this.st9.position.z, dn ? .10 : .34, 14, dt)); this.st9.rotation.z = damp(this.st9.rotation.z, clamp((x - x0) / dt * .06, -.4, .4), 5, dt); loop('rub', dn ? clamp(d / dt * .25, 0, .6) : 0);
    if (dn && d > 0) { const w = .40; for (let j = 0; j < NG; j++) for (let i = 0; i < NG; i++) { const e = Math.hypot((this.gx(i) - x) / 1.25, this.gx(j) - y); if (e < w) this.cov[j * NG + i] += Math.min(d, .5) * 1.75 * (1 - smooth(w * .55, w, e)); } if (Math.random() < dt * 30) this.speck(x, y, new THREE.Color(.75, .8, .85)); this.paint(); }
    let ok = 0, n = 0, over = 0; for (let i = 0; i < this.cov.length; i++) if (this.inn[i]) { n++; if (this.cov[i] >= .8) ok++; if (this.cov[i] > 3.6) over++; } this.ok9 = ok / n; this.ov9 = over / n; ui.gauge('l', { label: 'Level', v: this.ok9, text: this.ov9 > .10 ? 'It’s getting hollow in places' : `${Math.round(this.ok9 * 100)}%` }); if (this.ok9 > .85 && !this.b9) { this.b9 = 1; ui.buttons([{ label: 'That’s level enough', key: 'E', code: 'KeyE', pri: 1, fn: () => this.endRub() }, { label: 'Leave it for now', key: 'Esc', code: 'Escape', fn: () => this.o.onCancel() }]); }
    if (this.ok9 > .985) this.endRub();
  }
  paint() { const x = this.cx, W = 208, q = W / NG, im = this.im ||= x.createImageData(NG, NG); for (let j = 0; j < NG; j++) for (let i = 0; i < NG; i++) { const c = this.cov[j * NG + i], k = ((NG - 1 - j) * NG + i) * 4; im.data[k] = im.data[k + 1] = 196; im.data[k + 2] = 204; im.data[k + 3] = 112 * smooth(0, .9, c); } const t = this.tc ||= Object.assign(document.createElement('canvas'), { width: NG, height: NG }); t.getContext('2d').putImageData(im, 0, 0); x.clearRect(0, 0, W, W); x.imageSmoothingQuality = 'high'; x.drawImage(t, 0, 0, W, W); void q; this.tx9.needsUpdate = true; }
  endRub() { if (this.ph !== 'rub') return; this.sc.rub = clamp(this.ok9 * 1.03 - this.ov9 * .8); loop('rub', 0); this.flash9(); }
  // Once more into the kiln, for a moment: that brings the shine back
  flash9() { this.ph = 'glow'; ui.clear(); ui.step(5); ui.buttons([]); this.st9.visible = false; this.gt = 0; sfx('ignite', .5); }
  u_glow(dt) { this.gt += dt; const k = Math.sin(clamp(this.gt / 1.5) * PI); this.look9(.1 + .9 * k, 1.2, this.burn || 0); this.kl.intensity = 0; this.haze.material.opacity = 1 - smooth(.5, 1.2, this.gt); if (this.gt > 1.7) this.toEnd(); }

  skip() { if (this.ph === 'fill') { for (const c of this.mine) { if (c.h < 1) { c.h = 1; c.sk = 1; } } for (const c of this.C) if (c.k > this.k) c.sk = c.h = 1; for (const c of this.C) { c.m.visible = true; this.grow(c, 1); c.m.position.z = c.z + .004; if (c.gm) c.gm.visible = false; } loop('saw', 0); this.k = 3; const f = () => this.fillScore(), s = this.C.filter(c => c.sk).length / this.C.length; this.toKiln(); this.sc.fill = clamp(f() - .4 * s); } else if (this.ph === 'fire') { this.top = this.g = 1.1; this.burn = 0; loop('fire', 0); this.sc.fire = .6; this.toRub(); } else if (this.ph === 'rub') { this.sc.rub = .6; loop('rub', 0); this.flash9(); } }
  toEnd() {
    const s = this.sc, o = this.o, q = clamp(s.fill * .42 + s.fire * .36 + s.rub * .22); this.res = { ...s, q }; this.ph = 'end'; ui.step(5); ui.hint(''); this.G.visible = false; velvet9(this, VX); const it = { ...o.it, em: { p: o.p, c: o.c, n: o.names[2] }, sc: { ...o.it.sc, ena: q } }, g = itemGroup(it, { noChain: 1 }), b = new THREE.Box3().setFromObject(g), c = b.getCenter(V3()), z = b.getSize(V3()), k = 3.1 / Math.max(z.x, z.y, z.z), T = this.tt = new THREE.Group(); g.position.copy(c).negate(); T.add(g); T.scale.setScalar(k); this.scene.add(T); const f = ROOM[o.it.design][0]; this.fz = f.t === 'disc' ? f.n : null; T.position.set(VX, 2.15, 0); add(this.scene, lathe([[0, 0], [1.2, 0], [1.26, .08], [1.14, .2], [.5, .3], [0, .32]], 56), M.handle(), VX, 0, 0); this.cam([VX, 3.1, innerHeight < 520 ? 8.8 : 8.0], [VX, innerHeight < 520 ? 1.35 : 1.7, 0], 1); this.et = 0; sfx(q > .8 ? 'quest' : 'good');
  }
  u_end(dt) { this.et += dt; const n = this.fz, T = this.tt.rotation; if (n) { T.set(n[1] > .5 ? 1.05 : n[2] < 0 ? .1 : -.1, (n[2] < 0 ? PI : 0) + .55 * Math.sin(this.et * .8), 0, 'YXZ'); if (n[1] > .5) T.set(1.05, .4 * Math.sin(this.et * .8), 0); } else T.set(.45, this.et * .6, 0); if (this.et > 1.2) this.shown9([['Colours', this.sc.fill], ['Fire', this.sc.fire], ['Level', this.sc.rub]]); }
}
return { EnamelBench };
})();
const { EnamelBench } = $craft_enamel;
// ---- streetlife.js
const $streetlife = (() => {
// What moves in the streets besides the people who walk through: the carrier's wagon on the quay, dogs, hens, ducks on the water, children round the fountain,
// people who sit down for a while; and what the town hangs up from week to week, and on its two feast days along the canal.




  
 
    

const E = PI / 2, W = -PI / 2, mul = (c, k) => c.map(v => v * k), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), far = (p, q) => Math.hypot(p.x - q.x, p.z - q.z), rnd = Math.random;
const own = (g, f, o = {}) => { const b = new Builder(500); f(b); b.build(g, { noCast: ['leaf', 'bloom', ...(o.no || [])] }); g.traverse(m => { if (m.isMesh) m.userData.w9 = 1; }); return g; };

// ---------- the carrier's wagon ----------
// round and round: along the quay, round by the tavern, back past the crane, round by the net maker
const WAY = [[-22, 70.3], [-8, 70.3], [4, 70.3], [16, 70.3], [26, 70.3], [31, 70.3], [35, 70.9], [38, 73.2], [38.2, 76.2], [35.6, 78], [32.8, 76.8], [31.4, 74.2], [28.4, 72.3], [23, 71.8], [14, 71.8], [4, 71.8], [-8, 71.8], [-20, 71.8], [-29, 71.9], [-33, 73], [-36.4, 74.6], [-39.8, 74.8], [-42.6, 73], [-43.2, 70.4], [-41.4, 68.3], [-38, 67.8], [-34, 69], [-29, 70.1]];
const STOPS = [[18, 70.3, 15], [-12, 71.8, 18], [-37, 74.7, 11]], TOW = 2.2, HALF = .82; // where he stops, and for how long; from the horse to the front axle, which turns with the shafts, and from there to the middle of the wagon
class Wagon {
  constructor(C) {
    this.C = C; const g = this.g = new THREE.Group(), lo = LO(), r = RNG(77), c = [.72, .54, .38], pt = [.10, .22, .20], re = [.46, .10, .07]; C.scene.add(g); this.cv = new THREE.CatmullRomCurve3(WAY.map(([x, z]) => V3(x, 0, z)), true, 'catmullrom', .5); this.L = this.cv.getLength(); this.cv.arcLengthDivisions = 600; this.s = .02; this.sp = 0; this.wait = 0; this.done = -1;
    this.stops = STOPS.map(([x, z, t]) => { let b = 0, bd = 1e9; for (let i = 0; i < 400; i++) { const p = this.cv.getPointAt(i / 400), d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; b = i / 400; } } return [b, t]; });
    this.B = new Beast('horse', 'flaxen', { v: .3, size: 1.02 }); g.add(this.B.o); const body = this.body = new THREE.Group(), fr = this.fr = new THREE.Group(); g.add(body, fr);
    own(body, b => { // the box, open at the top, what is in it, and the seat
      for (let i = 0; i < 6; i++) b.box('wood', -.5 + i * .2, .62, 0, .19, .05, 2.5, { c: mul(c, .85 + (i % 3) * .1) }); for (const s of [-1, 1]) { for (const [y, h] of [[.68, .17], [.88, .15]]) b.box('painted', s * .62, y, 0, .035, h, 2.5, { c: pt }); for (const z of [-1.15, 0, 1.15]) b.box('oak', s * .65, .6, z, .05, .48, .06, { c }); b.box('painted', s * .645, 1.05, 0, .06, .035, 2.56, { c: re }); }
      for (const z of [-1.27, 1.27]) for (const y of [.68, .88]) b.box('painted', 0, y, z, 1.26, .16, .035, { c: pt }); b.box('oak', 0, .43, -.82, 1.0, .09, .1, { c }); for (const z of [-.82, .82]) for (const s of [-1, 1]) b.box('oak', s * .36, .5, z, .07, .14, .1, { c }); b.box('oak', 0, .5, 0, .1, .1, 2.0, { c });
      b.box('wood', 0, 1.18, 1.02, 1.24, .05, .36, { c }); for (const s of [-1, 1]) b.box('oak', s * .5, 1.05, 1.02, .06, .14, .3, { c }); b.box('wood', 0, .62, 1.47, 1.1, .045, .34, { c }); for (const s of [-1, 1]) b.box('oak', s * .4, .58, 1.4, .06, .05, .46, { c });
      for (const [x, z] of [[-.3, -.85], [.3, -.82], [-.3, -.15]]) Sr.barrel(b, x, z, .78, r() * 6, [1, .95, .9], .67); Sr.crate(b, .28, .67, -.1, .95, .1); Sr.crate(b, .3, 1.0, -.06, .8, -.2, [.92, .86, .78]); for (const [x, z, q] of [[-.3, .5, 1], [.2, .52, 1.05], [-.04, .62, .9]]) Sr.sack(b, x, .67 + (q === .9 ? .34 : 0), z, q, r); });
    own(fr, b => { // the front axle with its turntable, and the two shafts that the horse goes in
      b.cyl('iron', 0, .47, 0, .3, .3, .03, lo ? 12 : 22, { under: 1 }); b.box('oak', 0, .26, 0, 1.0, .09, .1, { c }); b.box('oak', 0, .35, 0, .5, .12, .12, { c }); b.box('oak', 0, .33, .36, .74, .07, .07, { c }); for (const s of [-1, 1]) { b.box('oak', s * .3, .33, .18, .06, .06, .4, { c }); rod(b, 'oak', [[s * .34, .36, .3], [s * .4, .66, .82], [s * .43, .94, 1.5], [s * .42, 1.02, 2.56]], .035, { n: lo ? 6 : 12, k: 7, c }); } });
    const wheel = R => own(new THREE.Group(), b => { for (const s of [-1, 1]) Sr.wheel(b, s * .7, 0, 0, R, E, mul(re, 1.5)); }); this.ax = [[body, -.82, .47], [fr, 0, .3]].map(([q, z, R]) => { const w = wheel(R); w.position.set(0, R, z); q.add(w); w.userData.R = R; return w; });
    const h = this.har = new THREE.Group(); this.B.b.body.add(h); const r0 = this.B.rest.body; h.position.set(-r0[0], -r0[1], -r0[2]); own(h, b => { const le = [.30, .17, .10], T2 = (x, y, z, R, t, o) => b.geo('leather', new THREE.TorusGeometry(R, t, lo ? 6 : 9, lo ? 14 : 26), x, y, z, { c: le, uvs: [5, .5], ...o }); T2(0, 1.30, .60, .285, .055, { rx: -.42, s: [.86, 1.24, 1] }); T2(0, 1.20, .12, .312, .02, { s: [.93, 1.14, 1] }); T2(0, 1.20, -.30, .315, .016, { s: [.95, 1.12, 1] });
      for (const s of [-1, 1]) { rod(b, 'leather', [[s * .27, 1.2, .56], [s * .335, 1.12, .1], [s * .36, 1.05, -.45], [s * .4, .98, -1.0]], .018, { n: 8, k: 5, c: le }); b.geo('gilt', new THREE.SphereGeometry(.03, 8, 6), s * .16, 1.62, .5); } rod(b, 'leather', [[0, 1.555, .1], [0, 1.56, -.35], [0, 1.52, -.72]], .016, { n: 6, k: 5, c: le }); });
    this.man = new Person({ ...CROWD[0], id: 0 }, g); this.man.act = 'sit'; this.man.perch = 1.205 - .515; this.k = 0; this.place(0); this.hits = [];
  }
  place(dt) {
    const p = this.cv.getPointAt(this.s % 1), t = this.cv.getTangentAt(this.s % 1), y = Math.atan2(t.x, t.z), o = this.B.o; o.position.set(p.x, ground(p.x, p.z), p.z); o.rotation.y = this.yaw = y; const fx = p.x - Math.sin(y) * TOW, fz = p.z - Math.cos(y) * TOW; // the front axle goes where the horse goes, and the back axle follows it
    if (this.w === undefined) { this.w = y; } else this.w = Math.atan2(fx - this.ax0.x, fz - this.ax0.z); const sx = Math.sin(this.w), sz = Math.cos(this.w); this.ax0 = { x: fx - sx * HALF * 2, z: fz - sz * HALF * 2 }; const b = this.body; b.position.set(fx - sx * HALF, ground(fx, fz), fz - sz * HALF); b.rotation.y = this.w; this.fr.position.set(fx, b.position.y, fz); this.fr.rotation.y = y; for (const a of this.ax) a.rotation.x += this.sp * dt / a.userData.R;
    this.man.place(b.position.x + Math.sin(this.w) * 1.0, b.position.y, b.position.z + Math.cos(this.w) * 1.0, this.w); this.man.root.rotation.y = this.w;
  }
  // what is in the way: circles along the horse and the wagon
  round() { const h = this.B.o.position, b = this.body.position, f = (p, y, d, r) => [p.x + Math.sin(y) * d, p.z + Math.cos(y) * d, r]; return [f(h, this.yaw, .75, .55), f(h, this.yaw, -.2, .62), f(h, this.yaw, -.9, .55), f(b, this.w, 1.5, .5), f(b, this.w, .75, .92), f(b, this.w, -.65, .95)]; }
  tick(C, dt, day) {
    const P = C.w.pos, d = far(this.body.position, P), on = day || (this.g.visible && d < 48); if (this.g.visible !== on) this.g.visible = on; if (!on) return; const show = d < 95; this.g.visible = true; if (!show && d > 130) { this.g.visible = false; return; }
    const hy = this.yaw, hp = this.B.o.position, ahead = (q, L, w) => { const x = q.x - hp.x, z = q.z - hp.z, u = x * Math.sin(hy) + z * Math.cos(hy), v = x * Math.cos(hy) - z * Math.sin(hy); return u > .2 && u < L && Math.abs(v) < w ? v || .01 : 0; }; let v = 1.05;
    if (ahead(P, 3.6, 1.15)) v = 0; for (const p of C.crowd || []) { if (p.abed) continue; const s = ahead(p.root.position, 5, 1.25); if (s) { p.root.position.x += Math.cos(hy) * Math.sign(s) * dt * 1.1; p.root.position.z -= Math.sin(hy) * Math.sign(s) * dt * 1.1; } }
    if (this.wait > 0) { this.wait -= dt; v = 0; } else for (const [i, [s, t]] of this.stops.entries()) if (this.done !== i && Math.abs(((this.s % 1) - s + 1.5) % 1 - .5) * this.L < .4) { this.wait = t; this.done = i; v = 0; }
    this.sp = damp(this.sp, v, v ? 1.2 : 3, dt); if (this.sp > .004) { this.s = (this.s + this.sp * dt / this.L) % 1; this.place(dt); } const near = d < 60; if (near) { this.nib = this.wait > 3 ? Math.sin(this.wait * .8) > .2 ? .32 : 0 : 0; this.B.lod(d); this.B.update(dt, { sp: this.sp, dn: this.nib, hy: v ? 0 : Math.sin(this.wait * .5) * .4 }); this.man.look = d < 6 ? C.camera.position : null; if (d < 45) this.man.update(dt); }
    if (this.sp > .3 && d < 22 && (this.cl = (this.cl || 0) - dt) < 0) { this.cl = .27 + rnd() * .05; sfx('tick', .16 * (1 - d / 22)); } // the hooves
    if (d < 7) for (const [x, z, r] of this.round()) { const q = Math.hypot(P.x - x, P.z - z), R = r + .3; if (q < R && q > .001) { P.x = x + (P.x - x) / q * R; P.z = z + (P.z - z) / q * R; } }
  }
}

// ---------- animals that go where they like ----------
// spot: [x, z, how far they go]; ok: is the way there clear?
class Roamer {
  constructor(C, kind, breed, spot, o = {}) { this.C = C; this.k = kind; this.o = o; this.c = spot; this.B = new Beast(kind, breed, { v: o.v ?? rnd(), size: o.size || 1 }); C.scene.add(this.B.o); const a = rnd() * TAU, d = rnd() * spot[2] * .7, x = spot[0] + Math.cos(a) * d, z = spot[1] + Math.sin(a) * d; this.B.o.position.set(x, this.y(x, z), z); this.yaw = rnd() * TAU; this.t = rnd() * 4; this.w = {}; this.sp = 0; }
  y(x, z) { return this.o.y ? this.o.y(x, z) : ground(x, z); }
  aim(x, z, v) { const p = this.B.o.position; if (!this.o.free && !this.C.clear(p.x, p.z, x, z, .16)) return false; this.to = [x, z]; this.v = v; return true; }
  tick(dt, day) {
    const o = this.B.o, p = o.position, P = this.C.w.pos, d = far(p, P), bird = this.B.K.bird, K = this.B.K; const on = day || o.visible && d < 26; if (!on || d > (bird ? 46 : 70)) { o.visible = false; return; } o.visible = true; let want = 0;
    if (bird && !this.o.water && d < 1.7 && !this.run) { const a = Math.atan2(p.x - P.x, p.z - P.z) + (rnd() - .5); this.run = 1.1; for (const k of [0, .8, -.8, 1.6, -1.6]) if (this.aim(p.x + Math.sin(a + k) * 2.4, p.z + Math.cos(a + k) * 2.4, 1.9)) break; sfx('cluck', .5); } if (this.run) { this.run = Math.max(0, this.run - dt); if (!this.run) this.run = 0; }
    if (this.k === 'dog' && d < 3.2 && d > .9 && !this.run) { this.to = null; this.t = Math.max(this.t, .8); this.face = Math.atan2(P.x - p.x, P.z - p.z); this.w = { hp: .3, pet: d < 1.8 ? 1 : .4 }; }
    if (this.to) { const dx = this.to[0] - p.x, dz = this.to[1] - p.z, q = Math.hypot(dx, dz); this.face = Math.atan2(dx, dz); want = this.v * (.15 + .85 * smooth(-.1, .8, Math.cos(wrap(this.face - this.yaw)))); if (q < Math.max(.12, this.v * .12)) { this.to = null; this.rest(); } }
    else if ((this.t -= dt) < 0) { const [X, Z, R] = this.c, a = rnd() * TAU, r = Math.sqrt(rnd()) * R; if (this.o.next ? !this.o.next(this) : !this.aim(X + Math.cos(a) * r, Z + Math.sin(a) * r * (this.o.rz || 1), K.spd * (.8 + rnd() * .5) * (this.o.fast || 1))) this.t = .4; else this.w = {}; }
    this.sp = damp(this.sp, want, 5, dt); if (this.face !== undefined) this.yaw += clamp(wrap(this.face - this.yaw), -1, 1) * Math.min(1, dt * (bird ? 4.5 : 4)); p.x += Math.sin(this.yaw) * this.sp * dt; p.z += Math.cos(this.yaw) * this.sp * dt; p.y = this.y(p.x, p.z) + (this.o.water ? Math.sin(this.B.t * 1.7) * .008 : 0); o.rotation.y = this.yaw; this.B.lod(d); if (d < 34) this.B.update(dt, { ...this.w, sp: this.o.water ? Math.min(.12, this.sp) : this.sp, flap: this.run > .3 ? 1 : 0 });
  }
  rest() { const q = rnd(); if (this.k === 'dog') { this.t = 3 + rnd() * 9; this.w = q < .4 ? { dn: .9 } : q < .7 ? { lie: 1 } : { hy: rnd() - .5 }; if (this.w.lie) this.t += 14; } else if (this.o.water) { this.t = rnd() * 5; this.w = q < .3 ? { dn: .8 } : q < .4 ? { flap: 1 } : { hy: rnd() - .5 }; if (this.w.flap) this.t = .8; } else { this.t = 1 + rnd() * 4; this.w = q < .75 ? { dn: 1, chew: 1 } : { hy: rnd() * 1.2 - .6 }; } }
}
// dogs trot from corner to corner along the ways that people take
const DOGWAY = { market: [[-18.4, 18], [0, 19], [-20.6, -4], [-9.4, -20.5], [-7.7, -12], [-8, 5], [7, 4], [12, -24], [21, -20], [20, 18], [0, 32]], quay: [[0, 70], [-26, 73.4], [-10, 78.6], [6, 79], [24, 73.6], [0, 58], [-46, 71]], mill: [[69, -44], [72.5, -57.5], [83.6, -57.5], [72.7, -70], [73.3, -76.5], [83.4, -76.5], [88.6, -83], [90.5, -99], [79.8, -99]] };
const trot = L => q => { const p = q.B.o.position, c = L.filter(([x, z]) => { const d = Math.hypot(x - p.x, z - p.z); return d > 2 && d < 26; }); for (let i = 0; i < 5 && c.length; i++) { const [x, z] = c[Math.floor(rnd() * c.length)]; if (q.aim(x + (rnd() - .5) * 1.6, z + (rnd() - .5) * 1.6, 1.25 + rnd() * .7)) return true; } return false; };

// ---------- children, round and round the fountain ----------
class Kids {
  constructor(C) { this.C = C; this.L = []; this.t = 0; this.it = 0; }
  add(s, x, z) { const p = new Person(s, this.C.scene); p.place(x, ground(x, z), z, 0); p.v = 2.1; p.rest = rnd() * 2; this.L.push(p); }
  tick(dt, day) {
    const C = this.C, P = C.w.pos, on = day && S.hour > 9 && S.hour < 18.6; for (const [i, p] of this.L.entries()) { const q = p.root.position, d = far(q, P); if (p.off9 === undefined ? !on : p.off9 !== !on && d > 30) p.off9 = !on; if (p.off9 || d > 70) { p.root.visible = false; continue; } p.root.visible = true;
      if (p.goto) { if (mv(p, dt, p.goto[0], p.goto[1], p.v) || (p.lim -= dt) < 0) { p.goto = null; p.rest = this.it === i ? .3 + rnd() : rnd() * 3.2; p.act = rnd() < .4 ? 'hips' : 'idle'; if (this.it === i && rnd() < .5) this.it = (i + 1) % this.L.length; } } else { p.sp = damp(p.sp, 0, 8, dt); if ((p.rest -= dt) < 0) { const o = this.L[(i + 1) % this.L.length].root.position, a0 = Math.atan2(q.z + 4, q.x), a = this.it === i ? Math.atan2(o.z + 4, o.x) : a0 + (rnd() < .5 ? -1 : 1) * (.5 + rnd()), r = 5.6 + rnd() * 3.4, x = Math.cos(a) * r, z = -4 + Math.sin(a) * r; if (Math.abs(wrap(a - a0)) < 1.6 && C.clear(q.x, q.z, x, z, .3)) { p.goto = [x, z]; p.lim = 6; p.v = 1.7 + rnd() * .8; p.act = 'idle'; } else p.rest = .15; } }
      const near = Math.hypot(P.x - q.x, P.z - q.z); if (near < .6 && near > .01) { q.x += (q.x - P.x) / near * dt * 2; q.z += (q.z - P.z) / near * dt * 2; } if (d < 50) { p.look = !p.goto && d < 5 ? C.camera.position : null; p.update(dt); } }
  }
}

// ---------- what hangs on the lamp posts ----------
const POSTS = [[-20, 16], [20, 21], [-24, -9], [23, -20], [-13, -27], [13, -27], [-6.8, 3], [6.8, 3], [-6.8, -11], [6.8, -11], [-8, 64], [9, 64], [-40, 66], [36, 66], [-4.4, 28], [4.4, 38], [-4.4, 50], [-11.4, -50], [11.4, -50], [-11.4, -66], [11.4, -66], [-11.4, -84], [11.4, -84], [-11.4, -100], [11.4, -100], [38.6, -5.2], [38.6, 7], [60.4, -5], [58.6, 6.9]];
const week = () => Math.floor(((S.day || 1) - 1) / 7) % 4;
function wreaths(g, q) { // 0 blossom, 1 summer ribbons and roses, 2 the harvest, 3 fir and red bows
  const r = RNG(900 + q), lo = LO(); own(g, b => { for (const [x, z] of POSTS) { const y = ground(x, z); b.at(x, y, z, r() * TAU); const n = lo ? 6 : 11, Y = 2.02; for (let i = 0; i < n; i++) { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a), k = q === 0 ? (i % 2 ? 'rose' : 'leaf1') : q === 1 ? (i % 3 ? 'leaf2' : 'rose') : q === 2 ? 'grass' : 'leaf1', col = q === 0 ? [1.5, 1.25, 1.35] : q === 1 ? [1.1, 1.1, 1] : q === 2 ? [2.3, 1.55, .6] : [.42, .62, .46]; Gr.card(b, k, c * .1, Y + s * .015 - (q === 2 ? .3 : 0), s * .1, { mid: q === 2 ? 0 : 1, s: q === 2 ? .85 : .36, ry: Math.atan2(c, s), rx: q === 2 ? -.18 : -.2, rz: q === 2 ? 0 : r() * TAU, c: mul(col, .85 + r() * .3), lo: .8, n: [c * .7, .7, s * .7] }); }
      if (q !== 2) { const bow = [[.95, .62, .72], [.24, .42, .68], 0, [.62, .05, .06]][q]; for (const s of [-1, 1]) { b.geo('soft', new THREE.TorusGeometry(.062, .02, 5, 10), s * .068, Y - .02, .17, { c: bow, s: [1, .72, .8], rz: s * .3 }); b.geo('soft', new THREE.BoxGeometry(.04, .26, .008), s * .045, Y - .19, .165, { c: mul(bow, .9), rz: s * .16 }); } b.geo('soft', new THREE.SphereGeometry(.028, 8, 6), 0, Y - .02, .185, { c: bow }); }
      else { b.geo('soft', new THREE.TorusGeometry(.1, .018, 5, 14), 0, Y + .02, 0, { rx: E, c: [.55, .12, .06] }); for (let i = 0; i < 3; i++) { const a = i * 1.9 + r(), R = .15 + r() * .07; b.geo('soft', new THREE.SphereGeometry(1, lo ? 9 : 16, lo ? 6 : 10), Math.cos(a) * .36, R * .72, Math.sin(a) * .36, { s: [R, R * .76, R], c: mul([.92, .36, .07], .8 + r() * .35) }); b.cyl('wood', Math.cos(a) * .36, R * 1.4, Math.sin(a) * .36, .02, .014, .07, 6, { c: [.4, .42, .2] }); } } } }); return g;
}
// lanterns that people have set on the water, on Lantern Night
class Floats {
  constructor(C) { const n = this.n = LO() ? 26 : 54, g = this.g = new THREE.Group(); g.visible = false; C.scene.add(g); this.m = new THREE.InstancedMesh(new THREE.CylinderGeometry(.12, .1, .2, 6), new THREE.MeshBasicMaterial(), n); this.f = new THREE.InstancedMesh(new THREE.CylinderGeometry(.19, .15, .04, 8), new THREE.MeshStandardMaterial({ color: 0x5a4028, roughness: .8 }), n); this.L = [...Array(n)].map((_, i) => ({ z: lerp(-32.6, -122, i / n), o: (rnd() - .5) * 3, a: rnd() * TAU })); const c = new THREE.Color(); for (let i = 0; i < n; i++) { const h = [[2.4, 1.2, .42], [2.4, .86, .4], [2.4, 1.6, .7]][i % 3]; this.m.setColorAt(i, c.setRGB(h[0] * .62, h[1] * .62, h[2] * .62)); } this.m.frustumCulled = this.f.frustumCulled = false; g.add(this.m, this.f); this.O = new THREE.Object3D(); }
  tick(C, dt) { const O = this.O; this.L.forEach((q, i) => { q.z += dt * .16; if (q.z > -32.4) q.z = -122; const t = C.t + q.a, x = cx(q.z) + q.o + Math.sin(t * .3) * .16, k = smooth(-32.4, -34, q.z) * smooth(-122, -119, q.z); O.position.set(x, WY + .13 + Math.sin(t * 1.3) * .012, q.z); O.rotation.set(Math.sin(t) * .05, t * .2, Math.cos(t * .8) * .05); O.scale.setScalar(Math.max(.001, k)); O.updateMatrix(); this.m.setMatrixAt(i, O.matrix); O.position.y -= .11; O.updateMatrix(); this.f.setMatrixAt(i, O.matrix); }); this.m.instanceMatrix.needsUpdate = this.f.instanceMatrix.needsUpdate = true; }
}

// ---------- small things far away ----------
// What lies in a shop window or on a stall is made of dozens of pieces. From across the town nobody can tell, so it isn't drawn there. This goes by layers, because others switch the same things on and off by `visible`
const SEEN = new WeakMap(), BX = new THREE.Box3(), SP = new THREE.Sphere();
function trifles(C) { const P = C.w.pos; let k = 4; for (const g of C.scene.children) { if (!g.isGroup || g.userData.live || !g.visible) continue; let q = SEEN.get(g); if (!q || q.kids !== g.children.length) { if (k-- < 0) continue; let n = 0; g.traverse(m => { if (m.isMesh) n++; }); BX.setFromObject(g); q = { kids: g.children.length, n, r: 99, off: V3(), far: q?.far || false }; if (!BX.isEmpty()) { BX.getBoundingSphere(SP); q.r = SP.radius; q.off.copy(SP.center).sub(g.position); } SEEN.set(g, q); if (q.far) q.far = null; } if (q.n < 5 || q.r > 6.5) continue; const d = Math.hypot(g.position.x + q.off.x - P.x, g.position.z + q.off.z - P.z), f = d > (q.far ? 54 : 60); if (f !== q.far) { q.far = f; g.traverse(m => { if (m.isMesh) m.layers.set(f ? 31 : 0); }); } } }

// ---------- all of it ----------
const SIT = [[-20, 83.8, 0, 4], [-1, 0, 0, 1]]; void SIT;
const Life = {};
extras.push({
  make(C) {
    this.C = C; Life.C = C; const lo = LO(); this.wag = Life.wag = new Wagon(C); this.R = Life.R = []; const add = (...a) => { const q = new Roamer(C, ...a); this.R.push(q); return q; };
    add('dog', 'collie', [-8, 5, 3], { v: .2, next: trot(DOGWAY.market) }); add('dog', 'collie', [0, 72, 3], { v: .8, size: .9, next: trot(DOGWAY.quay) }); if (!lo) add('dog', 'collie', [72, -60, 2], { v: .5, size: 1.05, next: trot(DOGWAY.mill) });
    for (const [i, k] of (lo ? ['red', 'white', 'cock'] : ['red', 'white', 'barred', 'buff', 'cock']).entries()) add('hen', k, [87.6, -72.6, 3.4], { v: i * .2, rz: .7 }); for (const [i, k] of (lo ? ['buff', 'red'] : ['buff', 'red', 'white', 'barred']).entries()) add('hen', k, [-55.6, 44.2, 2.6], { v: i * .25 });
    const wet = { free: 1, water: 1, y: () => WY - .115, fast: 1.1 }; for (const [i, k] of (lo ? ['drake', 'brown', 'white'] : ['drake', 'brown', 'white', 'brown', 'white', 'drake']).entries()) add('duck', k, [POND.x, POND.z + 1.5, 6.4], { ...wet, v: i * .16, rz: .7 }); for (const [i, k] of ['drake', 'brown'].entries()) add('duck', k, [cx(-68), -68, 4], { ...wet, v: i * .3, next: q => { const z = clamp(q.B.o.position.z + (rnd() - .5) * 9, -84, -61); return q.aim(cx(z) + (rnd() - .5) * 2.6, z, .3); } });
    this.kids = Life.kids = new Kids(C); const boy = { skin: 1, age: 0, w: .84, out: 'waist', c3: 0xd4c8a8, smile: .6, crowd: 1 }, girl = { f: 1, skin: 1, age: 0, w: .86, out: 'dress', c3: 0xf0e2c8, smile: .6, crowd: 1 }; this.kq = [{ ...boy, h: .69, hs: 'messy', c1: 0x3f5a3a, c2: 0x5a4632, hair: 0x8a4a22, seed: 12 }, { ...girl, h: .66, hs: 'braid', hair: 0x9a6a34, c1: 0x4a6a8a, c2: 0x5a7c9c, seed: 11 }, ...(lo ? [] : [{ ...boy, skin: 3, h: .62, hs: 'short', c1: 0x8a4a2a, c2: 0x3a3c44, hair: 0x1c1410, seed: 31 }])]; this.wr = null; this.wk = -1; this.fl = new Floats(C); this.T = 0;
    /* somebody on the seat by the sea, somebody under the lime tree, a pair on the terrace */ const seat = (i, x, z, a, o = {}) => { const p = new Person(CROWD[i], C.scene); p.act = o.act || 'sit'; if (!o.act) p.perch = .455 - .515; p.place(x, ground(x, z), z, a); C.keep.push(p); }; const s = C.pretty?.seats?.[1]; if (s) seat(4, s[0] + .1, s[1] + .06, 0); seat(3, 53 + 1.42, 1.5, E); (C.pretty?.stalls || []).forEach(([x, z, a], i) => seat(i ? 8 : 5, x, z, a, { act: i ? 'clasp' : 'hips' })); if (!lo) { seat(1, 41.3, -32.55, 0); seat(2, 40.7, -32.55, 0); }
  },
  tick(C, dt) {
    dt = Math.min(dt, .1); const day = S.hour > 6.4 && S.hour < 19.7; if ((this.T -= dt) < 0) { this.T = .7; trifles(C); const w = week(); if (w !== this.wk && (!C.live || this.wk < 0 || !this.wr)) { this.wr?.traverse(m => m.geometry?.dispose()); this.wr?.removeFromParent(); this.wr = wreaths(new THREE.Group(), w); C.scene.add(this.wr); this.wk = w; } this.fl.g.visible = !!today('lantern') && (S.hour >= 17.5 || S.hour < 2) && C.w.pos.x > 40 && C.w.pos.z < -20; if (this.kq.length) { const s = this.kq[0]; if (!ready(s)) prepare(s); else { this.kq.shift(); const a = this.kq.length * 2.1 + .5; this.kids.add(s, Math.cos(a) * 7.2, -4 + Math.sin(a) * 7.2); } } }
    this.wag.tick(C, dt, day); for (const q of this.R) q.tick(dt, day || q.o.water); this.kids.tick(dt, day); if (this.fl.g.visible) this.fl.tick(C, dt);
  }
});
void To; void MATS; void W; void clamp;
return { week, Life };
})();
// ---- foodhands.js
const $foodhands = (() => {
// The staff of the brewhouse, the potion room, the farm and the inn's kitchen, as you see them: what you can tell them (their page in the staff window), where they stand, how they move, and what the three new golems look like. The rules are in foodcrew.js.


 


  

   
 
  


const { put, cyl, box, aim, steel, iron, brass, pale, dark, std } = kit9;

// ---------- what you can tell them ----------
const list = (p, o, L, no) => { const T = p.task, A = L.filter(k => FC.able(p, k)), rest = L.length - A.length; return [el('div', 'tabs', ...(no ? [btn(no, () => o.set({ c: [] }), { cls: (T.c || []).length ? '' : 'on' })] : []), ...A.map(k => btn(FC.nameFor(p.post, k), () => o.set({ c: T.c?.includes(k) ? T.c.filter(q => q !== k) : [...(T.c || []), k] }), { cls: T.c?.includes(k) ? 'on' : '' }))), rest ? el('p', 'note', `${o.He} can’t do ${rest === 1 ? 'one of them' : `${rest} of them`} yet. The next comes at level ${Math.min(...L.filter(k => !FC.able(p, k)).map(k => FC.from(k, p.post)))}.`) : null]; };
const flags = (p, o, L) => el('div', 'tabs', ...L.filter(Boolean).map(([k, n]) => btn(n, () => o.set({ [k]: p.task[k] ? 0 : 1 }), { cls: p.task[k] ? 'on' : '' })));
const UI = {
  brewh: (p, o) => [el('h4', '', 'What to brew'), ...list(p, o, FC.DRINKS()), el('h4', '', 'What else?'), flags(p, o, [['buy', 'Order what’s missing'], ['sell', 'Take ripe barrels to the taverns']]), el('p', 'note', `${o.He} brews whatever there’s least of, and never touches a barrel that somebody has ordered.`), o.facts()],
  still9: (p, o) => [el('h4', '', 'Which potions?'), ...list(p, o, FC.POTIONS()), el('h4', '', 'How many bottles of each?'), o.chips([[6, '6'], [9, '9'], [18, '18'], [36, '36']], p.task.lim || 9, k => o.set({ lim: k })), ...(Po.shelf() ? [el('h4', '', 'Where do they go?'), o.chips([['rack', 'Into the cabinet'], ['shelf', 'Onto the shelf for customers']], p.task.to || 'rack', k => o.set({ to: k }))] : []), el('h4', '', 'What else?'), flags(p, o, [['buy', 'Order herbs and bottles when they run out']]), o.facts()],
  fields: (p, o) => [el('h4', '', 'What to sow'), ...list(p, o, FC.CROPS(), 'What grew there before'), el('p', 'note', `${o.He} puts something different into each strip every time, because that’s better for the soil. What needs glass only goes into the greenhouse.`), el('h4', '', 'What else?'), flags(p, o, [F$foodhands.lv('orchard') && ['tr', 'Pick the orchard'], ['dung', 'Spread dung on tired soil']]), o.facts()],
  barn: (p, o) => [el('h4', '', 'What else?'), flags(p, o, [['buy', 'Order feed when it runs out'], F$foodhands.lv('bees') && ['bees', 'Look after the bees']]), el('p', 'note', `${o.He} gives the animals what’s in the barn first. An order of feed costs ${crowns(H.sackCost())} at the moment.`), o.facts()],
  dairy: (p, o) => [el('h4', '', 'What to make'), ...list(p, o, FC.MAKES()), el('p', 'note', `${o.He} only takes what nobody has ordered, and what you aren’t keeping for yourself.`), o.facts()],
  cart9: (p, o) => [el('h4', '', 'What goes to the market?'), o.chips([[0, 'Whatever there’s plenty of'], [1, 'Everything']], p.task.all ? 1 : 0, k => o.set({ all: k })), el('h4', '', 'What else?'), flags(p, o, [['od', B.own() ? 'Deliver the orders of the farm and the brewhouse' : 'Deliver the orders']]), el('p', 'note', `${o.He} leaves enough in the barn to feed the animals, and doesn’t touch what you’re keeping. ${p.v ? `So far ${o.He.toLowerCase() === 'it' ? 'it has' : 'the cart has'} brought in ${crowns(Math.round(p.v))}.` : ''}`)],
  scull: (p, o) => [el('p', 'note', 'It washes up as fast as the plates come in, and your cooks get more done because nobody has to scrub pots.')],
};
for (const k in UI) C.MORE[k].ui = UI[k];

// ---------- how they move ----------
const hayM = () => std('hay9', { color: 0xa98a44, roughness: 1 }), hayD = () => std('hay9d', { color: 0x6b5428, roughness: 1 }), milk = () => std('milk9', { color: 0xf1ead8, roughness: .5 }), clay = () => std('clay9', { color: 0xd8d2c4, roughness: .5 }), cloth = () => std('cloth9', { color: 0xe4ddcc, roughness: 1, side: THREE.DoubleSide });
const straws = (n, R, hh, sd = 3) => { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(.006, .24, .006), hayM(), n), r = RNG(sd), o = new THREE.Object3D(); for (let i = 0; i < n; i++) { const a = r() * TAU, q = Math.sqrt(r()) * R; o.position.set(Math.cos(a) * q, hh * (1 - (q / R) ** 2) * (.7 + .3 * r()) + .02, Math.sin(a) * q); o.rotation.set(PI / 2 + (r() - .5) * 1.3, r() * TAU, r() * 3); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.castShadow = true; return m; };
const heap = (w, x, z, R, h, sd) => { const g = new THREE.Group(), q = new THREE.SphereGeometry(R * .94, 30, 14, 0, TAU, 0, PI / 2), v = q.attributes.position; for (let i = 0; i < v.count; i++) { const a = Math.atan2(v.getZ(i), v.getX(i)), u = v.getY(i) / R, m = 1 + .10 * Math.sin(a * 3 + sd) + .06 * Math.sin(a * 7 + sd * 2 + u * 5) + .05 * Math.sin(u * 14 + a * 4); v.setXYZ(i, v.getX(i) * m, v.getY(i) * (h / R) * (.80 + .10 * Math.sin(a * 2 + sd)), v.getZ(i) * m); } q.computeVertexNormals(); put(g, q, hayD()); g.add(straws(620, R * 1.10, h * .96, sd), straws(260, R * 1.25, h * .5, sd + 9)); g.position.set(x, 0, z); w.g.add(g); return g; };
Object.assign(WORKS, {
  // a long paddle in the mash
  mash: {
    make(w) { const f = w.pd = new THREE.Group(), T = w.o.top || 1.3; w.T = T; put(f, cyl(.015, .015, 1.5, 12), pale(), 0, .15); put(f, box(.17, .24, .018), pale(), 0, .98); for (const s of [-1, 1]) put(f, box(.026, .24, .020), dark(), s * .042, .98); w.g.add(f); },
    move(w, t) { const a = t * 1.45, s = Math.sin(a), c = Math.cos(a), tip = V3(.30 * s, w.y(w.T - .16), .98 + .20 * c), h0 = V3(.02 + .06 * s, w.y(w.T + .16), .42 + .05 * c), d = tip.clone().sub(h0).normalize(); aim(w.pd, h0, d, .4 * s); w.L(h0, d, V3(.85, -.5, -.1)); w.R(h0.clone().addScaledVector(d, -.27), d, V3(-.9, -.35, -.2)); const b = w.p.b; b.spine.rotation.x += .10 + .05 * c; b.chest.rotation.y += .07 * s; w.nod = .34; if (s > .3 && w.s0 <= .3) w.o.snd?.('splash', .10); w.s0 = s; },
  },
  // a mortar and a pestle
  grind9: {
    make(w) { const y = w.y(w.o.top || .92); w.Y = y; const g = new THREE.Group(); put(g, new THREE.LatheGeometry([[0, 0], [.045, 0], [.040, .012], [.062, .04], [.074, .085], [.066, .085], [.05, .045], [0, .028]].map(p => new THREE.Vector2(...p)), 28), clay()); g.position.set(.02, y, .50); w.g.add(g); w.pw = put(g, cyl(.040, .03, .016, 18), std('herb9', { color: 0x5a7a34, roughness: 1 }), 0, .044); const f = w.ps = new THREE.Group(); put(f, cyl(.010, .013, .15, 12), clay(), 0, -.01); put(f, new THREE.SphereGeometry(.019, 14, 10), clay(), 0, -.085); w.g.add(f); },
    move(w, t) { const c = t % 14, L = smooth(10.4, 11.2, c) * (1 - smooth(13, 13.8, c)), a = t * 4.2, P = V3(.02 + .020 * Math.cos(a), w.Y + .130, .50 + .020 * Math.sin(a)).lerp(V3(-.12, w.Y + .22, .40), L), d = V3(-Math.cos(a) * .22, 1, -Math.sin(a) * .22 - .1).normalize(); aim(w.ps, P, d); w.R(P.clone().addScaledVector(d, .035), d, V3(-.9, -.35, -.3)); w.L(V3(.092, w.Y + .055, .47), V3(-.3, .85, .4), V3(.85, -.5, -.3)); w.nod = lerp(.38, .24, L); w.p.b.spine.rotation.x += .06; const s = Math.sin(a); if (L < .1 && s > 0 && w.s0 <= 0 && Math.floor(t * 2) % 3 === 0) w.o.snd?.('grinding', .22); w.s0 = s; },
  },
  // a hoe between the rows
  hoe: {
    make(w) { const f = w.ho = new THREE.Group(); put(f, cyl(.0135, .0145, 1.46, 12), pale(), 0, .22); put(f, cyl(.018, .016, .08, 10), iron(), 0, .93); put(f, box(.17, .010, .115), steel(), 0, .955, -.05); w.g.add(f); },
    move(w, t) { const T = 1.75, c = t % T, n = Math.floor(t / T), up = smooth(0, .42, c) * (1 - smooth(.55, .74, c)), f = smooth(0, .5, c) * (1 - smooth(.78, 1.5, c)), x = .10 * Math.sin(n * 1.7), tip = V3(x, .025 + w.y(.52) * up, lerp(.66, 1.04, f)), h0 = V3(-.03, w.y(1.0 + .16 * up), .30 + .06 * f), d = tip.clone().sub(h0).normalize(); aim(w.ho, tip.clone().addScaledVector(d, -.955), d, 0); w.ho.rotateY(PI); w.L(h0.clone().addScaledVector(d, .20), d, V3(.85, -.5, .1)); w.R(h0.clone().addScaledVector(d, -.20), d, V3(-.9, -.4, -.2)); const b = w.p.b; b.spine.rotation.x += .20 - .14 * up; w.nod = .42; if (c > .72 && w.c0 <= .72) { w.o.snd?.('dig', .30); w.o.dirt?.(w.p.root.localToWorld(tip.clone())); } w.c0 = c; },
  },
  // hay, from one heap to the other
  fork: {
    make(w) { heap(w, -.52, .86, .42, .34, 3); heap(w, .72, .74, .34, .24, 8); const f = w.fk = new THREE.Group(); put(f, cyl(.0135, .0145, 1.25, 12), pale(), 0, .10); put(f, box(.15, .016, .014), steel(), 0, .74); for (const s of [-1, 0, 1]) { const q = put(f, cyl(.0045, .0022, .27, 8), steel(), s * .068, .875, .018); q.rotation.x = .13; } w.g.add(f); w.hy = new THREE.Group(); w.hy.add(straws(46, .15, .13, 5)); w.hy.position.set(0, .84, .05); w.hy.rotation.x = PI / 2; f.add(w.hy); },
    move(w, t) { const T = 4.2, c = t % T, go = smooth(1.0, 2.1, c) * (1 - smooth(2.9, 3.9, c)), dip = 1 - smooth(.55, 1.2, c) + smooth(3.7, 4.2, c), x = lerp(-.44, .60, go), up = Math.sin(go * PI), tip = V3(x, .16 + w.y(.30) * up + (1 - dip) * .10, .92 - .10 * up), h0 = V3(-.06 + .16 * go, w.y(.98 + .08 * up), .30), d = tip.clone().sub(h0).normalize(); aim(w.fk, tip.clone().addScaledVector(d, -.92), d, lerp(0, 1.4, smooth(2.1, 2.6, c) * (1 - smooth(3.1, 3.6, c)))); w.hy.visible = c > .6 && c < 2.55; w.L(h0.clone().addScaledVector(d, .22), d, V3(.85, -.5, .1)); w.R(h0.clone().addScaledVector(d, -.20), d, V3(-.9, -.4, -.2)); const b = w.p.b; b.spine.rotation.x += .20 - .10 * up; b.chest.rotation.y += lerp(-.16, .24, go); w.nod = .36; if (c > .55 && w.c0 <= .55 || c > 2.5 && w.c0 <= 2.5) w.o.snd?.('leaf', .4); w.c0 = c; },
  },
  // butter: up and down until it gets heavy
  churn: {
    make(w) { const g = new THREE.Group(); put(g, new THREE.LatheGeometry([[0, 0], [.165, 0], [.170, .02], [.128, .60], [.140, .64], [.128, .64], [.118, .60], [0, .60]].map(p => new THREE.Vector2(...p)), 26), pale()); for (const [y, r] of [[.06, .169], [.30, .152], [.54, .135]]) put(g, new THREE.TorusGeometry(r, .006, 6, 30), iron(), 0, y, 0, PI / 2); put(g, cyl(.118, .118, .022, 24), dark(), 0, .632); g.position.set(0, 0, .50); w.g.add(g); w.st = put(w.g, cyl(.0125, .0125, 1.02, 12), pale()); w.cr = put(w.g, new THREE.TorusGeometry(.026, .006, 6, 18), milk(), 0, .646, .50, PI / 2); },
    move(w, t) { const a = t * 4.4, s = Math.sin(a), y = w.y(1.02) + .10 * s; w.st.position.set(0, y - .22, .50); w.R(V3(-.004, y + .055, .50), V3(0, 1, 0), V3(-.9, -.4, -.3)); w.L(V3(.004, y - .045, .50), V3(0, 1, 0), V3(.9, -.4, -.3)); const b = w.p.b; b.spine.rotation.x += .10 - .04 * s; w.nod = .34; if (s < -.8 && w.s0 >= -.8) w.o.snd?.('squelch', .14); w.s0 = s; },
  },
  // a plate and a dry cloth
  dry: {
    make(w) { const f = w.pt = new THREE.Group(); const m = put(f, new THREE.LatheGeometry([[0, 0], [.06, 0], [.115, .018], [.118, .022], [.06, .007], [0, .006]].map(p => new THREE.Vector2(...p)), 34), clay()); m.material.side = THREE.DoubleSide; w.g.add(f); const q = new THREE.PlaneGeometry(.17, .15, 10, 8), p = q.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .012 * Math.sin(p.getX(i) * 60) + .010 * Math.sin(p.getY(i) * 52 + 1) - 3 * p.getX(i) ** 2); q.computeVertexNormals(); w.cl = put(w.g, q, cloth()); },
    move(w, t) { const T = 6, c = t % T, away = smooth(4.7, 5.2, c) * (1 - smooth(5.5, 6, c)), a = t * 6.2, P = V3(.05, w.y(1.14), .34).lerp(V3(.24, w.y(1.02), .44), away); w.pt.position.copy(P); w.pt.rotation.set(.95, .2 * Math.sin(t * .7), Math.floor(t / T) * 1.3); w.L(V3(P.x + .108, P.y - .010, P.z - .010), V3(-.5, .8, .3), V3(.9, -.5, -.2)); const r = .045 * (1 - away), h = V3(P.x - .02 + Math.cos(a) * r - .16 * away, P.y + .030 + Math.sin(a) * r * .6 + .02, P.z - .052 - Math.sin(a) * r * .8); w.cl.position.copy(h).add(V3(0, -.012, .018)); w.cl.rotation.set(-.6, .15, .3 * Math.sin(a)); w.R(h, V3(.4, .85, .3), V3(-.9, -.45, -.2)); w.nod = .36; if (c > 5.3 && w.c0 <= 5.3) w.o.snd?.('clank', .12); w.c0 = c; },
  },
});

// ---------- where they stand ----------
Object.assign(SPOTS, {
  brewhouse: { brewh: [-1.3, .34, -1.70, PI, 'work', { kind: 'mash', rest: .4, top: .99 }] },
  stillroom: { still9: [-1.75, 0, -2.02, PI, 'work', { kind: 'grind9', rest: .4, top: .93 }] },
  myinn: { scull: [5.32, 0, -3.18, PI, 'work', { kind: 'dry', rest: .5 }] },
  farm: {
    fields: [12.55, null, 21.4, -PI / 2, 'work', { kind: 'hoe', rest: -.6 }], dairy: [11.95, null, -13.35, .25, 'work', { kind: 'churn', rest: .3 }], cart9: [42.2, null, 4.9, -.5, 'fold', { kind: 'none', rest: -.2 }],
    get barn() { return F$foodhands.lv('byre') || F$foodhands.lv('fold') ? [-46.5, null, -3.2, .15, 'work', { kind: 'fork', rest: .3 }] : F$foodhands.lv('stable') ? [-29.8, null, -3.2, .15, 'work', { kind: 'fork', rest: .3 }] : F$foodhands.lv('sty') ? [-20.6, null, 14.0, -.6, 'work', { kind: 'fork', rest: -.4 }] : [-22.2, null, 8.9, -.7, 'work', { kind: 'fork', rest: -.5 }]; }, set barn(v) { void v; },
  },
});
Object.assign(LEAD, { brewh: [-.05, 0, -1.25, -2.3], still9: [-.75, 0, -1.55, -2.3], scull: [4.6, 0, -2.4, 2.6], fields: [13.6, null, 20.4, -1.0], dairy: [13.1, null, -12.8, -2.2], cart9: [41.2, null, 5.3, .7], barn: [-45.3, null, -2.7, -1.9] });
// the cart that goes to the market
yard9.build.push((b, I, _, HH) => {
  if (!F$foodhands.big() || F$foodhands.tier() < 2) return; roomMats(); const x = 43.6, z = 3.5, y = HH(x, z), OK = [.80, .62, .44], G9 = [.10, .22, .14], Y = y + .74; b.at(x, y, z, -.12);
  for (let i = 0; i < 6; i++) W2(b, 'wood', 2.3, .035, .19, 0, .76, -.5 + i * .2, { c: OK, r: .004 }); for (const s of [-1, 1]) { for (let i = 0; i < 2; i++) W2(b, 'wood', 2.34, .17, .03, 0, .88 + i * .18, s * .62, { c: G9, r: .006 }); for (const q of [-1.1, 0, 1.1]) W2(b, 'oak', .06, .46, .05, q, .94, s * .645, { c: OK, r: .006 }); rod(b, 'oak', [[1.1, .68, s * .42], [1.9, .60, s * .42], [2.9, .36, s * .40]], .036, { n: 6, k: 7, c: OK }); rod(b, 'oak', [[2.25, 0, s * .42], [2.2, .52, s * .42]], .028, { n: 1, k: 6, c: OK }); } for (const s of [-1, 1]) W2(b, 'wood', .03, .35, 1.26, s * 1.16, .95, 0, { c: G9, r: .006 }); rod(b, 'cast', [[-.1, .52, -.84], [-.1, .52, .84]], .032, { n: 1, k: 7 });
  for (const s of [-1, 1]) { const zz = s * .80; b.geo('oak', new THREE.TorusGeometry(.48, .036, 8, 40), -.1, .52, zz, { c: [.62, .20, .12] }); b.geo('cast', new THREE.TorusGeometry(.515, .012, 6, 40), -.1, .52, zz, {}); b.geo('oak', new THREE.CylinderGeometry(.075, .075, .17, 14), -.1, .52, zz, { rx: PI / 2, c: [.62, .20, .12] }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; rod(b, 'oak', [[-.1, .52, zz], [-.1 + Math.cos(a) * .47, .52 + Math.sin(a) * .47, zz]], .017, { n: 1, k: 6, c: [.62, .20, .12] }); } }
  crate(b, 'apple', -.72, .78, -.28, .06, {}); crate(b, 'carrot', -.70, .78, .26, -.05, {}); crate(b, 'cabbage', .02, .78, .24, .04, {}); sack(b, .10, .78, -.28, [.80, .70, .48], { s: .95 }); sack(b, .62, .78, -.05, [.74, .62, .40], { s: 1.0 }); b.solid(-.1, 0, 2.5, 1.75, { y1: 1.4 }); b.solid(1.9, 0, 1.8, 1.0, { y1: .8 }); prop(b, 'crate', -1.75, 0, .35, { ry: .3 }); b.at(0, 0, 0, 0); void Y;
});
yard9.bare.push((x, z) => F$foodhands.big() && F$foodhands.tier() > 1 && Math.abs(x - 43.9) < 2.6 && Math.abs(z - 3.6) < 1.7);

// ---------- the golems ----------
Object.assign(LOOK, { brewer: { s: 1.02, w: 1.10, d: 1.14, sh: 1.06, arm: 1.08, hd: 'kettle' }, farmer: { s: 1.03, w: 1.02, d: 1.02, sh: 1.08, arm: 1.10, hd: 'block' }, scullion: { s: .90, w: 1.02, d: 1.06, sh: .98, arm: .96, hd: 'bell' } });
// a point on the outside of the chest plate: how high, and at which angle from the front
const CH = [[-.03, .140, .112, 0], [.05, .176, .140, .006], [.15, .204, .162, .012], [.26, .208, .158, .008], [.345, .176, .126, 0], [.395, .112, .092, 0], [.41, .080, .072, 0]];
const on = (y, a, w, d, e = .01) => { let i = 1; while (i < CH.length - 1 && y > CH[i][0]) i++; const p = CH[i - 1], q = CH[i], t = Math.max(0, Math.min(1, (y - p[0]) / (q[0] - p[0]))); return [Math.sin(a) * (lerp(p[1], q[1], t) * w + e), y, Math.cos(a) * (lerp(p[2], q[2], t) * d + e) + lerp(p[3], q[3], t) * d]; };
MOREX.brewer = (add, { T, w, d, lo, wd, apron, nail }) => {
  add('hips', 'p', b => { apron(b, .140, .46, .150 * d, [.30, .20, .11], lo); const x = .19 * w; rod(b, 'gplate', [[x, .0, .03], [x + .01, -.22, .04]], .006, { n: 1, k: 6, c: [.55, .56, .58] }); b.geo('gplate', new THREE.LatheGeometry([[0, 0], [.026, .002], [.032, .022], [.032, .05], [.028, .05], [.027, .022], [0, .008]].map(p => new THREE.Vector2(...p)), 18), x + .01, -.262, .04, { c: T, ds: 1 }); });
  // a garland of hops round its neck
  add('chest', 'p', b => { const r = RNG(4), n = lo ? 14 : 26; for (let i = 0; i < n; i++) { const a = i / n * TAU, y = .362 - .062 * ((1 + Math.cos(a)) / 2) ** 2 + (r() - .5) * .010, [x, , z] = on(y, a, w, d, .012); for (let j = 0; j < 3; j++) b.geo('gsoft', new THREE.SphereGeometry(.0185 - j * .004, 8, 6), x, y - j * .013, z + .004, { s: [1, .8, 1], c: [.30 + .1 * r(), .46 + .1 * r(), .12] }); if (i % 3 === 0) b.geo('gsoft', new THREE.CircleGeometry(.026, 6), x * 1.05, y + .012, z * 1.08, { rx: -.6 + r(), ry: a, c: [.12, .30, .08], ds: 1 }); } });
  void wd; void nail;
};
MOREX.farmer = (add, { T, w, d, lo, zAt }) => {
  // a straw hat, a red neckerchief, a bag of seed on its belt
  add('head', 'p', b => { const m = lo ? 24 : 40; b.geo('gsoft', new THREE.LatheGeometry([[.232, .010], [.226, .022], [.150, .036], [.124, .044], [.118, .098], [.098, .128], [.05, .138], [0, .140]].map(p => new THREE.Vector2(...p)), m), 0, .222, -.004, { rx: -.10, c: [.80, .60, .26], ds: 1 }); for (let i = 0; i < 4; i++) b.geo('gsoft', new THREE.TorusGeometry(.150 + i * .024, .0035, 5, m), 0, .222 + .033 - i * .006, -.006, { rx: PI / 2 - .10, c: [.62, .44, .16] }); b.geo('gsoft', new THREE.TorusGeometry(.121, .011, 7, m), 0, .272, -.009, { rx: PI / 2 - .10, c: [.42, .06, .05] }); });
  add('chest', 'p', b => { const R9 = [.46, .07, .05]; rod(b, 'gsoft', Array.from({ length: 17 }, (_, i) => { const a = i / 16 * TAU; return on(.372 - .014 * Math.cos(a), a, w, d, .010); }), .017, { n: 32, k: 7, c: R9 }); const z = zAt(.335) + .022; b.geo('gsoft', new THREE.SphereGeometry(.020, 10, 8), 0, .350, z - .004, { c: R9 }); for (const s of [-1, 1]) b.geo('gsoft', new THREE.ConeGeometry(.024, .070, 5), s * .020, .312, z + .004, { rz: PI - s * .42, rx: .16, s: [1, 1, .35], c: R9 }); });
  add('hips', 'p', b => { W2(b, 'gsoft', .075, .15, .17, .205 * w, -.045, .02, { r: .018, c: [.40, .30, .17] }); W2(b, 'gsoft', .080, .07, .178, .207 * w, .008, .02, { r: .014, c: [.30, .21, .12] }); b.geo('gplate', new THREE.SphereGeometry(.010, 8, 6), .250 * w, -.012, .02, { c: T }); });
};
MOREX.scullion = (add, { w, d, lo, apron }) => {
  add('hips', 'p', b => { apron(b, .165, .50, .152 * d, [.86, .84, .78], lo); const x = -.185 * w; for (const [y, h, z] of [[-.10, .22, .03], [-.075, .17, .055]]) W2(b, 'gsoft', .012, h, .085, x - (z > .04 ? .010 : 0), y, z, { r: .004, c: z > .04 ? [.62, .12, .10] : [.88, .87, .82] }); });
  add('chest', 'p', b => { const q = new THREE.PlaneGeometry(1, 1, 8, 6), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const y = lerp(-.045, .128, p.getY(i) + .5), k = on(Math.max(-.03, y), p.getX(i) * lerp(1.5, .95, p.getY(i) + .5), w, d, .009 + .012 * Math.abs(p.getX(i) * 2) ** 2); p.setXYZ(i, k[0], y, k[2]); } q.computeVertexNormals(); b.geo('gsoft', q, 0, 0, 0, { c: [.86, .84, .78], ds: 1 }); for (const s of [-1, 1]) rod(b, 'gsoft', [on(.126, s * .46, w, d, .009), on(.23, s * .62, w, d, .009), on(.32, s * .70, w, d, .009), on(.385, s * 1.0, w, d, .010)], .008, { n: 14, k: 6, c: [.86, .84, .78] }); });
  // a white cap
  add('head', 'p', b => { b.geo('gsoft', new THREE.LatheGeometry([[.090, 0], [.094, .035], [.128, .060], [.132, .088], [.095, .112], [0, .120]].map(p => new THREE.Vector2(...p)), 26), 0, .205, -.012, { rx: -.10, c: [.90, .89, .85], ds: 1 }); });
};
Object.assign(GEMK, { brewer: 'tourmaline', farmer: 'peridot', scullion: 'moonstone' });
Object.assign(NAMES, { brewer: ['Bung', 'Barley', 'Froth', 'Ladle'], farmer: ['Turnip', 'Scarecrow', 'Clover', 'Furrow'], scullion: ['Suds', 'Sponge', 'Copperpot', 'Dishcloth'] });
Object.assign(GO.KIND.brewer, { if9: () => B.big() }); Object.assign(GO.KIND.farmer, { if9: () => F$foodhands.big() }); Object.assign(GO.KIND.scullion, { if9: () => prem9('inn') });
for (const k of ['brewer', 'farmer']) if (!GO.IMP.eye.k.includes(k)) GO.IMP.eye.k.push(k);
words(GO.KIND);

function bind() { Book.extra.crew = use; }
return { bind };
})();
const Hand9 = $foodhands;
// ---- foodlinks.js
const $foodlinks = (() => {
// Where cooking touches the rest of the game: the stove in the workshop, the windows that open there, and what the food does for you every day. Only game.js brings this in.





   
   




      













// ---- foodcamp.js
const $foodcamp = (() => {
// Eating and cooking away from home: at your camp in the mine, at the small fires in the dungeons, and at the campfires in the forest.
// Everything comes out of your basket. A hot meal that you eat sitting down does more for you than one that you eat standing up.












let G = null; const bind = g => { G = g; g.fireside = fireside; };
const K = P.kit, says = (r, q) => `${F$foodlinks.line9(r, q)} It lasts ${F$foodlinks.hoursFor(r, q)} hours.`, mins = s => `${Math.max(1, Math.round(s / 60))} minutes`;

// o: { at: 'camp' | 'fire', n, sub, maud, line, heal: k => (1 = all of it), dig: seconds => }
function fireside(o) {
  F$foodlinks.out9.wild = G.mode === 'forest' ? 1 : 0;
  const st = F$foodlinks.basket(), back = () => fireside(o); const sit = (c, draw) => {
    const D = DISH[c.r], q = c.q * F$foodlinks.dfresh(c), meal = D.t === 'meal'; F$foodlinks.lose(st, c); F$foodlinks.eat(c.r, q); if (c.r === 'odd') F$foodlinks.oddly(); const t = Math.round((meal ? 600 + 600 * q : 240) / 60) * 60; o.heal?.(meal ? 1 : .35); o.dig?.(t); changed('kit'); sfx('set');
    toast([o.dig ? `You dig a fifth faster for ${mins(t)}` : '', o.heal ? meal ? 'you feel as good as new' : 'you feel a bit better' : ''].filter(Boolean).join(', and ').replace(/^./, x => x.toUpperCase()) + '.', 'good', 4500); draw();
  };
  P.sheet(o.n, o.sub, draw => {
    const L = st.c.slice().sort((a, b) => (DISH[b.r].t === 'meal') - (DISH[a.r].t === 'meal') || b.q - a.q), a = F$foodlinks.active(), raw = Object.keys(st.l).some(k => st.l[k].n >= 1);
    return [o.line ? el('p', '', `“${o.line()}”`) : null, a.length ? el('p', 'note', `You’ve had: ${F$foodlinks.list(a.map(f => F$foodlinks.fxName(f).replace(/^./, x => x.toLowerCase())))}.`) : null, ...(o.extra?.(draw) || []),
      P.h4('In your basket'), L.length ? P.grid(...L.map(c => K.cell(F$foodlinks.dpic(c.r), F$foodlinks.nameOf(c), Kt.GRADE(c.q * F$foodlinks.dfresh(c)), `${c.n} ${c.n > 1 ? 'portions' : 'portion'}`, () => ask(c)))) : P.empty(raw ? 'Nothing that’s cooked. But you’ve got something with you that you could put over the fire.' : 'There’s nothing in it. Pack something in your kitchen before you leave, or something to cook down here.'),
      el('div', 'acts', btn('Cook something', () => Kt.kitchen({ at: o.at, then: back }), { pri: raw && !L.length, off: !raw }), btn('Get up', () => close()))];
    function ask(c) { P.sheet(F$foodlinks.nameOf(c), says(c.r, c.q * F$foodlinks.dfresh(c)), () => el('div', 'acts', btn(DISH[c.r].t === 'drink' ? 'Drink it' : 'Eat it', () => sit(c, back), { pri: 1, key: 'E', code: 'KeyE' }), btn('Back', back)), { size: 'small' }); }
  }, { size: 'mid' });
}

// ---------- the camp in the mine ----------
const HOT = ['Mind, the plate’s hot.', 'Sit down before you eat that.', 'I’ve put a bit more salt in, you’ve been sweating.'];
const SAYS = camp9.says, OWN = { pasty: 'Pasties? Beef, potato, turnip, onion, and a crust that you could drop down a shaft. Crimp it on the side and not on the top, or it isn’t a pasty.', seedcake: 'That’s the seed cake that I count the slices of. There’s nothing to it. But I use nutmeg, and people never guess that.' };
camp9.table = (m, n) => {
  const d = Still.dm(), F9 = m.beasts?.F, heal = k => { if (F9) F9.hp = Math.min(F9.max, F9.hp + F9.max * k); }, dig = t => { m.fedT = Math.min(m.t + 1800, Math.max(m.t, m.fedT || 0) + t); };
  const maud = n >= 5, tip = m.pkt && !m.tip ? ` And if you’re going out again: ${m.pktSay || 'one of the lads knocked on a wall this morning, and it sounded hollow. I made a cross on your map.'}` : ''; if (m.pkt && maud) m.tip = 1;
  const says9 = maud ? SAYS[(S.day * 3 + (m.o.level || 0)) % SAYS.length] + tip : ''; if (maud) speak('Maud Tolley', says9);
  fireside({ at: 'camp', n: maud ? 'Maud Tolley' : n >= 3 ? 'The stove at your camp' : 'The fire at your camp', sub: maud ? 'She cooks whatever you’ve brought with you' : n >= 3 ? 'Soup, stew, or something out of the pan' : 'You can fry something here, or hold it over the fire', line: maud ? () => says9 : null, heal, dig,
    extra: draw => {
      if (!maud) return []; const st = F$foodlinks.basket(), had = d.meal === S.day, L = [...new Set([...F$foodlinks.known(), 'pasty', 'seedcake'])].filter(r => F$foodlinks.can(r, st) && DISH[r].t !== 'drink').slice(0, 12), new9 = Object.keys(OWN).find(r => !F$foodlinks.knows(r));
      return [P.rows(P.row('Barley and bacon', had ? 'You’ve had yours today. The rest of the pot is for the others.' : 'Maud always has a pot of it on the stove. It’s hot, and there’s plenty.', null, had ? null : btn('Have some', () => { d.meal = S.day; heal(1); dig(600); F$foodlinks.eat('beans', .45); changed('kit'); sfx('leaf'); toast('You dig a fifth faster for ten minutes, and you feel as good as new.', 'good', 5000); draw(); }, { pri: 1 })), ...L.map(r => P.row(DISH[r].n, `She can make it from what’s in your basket. ${says(r, .7)}`, null, btn('Ask her to cook it', () => { const g = Kt.used(st, F$foodlinks.needs(r, st, 1)), q = clamp(.78 * (.6 + .42 * g)); F$foodlinks.made(st, r, q, F$foodlinks.portions(r)); G.clock?.(.3); sfx('steam', .4); speak('Maud Tolley', HOT[S.day % 3]); toast(`${DISH[r].n}, ${F$foodlinks.portions(r)} portions. “${HOT[S.day % 3]}”`, 'good', 5000); changed('larder'); draw(); }))), new9 ? P.row('Ask her for a recipe', new9 === 'pasty' ? 'Everybody in the mine eats her pasties.' : 'There’s a tin of seed cake on the shelf.', null, btn('Ask', () => (speak('Maud Tolley', OWN[new9]), P.note)('Maud Tolley', [`“${OWN[new9]}”`], () => { F$foodlinks.learn(new9, 'From Maud Tolley.'); G.save?.(); camp9.table(m, n); }, 'Write it down'))) : null)];
    } });
};
return { bind, fireside };
})();
const Fc = $foodcamp;
// ---- foodinns.js
const $foodinns = (() => {
// What you can eat at the Drowned Lantern, the Copper Kettle and the Dry Boot. If you like something, you can try to work out what is in it.











let G = null; const bind = g => { G = g; g.eatOut = eatOut; g.homeMeal = homeMeal; };
const VL = () => S.vl || {};
// all: on the menu every day. more: some of these. m: how many there are in all. q: how well they cook
const OUT9 = {
  lantern: { n: 'The Drowned Lantern', who: 'roz', sub: 'Roz writes the menu on the board in the afternoon', all: ['onionsoup', 'beans'], more: ['fishstew', 'harbourpie', 'eelmust', 'lambrose', 'oysterice', 'honeypud', 'dresscrab', 'mussels', 'duckcherry'], m: 7, q: () => lvOf('roz') > 1 ? .88 : .76, k: () => lvOf('roz') > 0 ? .5 : 1, say: ['Roz puts it down in front of you, and a piece of bread next to it.', 'You eat by the window, and look at the boats.', 'Somebody at the next table sees what you’ve got, and orders the same.'] },
  kettle: { n: 'The Copper Kettle', who: 'mina', sub: 'Everything that goes well with a cup of tea', all: ['scones', 'hotchoc'], more: ['seedcake', 'cinnabun', 'applepie', 'cheesetoast', 'lemontart', 'hipsyrup', 'salad'], m: 6, q: () => lvOf('mina') > 1 ? .82 : .72, k: () => lvOf('mina') > 2 ? .75 : 1, say: ['Mina brings it on the blue plate. She only does that for people she likes.', 'You sit by the fire for a while.', 'You’re still picking up crumbs with your finger when the plate’s already gone.'] },
  boot: { n: 'The Dry Boot', who: 'anders', sub: 'Anders Kell cooks what the forest and the cellar have to offer', all: ['peasoup', 'jacket'], more: ['beans', 'pasty', 'bangers', 'cornfire', 'latkes', 'potgratin'], m: 5, q: () => .58, k: () => VL().pr?.roof || VL().done?.roof ? 0 : .8, say: ['Careful, it’s hot. And there’s something swimming in it, but that’s supposed to be there.', 'Anders sits down with you for a minute, and gets up again because something’s boiling over.', 'The goose walks past and looks at your plate.'] },
};
const today = k => { const o = OUT9[k], r = RNG(S.day * 77 + k.length * 131 + 5), P = o.more.slice(), L = o.all.slice(); while (L.length < o.m && P.length) L.push(P.splice(Math.floor(r() * P.length), 1)[0]); return L; };
function eatOut(k, back, more) {
  const o = OUT9[k], q = o.q(), kk = more?.k ?? o.k(); if (!outNow(o.who)) return toast('The kitchen’s closed.', '', 3500);
  Kt.menu({ n: o.n, sub: o.sub, L: today(k), q, k: 1, here: r => S.tw?.inn?.free && k === 'lantern' ? 0 : Math.round(Kt.menuPrice(r) * kk), onClose: null, more: back ? [{ label: 'Back', fn: back }] : [], after: (r, p) => {
    warm$foodlinks(o.who, 1); if (o.who === 'roz') G.needs?.('inn'); if (k === 'lantern' && S.tw?.inn?.free && !p) S.tw.inn.free = 0; G.clock?.(DISH[r].t === 'meal' ? .5 : .25); if (r === 'oysterice' && Math.random() < .05) { (S.rg ||= {}).pearl = (S.rg.pearl || 0) + 1; toast('You bit on something hard. There was a pearl in it!', 'good', 8000); } else toast(o.say[(S.day + (F$foodlinks.ck().eaten || 0)) % o.say.length], '', 5000);
    if (k === 'boot' && DISH[r].t === 'meal' && S.vl) { S.vl.sup = S.day; warm$foodlinks('hanne', 1); } G.save?.();
  } });
}
food9.supper = back => eatOut('lantern', back); food9.tonight = () => today('lantern').map(r => DISH[r].n);
ASKERS.push(who => who === 'mina' && outNow('mina') ? [{ t: 'What is there to eat?', note: 'It’s different every day', fn: () => eatOut('kettle') }] : []);

// Supper at home, cooked by the person you live with. Its own effect goes in the place of a meal
function homeMeal(n, b, v) { const c = F$foodlinks.ck(); c.fx.meal = { r: 'beans', n, q: .8, x: [[b, v / F$foodlinks.amount(.8)]], e: F$foodlinks.now() + 22 }; changed('wear'); }
void Kt;
return { bind, OUT9, today, eatOut, homeMeal };
})();
const Fi = $foodinns;

// ---------- what is lying around ----------
// on the shore: mussels and crabs at low water, shrimps in the pools, and samphire further up
const LIE = { mussel: [[30, 42.6], [8, 44.4], [-14, 43.2], [39, 41.2]], crab: [[22, 45.6], [-2, 42.8], [44, 45]], shrimp: [[17, 43.4], [-22, 44.6]], samphire: [[-24, 19.5], [14, 18.6], [27, 20.5], [-4, 20.2]] }, NLIE = { mussel: 2, crab: 2, shrimp: 1, samphire: 2 };
const SAYL = { mussel: 'Pull off the mussels', crab: 'Reach for the crab', shrimp: 'Push the net through the pool', samphire: 'Cut the samphire' };
works.lies9 = got => { if (!F$foodlinks.cooks()) return []; const r = RNG(S.day * 53 + 11), L = []; for (const k in LIE) { const P = LIE[k].slice(); for (let i = 0; i < NLIE[k]; i++) { const [x, z] = P.splice(Math.floor(r() * P.length), 1)[0], q = { id: 'e' + k + i, k, x: x + (r() - .5) * 2, z: z + (r() - .5) * .8, n: { mussel: 4 + Math.floor(r() * 4), crab: 1, shrimp: 3 + Math.floor(r() * 3), samphire: 2 + Math.floor(r() * 2) }[k] }; if (!got.includes(q.id)) L.push(q); } } return L; };
works.say9 = q => SAYL[q.k];
works.lie9 = (b, q) => {
  if (!SAYL[q.k]) return false; const r = RNG(q.x * 31 + 7), T = Math.PI * 2;
  if (q.k === 'mussel') { b.geo('rock', new THREE$foodlinks.DodecahedronGeometry(.3, 2), 0, .05, 0, { s: [1.25, .62, 1], c: [.34, .34, .36] }); for (let i = 0; i < 16; i++) { const a = r() * T, d = .1 + r() * .22; food(b, 'mussel', Math.cos(a) * d * 1.2, .235 - d * d * 1.1, Math.sin(a) * d, 1.15, r() * T, { rx: (r() - .5) * .8, rz: (r() - .5) * .8, n: 1, c: [.62, .55, .5] }); } }
  else if (q.k === 'crab') { b.geo('rock', new THREE$foodlinks.DodecahedronGeometry(.16, 1), -.26, .03, .1, { s: [1.3, .7, 1], c: [.42, .41, .4] }); b.geo('rock', new THREE$foodlinks.DodecahedronGeometry(.1, 1), .24, .02, -.16, { s: [1.2, .7, 1], c: [.5, .48, .45] }); food(b, 'crab', 0, .01, 0, 1.5, r() * T, { c: [.30, .40, .60] }); }
  else if (q.k === 'shrimp') { Room.rod(b, 'oak', [[-.55, .03, 0], [.5, .06, .06]], .014, { n: 1 }); Room.rod(b, 'oak', [[.5, .06, -.26], [.5, .06, .36]], .012, { n: 1 }); Room.rod(b, 'oak', [[.5, .06, -.26], [.78, .04, -.1], [.82, .04, .05], [.78, .04, .2], [.5, .06, .36]], .008, { n: 14 }); for (let i = 0; i < 5; i++) food(b, 'shrimp', .6 + r() * .14, .03, -.08 + r() * .26, 1.1, r() * T, { n: 1 }); }
  else for (let i = 0; i < 7; i++) { const a = r() * T, d = r() * .3; food(b, 'samphire', Math.cos(a) * d, .01, Math.sin(a) * d, 1.3 + r() * .5, r() * T); }
  return true;
};
works.take9 = q => { if (!SAYL[q.k]) return false; F$foodlinks.pocket(q.k, q.n, q.k === 'samphire' ? .85 : .95); gain$foodlinks(XP$foodlinks.find('case9', 1) * .6); sfx({ mussel: 'crack', crab: 'splash', shrimp: 'splash', samphire: 'snip' }[q.k], .7); changed('larder'); toast({ mussel: `${F$foodlinks.many('mussel', q.n)}. The ones that shut when you tap them are alive, and those are the ones you want.`, crab: 'A crab, taken from behind. It waves its claws at you all the way back.', shrimp: `${F$foodlinks.many('shrimp', q.n)}, and a lot of seaweed.`, samphire: `${F$foodlinks.many('samphire', q.n)}. You try a bit straight away. It’s salty and crisp.` }[q.k].replace(/^./, c => c.toUpperCase()), 'good', 4500); return true; };
// underground: pale caps between the glowing ones, and salt in the rock
const moss = n => { if (!F$foodlinks.cooks() || Math.random() > n * .14) return; const k = 1 + (Math.random() < .35 ? 1 : 0); F$foodlinks.pocket('palecap', k, .85); toast(k > 1 ? 'Two pale caps were growing between them. They’re good in a pan.' : 'A pale cap was growing between them. It’s good in a pan.', 'good', 3600); changed('larder'); };
const rock = () => { if (!F$foodlinks.cooks() || Math.random() > .16) return; F$foodlinks.pocket('salt', 3, 1); toast('There’s a white vein in the rock. You break off a piece of salt.', 'good', 3600); changed('larder'); };
// pages out of old cookbooks, in everything that has a lid
const PG = { cache: .14, vault: .3, coffer: .2, box: .09, iron: .12, camp: .25 }, PT = ['It was lying in there between the coins, folded very small.', 'Somebody had used the page to wrap up a ring.', 'The paper is greasy, and there’s a fingerprint on it.', 'Somebody has crossed out “salt” and written it in again.'];
const lid = k => { if (!PG[k] || !F$foodlinks.cooks() || Math.random() > PG[k] * (S.ck.pg === S.day ? .3 : 1)) return; S.ck.pg = S.day; setTimeout(() => F$foodlinks.page(PT[Math.floor(Math.random() * PT.length)]), 1400); };
{ const f0 = XP$foodlinks.find; XP$foodlinks.find = (k, l) => { lid(k); return f0(k, l); }; }

Object.assign(Town.WHOSE, { grocer: 'alban' }); for (const k of ['myinn', 'myinnup', 'myinncellar']) Town.annex[k] = { arrive() { }, use() { } }; Town.annex.grocer = { arrive: () => { }, use: id => { if (id === 'grocer' || id === 'butcher') Kt.shop(id); }, bye: 'Alban Grice turns the sign on the door round and holds it open for you.' };
let G = null; const bind = g => { G = g; F$foodlinks.bind(g); Kt.bind(g); Ff.bind(g); Fc.bind(g); Fi.bind(g); Ch.G9.sit = m => Fc.fireside({ at: 'fire', n: 'By the fire', sub: 'It’s small, but it’s hot enough for a pan', heal: k => m.beasts?.F.heal(m.beasts.F.max * k) }); sheetMore.push(() => Kt.eaten()); g.kitchen = Kt.kitchen; g.basket = Kt.basketSheet; g.lid9 = lid; Bk$foodlinks.bind(g); Lf.favs(Object.fromEntries(Object.entries(Ff.FAV).map(([k, f]) => [k, [f[0]].flat()]))); Kt.PLACE.inn.of = T9.store; Kt.PLACE.inn.nm = () => T9.big() ? 0 : T9.name(); Kt.PLACE.inn.many = T9.BATCH; T9.hooks.price = k => { for (const w in F$foodlinks.SELLS) { const q = F$foodlinks.counter(w).find(q => q.k === k); if (q) return F$foodlinks.cost(q, 1); } return 0; }; };
// what you do inside the inn, upstairs and in its cellar
const room = (id, m) => { const d = m.def.id; if (d === 'myinn') { if (id === 'out') G.toCity('myinn'); else Bk$foodlinks.use(id); return true; } if (d === 'myinnup') { Up.use(id); return true; } if (d === 'myinncellar') { Up.useCellar(id); return true; } return false; };
const use = id => { if (id === 'stove') Kt.kitchen({ at: 'home' }); else if (id === 'larder') Kt.kitchen({ at: 'home', tab: 'larder' }); else return false; return true; };
const AT = { market: 'posy', harbour: 'kester', bakery: 'dorcas' };
const city = id => { if (id === 'nx:inn') { Bk$foodlinks.doorUse(); return true; } if (!id.startsWith('food:')) return false; const w = id.slice(5), k = AT[w]; if (!outNow(k)) toast(`${KEEPS[k]} is closed until ${opensAt(k)}.`); else Kt.shop(w); return true; };
const tick = dt => { F$foodlinks.tick(dt); T9.tick(); };
const morning = L => { const c = F$foodlinks.ck(); let old = []; for (const k of Object.keys(c.l)) if (F$foodlinks.freshOf(c, k) <= .36 && S.day - c.l[k].d > F$foodlinks.keeps(k, c) * 4) { old.push(k); c.scraps = (c.scraps || 0) + Math.ceil(c.l[k].n); delete c.l[k]; } if (old.length) L.push([`You have thrown away what nobody can cook with any more: ${F$foodlinks.list(old.slice(0, 4).map(k => F$foodlinks.many(k, 2).replace(/^2 /, '')))}.`, 0]); changed('larder'); if (going$foodlinks() && !S.own.stove && !S.inn?.own && !S.seen.stove9 && S.day >= 3) { S.seen.stove9 = S.day; L.push('There’s a note from Corwin Ashe under the door. “A small iron stove has come in, with two rings and an oven. You live on bread, and the whole lane knows it. You can have it for 260 crowns.”'); } else if (!S.own.inn && !S.seen.inn9 && S.debt <= 0 && (c.n || 0) >= 6) { S.seen.inn9 = S.day; L.push('There’s a letter from Mr Pell at the council. “The old inn on Market Square has been shut for six years. The council would like to sell it to somebody who can cook, and I’m told that you can. The notice is on the door.”'); } const N = []; T9.morning(N); for (const t of N) L.push([t, 0]); };
void G;
return { moss, rock, lid, bind, room, use, city, tick, morning };
})();
const Food9 = $foodlinks;
// ---- herdbook.js
const $herdbook = (() => {
// The pages of the animals: who lives in a house, what one of them is like, who is for sale, the feed, and the dairy, the smokehouse and the mill. And what happens when you go up to them.
// The rules are in livestock.js, the hand work in herdwork.js.
















let G = null; const K = P.kit, low = k => nameOf(k).toLowerCase(), cap = t => t[0].toUpperCase() + t.slice(1), pct = q => Math.round(q * 100), I = () => G.cur;
const NAME = { hen: 'The henhouse', sty: 'The pigsty', fold: 'The sheepfold', byre: 'The byre', stable: 'The stable' }, NONE = { hen: 'Nobody lives here yet. It smells of new wood.', sty: 'Nobody lives here yet. The mud is already waiting.', fold: 'Nobody lives here yet.', byre: 'Nobody lives here yet. It’s very quiet for a byre.', stable: 'Nobody lives here yet.' };
const pic = (k, b, y = 0) => thumb(`beast:${k}:${b}${y ? ':y' : ''}`, () => { const chick = y && (k === 'hen' || k === 'duck'), B = chick ? new Beast('chick', k, { near: 1 }) : new Beast(k, b, { near: 1, v: .4, young: y, size: y ? .5 : 1 }), g = new THREE.Group(); for (let i = 0; i < 20; i++) B.update(.05, {}); B.o.rotation.y = .9; g.add(B.o); return g; }, { y: .35, k: 1.45 });
const picA = a => pic(a.k, a.b, L.adult(a) ? 0 : 1), meter = (n, v, t, c) => { const f = el('i'); f.style.width = Math.round(Math.max(0, Math.min(1, v)) * 100) + '%'; if (c) f.style.background = c; return P.row(n, t, null, el('div', 'meter fm9', f)); };
const days = d => d < 1 ? 'less than a day' : Math.round(d) === 1 ? 'one day' : `${Math.round(d)} days`, stars = q => '★'.repeat(L.stock(q)) + '☆'.repeat(5 - L.stock(q)), HAS = a => ({ wool: 'Wool', milk: 'Milk', goatmilk: 'Milk', egg: 'Eggs' })[L.KIND[a.k].y];

// ---------- one animal ----------
function animal(a, back) {
  P.sheet(a.n, () => `${L.br(a).n}${L.adult(a) ? '' : `, still a ${L.KIND[a.k].small}`}.`, draw => {
    const k = L.KIND[a.k], q = I().herd?.of(a), r = L.ready(a), M = L.meat(a), i = el('input', 'txt wide'); i.value = a.n; i.maxLength = 16; i.addEventListener('keydown', e => e.stopPropagation()); i.addEventListener('change', () => { a.n = i.value.trim() || a.n; changed('farm'); });
    return P.split(el('div', '', el('div', 'bigpic', picA(a)), el('p', 'note', L.br(a).d)), el('div', 'gside', P.rows(meter('Mood', a.m, L.moodWord(a.m), '#d9a14a'), k.y && L.br(a).amt !== 0 && L.adult(a) ? meter(HAS(a), Math.min(1, a.g / (k.cap || 1)), r ? 'Ready' : `Ready in ${days((k.at - a.g) * k.per / 24)}`, '#cfc7ac') : null, !L.adult(a) ? meter('Growing', a.a / k.grow, `Grown in ${days(k.grow - a.a)}`, '#8fb35a') : a.k === 'pig' && a.a < k.full ? meter('Weight', a.a / k.full, 'Still putting on weight', '#c98f7a') : null, P.row('Stock', 'How good the family is. The young ones get it from both parents.', stars(a.q), null), P.row('Name', null, null, i)),
      el('div', 'acts', r && k.y !== 'egg' && q ? btn(k.y === 'wool' ? 'Shear' : 'Milk', () => { close(true); W$herdbook.work(I(), k.y === 'wool' ? 'shear' : 'milk', { a }); }, { pri: 1 }) : null, q && !q.in ? btn(['hen', 'duck', 'pig'].includes(a.k) ? 'Say hello' : 'Brush', () => { close(true); W$herdbook.work(I(), 'brush', { a }); }, { pri: !r || k.y === 'egg' }) : null, btn(a.s ? 'It stays with you' : 'Mark: stays with me', () => { a.s = a.s ? 0 : 1; if (!a.s) delete a.s; changed('farm'); draw(); })),
      a.s ? el('p', 'note', 'It stays with you, whatever happens. Nobody can sell it by mistake.') : P.rows(P.row('Sell it', 'Gudrun finds it a good place.', crowns(L.back(a)), btn('Sell', () => sure(`Sell ${a.n}?`, `Gudrun takes ${a.n} along for ${crowns(L.back(a))}.`, 'Sell', () => { const c = L.sell(a); sfx('coins'); toast(`${crowns(c)} for ${a.n}.`, 'good'); back?.(); }))), M ? P.row('To the butcher', `The butcher in town takes it away. Tomorrow you get back ${M.map(([m, n]) => `${n} ${ING[m].n[n === 1 ? 0 : 1]}`).join(', ')}.`, null, btn('Send it', () => sure(`Take ${a.n} to the butcher?`, `The butcher comes with his cart and takes ${a.n} to town. This can’t be undone.`, 'Yes, take it', () => { L.butcher(a); toast(`The cart goes off down the road with ${a.n}.`); back?.(); }), { cls: 'bad' })) : null)));
  }, { size: 'wide', onClose: null });
}
function sure(t, line, yes, fn) { P.sheet(t, '', () => [el('p', 'note', line), el('div', 'acts', btn(yes, () => { close(true); fn(); }), btn('No, leave it', () => close(true), { pri: 1 }))], { size: 'small' }); }

// ---------- a house and who lives in it ----------
function house(u) {
  const ks = L.HOUSE9[u], bird = u === 'hen', t = u === 'hen' || u === 'sty' ? 'grain' : 'feed'; P.sheet(NAME[u], () => `${L.house(u).length} of ${L.space(u)}.`, draw => {
    const f = L.fs(), A = L.house(u), sick = f.fd < L.need() * .3, y = ks.filter(k => L.list(k).filter(L.adult).length > 1), canF = L.rack() - f.fd > .4;
    const g = A.length ? P.grid(...A.map(a => K.cell(picA(a), a.n, L.ready(a) && L.KIND[a.k].y !== 'egg' ? 'ready' : L.adult(a) ? L.moodWord(a.m).split(' ')[0] === 'Very' ? 'very happy' : '' : L.KIND[a.k].small, a.s ? '♥' : null, () => animal(a, () => house(u))))) : P.empty(NONE[u]);
    return P.split(el('div', '', g, el('div', 'acts', btn(L.left(u) > 0 ? 'Who is for sale' : 'It’s full', () => market(u), { pri: !A.length, off: L.left(u) < 1 }))), el('div', 'gside', P.rows(meter('Feed', f.fd / L.rack(), !L.list().length ? 'Nobody to feed yet' : sick ? 'Nearly nothing left' : `Enough for ${days(f.fd / Math.max(.01, L.need()))}`, '#c8a24a'), meter('Straw', 1 - f.mu / 16, f.mu > 8 ? 'It has to be mucked out' : f.mu > 3 ? 'It could do with it' : 'Clean', '#9a7b42')),
      el('div', 'acts', A.length || L.list().length ? btn('Feed them', () => { if (!L.canFill()) return feed(); close(true); W$herdbook.work(I(), t === 'feed' && !I().racks?.length ? 'grain' : t); }, { pri: sick, off: !canF }) : null, f.mu >= 3 && ['byre', 'stable', 'fold'].some(k => F$herdbook.lv(k)) ? btn('Muck out', () => { close(true); I().fmu = f.mu; W$herdbook.work(I(), 'muck'); }) : f.mu >= 2 && bird ? btn('Clean straw', () => { const n = L.muck(.8); toast(n ? `${n} barrows of dung for the fields.` : 'Clean straw for everybody.', 'good'); draw(); }) : null, btn('What they eat', () => feed(() => house(u)))),
      ...y.map(k => P.row(YOUNG[k], f.br[k] ? L.left(u) < 1 ? 'There’s no room for more at the moment.' : (k === 'hen' || k === 'duck') && !L.list(k).some(a => L.br(a).cock) ? `Not without a ${k === 'hen' ? 'cock' : 'drake'}.` : `The next ones in about ${days(Math.max(.4, L.KIND[k].in - (f.yg[k] || 0)))}, if they’re in a good mood.` : 'If you let them, there will be young ones every few days, as long as there’s room.', null, btn(f.br[k] ? 'Better not' : 'Let them', () => { if (f.br[k]) delete f.br[k]; else f.br[k] = 1; changed('farm'); draw(); }))), u === 'stable' && L.horse() ? el('p', 'note', 'Your horse takes your goods to the market itself, and people pay a bit more for them. With a harness it also pulls the plough.') : null));
  }, { size: 'wide' });
}
const YOUNG = { hen: 'Chicks', duck: 'Ducklings', pig: 'Piglets', sheep: 'Lambs', goat: 'Kids', cow: 'Calves', horse: 'Foals' };
// ---------- who is for sale today ----------
function market(u) {
  let cur = null; P.sheet('Gudrun’s animals', 'She knows everybody who has something to sell, and she brings them up the road herself. Others come tomorrow.', draw => {
    const O = L.offers().filter(o => L.KIND[o.k].up === u); if (!O.includes(cur)) cur = null; if (!O.length) return [P.empty('Nobody is for sale today. Come back tomorrow.')]; const g = P.grid(...O.map(o => K.cell(pic(o.k, o.b, o.a < L.KIND[o.k].grow ? 1 : 0), L.BREED[o.k][o.b].n, o.a < L.KIND[o.k].grow ? L.KIND[o.k].small : 'grown', L.price(o.k, o.q, o.a), () => { cur = o; draw(); }, o === cur ? 'on' : '')));
    if (!cur) return P.split(g, el('div', 'gside', P.empty('Choose one on the left.'), el('p', 'note', `There’s room for ${L.left(u)} more.`))); const k = L.KIND[cur.k], B = L.BREED[cur.k][cur.b], c = L.price(cur.k, cur.q, cur.a), y = cur.a < k.grow, eats = k.eat * (B.eat || 1);
    return P.split(g, el('div', 'gside', el('div', 'bigpic', pic(cur.k, cur.b, y ? 1 : 0)), P.h4(B.n), el('p', 'note', B.d), P.rows(P.row('Age', null, y ? `Grown in ${days(k.grow - cur.a)}` : 'Grown', null), P.row('Stock', 'How good the family is.', stars(cur.q), null), k.y && B.amt !== 0 ? P.row('What it gives', `Up to ${Math.round(k.amt * (B.amt || 1) * 1.1)} ${low(k.y)} every ${k.per > 48 ? days(k.per / 24) : 'day'}.`, null, null) : null, P.row('Eats', eats < .5 ? 'Next to nothing.' : `About ${Math.round(eats * 10)} armfuls of hay a day.`, null, null)), el('div', 'acts', btn(`Buy (${crowns(c)})`, () => { const a = L.buy(cur); if (!a) return toast('That isn’t possible right now.', 'bad'); sfx('coins'); toast(`${a.n} has moved in.`, 'good'); cur = null; draw(); }, { pri: 1, off: S.money < c || L.left(u) < 1 }))));
  }, { size: 'wide' });
}
// ---------- the feed ----------
function feed(back) { P.sheet('What they eat', () => { const f = L.fs(); return L.list().length ? `The racks hold enough for ${days(f.fd / Math.max(.01, L.need()))}.` : 'There’s nobody to feed yet.'; }, draw => { const f = L.fs(), full = L.rack() - f.fd < .4; return [P.rows(...Object.keys(L.FEED).filter(k => F$herdbook.count(k) || f.fk[k]).map(k => P.row(nameOf(k), `${fmt(F$herdbook.count(k))} in the barn.${S.fm.keep[k] ? ' You’re keeping it back.' : ''}`, null, btn(f.fk[k] ? 'They get it' : 'Not for them', () => { if (f.fk[k]) delete f.fk[k]; else f.fk[k] = 1; changed('farm'); draw(); }, { cls: f.fk[k] ? 'on' : '' })))), el('p', 'note', `Hay is the cheapest. You can sow it on your fields like anything else.${F$herdbook.lv('silo') ? ' The silo fills the racks by itself from what they’re allowed to have.' : ''}`), el('div', 'acts', btn(`Have a load of feed brought (${crowns(L.sackCost())})`, () => { if (!L.sack()) return toast('You don’t have enough money.', 'bad'); sfx('coins'); racks(I()); toast('The racks are full.', 'good'); draw(); }, { off: full || !L.list().length || S.money < L.sackCost() }), back ? btn('Back', back) : null)]; }, { size: 'mid' }); }

// ---------- the dairy ----------
function dairy() {
  let k = null; P.sheet('The dairy', () => `${L.fs().ch9.length} of ${L.shelves()} shelves are full.`, draw => {
    const f = L.fs(), can = m => (L.MAKE[m].l || 1) <= F$herdbook.lv('dairy'), O = Object.keys(L.MAKE).filter(can), M = k && L.MAKE[k], n = M ? Math.min(L.batch(), F$herdbook.count(M.from)) : 0, noS = M && M.d && f.ch9.length >= L.shelves(), h = M && FW.heart(M.how);
    const ripe = f.ch9.filter(L.ripe9), left = el('div', '', P.grid(...O.map(m => K.cell(FD.pic(m), nameOf(m), `${fmt(F$herdbook.count(L.MAKE[m].from))} ${low(L.MAKE[m].from)}`, null, () => { k = m; draw(); }, m === k ? 'on' : ''))), f.ch9.length ? P.h4('On the shelves') : null, f.ch9.length ? P.rows(...f.ch9.map(c => { const t = (F$herdbook.now() - c.t) / 24, r = L.ripe9(c), best = t > L.MAKE[c.k].d + 4; return P.row(`${c.n} ${low(c.k)}`, r ? best ? 'It won’t get any better than this.' : 'Ripe. It still gets a bit better every day.' : `Ripe in ${days(L.MAKE[c.k].d - t)}.`, cap(FW.grade(L.qNow(c))), r ? btn('To the barn', () => { const m = L.fetch9(c); toast(m ? `${m} ${low(c.k)} in the barn.` : 'The barn is full.', m ? 'good' : 'bad'); cheeses(I()); draw(); }) : null); })) : null, ripe.length > 1 ? el('div', 'acts', btn('All the ripe ones', () => { let s = 0; for (const c of [...ripe]) s += L.fetch9(c); toast(`${s} cheeses in the barn.`, 'good'); cheeses(I()); draw(); })) : null);
    if (!M) return P.split(left, el('div', 'gside', P.empty('Choose what you’d like to make.'))); const out = Math.round(n / 10 * M.out);
    return P.split(left, el('div', 'gside', el('div', 'bigpic', FD.pic(k)), P.h4(nameOf(k)), el('p', 'note', M.t), n >= 10 ? P.rows(P.row(`${fmt(n)} ${low(M.from)}`, 'That’s what goes in at once.', `${fmt(out)} ${low(k)}`, null)) : el('p', 'warn', `There isn’t enough ${M.from === 'milk' ? 'milk' : 'goat’s milk'} in the barn.`), noS ? el('p', 'warn', 'All the shelves are full. Something has to ripen first.') : null, el('div', 'acts', btn(M.how === 'churn' ? 'To the churn' : 'To the vat', () => { close(true); W$herdbook.work(I(), M.how, { k, n }); }, { pri: 1, off: n < 10 || noS, key: 'E', code: 'KeyE' }), h ? btn(`By heart (${pct(h)})`, () => { const r = L.make9(k, n, h); if (r) { sfx('good', .5); toast(r.wait ? `${r.n} ${low(k)} on the shelf.` : `${r.n} ${low(k)} in the barn, ${FW.grade(r.q)}.`, 'good'); cheeses(I()); W$herdbook.hooks.clock?.(.15); } draw(); }, { off: n < 10 || noS }) : null)));
  }, { size: 'wide' });
}
// ---------- the smokehouse ----------
function smoke() { P.sheet('The smokehouse', () => `${L.fs().sm.length} of 3 rails are full.`, draw => { const f = L.fs(), n = Math.min(160, F$herdbook.count('pork')); return [f.sm.length ? P.rows(...f.sm.map(c => { const r = L.smoked(c); return P.row(`${c.n} ${low(c.k)}`, r ? 'Done. It smells wonderful.' : `Done in ${days(L.SMOKE[c.k].d - (F$herdbook.now() - c.t) / 24)}.`, cap(FW.grade(c.q)), r ? btn('Take it down', () => { const m = L.unhook(c); toast(m ? `${m} ${low(c.k)} in the barn.` : 'The barn is full.', m ? 'good' : 'bad'); draw(); }, { pri: 1 }) : null); })) : P.empty('Nothing hangs in the smoke.'), P.h4('Hang something up'), n < 10 ? el('p', 'note', 'You need pork for it. The butcher sends it back when you give him a pig.') : P.rows(...Object.keys(L.SMOKE).map(k => P.row(nameOf(k), `${n} pork become ${Math.round(n / 10 * L.SMOKE[k].out)} ${low(k)}. It takes ${k === 'ham' ? 'two days' : 'a day and a half'} over beech wood.`, null, btn('Hang it up', () => { const m = L.smoke(k, n, .85); if (m) { sfx('fire'); toast('The fire is lit, and the door is shut.', 'good'); } draw(); }, { off: f.sm.length > 2 }))))]; }, { size: 'mid' }); }
// ---------- the mill ----------
function mill() { P.sheet('The windmill', 'The stones turn as long as there’s wind, and up here there always is.', draw => { const C = Object.keys(L.GRIST).filter(k => F$herdbook.count(k) >= 10), h = FW.heart('mill'); return C.length ? [P.rows(...C.map(k => { const n = Math.min(1200, F$herdbook.count(k)); return P.row(nameOf(k), `${fmt(n)} go in, ${fmt(Math.round(n * L.GRIST[k]))} cups of flour come out.`, cap(FW.grade(S.fm.st[k].q)), el('div', 'acts', btn('To the stones', () => { close(true); W$herdbook.work(I(), 'mill', { k, n }); }, { pri: 1 }), h ? btn(`By heart (${pct(h)})`, () => { const r = L.grind(k, n, h); if (r) toast(`${r.n} cups of flour, ${FW.grade(r.q)}.`, 'good'); W$herdbook.hooks.clock?.(.15); draw(); }) : null)); })), el('p', 'note', 'The flour goes into the barn. From there you can sell it, or send it to your kitchen.')] : [P.empty('There’s no grain in the barn. Wheat makes the best flour, but rye, corn, oats and barley work too.')]; }, { size: 'mid' }); }

// ---------- what happens when you go up to them ----------
function bind(g) {
  G = g; const U = Book.extra.use; W$herdbook.hooks.clock = h => G.clock(h); W$herdbook.hooks.end = J => { void J; };
  U.an = i => { const a = L.byId(i); if (!a) return; const y = L.KIND[a.k].y; if (L.ready(a) && y !== 'egg') return W$herdbook.work(I(), y === 'wool' ? 'shear' : 'milk', { a }); if (a.pt !== S.day) return W$herdbook.work(I(), 'brush', { a }); animal(a); };
  U.hen = () => L.list().some(a => L.KIND[a.k].y === 'egg' && L.ready(a)) ? W$herdbook.work(I(), 'eggs') : house('hen'); for (const u of ['sty', 'fold', 'byre', 'stable']) U[u] = () => house(u); U.silo = () => feed();
  U.hive = i => { const v = L.fs().hv[i] || 0; if (v >= .5) return W$herdbook.work(I(), 'honey', { i }); P.note('A beehive', [`They fly in and out all day long. The combs are ${v < .15 ? 'still nearly empty' : v < .35 ? 'filling up' : 'almost full enough'}. In about ${days((.5 - v) * 3.5)} there’s something for you again.`]); };
  U.dairy = dairy; U.smoke = smoke; const was = U.mill; void was; U.mill = () => F$herdbook.own() && F$herdbook.lv('mill') ? mill() : P.note('The old mill', ['Two of its sails are missing, and the door is stuck. The millstones are still inside. You can see them through the crack.']);
  Book.extra.need = (k, l) => k === 'plough' && l === 1 && !L.horse() ? 'You need a grown horse for it.' : null; Book.extra.pic = { goatmilk: () => FD.pic('milk'), wool: () => lump('wool', [.82, .77, .66]), down: () => lump('down', [.95, .95, .94]), beeswax: () => lump('beeswax', [.78, .52, .14]) };
  L.hooks.born = N => { const H = G.mode === 'farm' && G.cur?.herd; if (H) for (const a of N) { const u = L.KIND[a.k].up; H.add(a, ...({ hen: [-29.8, 6.5 + Math.random()], sty: [-27 + Math.random() * 2, 20 + Math.random()] }[u] || [-30 - Math.random() * 16, .5 + Math.random()])); } }; L.hooks.gone = a => { if (G.mode === 'farm') G.cur?.herd?.drop(a); };
}
const lump = (k, c) => thumb('farm:' + k, () => { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: new THREE.Color(...c), roughness: k === 'beeswax' ? .45 : 1 }); for (let i = 0; i < (k === 'beeswax' ? 5 : 16); i++) { const q = new THREE.Mesh(W$herdbook.puffGeo(k), m), a = i * 2.4, d = .06 * Math.sqrt(i); q.position.set(Math.cos(a) * d, .03 * Math.max(0, 3 - i / 4), Math.sin(a) * d); q.scale.setScalar(k === 'beeswax' ? .055 : .062); q.rotation.set(i, i * 2, 0); g.add(q); } return g; }, { y: .8, k: 1.2 });
const morning = T => L.morning(T);
void CROP;
return { pic, animal, house, market, feed, dairy, smoke, mill, bind, morning };
})();
const HB = $herdbook;
// ---- streets.js
const $streets = (() => {
// What makes the old streets pleasant to stand in: the round pavement about the fountain, trees with seats, an avenue up Guild Row with the signs of the trades,
// tables outside the tea house and the tavern, a row of planes on the quay, and lanterns across the lanes.
// It goes into the town's own builder, so it is drawn together with the houses, and it has random numbers of its own, so nothing that stood there before moves.





  
 

const E = PI / 2, W = -PI / 2, mul = (c, k) => c.map(v => v * k), CR = [.86, .8, .68], UP = Array(4).fill([0, 1, 0]), T = m => (MATS[m] || mat(m)).userData.T || 1;
const flat = (b, m, P, c) => { const t = T(m); b.smooth(m, P, UP, P.map(p => [p[0] / t, -p[2] / t]), { c }); }; // four corners, the southern ones first or anticlockwise from above

// ---------- pieces ----------
// a ring of paving, from radius a to radius e
function ringOf(b, m, cx, cz, y, a, e, n, c, f = () => 1) { for (let i = 0; i < n; i++) { const u = i / n * TAU, v = (i + 1) / n * TAU, p = (q, r) => [cx + Math.cos(q) * r, y, cz + Math.sin(q) * r]; flat(b, m, [p(v, e), p(u, e), p(u, a), p(v, a)], mul(c, f(i))); } }
// a tree in a round kerb with a bench all the way round. o.bare: only the kerb
function treeSeat(b, x, y, z, s, k, r, o = {}) {
  b.at(x, y, z); const lo = LO(), n = lo ? 14 : 26, R = o.R || 1.0; townTrees.push([x, z, s, k, y]); b.cyl('dress', 0, 0, 0, R + .1, R + .06, .34, n, { c: CR, nocap: 1 }); b.cyl('dress', 0, .33, 0, R + .07, R + .07, .012, n, { c: mul(CR, 1.04) }); b.cyl('soil', 0, .3, 0, R - .06, R - .06, .05, n, { c: [.6, .5, .4] });
  if (!o.bare) for (let i = 0; i < 10; i++) inside(b, 0, 0, 0, i / 10 * TAU, () => { for (const [q, w] of [[1.3, .84], [1.47, .95], [1.64, 1.06]]) b.box('wood', 0, .44, q, w, .045, .14, { c: mul([.8, .62, .45], .9 + (i % 3) * .07) }); b.box('oak', .42, 0, 1.36, .07, .44, .4, { c: [.5, .4, .3] }); });
  for (let i = 0; i < (lo ? 12 : 26); i++) { const a = r() * TAU, q = (.42 + r() * .42) * R; Gr.tuft(b, Math.cos(a) * q, .33, Math.sin(a) * q, r, .65 + r() * .3, r() < .5 ? pick(r, ['pot1', 'pot3', 'dandy']) : null, 2.2); }
  b.solid(0, 0, o.bare ? R * 2.1 : 3.3, o.bare ? R * 2.1 : 3.3); b.at(0, 0, 0);
}
const pick = (r, L) => L[Math.floor(r() * L.length)];
// a tree in a square bed along a street, with a low iron rail
function treeBed(b, x, y, z, s, k, r, w = 1.5) {
  b.at(x, y, z); const h = w / 2, lo = LO(); townTrees.push([x, z, s, k, y]); for (const [X, Z, sx, sz] of [[0, h, w + .22, .22], [0, -h, w + .22, .22], [h, 0, .22, w - .22], [-h, 0, .22, w - .22]]) To.slab(b, X, 0, Z, sx, .16, sz, CR); b.box('soil', 0, .02, 0, w - .2, .1, w - .2, { c: [.6, .5, .4], no: 'b' });
  if (!lo) { for (const [X, Z] of [[h, h], [h, -h], [-h, h], [-h, -h]]) { b.cyl('iron', X, .15, Z, .022, .018, .34, 6); b.geo('iron', new THREE.SphereGeometry(.035, 8, 6), X, .51, Z); } rod(b, 'iron', [[h, .42, h], [h, .42, -h], [-h, .42, -h], [-h, .42, h], [h, .42, h]], .011, { n: 4, k: 4, line: 1 }); }
  for (let i = 0; i < (lo ? 7 : 16); i++) Gr.tuft(b, (r() - .5) * (w - .4), .1, (r() - .5) * (w - .4), r, .6 + r() * .3, r() < .55 ? pick(r, ['pot1', 'pot2', 'pot3']) : null, 2.2); b.solid(0, 0, w + .2, w + .2); b.at(0, 0, 0);
}
// a round stone tub full of flowers
function tub(b, x, y, z, r, R = .5) {
  b.at(x, y, z, r() * 6); const n = LO() ? 10 : 20; b.cyl('dress', 0, 0, 0, R * .62, R * .56, .1, n, { c: CR, nocap: 1 }); b.cyl('dress', 0, .1, 0, R * .56, R * .98, .36, n, { c: mul(CR, .95), nocap: 1 }); b.cyl('dress', 0, .46, 0, R * 1.04, R * 1.04, .08, n, { c: CR, under: 1 }); b.cyl('soil', 0, .53, 0, R * .9, R * .9, .015, n, { c: [.5, .42, .34] });
  const kind = 'pot' + (1 + Math.floor(r() * 3)); for (let i = 0; i < (LO() ? 6 : 13); i++) { const a = i * 2.4, q = Math.sqrt(i / 13) * R * .82; Gr.card(b, i % 4 === 3 ? 'pot' + (1 + i % 3) : kind, Math.cos(a) * q, .5, Math.sin(a) * q, { s: (.62 + r() * .22) * (R / .5) ** .5, ry: a, rx: .12, flip: r() < .5, lo: .7, c: mul([1, 1, 1], .85 + r() * .3), n: [Math.cos(a) * .4, .85, Math.sin(a) * .4] }); } b.solid(0, 0, R * 1.9, R * 1.9); b.at(0, 0, 0);
}
// a small round table with two chairs, and a striped parasol
function cafe(b, x, y, z, a, r, c1, c2, shade = 1) {
  b.at(x, y, z, a); const lo = LO(), fe = [.5, .52, .5]; b.cyl('iron', 0, 0, 0, .23, .05, .05, 14); b.cyl('iron', 0, .04, 0, .028, .028, .68, 8); b.cyl('oak', 0, .71, 0, .4, .4, .035, lo ? 14 : 24, { c: [.8, .62, .46], under: 1 }); for (const s of [-1, 1]) inside(b, s * .72, 0, (r() - .5) * .16, -s * E + (r() - .5) * .3, () => { b.cyl('wood', 0, .43, 0, .2, .2, .035, lo ? 10 : 18, { c: [.72, .54, .4], under: 1 }); for (const q of [-1, 1]) { rod(b, 'iron', [[q * .13, .43, .12], [q * .17, 0, .17]], .011, { n: 1, k: 5 }); rod(b, 'iron', [[q * .17, 0, -.18], [q * .14, .45, -.14], [q * .16, .86, -.2]], .011, { n: 4, k: 5, line: 1 }); } rod(b, 'iron', [[-.16, .86, -.2], [0, .93, -.22], [.16, .86, -.2]], .012, { n: lo ? 2 : 6, k: 5 }); for (const q of [-.06, .06]) rod(b, 'iron', [[q, .44, -.16], [q, .9, -.215]], .007, { n: 1, k: 4 }); });
  put(b, 'jug', -.08, .745, .1, { s: .8, lo: 1, ry: r() * 6, c: [.95, .92, .86] }); put(b, 'bowl', .16, .745, -.1, { s: .75, lo: 1, c: [.9, .94, .98] }); void fe;
  if (shade) { b.cyl('oak', 0, .74, 0, .022, .02, 1.72, 8, { c: [.7, .52, .38] }); const n = lo ? 8 : 16, R = 1.28, y0 = 2.06, y1 = 2.5, t = T('cloth'), P = (u, q, Y) => [Math.cos(u) * q, Y, Math.sin(u) * q]; for (let i = 0; i < n; i++) { const u = i / n * TAU, v = (i + 1) / n * TAU, c = Math.floor(i * 8 / n) % 2 ? c1 : c2, m = (u + v) / 2, N = [Math.cos(m) * .33, .94, Math.sin(m) * .33], uv = [[0, 0], [R * .5 / t, 0], [R * .25 / t, R / t], [R * .25 / t, R / t]], A = [P(v, R, y0), P(u, R, y0), P(u, .02, y1), P(v, .02, y1)]; b.smooth('cloth', A, Array(4).fill(N), uv, { c }); b.smooth('cloth', [A[1], A[0], A[3], A[2]].map(p => [p[0], p[1] - .008, p[2]]), Array(4).fill(N.map(q => -q)), uv, { c: mul(c, .6) }); const F = [P(v, R * 1.005, y0 - .16), P(u, R * 1.005, y0 - .16), P(u, R, y0), P(v, R, y0)], M = [Math.cos(m), .1, Math.sin(m)]; b.smooth('cloth', F, Array(4).fill(M), uv, { c }); b.smooth('cloth', [F[1], F[0], F[3], F[2]].map(p => [p[0] * .995, p[1], p[2] * .995]), Array(4).fill([-M[0], 0, -M[2]]), uv, { c: mul(c, .6) }); } b.geo('gilt', new THREE.SphereGeometry(.035, 8, 6), 0, 2.52, 0); }
  b.solid(0, 0, 1.9, .8); b.at(0, 0, 0);
}
// a line with paper lanterns from A to B
const HUE = [[1, .56, .2], [1, .36, .18], [1, .76, .36], [.98, .46, .34]];
function lanterns(b, A, B, sag, n, i0 = 0) {
  const at = t => [lerp(A[0], B[0], t), lerp(A[1], B[1], t) - Math.sin(t * PI) * sag, lerp(A[2], B[2], t)], lo = LO(); rod(b, 'soft', [...Array(9)].map((_, i) => at(i / 8)), .007, { n: lo ? 8 : 16, k: 4, c: [.34, .28, .22] });
  for (let i = 0; i < n; i++) { const [x, y, z] = at((i + 1) / (n + 1)), s = .85 + ((i * 7 + i0) % 3) * .14; b.geo('plamp', new THREE.SphereGeometry(.15, lo ? 10 : 16, lo ? 7 : 11), x, y - .24 * s, z, { s: [s, s * 1.14, s], c: HUE[(i + i0) % 4], uvs: [1, 1] }); for (const q of [-.075, -.405]) b.cyl('wood', x, y + q * s - .012, z, .055 * s, .055 * s, .024, 8, { c: [.24, .18, .13], under: 1 }); }
}
// a post with the signs of two trades
function signPost(b, x, y, z, a, i) {
  b.at(x, y, z, a); b.cyl('dress', 0, 0, 0, .24, .2, .3, 8, { c: CR, flat: 1 }); b.cyl('iron', 0, .3, 0, .05, .04, 3.3, LO() ? 7 : 12); b.geo('gilt', new THREE.SphereGeometry(.085, 12, 8), 0, 3.67, 0); b.cyl('iron', 0, .62, 0, .075, .075, .06, 10, { under: 1 }); for (const s of [0, 1]) inside(b, 0, 0, 0, s ? W : E, () => To.hangSign(b, 0, 2.5, .03, i + s, .8, { m: 'guilds', rows: 4 })); b.solid(0, 0, .4, .4); b.at(0, 0, 0);
}

// ---------- signposts ----------
const WAYS = ['Market Square', 'Linden Square', 'Guild Row', 'The Quay', 'The Millstream', 'Millstream Park', 'The Overlook', 'Miners’ Road', 'Tinker’s Lane', 'The Palace', 'The Lighthouse', 'The Museum'];
function waySheet() {
  if (MATS.ways) return; const n = WAYS.length, H = 80, [c, x] = canvas(512, 1024), r = RNG(61); x.fillStyle = '#e9ddc0'; x.fillRect(0, 0, 512, 1024); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${r() < .5 ? '120,90,50' : '255,250,235'},${r() * .06})`; x.fillRect(r() * 512, r() * 1024, 30 + r() * 160, 1 + r() * 2); }
  WAYS.forEach((t, i) => { x.fillStyle = '#2a2018'; x.textAlign = 'center'; x.textBaseline = 'middle'; let s = 50; do x.font = `700 ${s--}px "Alegreya Sans", Georgia, sans-serif`; while (x.measureText(t).width > 430); x.fillText(t, 256, i * H + H / 2 + 3); }); MATS.ways || defMat('ways', new THREE.MeshStandardMaterial({ map: ctex(c, true), roughness: .8, vertexColors: true })); void n;
}
// L: [[name, where it is: x, z], …], the top one first
function fingerpost(b, x, y, z, L) {
  waySheet(); b.at(x, y, z); b.cyl('dress', 0, 0, 0, .26, .22, .22, 8, { c: CR, flat: 1 }); b.cyl('oak', 0, .2, 0, .065, .055, 2.86, LO() ? 8 : 14, { c: [.62, .46, .34] }); b.geo('gilt', new THREE.SphereGeometry(.075, 12, 8), 0, 3.11, 0);
  L.forEach(([t, X, Z], i) => { const a = Math.atan2(-(Z - z), X - x), Y = 2.68 - i * .27, w = 1.12, h = .2, k = WAYS.indexOf(t), v1 = 1 - (k * 80 + 6) / 1024, v0 = 1 - (k * 80 + 74) / 1024; inside(b, 0, Y, 0, a, () => { b.box('oak', w / 2 + .03, 0, 0, w, h, .034, { c: [.9, .82, .68] }); /* the pointed end */ const g = new THREE.CylinderGeometry(h / Math.SQRT2, h / Math.SQRT2, .034, 4, 1); g.rotateY(PI / 4); g.rotateX(E); g.scale(.62, 1, 1); b.geo('oak', g, w + .03, h / 2, 0, { c: [.9, .82, .68], uvs: [.3, .3] });
    for (const s of [1, -1]) { const q = .0185 * s, A = [.06, .008, q], B = [w + .02, .008, q], C2 = [w + .02, h - .008, q], D = [.06, h - .008, q]; b.smooth('ways', s > 0 ? [A, B, C2, D] : [B, A, D, C2], Array(4).fill([0, 0, s]), [[0, v0], [1, v0], [1, v1], [0, v1]], { c: [1, 1, 1] }); } }); }); b.solid(0, 0, .42, .42); b.at(0, 0, 0);
}

// ---------- where it all goes ----------
late.push(C => {
  const b = C.b, r = RNG(8200), free = (L, R, n, f) => { const got = []; for (const [x, z, ...q] of L) { if (got.length >= n) break; if (!C.free(x, z, R) || got.some(p => Math.hypot(p[0] - x, p[1] - z) < R * 2.2)) continue; got.push([x, z]); f(x, ground(x, z), z, ...q); } return got; };
  defMat('plamp', new THREE.MeshBasicMaterial({ color: 0x808080, vertexColors: true })); guildSheet();
  C.pretty = {}; const P = C.pretty;
  // Market Square: a round pavement of slabs about the fountain, with eight rays
  { const cx = 0, cz = -4, y = .019, n = LO() ? 32 : 64, tone = i => .93 + .1 * ((i * 37 % 7) / 7); ringOf(b, 'dress', cx, cz, y + .004, 3.7, 4.2, n, [.9, .84, .73], tone); ringOf(b, 'flag', cx, cz, y, 4.2, 10.4, n, [1.04, 1.0, .93]); ringOf(b, 'dress', cx, cz, y + .004, 10.4, 11, n, [.9, .84, .73], tone); ringOf(b, 'flag', cx, cz, y, 11, 11.9, n, [.82, .76, .7]); ringOf(b, 'dress', cx, cz, y + .004, 11.9, 12.1, n, [.86, .8, .7], tone);
    for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU, dx = Math.cos(a), dz = Math.sin(a), w = .2, p = (q, s) => [cx + dx * q - dz * s * w, y + .008, cz + dz * q + dx * s * w]; flat(b, 'dress', [p(10.4, 1), p(10.4, -1), p(4.2, -1), p(4.2, 1)], [.9, .84, .73]); } }
  // trees with a seat round them, tubs of flowers between the rays
  P.trees = free([[-12.8, 7.6, 1.15, 3], [13, 7.4, 1.1, 4], [12.4, -16, 1.15, 3], [-11.6, -16.6, 1.1, 4], [-14.4, 9.4, 1.15, 3], [14.8, 4.2, 1.1, 4], [15, 0, 1.1, 4], [10.6, -18.4, 1.15, 3], [-13.6, -20.4, 1.1, 4], [-21, 6.4, 1, 3], [21.6, 1.4, 1, 4], [4.4, -23.6, 1, 3], [-4.6, -24, 1, 4]], 1.95, 5, (x, y, z, s, k) => treeSeat(b, x, y, z, s, k, r));
  P.tubs = free([...Array(16)].map((_, i) => { const a = (i + .5) / 16 * TAU; return [Math.cos(a) * 11.6, -4 + Math.sin(a) * 11.6]; }), .72, 9, (x, y, z) => tub(b, x, y, z, r, .55));
  free([[-6.2, 23.6], [6.2, 23.6], [-25, -17], [25, -14.4], [-25, 9.4], [24.4, 9.2], [-8, -28.4], [8, -28.4], [-6.6, -28.4], [6.6, -28.4]], .7, 6, (x, y, z) => tub(b, x, y, z, r, .62));
  // the tea house puts tables out, and so does the tavern on the quay
  P.cafe = free([[14.2, 20.7], [11.4, 20.6], [8.8, 20.7], [23.6, 20.4], [14.2, 21.1], [11.2, 21.2], [8.4, 21.2], [24, 21]], 1.05, 3, (x, y, z) => cafe(b, x, y, z, (r() - .5) * .5, r, [.62, .12, .1], [.82, .76, .64]));
  P.tav = free([[22.4, 66.6], [16.2, 66.8], [22.8, 67.6], [16.6, 67.8], [23.6, 66.2], [10.4, 66.6]], 1.05, 2, (x, y, z) => cafe(b, x, y, z, (r() - .5) * .5, r, [.09, .2, .3], [.82, .78, .68]));
  // Guild Row: an avenue on both sides of the middle way, benches between the trees, and the trades on posts
  for (const s of [-1, 1]) { P['av' + s] = free([[s * 5.3, -57, 1, 3], [s * 5.3, -64, 1.05, 4], [s * 5.3, -71, 1, 3], [s * 5.3, -89.4, 1, 4], [s * 5.3, -96, 1.05, 3]], 1.05, 5, (x, y, z, k, q) => treeBed(b, x, y, z, k, q, r)); }
  let sg = 0; P.posts = free([[-5.3, -60.5], [5.3, -60.5], [-5.3, -67.5], [5.3, -67.5], [-5.3, -92.7], [5.3, -92.7]], .45, 6, (x, y, z) => signPost(b, x, y, z, 0, sg++ * 2));
  free([[-3.9, -61, E], [3.9, -61, W], [-3.9, -68, E], [3.9, -68, W], [-3.9, -93, E], [3.9, -93, W]], .8, 6, (x, y, z, a) => { b.at(x, y, z, a); put(b, 'bench', 0, 0, 0, { alt: () => b.box('wood', 0, .42, 0, 1.2, .05, .4) }); b.solid(0, 0, 1.3, .5); b.at(0, 0, 0); });
  free([[-4.7, -84.9], [4.7, -84.9], [-4.7, -75.1], [4.7, -75.1]], .8, 4, (x, y, z) => tub(b, x, y, z, r, .72)); free([[-11.6, -56.6], [11.6, -57.4], [-11.6, -74.4], [11.6, -72.8], [-11.6, -97.4], [11.6, -96], [-11.6, -105], [11.6, -108]], .65, 6, (x, y, z) => tub(b, x, y, z, r, .55));
  // the quay: planes along the road, seats that look out to sea, tubs by the doors
  P.quay = free([[-54, 74.8, 1.05, 4], [-27.6, 74.9, 1.05, 4], [-19.6, 74.6, 1.1, 3], [-7, 74.8, 1.05, 4], [6, 74.8, 1.1, 3], [16, 75, 1.05, 4], [24.4, 76.2, 1.05, 3], [44.6, 78.4, 1, 3], [-12, 74.8, 1, 4], [11, 75, 1, 3]], 1.25, 7, (x, y, z, s, k) => treeBed(b, x, y, z, s, k, r, 1.7));
  P.seats = free([[-38, 83.6], [-20, 83.8], [13.4, 83.8], [29.6, 83.4], [45.6, 83.6], [-48.6, 80], [-32.4, 84]], .95, 5, (x, y, z) => { b.at(x, y, z, 0); put(b, 'bench', 0, 0, 0, { alt: () => b.box('wood', 0, .42, 0, 1.2, .05, .4) }); b.solid(0, 0, 1.3, .5); b.at(0, 0, 0); });
  free([[-46, 65.6], [-38, 65.4], [-20, 65.2], [5.6, 65.2], [-5.6, 65.2], [33, 65.6], [44, 65.6], [30, 65.4]], .65, 5, (x, y, z) => tub(b, x, y, z, r, .55));
  // the terrace in front of the palace looks out over the town
  free([-42, -34, -26, -18, -11, 11, 18, 26, 34, 42].map(x => [x, -114.7]), .7, 10, (x, y, z) => tub(b, x, y, z, r, .62)); free([-38, -30, -22, -14.5, 14.5, 22, 30, 38].map(x => [x, -115.2]), .85, 8, (x, y, z) => { b.at(x, y, z, 0); put(b, 'bench', 0, 0, 0, { alt: () => b.box('wood', 0, .42, 0, 1.2, .05, .4) }); b.solid(0, 0, 1.3, .5); b.at(0, 0, 0); }); free([[-30, -121.4, 1, 3], [30, -121.4, 1, 4], [-39, -121.4, 1.05, 4], [39, -121.4, 1.05, 3]], 1.4, 4, (x, y, z, s, k) => treeBed(b, x, y, z, s, k, r, 1.7));
  // two sellers on Linden Square
  P.stalls = [['pots', [.1, .2, .3], [.62, .54, .4], [[57.7, 1], [57.5, .6], [57.5, 1.6]], 0], ['bread', [.42, .14, .06], [.62, .54, .4], [[61.4, .9], [61.2, .6], [61.2, 1.4]], PI]].map(([g, c1, c2, L, a]) => { const q = free(L, 1.5, 1, (x, y, z) => { b.at(x, y, z, a); Sr.stall(b, c1, c2, g, r); b.solid(0, .1, 3, 1.7); b.at(0, 0, 0); })[0]; return q && [q[0] - Math.sin(a) * .86 + Math.cos(a) * .34, q[1] - Math.cos(a) * .86 - Math.sin(a) * .34, a]; }).filter(Boolean);
  // the ways to go, where they part
  const G = { m: [0, 14], l: [46, 1], g: [0, -46], q: [0, 70], s: [71, -54], p: [71, -118], o: [58, -37], r: [-60, 0], t: [-30, 44], c: [0, -140], h: [53, 80], u: [12, -105] }, one = (L, W2) => free(L, .5, 1, (x, y, z) => fingerpost(b, x, y, z, W2.map(([t, k]) => [t, ...G[k]])));
  P.ways = [one([[20.4, 3.6], [21.6, 5], [19.4, 4.6], [23, 6]], [['Linden Square', 'l'], ['The Millstream', 's'], ['The Quay', 'q'], ['Guild Row', 'g']]), one([[-22, 2.6], [-22.6, 4], [-23.4, 5], [-19.4, 1]], [['Miners’ Road', 'r'], ['Guild Row', 'g'], ['Tinker’s Lane', 't'], ['The Quay', 'q']]), one([[66.4, -5.4], [66.2, 4.2], [65.4, 8.4], [66.6, -8]], [['The Millstream', 's'], ['The Overlook', 'o'], ['Market Square', 'm']]), one([[70.4, -62.6], [70.6, -64.8], [70.2, -60], [71, -67]], [['Millstream Park', 'p'], ['Linden Square', 'l'], ['The Overlook', 'o']]),
    one([[8.4, -47.8], [9.4, -48.6], [10.2, -47.4], [11.4, -49]], [['The Overlook', 'o'], ['The Millstream', 's'], ['The Palace', 'c'], ['Market Square', 'm']]), one([[3.6, 66.8], [-3.6, 66.8], [4.6, 67.4], [6.8, 66.8]], [['Market Square', 'm'], ['Tinker’s Lane', 't'], ['The Lighthouse', 'h']]), one([[4.4, -108.4], [-4.4, -108.4], [6.4, -107.6]], [['The Palace', 'c'], ['The Museum', 'u'], ['Market Square', 'm']])];
  // lanterns over the lanes
  let i = 0; for (const x of [-9.4, -20.6, -26, -32, -38.4, -51]) lanterns(b, [x - .5, 4.9, 41.15], [x + .6, 5.1, 46.85], .5, 4, i++); for (const z of [25.6, 32.8, 43.6, 55.4, 59.6]) lanterns(b, [-4.9, 5.2, z], [4.9, 5.3, z + .3], .75, 7, i++); for (const x of [28.6, 33.6]) lanterns(b, [x, 4.3, -1.6], [x + .3, 4.4, 3.8], .4, 4, i++); for (const z of [-60.5, -67.5, -92.7]) lanterns(b, [-5.3, 9.55, z], [5.3, 9.55, z], .5, 8, i++); for (const x of [9.6, 14.4]) lanterns(b, [x, 4.9, 41.2], [x + .4, 5, 46.8], .5, 4, i++);
});
return {  };
})();
// ---- starts.js
const $starts = (() => {
// How a new game begins, depending on the trade that you choose in the character creator. The words are in startwords.js, the trades themselves in trades.js.
// Everybody gets Josse's letter and the house in Tinker's Lane with its debt. The miner's way is the one that the game has always had (story.js). The goldsmith brings a bench.
// All the others get the key to a small workshop (small.js, learn.js), and do their first work there: key9 > own9 > first9 > sale9 > ask9 > fav9, and then the debt like everybody else.
// Flags in S.q.f: key9 Josse has given you the key, own9 you have been in, e0 what you had earned before that, ask9 / fav9 Josse's favour, hi9 you have met whoever gave you the key, e1 what you had earned when the debt was paid.
// S.cm9 = { d, r }: a piece of jewellery that somebody at the Guild makes for you, and the day when it is ready


 













let G = null;
SW.mine = { ask: OW.mine.ask, thanks: OW.mine.thanks, mark: OW.mine.mark, q: { fav: OW.mine.fav } }; /* only for games that began with a hut by the mine (opening.js) */ const ask = () => W()?.ask;
const f = () => S.q.f, tr = () => cameAs(S), W = () => SW[tr()], own = () => (tr() !== 'mine' || !!S.nb9) && tr() !== 'gold', earned = () => (S.stat.earned || 0) - (f().e0 || 0);
// Whoever makes things for a stall goes to the market after the debt. The others have customers of their own, and make themselves known that way
const STALL = ['gold', 'mine', 'clock', 'glass', 'wood'], MARK = 400, FIRST = { wood: 'wdspoon', clock: 'drum', smith: 'iwhook', glass: 'glbead', herb: 'cough', brew: 'ale', inn: 'vegsoup', farm: 'potato', delve: 'first' }, FAV = { ...FIRST, delve: 'deep' }, PAY = 45;
const MONEY = { gold: 60, mine: 24, clock: 40, glass: 50, smith: 40, wood: 24, herb: 30, trade: 60, brew: 40, inn: 60, farm: 30, delve: 24 };

// ---------- the first morning ----------
const KIT = {
  // what people bring on the first day is small. The gold clock and the striped beads come later
  clock() { const c = S.clk || S.clocks9 || {}, L = c.jobs || []; for (const j of L) { Object.assign(j.it, { comp: { cu: .7, sn: .3 }, trim: { cu: .7, sn: .3 } }); delete j.it.ar; j.pay = Math.min(j.pay, 46); } for (const b of S.ingots) b.mass = 230; },
  herb() { Pot.kit('cough'); },
  glass() { const L = S.gl?.ord || []; for (const o of L) if (o.d !== 'glbead') Object.assign(o, { d: 'glbead', q: Math.min(o.q, .5), pay: 24, who: 'Nettie Marsh', say: 'One for my necklace. A child pulled it apart, and I never found the last one.' }); },
  trade() { S.mw.st.salt.n = 3; S.mw.st.candle.n = 2; },
  gold() { S.own.furnace = S.own.bench = true; S.ore.ag += 40; },
  inn() { S.inn.c = []; Tv.kit('vegsoup'); S.inn.c = []; },
  farm() { const q = Fm.fm(); Object.assign(q.f[0], { s: 3, k: 'potato', g: 1, w: .5, x: .05, wa: .82, xa: .1, sq: .72, pq: .72, dq: .72, n: .74 }); },
};
function begin(k) { // called once, when the character is finished
  if (!TRADE[k]) k = 'mine'; S.me.tr = k; S.money = MONEY[k] ?? 24; S.nb9 = 1; if (k !== 'gold') { S.hm = k; S.hq = 'h_' + k; S.own.stove = true; S.up.stove ||= 1; S.q.id = 'meet9'; } if (k !== 'mine' && k !== 'gold') { S.ore = Object.fromEntries(Object.keys(S.ore).map(q => [q, 0])); S.rough = []; given(k); } KIT[k]?.(); changed('money'); changed('own'); changed('stock');
}

// ---------- the goals ----------
const silver = b => { const c = b.comp || {}, t = Object.values(c).reduce((a, x) => a + x, 0) || 1; return b.mass >= 15 && (c.ag || 0) / t > .97; };
const have = k => k === 'mine' ? S.ingots.filter(silver).sort((a, b) => a.mass - b.mass) : k === 'trade' ? (S.mw?.st?.rope?.n || 0) > 0 ? [{ k: 'rope' }] : [] : k === 'inn' ? (S.inn?.c || []).filter(c => c.r === 'vegsoup' && !c.nm).reduce((a, c) => a + c.n, 0) >= 3 ? [{ r: 1 }] : [] : k === 'farm' ? (S.fm?.st?.potato?.n || 0) >= 12 ? [{ k: 'potato' }] : [] : k === 'brew' ? (S.bw?.c || []).filter(c => c.k === 'ale' && c.n > 0) : fits9(k, FAV[k], .2);
const take = (k, it) => { if (k === 'mine') { if (it.mass > 24) it.mass -= 15; /* he only needs the end of a big bar */ else S.ingots = S.ingots.filter(b => b !== it); } else if (k === 'trade') S.mw.st.rope.n--; else if (k === 'farm') S.fm.st.potato.n -= 12; else if (k === 'brew') { it.n--; if (it.n <= 0) S.bw.c = S.bw.c.filter(c => c !== it); } else if (k === 'inn') { let n = 3; for (const c of S.inn.c.filter(c => c.r === 'vegsoup' && !c.nm)) { const m = Math.min(n, c.n); c.n -= m; n -= m; } S.inn.c = S.inn.c.filter(c => c.n > 0); } else if (k !== 'delve') hand9(k, it); changed('stock'); };
const did = k => earned() > 0 || (k === 'trade' ? (S.mw?.sold9 || 0) > 0 : k === 'farm' ? Object.values(S.fm?.st || {}).some(q => q.n > 0) : k === 'delve' ? fits9(k, 'first').length > 0 : have(k).length > 0);
const T = (k, i) => () => W()?.q?.[k]?.[i] || '';
Object.assign(QUEST, {
  key9: { t: 'A place to work', s: 'You have seen the house. Now talk to Josse again.', at: 'josse', when: () => f().key9, next: () => own() ? 'own9' : 'furnace' },
  own9: { t: 'Your own door', s: () => `${TRADE[tr()].n === 'Delver' ? 'The house' : 'The place'} that Josse gave you the key for is ${/^(smith|glass|brew|delve)$/.test(tr()) ? 'on the Millstream' : 'in Linden Square'}. Look for the sign over the door.`, at: () => RID9(tr()), when: () => f().own9, next: 'first9' },
  first9: { t: T('first', 0), s: T('first', 1), at: () => RID9(tr()), when: () => did(tr()), next: 'sale9' },
  sale9: { t: T('sale', 0), s: T('sale', 1), at: () => RID9(tr()), when: () => earned() >= 12, next: 'ask9' },
  ask9: { t: 'Josse needs a favour', s: 'Josse wants to ask you for something. Go and talk to him.', at: 'josse', when: () => f().ask9, next: 'fav9' },
  fav9: { t: T('fav', 0), s: T('fav', 1), at: () => have(tr()).length ? 'josse' : tr() === 'mine' ? 'home' : RID9(tr()), when: () => f().fav9, next: 'debt' },
  mark9: { ch: 'A Place in the Town', t: 'Making yourself known', s: () => `Earn ${MARK} crowns with your work, so that people get to know you. ${W()?.mark || ''} You have earned ${Math.max(0, Math.min(MARK, Math.round((S.stat.earned || 0) - (f().e1 || 0))))} of ${MARK}.`, at: () => RID9(tr()), when: () => (S.stat.earned || 0) - (f().e1 || 0) >= MARK || S.stat.sold - (f().sold0 || 0) >= 3 && S.own.stall, next: 'askpendant' },
});
QUEST.inside.next = () => tr() === 'mine' ? 'dig' : 'key9'; QUEST.debt.next = () => { if (STALL.includes(tr())) return 'stall'; f().e1 = S.stat.earned || 0; return 'mark9'; };
QUEST.band.next = () => { if (tr() === 'gold' && !f().ord9) { f().ord9 = 1; S.orders.push({ id: S.id++, who: 'Lettice Crowe', design: 'band', metal: 'silver', gem: null, q: .45, pay: 58, due: S.day + 8, sent: 1 }); toast('Lettice Crowe has seen the ring that you made for Josse, and she would like one like it. The order is on your board.', 'good', 9000); } return 'debt'; }; // the one order that the card promises
QUEST.furnace.skip = QUEST.bench.skip = 1; // a goldsmith has brought both, so nobody hears about them
{ // what a goldsmith makes, and the others have made
  const p = QUEST.pendant, h = QUEST.cutheart, c = QUEST.crown, a = QUEST.appr, ps = p.s, pa = p.at, hs = h.s, ha = h.at, cs = c.s, ca = c.at, as = a.s, aa = a.at, can = () => S.own.bench, W1 = 'Ysolde Marchetti at the Guild Hall';
  const cm = (d, txt) => S.cm9?.d === d ? S.day >= S.cm9.r ? `It’s finished. You can get it from ${W1}.` : `The Guild’s workshop is working on it. It will be finished tomorrow.` : txt, v = q => typeof q === 'function' ? q() : q;
  p.s = () => can() ? v(ps) : S.items.some(i => i.design === 'teardrop') ? 'Take the pendant to Dame Perpetua, in the pale house on Guild Row.' : cm('teardrop', `Dame Perpetua would like a teardrop pendant in yellow gold with an amethyst. ${W1} can have it made for you. If you’d rather learn to do it yourself, Corwin Ashe sells a furnace and a goldsmith’s bench, and there’s room for both in Thale’s workshop.`); p.at = () => can() || S.items.some(i => i.design === 'teardrop') ? v(pa) : 'ysolde';
  h.s = () => can() ? v(hs) : cm('heart', `Somebody has to cut the Heart, and there is only one. ${W1} knows who can do it.`); h.at = () => can() ? v(ha) : 'ysolde'; c.s = () => can() ? v(cs) : cm('crown', `A crown has to be made, with the Heart in it. ${W1} can have it made in the Guild’s workshop.`); c.at = () => can() ? v(ca) : 'ysolde';
  const smiths = () => tr() === 'gold' || tr() === 'mine' && !S.nb9; a.s = () => smiths() ? v(as) : `Join a guild. It doesn’t matter which one. ${GUILD[tr()] ? `The one for your own trade is the ${GUILD[tr()]}. ` : ''}The rolls in the Guild Hall say what each of them would like to see.`; a.at = () => smiths() ? v(aa) : 'guildhall';
}
const GUILD = { mine: 'Guild of Miners', clock: 'Guild of Clockmakers', smith: 'Guild of Smiths', glass: 'Guild of Glassmakers', wood: 'Guild of Joiners', herb: 'Guild of Brewers and Apothecaries', brew: 'Guild of Brewers and Apothecaries', inn: 'Guild of Cooks and Innkeepers', farm: 'Guild of Farmers', trade: 'Guild of Merchants', delve: 'Guild of Delvers' };
// In the Guild Hall. Whoever came as something else isn't spoken to as a goldsmith, until they are one
void HI; const other9 = () => YS.hi[tr()] && !(S.rank > 0); start9.hall = () => !other9() ? '' : S.debt > 0 ? YS.debt : rankAny() > 0 ? YS.after : YS.hi[tr()];
start9.guilds = back => !YS.hi[tr()] ? [] : [{ t: 'Ask why it only says “Guild Hall” over the door', fn: () => say('ysolde', YS.hall, [{ t: 'Something else', fn: back }, bye()]) }, ...(rankAny() > 0 ? [] : [{ t: 'Ask about a guild for your own trade', fn: () => say('ysolde', YS.join[tr()], [{ t: 'Something else', fn: back }, bye()]) }])];

// Whoever joins the brewers and apothecaries first gets to Dame Perpetua before the main story does
start9.dame = () => { const st = S.gu?.brew?.st || 0, o = st === 4 ? thirdOpts('perpetua') : []; return o.length ? ['Is that the one with the old book? Come in, my dear. Matthias said that you’d come.', [...o, bye()]] : st > 4 ? ['Is that my colleague? Come in, my dear, and sit down. As you can hear, I’ve bought a hat. It has a bell on it.', [bye()]] : null; };

// ---------- Josse, and whoever gave you the key ----------
const TELL = { mine: 'Give him the bar', inn: 'Tell him that the soup is ready', brew: 'Tell him that his barrel is ready', delve: 'Tell him what you found on the second floor', trade: 'Give him the coil of rope', farm: 'Give him a dozen potatoes', herb: 'Give him two bottles of syrup', wood: 'Give him the spoon', clock: 'Give him the clock', smith: 'Give him the hook', glass: 'Give him the bead' };
const give = (k, it) => { take(k, it); f().fav9 = 1; earn(PAY); S.rep.commons += 8; S.rep.renown += 3; warm$starts('josse', 10); sfx('coins'); chain('josse', W().thanks, () => { check(); G.save(); }); };
const wants = k => { const q = S.q.id; return k === 'josse' && (q === 'key9' || q === 'ask9' || q === 'fav9' && have(tr()).length > 0); };
start9.scene = wants; start9.miner = () => tr() === 'mine'; start9.find = () => TRADE[tr()].letter.find; start9.favour = () => !!f().fav9;
const LASTPAGE = PAGES[4][1]; { const last = LASTPAGE; Object.defineProperty(PAGES[4], 1, { configurable: true, get: () => !S || tr() === 'mine' ? last : last.replace(/On my way up the roof fell in\.[^]*$/, TRADE[tr()].letter.page) }); } // what Thale wrote about you
manners.push(k => {
  if (!S?.me?.tr || tr() === 'mine' && !S.nb9) return false; const q = S.q.id, w = W();
  if (k === 'josse' && q === 'key9') { chain('josse', [...(own() ? [HOUSE] : []), ...w.key, ...(own() ? [LATER$starts] : [])], () => { f().key9 = 1; f().e0 = S.stat.earned || 0; if (own()) toast('You have the key to a workshop of your own.', 'good', 6000); check(); G.save(); }); return true; }
  if (!own()) return false;
  if (k === 'josse' && q === 'ask9') { chain('josse', w.ask, () => { f().ask9 = 1; check(); G.save(); }); return true; }
  if (k === 'josse' && q === 'fav9') { const L = have(tr()); if (L.length) { say('josse', 'Hello! Is that for me?', [{ t: TELL[tr()], fn: () => tr() === 'clock' || tr() === 'smith' || tr() === 'glass' || tr() === 'wood' ? G.choose('Which one?', L, it => give(tr(), it)) : give(tr(), L[0]) }, bye('Not yet')]); return true; } }
  if (k === TRADE[tr()].who && f().key9 && !f().hi9 && w.hi) { f().hi9 = 1; warm$starts(k, 8); chain(k, w.hi, () => G.save()); return true; }
  return false;
});
function entered(id) { if (!S?.me?.tr || !own() || S.nb9 || f().own9 || id !== RID9(tr()) || !f().key9) return; f().own9 = 1; setTimeout(() => { P.note('A piece of paper on the table', W().note, () => { check(); G.save(); }, 'Put it away'); }, 900); }

// ---------- jewellery that the Guild makes for you ----------
// The main story needs three pieces that only a goldsmith can make. Whoever has no bench can have them made: it costs money, and it takes a day
const gold = { au: .75, ag: .125, cu: .125 }, gem = (g, ct, cut, i) => ({ gem: g, cut, ct, clarity: .88, col: 0, quality: .74, seed: 40 + i }), piece = (design, gems, q) => { const x = { id: S.id++, design, comp: { ...gold }, pat: 0, gems, melee: null, skip: [], sc: { forge: q, shape: q, solder: q, file: q, engrave: q, set: q, polish: q, ingot: q }, by: 'the Guild’s workshop' }; x.q = judge(x).q; return x; };
const MAKE = {
  teardrop: { on: () => S.q.id === 'pendant' && !S.items.some(i => i.design === 'teardrop'), t: 'Ask who could make a pendant for Dame Perpetua', cost: 220, n: 'the pendant', say: 'For Dame Perpetua? In yellow gold, with an amethyst? We can do that. The apprentices will be glad to have something that isn’t a practice piece.', got: () => S.items.push(piece('teardrop', [gem('amethyst', 1.6, 'oval', 1)], .7)) },
  heart: { on: () => S.q.id === 'cutheart' && (S.rough || []).some(r => r.heart), t: 'Ask who could cut the Heart', cost: 6000, n: 'the Heart', say: 'Put it on the table, please. No, wait, let me lock the door first. ... There’s one person in the Guild who can cut this, and it’s me. I haven’t slept badly for years, but I will tonight.', got: () => { const r = S.rough.find(r => r.heart); S.rough = S.rough.filter(q => q !== r); S.stones.push({ id: S.id++, gem: r.gem, cut: 'oval', ct: Math.round(r.ct * .48 * 100) / 100, clarity: r.clarity, seed: r.seed, col: r.col, quality: .86, heart: 1 }); } },
  crown: { on: () => S.q.id === 'crown' && S.stones.some(x => x.heart) && !S.items.some(isCrown), t: 'Ask who could make the crown', cost: 24000, n: 'the crown', say: 'Our last crown nearly finished the Guild. So this one will be weighed, tested and written down, by three people, every evening. It’ll be the most honest crown in the world.', got: () => { const h = S.stones.find(x => x.heart); S.stones = S.stones.filter(x => x !== h); S.items.push(piece('crown', [h, ...[0, 1, 2, 3].map(i => gem('sapphire', 1.4, 'oval', i))], .84)); } },
};
const makes = () => Object.keys(MAKE);
ASKERS.push(k => {
  if (k !== 'ysolde' || !S || S.own.bench && !S.cm9) return []; const c = S.cm9; if (c) return [S.day >= c.r ? { t: `Fetch ${MAKE[c.d].n}`, fn: () => { S.cm9 = null; MAKE[c.d].got(); changed('stock'); sfx('done'); chain('ysolde', ['Here it is. I’ve looked at it myself, twice. Everybody will want to know who made it, and you can tell them.'], () => { check(); G.save(); }); } } : { t: `Ask about ${MAKE[c.d].n}`, fn: () => say('ysolde', 'It’s on the bench at the back. It’ll be finished tomorrow morning.', [bye()]) }];
  const d = Object.keys(MAKE).find(q => MAKE[q].on()); if (!d) return []; const m = MAKE[d]; return [{ t: m.t, fn: () => say('ysolde', m.say, [{ t: `Have it made for ${crowns(m.cost)}`, off: S.money < m.cost, fn: () => { if (!pay(m.cost)) return toast('You don’t have enough money for that.'); S.cm9 = { d, r: S.day + 1 }; close(true); sfx('coins'); toast('It will be finished tomorrow. You can get it at the Guild Hall.', 'good', 7000); G.hud?.(); G.save(); } }, bye('Not now')]) }];
});

// ---------- the letter ----------
const letterFor = (L, name) => { const q = TRADE[tr()].letter, to = q.to.replace(/,$/, ''), who = to.split(' who ')[1]; return L.map((p, i) => i === 0 ? name ? `To ${name}, ${who ? 'who ' + who : to.slice(3)},` : q.to : i === 1 ? q.did : p); };
function bind(g) { G = g; }
return { ask, begin, wants, LASTPAGE, entered, makes, letterFor, bind };
})();
const Starts = $starts;
// ---- craft_brass.js
const $craft_brass = (() => {
// Brass for clocks: melt copper, stir in calamine before the zinc goes up in smoke, pour it on to a casting stone, and hammer the plate flat.
// Melting, pouring and cooling are the same as at the big furnace (craft_smelt.js). What goes in and what comes out is in clockwork.js.











const YELLOW = [.644, .371, .08], brass = () => ({ ...alloy$craft_brass({ cu: 1 }), name: 'Brass', key: 'brass', c: YELLOW, mp: 930 }), HAND = 5, SLOW = 1.5, FAST = 4.6, FLAT = .13; // stirring: how fast is right, in lengths of the crucible a second
const W = 3.4, H = 1.95, NX = 68, NZ = 40;

class Brass extends Smelt {
  // o: { cu, zn, n: sheets, sk, onDone({ q }), onCancel }
  constructor(o) {
    super({ ...o, sk: k => k === 'leave' ? 0 : (o.sk?.(k) || 0), grams: { cu: o.cu }, dirt: 0, furnace: { max: 1420, k: 1.55 }, moldCap: o.cu * 2 });
    this.mo = { sx: 1.75, sz: 1.0, d: .34, w: .44, flat: 1, m: mat('plaster2', { rep: [1, 1], color: 0x9c968c, id: 'caststone', norm: .8 }) };
    ui.show('Brass', `${Math.round(o.cu)} grams of copper, ${Math.round(o.zn)} grams of calamine`, ['Melt the copper', 'Stir in the calamine', 'Pour', 'Cool', 'Hammer it flat']); ui.step(0); ui.hint(`Hold ${input.touch ? 'your finger down' : 'the mouse button'} to work the bellows. Bring the copper into the green and keep it there.`); this.btns();
  }
  backdrop() { const s = this.scene, g = this.table = new THREE.Group(); g.add(clockSet()); s.add(g); this.candles = []; const w = new THREE.DirectionalLight(0xc4d8ff, .7); w.position.set(-4, 12, -14); s.add(w, w.target); for (const [x, y, z] of [[-9.2, 6.4, -5.6], [10.4, 6.4, -5.9]]) { const l = new THREE.PointLight(0xffc27a, 30, 34, 1.5); l.position.set(x, y, z); s.add(l); } }
  update(dt) {
    if (this.phase === 'mix') { this.mix(dt); this.base(dt); return; } if (this.phase === 'sheet') { this.sheet(dt); this.base(dt); return; }
    super.update(dt); if (this.phase === 'skim') this.toMix();
  }

  // ---------- 2. the calamine ----------
  toMix() {
    this.phase = 'mix'; this.skimmer.visible = false; ui.clear(); ui.step(1); ui.buttons([]); ui.hint(`${input.touch ? 'Drag' : 'Hold the mouse button and move'} in circles to stir the lumps under. Too slowly, and they burn on top. Too fast, and the zinc goes up in white smoke.`);
    const R = this.rod2 = new THREE.Group(), d = V3(.62, 2.6, .5).normalize(), a = V3(0, 0, 0), b = V3().addScaledVector(d, 5.6); turnedRod(R, mat('oak', { vc: false, rep: [1, 1], color: 0x8a6a48 }), [[.1, 0], [.115, .02], [.1, .3], [.095, 1]], a.toArray(), b.toArray(), 14); this.scene.add(R); this.rp = V3(.5, 0, 0); this.sv = 0; this.n = 0; this.left = 0; this.okT = this.allT = 0; this.lost = 0; this.C0 = this.F.mat.color.clone(); this.C1 = new THREE.Color(...YELLOW);
    const g = new THREE.IcosahedronGeometry(.13, 1), p = g.attributes.position, r = RNG(5); for (let i = 0; i < p.count; i++) { const k = .8 + .5 * noise3(p.getX(i) * 9, p.getY(i) * 9, p.getZ(i) * 9); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals(); this.lumpM = new THREE.MeshStandardMaterial({ color: 0xcf98a2, roughness: .95 }); this.L = [...Array(13)].map(() => { const m = new THREE.Mesh(g, this.lumpM), a = r() * TAU, q = Math.sqrt(r()) * .82; m.castShadow = true; m.visible = false; m.userData = { a, q, s: .7 + r() * .8, y: 0, v: 0, t: r() }; m.rotation.set(r() * 6, r() * 6, 0); this.scene.add(m); return m; }); this.gap = .7;
  }
  top() { const F = this.F; return F.h[Math.floor(F.nz / 2) * F.nx + Math.floor(F.nx / 2)] || .7; }
  smoke(n, x = 0, z = 0) { for (let i = 0; i < n; i++) this.dust.add(x + (Math.random() - .5) * 1.1, 1.1, z + (Math.random() - .5) * 1.1, (Math.random() - .5) * .8, 1.6 + Math.random() * 2.2, (Math.random() - .5) * .8, { life: 1.1 + Math.random() * 1.3, size: .3, size1: 1.9, c: [.93, .95, .98], a: .15, drag: .9, fadeIn: .12 }); }
  mix(dt) {
    const F = this.F, mp = 1085; this.fireT = damp(this.fireT, mp + 170, 1.4, dt); F.update(dt, { wall: this.fireT, k: .9, rad: 0 }); loop('fire', .7); this.fireLook(dt);
    const p = this.hitPlane(.95), was = this.rp.clone(), on = input.down && p; if (p) { const q = Math.hypot(p.x, p.z); if (q > .86) { p.x *= .86 / q; p.z *= .86 / q; } input.lift = 34; if (on) { this.rp.x = damp(this.rp.x, p.x, 22, dt); this.rp.z = damp(this.rp.z, p.z, 22, dt); } } const y0 = this.top(), v = on ? Math.hypot(this.rp.x - was.x, this.rp.z - was.z) / Math.max(dt, .004) : 0; this.sv = damp(this.sv, v, 5, dt); this.rod2.position.set(this.rp.x, on ? y0 - .3 : y0 + .12, this.rp.z); if (on) F.stir(this.rp.x, this.rp.z, dt * 4);
    const c = (this.rp.x * was.z - this.rp.z * was.x) / Math.max(.08, this.rp.x ** 2 + this.rp.z ** 2), wd = 1 + .22 * this.K('kzinc'), lo = SLOW / wd, hi = FAST * wd, good = this.sv > lo && this.sv < hi;
    if (this.left <= 0) { // the next handful
      this.gap -= dt; if (this.gap < 0) { if (this.n >= HAND) return this.toStone(); this.n++; this.left = 1; this.gap = .5; sfx('coins', 2); for (const m of this.L) { m.visible = true; m.userData.y = 2.6 + m.userData.t * 1.6; m.userData.v = 0; } this.fell = 0; }
    } else if (this.fell) {
      this.allT += dt; if (good) this.okT += dt; const k = good ? .62 : this.sv <= lo ? .16 : .5; this.left -= dt * k; if (!good) { this.lost += dt * (this.sv >= hi ? .055 : .035); if (Math.random() < dt * (this.sv >= hi ? 34 : 16)) this.smoke(1, this.rp.x * .6, this.rp.z * .6); if ((!this.wn || this.t - this.wn > 2.4) && this.allT > 1) { this.wn = this.t; ui.flash(this.sv >= hi ? 'Too fast: the zinc is burning' : 'Keep stirring', 'bad'); } } else if (Math.random() < dt * 3) this.smoke(1, this.rp.x, this.rp.z);
      if (this.left <= 0) { sfx('good'); for (const m of this.L) m.visible = false; }
    }
    let down = 1; for (const m of this.L) { const u = m.userData; if (!m.visible) continue; if (u.y > y0 + .02 && !this.fell) { u.v -= 14 * dt; u.y += u.v * dt; down = 0; if (u.y <= y0) { u.y = y0; sfx('tick'); for (let i = 0; i < 4; i++) this.sparks.add(Math.cos(u.a) * u.q, y0 + .05, Math.sin(u.a) * u.q, (Math.random() - .5) * 2, 1.5 + Math.random() * 2, (Math.random() - .5) * 2, { life: .4, size: .03, c: [8, 4, 1], grav: 9 }); } } else u.y = y0 - .06 * (1 - this.left) + .02 * Math.sin(this.t * 3 + u.a * 5); u.a -= clamp(c, -.3, .3) * .8; u.q = clamp(u.q + (Math.random() - .5) * dt * .4, .1, .88); m.position.set(Math.cos(u.a) * u.q, u.y, Math.sin(u.a) * u.q); m.scale.setScalar(u.s * (this.fell ? .3 + .7 * clamp(this.left) : 1)); m.rotation.y += dt * this.sv * .5; } if (down) this.fell = 1; { const g = smooth(0, 1, 1 - this.left) * .8; this.lumpM.emissive.setRGB(g * .9, g * .28, g * .04); }
    const done = clamp((this.n - Math.max(0, this.left)) / HAND); this.F.mat.color.lerpColors(this.C0, this.C1, done); ui.gauge('s', { label: 'Stirring', v: this.sv / 7, zone: [lo / 7, hi / 7], text: this.sv < lo ? 'Too slow' : good ? 'Just right' : 'Too fast' }); ui.gauge('z', { label: 'Zinc in the copper', v: done, text: `${this.n} of ${HAND} handfuls` });
  }
  toStone() {
    this.mixQ = clamp(this.okT / Math.max(.5, this.allT) * 1.08 - this.lost * .5 * (1 - .3 * this.K('kzinc'))); this.rod2.visible = false; for (const m of this.L) m.visible = false; this.al = brass(); this.F.mat.color.copy(this.C1); this.F.al = this.al; ui.flash(this.mixQ > .8 ? 'Golden all the way through' : this.mixQ > .5 ? 'It has turned yellow' : 'A little pale', this.mixQ > .5 ? 'good' : 'bad'); this.phase = 'skim'; this.clean = 0; this.toPour(); ui.hint(`Hold ${input.touch ? 'your finger down' : 'the mouse button'} to tip the crucible, let go to ease it back. A steady stream makes a plate without holes.`);
  }

  // ---------- 5. hammer the plate ----------
  toIngot() {
    this.phase = 'sheet'; ui.clear(); ui.step(4); ui.buttons([]); stopLoops(); this.MF.mesh.visible = false; this.mold.visible = false; this.cru.visible = false; look$craft_brass.haze = 0;
    const s = this.scene, G = this.sh = new THREE.Group(); G.position.set(0, 0, 0); s.add(G); { const w = W + 1.1, d = H + 1.0; add(G, rbox(w, .9, d, .12), M.steel(), 0, .47, 0); add(G, rbox(w + .5, .3, d + .4, .08), M.iron(), 0, .13, 0); }
    const g = this.pg = new THREE.PlaneGeometry(W, H, NX, NZ); g.rotateX(-PI / 2); const n = this.N = g.attributes.position.count, r = RNG(3 + Math.floor(this.poring * 90)), o = r() * 60; this.Y = new Float32Array(n); this.hit = new Float32Array(n); this.X0 = g.attributes.position.array.slice(); this.edge = new Float32Array(n); const P = this.X0; for (let i = 0; i < n; i++) { const x = P[i * 3], z = P[i * 3 + 2], ex = Math.min(1, (W / 2 - Math.abs(x)) / .09), ez = Math.min(1, (H / 2 - Math.abs(z)) / .09); this.edge[i] = Math.sqrt(clamp(Math.min(ex, ez))); this.Y[i] = .23 + .1 * fbm3(x * 1.1 + o, z * 1.1, 3, 3) + .035 * noise3(x * 5 + o, z * 5, 1); }
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); this.plate = add(G, g, new THREE.MeshStandardMaterial({ metalness: 1, roughness: .3, vertexColors: true, side: THREE.DoubleSide }), 0, .92, 0); this.shape();
    const K = this.ham = new THREE.Group(), q = add(K, lathe([[0, 0], [.3, .01], [.36, .05], [.37, .12], [.3, .3], [.24, .42], [.24, .86], [.3, .96], [.31, 1.12], [.27, 1.2], [0, 1.22]], 36), M.steel()); void q; turnedRod(K, M.handle(), [[.1, 0], [.085, .1], [.1, .5], [.125, .8], [.1, 1]], [0, .64, .1], [1.3, .92, 3.8], 16); s.add(K); this.hp = V3(0, 0, 0); this.ht = 1; this.blows = 0;
    this.cam([0, 6.2, 5.2], [0, .75, .1]); this.key.intensity = 12; this.fire.intensity = 0; ui.hint(`${input.touch ? 'Hold your finger on' : 'Hold the mouse button over'} the dark, high places until the whole plate is bright and flat. If you hammer one place for too long, it gets thin.`);
  }
  shape() {
    const p = this.pg.attributes.position, c = this.pg.attributes.color, Y = this.Y; for (let i = 0; i < this.N; i++) { const h = Y[i], e = this.edge[i], gr = 1 + .055 * clamp((.26 - h) / .13), k = this.hit[i], hi = clamp((h - FLAT - .02) / .11), t = lerp(.16 + .16 * (1 - hi), 1, k * (1 - .8 * hi)); p.setXYZ(i, this.X0[i * 3] * gr, h * (.1 + .9 * e), this.X0[i * 3 + 2] * gr); c.setXYZ(i, YELLOW[0] * lerp(t, 1.12, k * .25), YELLOW[1] * t, YELLOW[2] * t * .9); } p.needsUpdate = c.needsUpdate = true; this.pg.computeVertexNormals();
  }
  sheet(dt) {
    if (this.shown) return; const p = this.hitPlane(1.1), on = p && Math.abs(p.x) < W / 2 + .3 && Math.abs(p.z) < H / 2 + .3; if (p) { this.hp.x = damp(this.hp.x, clamp(p.x, -W / 2, W / 2), 20, dt); this.hp.z = damp(this.hp.z, clamp(p.z, -H / 2, H / 2), 20, dt); } input.lift = 30; const T = .3 / (1 + .25 * this.K('w:swift') + .1 * this.K('kpot')), hold = (input.down || input.k.Space) && on; if (hold || this.ht < 1) { const was = this.ht; this.ht += dt / T; if (was < .55 && this.ht >= .55) this.blow(this.hp.x, this.hp.z); if (this.ht >= 1 && hold) this.ht = 0; } else this.ht = 1;
    const t = this.ht, up = t < .55 ? 1 - smooth(0, .55, t) ** 1.6 : smooth(.55, 1, t); this.ham.position.set(this.hp.x, 1.06 + up * 1.15, this.hp.z); this.ham.rotation.set(-up * .28, 0, up * .1);
    if (this.chk) { this.chk = 0; let ok = 0, thin = 0, high = 0; for (let i = 0; i < this.N; i++) { const h = this.Y[i]; if (h < FLAT + .03) ok++; thin += Math.max(0, FLAT - .035 - h); high += Math.max(0, h - FLAT - .02); } this.ok = ok / this.N; this.even = clamp(1 - thin / this.N / .022 - high / this.N / .06); if (this.ok > .8 && !this.bt) { this.bt = 1; ui.buttons([{ label: 'That is flat enough', fn: () => this.end() }]); } if (this.ok > .972) return this.end(); }
    ui.gauge('f', { label: 'Flat and bright', v: this.ok || 0, zone: [.95, 1], text: Math.round((this.ok || 0) * 100) + '%' }); ui.gauge('e', { label: 'Even', v: this.even ?? 0, text: (this.even ?? 0) > .85 ? 'Very even' : (this.even ?? 0) > .6 ? 'Even' : 'Bumpy' });
  }
  blow(x, z) {
    this.blows++; const Y = this.Y, P = this.X0, R = .5; for (let i = 0; i < this.N; i++) { const a = P[i * 3] - x, b = P[i * 3 + 2] - z, d = (a * a + b * b) / R / R; if (d > 1) continue; const w = (1 - d) ** .6; Y[i] = Y[i] > FLAT ? Y[i] - (Y[i] - FLAT + .004) * .62 * w : Math.max(.05, Y[i] - .0055 * w * w); this.hit[i] = Math.min(1, this.hit[i] + .55 * w); } this.shape(); this.chk = 1; sfx('hammer', .75 + Math.random() * .2); this.shake = .07; for (let i = 0; i < 3; i++) this.dust.add(x + (Math.random() - .5) * .5, 1.15, z + (Math.random() - .5) * .5, (Math.random() - .5) * 2, .8 + Math.random(), (Math.random() - .5) * 2, { life: .5, size: .04, c: [.12, .09, .06], a: .8, grav: 7 });
  }
  end() {
    if (this.shown) return; this.shown = 1; this.ham.visible = false; ui.clear(); ui.buttons([]); sfx('done'); const q = clamp(.4 * this.mixQ + .24 * this.poring + .36 * (this.even ?? 0) - Math.min(.15, this.over * .012 + this.spill * .1)), n = this.o.n, r = this.res = { q: Math.round(q * 1000) / 1000 };
    ui.reveal({ name: 'Brass', grade: q > .88 ? 'As good as brass can be' : q > .7 ? 'Good brass' : q > .45 ? 'Useful brass' : 'Rough brass', bars: [['Mixing', this.mixQ], ['Pouring', this.poring], ['Hammering', this.even ?? 0]], text: `${n} sheets for wheels and plates, judged ${Math.round(q * 100)}.`, buttons: [{ label: 'Take the sheets', pri: 1, key: 'E', code: 'KeyE', fn: () => this.o.onDone(r) }] });
  }
}
void cyl;
return { Brass };
})();
const { Brass } = $craft_brass;
// ---- plot.js
const $plot = (() => {
// The story of the trade you came with, in five chapters. The words are in plotwords.js, what is left of it in town is in plotprops.js. The goldsmith's story is Osric Thale's (story.js).
// S.pl = { c: chapters done, st: 0 nothing / 1 somebody wants to see you / 2 you have been asked for something / 3 something lies on your desk, d: day of the last step, b: how often you had been down when you were asked, pre: an older game has got the thing over the desk, gc: the colour of the last pane }
// The chapters go along with your home: the third one needs a bedroom and a storeroom (that's where it was hidden), the fourth one a yard or a workroom.




  









 

let G = null; const pick = (...L) => L[Math.floor(Math.random() * L.length)];
const k9 = () => cameAs(S), W = () => PW[k9()], pl = () => S.pl ||= { c: 0, st: 0, d: S.day }, live = () => !!(G && S?.q && PW[k9()]), ch = () => W().c[pl().c], e9 = () => S.stat?.earned || 0;
const rank = () => S.gu?.[TRADE[k9()].g]?.r || 0, down = () => (S.dv?.n || 0) + (S.dl9?.fl || 0), H = () => Object.values(S.hs || {}), wait = ms => new Promise(r => setTimeout(r, ms));
const grand = () => Dw.big() || Dw.isHome('manor') || !!S.mn?.own && !Dw.home(), roomy = () => grand() || H().some(h => h.r) || !Dw.home() && e9() >= 5000;
const GATE = [() => S.debt <= 0 && (!Dw.newWay() || S.q.done.includes('debt')), () => rank() > 0 || e9() >= 1200, roomy, () => grand() || H().some(h => h.y || h.w?.length) || e9() >= 9000, () => rank() > 1 || e9() >= 18000];
const ready = () => { const o = pl(); return o.c < 5 && !o.st && S.day >= o.d + (o.c ? 2 : 1) && GATE[o.c](); };

// ---------- what they ask you for ----------
function have(q = ch()?.need) { // everything of it that you have, or null as long as it isn't enough
  if (!q) return null; if (q.go) return [q];
  if (q.d) { const L = fits9(k9(), q.d, .35), n = q.n || 1; return L.length >= n ? L.slice(0, n) : null; }
  if (q.glass) { const L = S.items.filter(i => i.gc && !i.l9 && !i.rent); return L.length ? L : null; }
  if (q.ore) return (S.ore[q.ore] || 0) + (S.bag?.ore?.[q.ore] || 0) >= q.n ? [q] : null;
  if (q.w) return (S.mw?.st?.[q.w]?.n || 0) >= q.n ? [q] : null;
  if (q.crop) return (S.fm?.st?.[q.crop]?.n || 0) >= q.n ? [q] : null;
  if (q.ale) { const c = (S.bw?.c || []).find(c => c.k === 'ale' && c.n >= q.ale); return c ? [c] : null; }
  if (q.soup) return (S.inn?.c || []).filter(c => c.r === 'vegsoup' && !c.nm).reduce((a, c) => a + c.n, 0) >= q.soup ? [q] : null;
  if (q.trip) return down() > (pl().b ?? down()) ? [q] : null;
  return null;
}
function hand(q, L) {
  if (q.d || q.glass) for (const it of L) hand9(k9(), it);
  else if (q.ore) { let n = q.n; const a = Math.min(n, S.ore[q.ore] || 0); S.ore[q.ore] -= a; n -= a; if (n > 0) S.bag.ore[q.ore] -= n; } else if (q.w) S.mw.st[q.w].n -= q.n; else if (q.crop) Fm.take(q.crop, q.n);
  else if (q.ale) { L[0].n -= q.ale; if (L[0].n <= 0) S.bw.c = S.bw.c.filter(c => c !== L[0]); } else if (q.soup) { let n = q.soup; for (const c of S.inn.c.filter(c => c.r === 'vegsoup' && !c.nm)) { const m = Math.min(n, c.n); c.n -= m; n -= m; } S.inn.c = S.inn.c.filter(c => c.n > 0); }
  changed('stock');
}
const where = q => q.ore ? 'mine' : q.crop ? 'farm9' : S.sm?.[k9()] ? RID9(k9()) : 'home'; // where you would go for it

// ---------- in the morning, and on your desk ----------
function morning(L) {
  if (!live() || !ready()) return; const o = pl(); o.d = S.day;
  if (!o.c && !Dw.newWay() && !o.pre) { o.st = 3; L.push(Dw.home() ? 'There’s something new on your desk.' : 'Somebody has left something for you. It’s lying under the order board.'); return; }
  o.st = ch().find ? 3 : 1; L.push(ch().call);
}
const old = p => Dw.home() ? p : p.replace('It’s hanging on the wall over your desk now.', 'You’ve wrapped it in a cloth and put it away in your chest.'); // the house in Tinker's Lane has no desk
function onDesk(then) { // true: something was lying there, and you're reading it
  if (!live() || pl().st !== 3) return false; const o = pl(), pre = !o.c && !o.pre, n = pre ? W().pre : ch().find; sfx('page');
  P.note(n[0], pre ? n[1].map(old) : n[1], () => { if (pre) o.pre = 1; o.st = 1; changed('own'); G.dirty = true; G.save(); if (then) then(); else toast(pre ? ch().call : `${CAST[ch().by].n} should see this.`, '', 6000); }); return true;
}
// Whatever you have found stays in the drawer
const deskRows = () => !live() ? [] : W().c.filter((c, i) => c.find && (i < pl().c || i === pl().c && (pl().st === 1 || pl().st === 2))).map(c => P.row(c.find[0], 'In the drawer', null, btn('Read', () => P.note(c.find[0], c.find[1]))));
// The goal in the corner of the screen and in the ledger
const active = () => {
  if (!live()) return []; const o = pl(), c = ch(), t = W().t; if (!c) return [];
  if (o.st === 3) return [{ t, s: Dw.home() ? 'There’s something new on your desk at home. Have a look at it.' : 'Something for you is lying under the order board in your workshop.', at: 'home' }];
  if (o.st === 1) return [{ t, s: c.by === 'cecily' && (S.hour < 8 || S.hour > 19.4) ? 'Cecily Marsh will be back on the bench in front of the herb shop at eight in the morning.' : `Talk to ${CAST[c.by].n}.`, at: c.by }]; if (o.st === 2) return [{ t, s: c.task, at: have() ? c.to || c.by : where(c.need) }];
  return o.c === 2 && S.day >= o.d + 2 && !roomy() ? [{ t, s: MORE9, at: 'gideon' }] : [];
};

// ---------- the people ----------
async function pass(h, then) { // some time goes by
  close(true); G.busy = true; await fade(true); if (h > 0) G.clock(h); G.cur?.light?.(true); await wait(420); G.busy = false; then(); await fade(false);
}
async function out(v, who, then) { // both of you go out to look at it
  close(true); const [a, b] = v.h || [0, 30]; if (S.hour < a) G.clock(a - S.hour); else if (S.hour > b) G.clock(a + 24 - S.hour); Pp.fit(G.city); if (v.who && who) Pp.guest(G.city, who, v.who, v.p); if (v.farm) { Pp.fest.on = 1; await G.toFarm(v.farm); } else await G.toCity([v.p[0], v.p[1], v.p[2] + Math.PI]); /* the town counts it from the other side */ const m = v.farm ? 'farm' : 'city'; for (let i = 0; i < 60 && (G.busy || G.mode !== m); i++) await wait(150); await wait(1400); then();
}
function finish() {
  const o = pl(), c = ch(), i = o.c, w = c.thanks && Object.keys(c.thanks)[0] || c.by, v = i === 4 ? Pp.VIEW[k9()] : null, got = []; o.c++; o.st = 0; o.d = S.day; delete o.b;
  if (c.pay) { earn(c.pay); got.push(crowns(c.pay)); } warm$plot(w, 10); S.rep.commons += 3 + i; S.rep.renown += i * 2; if (i === 2 || i === 4) { (S.tw ||= {}).sp = (S.tw.sp || 0) + 1; got.push('a skill point'); } changed('own'); G.dirty = true; G.save();
  const end = () => { sfx('quest'); if (got.length) toast(`You’ve earned ${got.join(' and ')}.`, 'good', 6000); if (i === 4) toast(`That was the last chapter of “${W().t}”.`, 'good', 8000); }, talk = () => c.thanks ? chain(w, c.thanks[w], end) : end(), next = () => v ? out(v, w, talk) : talk();
  if (c.scene) pass(v ? 0 : Math.max(0, Math.min(2, 19 - S.hour)), () => P.note(c.scene[0], c.scene[1], next)); else next();
}
manners.push(k => { // they begin with it themselves
  if (!live()) return false; const o = pl(), c = ch(); if (!c || o.st !== 1 && o.st !== 3 || !c.say[k]) return false;
  const go = () => chain(k, c.say[k], () => { if (!c.need) return finish(); o.st = 2; o.d = S.day; o.b = down(); sfx('quest'); changed('own'); G.save(); }); if (o.st === 3) onDesk(go); else go(); return true;
});
manners.push(k => { if (!G || !S?.q || S.debt > 0) return false; const t = more(k); if (!t) return false; warm$plot(k, 3); chain(k, [t], () => {}); return true; }); // what they say once you have learned several trades
ASKERS.push(k => {
  if (!live() || pl().st !== 2) return []; const c = ch(), q = c.need; if (k !== (c.to || c.by)) return []; const L = have(); if (!L) return []; const give = (t, l) => ({ t, note: 'New', fn: () => { if (q.glass) { const a = tintOf(l[0]).abs; pl().gc = a.map(x => +(.02 + .9 * Math.exp(-x * 2.1)).toFixed(3)); } hand(q, l); sfx('done'); finish(); } });
  return q.glass ? L.slice(-5).reverse().map(it => give(`Give her this for the last pane: ${itemName(it).toLowerCase()}, ${tintOf(it).n.toLowerCase()}`, [it])) : [give(c.give, L)];
});

// Cecily, who sits on her bench in front of the herb shop by day
PLACES.cecily ||= [Pp.BENCH[0], Pp.BENCH[1] + 1.2, Math.PI];
TALK2.cecily = () => { const back = TALK2.cecily; say('cecily', pick('Good morning. Sit down for a moment, if you like. The sun’s just come round the corner.', 'Is that you? I can’t see much any more, but I know how you walk.', 'I can smell the flowers from here. They’re doing well.'), [
  topic('cecily', 'Ask how she is', 'I’ve slept on straw since the autumn, so I’m not going to complain about a bench. I can see light and dark. That’s enough to find the door.', back),
  topic('cecily', 'Ask how she knows the herbs', 'I smell them, and I rub a leaf between my fingers. Sage is like a cat’s tongue, and mint is cold. I learned all the names when I could still read them. As it turns out, I never needed the labels.', back),
  topic('cecily', 'Ask about Liv', 'She’s quick, and she’s careful, and she argues with me. I’ve only ever had two pupils who did all three. She writes every week, and Bettany reads it out to me.', back),
  topic('cecily', 'Ask about Bettany', 'She’s the best friend I’ve got, and she drowns everything that has roots. I’ve told her that sage likes it dry. She said that it looked thirsty.', back), bye()]); };

// ---------- in town ----------
function use(id) { if (!/^pl9:/.test(id)) return false; const n = PW[k9()]?.look?.[id.split(':')[1]]; if (n) P.note(n[0], n[1]); return true; }
extra$plot.use['pl9:c:0'] = () => use('pl9:c:0'); // the table on the farm
const fit = () => Pp.fit(G?.city);
function bind(g) { G = g; }
return { have, morning, onDesk, deskRows, active, use, fit, bind };
})();
const { onDesk, deskRows } = $plot;
const Pl9 = $plot;
// ---- opening.js
const $opening = (() => {
// The first morning of everybody who isn't a goldsmith: your own letter, your own door, somebody who waits for you there, your own rooms, and a debt that is yours. The words are in openwords.js, where you live is in dwell.js.
// The goldsmith still begins with Osric Thale's house (story.js). For everybody else that house stands empty in Tinker's Lane, until they buy it from Hesper, and Thale's own story begins with that.
// meet9 > home9 > first9 > sale9 > ask9 > fav9 (starts.js; the miner: ore > sell > furnace > melt > ask9 > fav9) > debt > stall or mark9 > appr > journey > shop > standing > free
// Flags in S.q.f: meet9 you have met whoever waits for you, home9 you have seen your rooms, jo9 you know Josse, th1 you have stood in front of Thale's house, th2 you have been in it. S.nb9: a game that begins like this



 

  






 

let G = null; const PRICE = 900;
const f = () => S.q.f, k9 = () => cameAs(S), nw = () => Dw.newWay(), W = () => OW[k9()], owe = () => nw() && S.debt > 0 && S.debt9 !== 'th' ? W().owe : null;
const v = q => typeof q === 'function' ? q() : q, own = (q, key, mine) => { const was = q[key]; q[key] = () => nw() ? mine(() => v(was)) : v(was); };

// ---------- the goals ----------
Object.assign(QUEST, {
  meet9: { t: () => W()?.where[0], s: () => W()?.where[1], at: () => k9() === 'mine' ? 'bram' : Dw.door(), when: () => f().meet9, next: 'home9' },
  home9: { t: () => k9() === 'mine' ? 'Your hut' : k9() === 'farm' ? 'Your house' : 'Your rooms', s: () => k9() === 'mine' ? 'Your hut stands in the yard of the mine, not far from the gate. Go in and have a look around.' : k9() === 'farm' ? 'Go into your house and have a look around.' : 'You live behind your workshop. Go through the door at the back and have a look around.', at: 'home', when: () => f().home9, next: () => k9() === 'mine' ? 'ore' : 'first9' },
});
own(QUEST.first9, 's', was => k9() === 'farm' ? 'One of your four strips is ripe. They’re across the yard from the house. Dig up the potatoes.' : was()); own(QUEST.first9, 's', was => k9() === 'delve' && !f().sw9 ? 'Take the old sword from the rack in your shaft house, and put it on. Then climb down the shaft and look around on the first floor.' : was()); own(QUEST.first9, 'at', was => k9() === 'farm' ? 'farm9' : was());
own(QUEST.sale9, 's', was => k9() === 'farm' ? 'Sell some of what you’ve brought in. You can do that in Gudrun’s store on Linden Square. It’s the house with the wheat over the door.' : was());
own(QUEST.furnace, 's', () => 'Buy a clay furnace from Corwin Ashe in Tinker’s Lane. It costs 30 crowns, and there’s room for it on the hearth in your hut.');
own(QUEST.melt, 's', () => 'Melt some ore into a bar on the hearth in your hut. Silver on its own is a good start.');
{ const was = QUEST.melt.next; QUEST.melt.next = () => nw() ? 'ask9' : was; }
own(QUEST.ask9, 't', was => f().jo9 ? was() : 'The lamplighter'); own(QUEST.ask9, 's', was => f().jo9 ? was() : 'An old man was at your door and asked for you. His name is Josse, and he lights the street lamps. You’ll find him in Tinker’s Lane.');
own(QUEST.debt, 't', () => W().owe[0]); own(QUEST.debt, 's', () => `${W().owe[1]}. Pay ${crowns(S.debt)} to Hesper Quill at the Assay House, on the east side of the square.`);
{ const was = QUEST.debt.next; QUEST.debt.next = () => nw() && k9() === 'mine' ? (f().e1 = S.stat.earned || 0, 'mark9') : was(); }
own(QUEST.mark9, 'at', was => k9() === 'mine' ? 'mine' : was());
// Without Thale's house there is no Thale either. His part of the story comes in as soon as the house is yours
const thale = (id, then) => { const was = QUEST[id].next; QUEST[id].next = () => nw() && !(Dw.thale() && !f().pendant) ? then : v(was); };
const later = () => !f().pendant && Dw.thale() ? 'askpendant' : f().page0 && f().page1 ? 'pages' : 'free';
thale('sell3', 'appr'); thale('mark9', 'appr'); { const was = QUEST.standing.next; QUEST.standing.next = () => nw() ? later() : v(was); }
{ const was = QUEST.grave.next; QUEST.grave.next = () => { if (!nw()) return v(was); for (const id of ['appr', 'journey', 'shop', 'standing']) if (!QUEST[id].when()) return id; return 'pages'; }; }
own(QUEST.free, 't', was => S.q.f.end ? was() : `${TRADE[k9()].one[0].toUpperCase() + TRADE[k9()].one.slice(1)} in Caldmere`); // halls.js finds something to do afterwards

// ---------- the people ----------

const meeting = k => nw() && k9() === k && !f().meet9; hooks.meet = meeting; hooks.meets = k => TRADE[k].who;
manners.push(k => {
  if (!G || !S?.q || !nw()) return false; const q = S.q.id, t = k9();
  if (k === TRADE[t].who && !f().meet9) { chain(k, t === 'mine' ? [...W().meet, SAY9.dig] : W().meet, () => { f().meet9 = 1; if (t === 'mine') f().bram = 1; warm$opening(k, 8); sfx('key'); check(); G.save(); }); return true; }
  if (k === 'josse' && !f().jo9) { f().jo9 = 1; const w = q === 'ask9' ? Starts.ask() : null; chain('josse', [JO, ...(w || [])], () => { if (w) { f().ask9 = 1; check(); } G.save(); }); return true; }
  if (k === 'bram' && !f().bram) { chain('bram', SAY9.bram, () => { f().bram = 1; check(); G.save(); }); return true; }
  return false;
});
manners.unshift(manners.pop()); // before starts.js, because it would let Josse ask without telling you who he is
folk9.push(I => { if (meeting('farm')) I.who('gudrun', 3.4, -4.6, 0, 'hips', { r: 3.4 }); });

// What other files say differently to somebody who came like this
Object.assign(start9, { nw: () => nw() && !Dw.thale(), here: () => !nw() || Dw.thale(), new: nw, owe, say: k => nw() ? SAY9[k] || '' : '', thale: () => !nw() || Dw.thale() || !!f().th1 });
{ const was = start9.miner; start9.miner = () => !nw() && was(); }
{ const was = start9.find; start9.find = () => nw() ? 'wrapped in an old glove, the kind that miners wear.' : was(); }
{ const last = Object.getOwnPropertyDescriptor(PAGES[4], 1), plain = PAGES[4][1]; void plain; if (last?.get) Object.defineProperty(PAGES[4], 1, { configurable: true, get: () => nw() ? Starts.LASTPAGE : last.get() }); }
{ const was = start9.hall, other = () => !(S.rank > 0); start9.hall = () => !nw() ? was() : !other() ? '' : S.debt > 0 ? NODEBT : rankAny() > 0 ? '' || was() : HI[k9()]; }
{ const was = start9.guilds; start9.guilds = back => nw() && k9() === 'mine' ? rankAny() > 0 ? [] : [{ t: 'Ask about a guild for your own trade', fn: () => say('ysolde', JOINM, [{ t: 'Something else', fn: back }, bye()]) }] : was(back); }

// ---------- the empty house in Tinker's Lane ----------
function locked() { if (S.gd?.own && f().th1 && !S.hs?.[S.hm]?.y) return G.toGarden(); f().th1 = 1; G.save(); P.note('The house in Tinker’s Lane', TH.door); }
const buy = () => { if (!pay(PRICE)) return toast('You don’t have enough money for that.', 'bad'); S.th9 = 1; sfx('coins', 8); changed('own'); chain('hesper', [TH.yes, GOLD9], () => { f().page0 = 1; G.city?.refresh?.(); G.page(0, () => { if (S.q.id === 'free') go('askpendant'); check(); G.save(); }); }); };
ASKERS.push(k => {
  if (k !== 'hesper' || !S || !nw() || Dw.thale() || !f().th1) return []; if (S.debt > 0) return [{ t: TH.ask, fn: () => say('hesper', TH.busy, [bye()]) }];
  const end = () => say('hesper', TH.tell[2], [{ t: `Buy the house for ${crowns(PRICE)}`, off: S.money < PRICE, fn: buy }, bye('Not now')]), two = () => say('hesper', TH.tell[1], [{ t: 'Go on', fn: end }]); return [{ t: TH.ask, fn: () => say('hesper', TH.tell[0], [{ t: 'Go on', fn: two }]) }];
});
const active = () => {
  if (!S?.q || !nw()) return []; const L = [];
  if (!Dw.thale() && f().th1 && S.debt <= 0) L.push({ t: 'The empty house', s: `You could learn to be a goldsmith in the empty house in Tinker’s Lane. Hesper Quill sells it for ${crowns(PRICE)}.`, at: 'hesper' });
  if (Dw.thale() && (!S.own.furnace && !S.own.bench || !S.own.bench)) L.push({ t: 'A goldsmith’s bench', s: 'Osric Thale’s workshop is yours, and it’s empty. Corwin Ashe, across the lane, sells a bench for 65 crowns.', at: 'corwin' });
  return L;
};

// ---------- your own rooms ----------
const seen = () => { f().inside = 1; };
function firstIn(k) { // true: the rooms have said something themselves
  if (!Dw.home()) return false;
  if (!k) { if (!nw() || f().th2) return !!f().inside; f().th2 = 1; seen(); setTimeout(() => P.note('Thale’s workshop', TH.first, () => G.save()), 700); return true; }
  if (f().home9 || !nw()) { const was = f().inside; seen(); return !!was || !nw(); } f().home9 = 1; seen(); setTimeout(() => P.note(k9() === 'mine' ? 'Your hut' : k9() === 'farm' ? 'Your house' : 'Your rooms', W().rooms, () => { check(); G.save(); }), 900); return true;
}
function leave() { if (Gro.leave()) return; const k = Dw.tradeOf(G.cur.o.k); return k === 'mine' ? G.toCity('hut9') : k === 'farm' ? G.toFarm('house') : G.toRoom(RID9(k), 'home9'); }
const fire = () => P.note('The hearth', FIRE);
function hut() { return Dw.isHome('mine') ? G.toShop('door') : Gro.tenants('mine') ? Gro.tenantNote('mine') : P.note('The hut by the mine', ['The shutters are closed, and there’s a padlock on the door. Somebody has chalked a number on it: 111.']); }
hooks.home = k => Dw.isHome(k) ? G.toShop('door') : P.note('The door at the back', ['Somebody else lives behind here. You can hear plates, and a chair that needs oiling.']);
function desk() {
  const k = Dw.home(), th = thingOf(); if (!k) return P.orders(); if (onDesk()) return;
  P.sheet('Your desk', 'Letters, orders, and the book with everything that you own', () => [P.rows(
    P.row('Your orders', S.orders.length ? `${S.orders.length} ${S.orders.length === 1 ? 'order' : 'orders'} on the board` : 'Nothing on the board at the moment', null, btn('Read', () => { close(true); P.orders(); })),
    ...Gro.deskRow(),
    P.row('The ledger', 'Your quests, your money and your town', null, btn('Open', () => { close(true); P.ledger(); })),
    th ? P.row(th.t, th.k === 'farm' ? 'Next to the desk' : 'Over the desk', null, btn('Look at it', () => P.note(th.t, th.p))) : null, ...deskRows(),
    nw() ? P.row('The letter', 'It’s how you got here', null, btn('Read', () => P.note('A letter', letter(Me.full())))) : null), el('div', 'acts', btn('Close', () => close()))], { size: 'mid' });
}
const letter = full => { if (!nw()) return Starts.letterFor(LETTER, full); const L = W().letter; return full ? [`To ${full},`, ...L] : L; };
function moved() { setTimeout(() => { P.note('Rooms of your own', MOVED); G.save(); }, 2600); }
function bind(g) { G = g; }
return { PRICE, meeting, locked, active, firstIn, leave, fire, hut, desk, letter, moved, bind };
})();
const Op = $opening;
// ---- chapel.js
const $chapel = (() => {
// The chapel: Brother Osmund, the candles and the bell. The room itself is in rooms4.js, weddings are in wedding.js.
// S.chp: { c: [[which candle, the last day it burns]], bell: the day you last rang it, n: how many candles, met }











let G = null; const C = () => { const c = S.chp ||= {}; c.c ||= []; return c; };

Object.assign(FOLK, {
  osmund: { bd: 19, at: 'The chapel in St Orrin\u2019s Yard', love: ['candle', 'tea', 'd:candlestick', 'posy'], like: ['cake', 'cheese', 'scarf', 'sweets', 'm:ag'], hate: ['wine', 'pipe'],
    g: ['For me? Oh, how lovely! Thank you! I\u2019ll put it where I can see it from my bed.', 'That\u2019s very good of you. I can use that every day.', 'Thank you, my friend. Very kind.', 'Ah. That\u2019s not really for me, I\u2019m afraid. But somebody will be glad of it.'],
    up: { 1: ['You speak nice and clearly. Most people either whisper or shout, and I don\u2019t hear any of it.', 'I\u2019ve started to put the thick candles out for you. They burn for two days.'], 2: ['I\u2019ve got eleven hives behind the wall. In the first years I had one, and I got stung every day. I don\u2019t get stung now. I think that they\u2019ve just got used to me.', 'You can light two candles from now on, if you like. People will tell you that it\u2019s one each. I\u2019m the one who makes the rules in here, and I say two.'], 3: ['In the Hunger Winter I rang the bell every time that somebody had died. There was a week in January when I rang it forty times. After that my ears were gone. I\u2019ve never told anybody that it was the bell. They all think that it\u2019s my age.', 'I\u2019ve made you some polish out of beeswax. Try it on your work, it brings the shine out.'], 4: ['I\u2019m seventy-eight. I\u2019ve written down who gets the hives, and who gets my good boots. And I\u2019d like you to have this.', 'It\u2019s the first candle that I ever made here. It\u2019s crooked, and I never lit it. I always thought that I\u2019d know what it was for one day.'] },
    perk: { 1: 'Your candles in the chapel burn for two days', 2: 'You can light two different candles', 3: 'His beeswax polish makes your work shine' } },
});
Object.assign(KEEPN, { osmund: 'Osmund\u2019s first candle' }); Object.assign(OUT, { osmund: [7, 21] }); Object.assign(KEEPS, { osmund: 'The chapel' });

// ---------- candles ----------
const LIGHTS = [
  ['For everybody who is underground', 'So that they all come up again in the evening.', 'dig', .9],
  ['For a steady hand', 'The old goldsmiths always lit one before a difficult piece.', 'steady', .9],
  ['For the people who buy from you', 'And for the ones who can\u2019t afford to.', 'charm', .9],
  ['For somebody who isn\u2019t here any more', 'You don\u2019t have to say who it is.', 'luck', .9],
  ['For everybody who is hungry', 'There is always somebody.', 'feast', .9, () => (S.ck?.n9 || Object.keys(S.ck?.k || {}).length) > 0],
  ['For rain at night and sun in the morning', 'The farmers come on foot from Hollin End to light this one.', 'rain', 1.1, () => S.fm?.own],
  ['For everything that needs time', 'The brewers used to light one for every new barrel.', 'cellar', 1.1, () => S.bw?.own],
  ['For the fire that mustn\u2019t go out', 'Somebody from the glassworks has always looked after this one.', 'glow', 1.1, () => S.gl?.own],
];
const cost = () => [4, 8, 20, 50, 110, 200][Math.min(5, rankAny())], lit = () => C().c.filter(q => q[1] >= S.day), days = () => lvOf('osmund') > 0 ? 1 : 0, most = () => lvOf('osmund') > 1 ? 2 : 1;
const gives = () => [...(S.chp?.c || []).filter(q => q[1] >= S.day).map(([i]) => [LIGHTS[i][2], LIGHTS[i][3]]), ...(lvOf('osmund') > 2 ? [['touch', .8]] : [])];
function candles() {
  const L = lit(), full = L.length >= most(); sheet('Light a candle', `${crowns(cost())} into the box. ${days() ? 'It burns until tomorrow night' : 'It burns until tonight'}`, () => [rows(...LIGHTS.map(([t, d, s, x, if9], i) => { if (if9 && !if9()) return null; const on = L.some(q => q[0] === i); return row(t, `${d} ${sayStat(s, soft(s, x))}.`, null, on ? el('span', 'tag', 'Burning') : btn('Light it', () => { if (!pay(cost())) return; const c = C(); c.c = [...lit(), [i, S.day + days()]]; c.n = (c.n || 0) + 1; close(true); sfx('ignite'); warm$chapel('osmund', 1); changed('wear'); toast(['You light it on the flame of the one next to it, and stand there for a moment.', 'It takes a while until the wick catches. Then it burns quite steadily.', 'You put it in the front row, where it is warm.'][c.n % 3], 'good', 5000); G.save(); }, { pri: !full, off: full || S.money < cost(), note: full ? most() > 1 ? 'You have lit two' : 'One is burning already' : '' })); }))], { size: 'mid' });
}

// ---------- the bell ----------
function bell() {
  const h = S.hour % 24, c = C(), noon = h >= 11.5 && h < 13; if (S.love?.eng && !noon) return say('osmund', 'Not yet, not yet! You\u2019ll get your bell on the day.', [bye()]);
  if (!noon) return toast('The bell is rung at noon. It would only frighten people at this time of the day.', '', 5000); if (c.bell === S.day) return toast('It has already struck twelve today.', '', 4000);
  c.bell = S.day; c.bn = (c.bn || 0) + 1; for (let i = 0; i < 6; i++) setTimeout(() => sfx('bell', i % 2 ? 262 : 294), i * 850); S.rep.commons = Math.min(100, (S.rep.commons || 0) + 1); warm$chapel('osmund', 2); G.save();
  toast(c.bn === 1 ? 'You pull, and nothing happens. Then the rope goes up and nearly takes you with it, and high above you the bell begins to ring.' : ['The bell rings out over the roofs. Somewhere in the market people are putting their work down.', 'You have got the hang of it by now. You only have to let go in time.', 'Twelve o\u2019clock. All over the city people look up from what they are doing.'][c.bn % 3], 'good', 7000);
}

// ---------- Brother Osmund ----------
TALK2.osmund = () => {
  const back = TALK2.osmund, c = C(), met = c.met; c.met = 1; const h = S.hour % 24, P = ['Come in, come in! Mind the step. No? There isn\u2019t one? Then I\u2019ve been stepping over nothing for thirty years.', 'Good to see you. You\u2019ll have to speak up a little, I\u2019ve got the wax bees in my ears today.', 'Sit down for a while, if you like. Nobody is going to ask you what you want here.', 'I\u2019ve just swept, and look at it. It\u2019s the wind, it comes in under the door.', 'You smell of smoke. That\u2019s good. The bees don\u2019t mind smoke.'];
  say('osmund', !met ? as9('osmund') : h >= 11.5 && h < 13 && c.bell !== S.day ? 'It\u2019s nearly time for the bell. Would you do it for me today? My shoulder is bad. Just pull it down slowly, and then let go. The letting go is important.' : P[S.day % 5], [
    topic('osmund', 'Ask about the windows', 'There\u2019s one for every trade. The miners paid for that one, and the ship is from the harbour people. They argued about who gets to be nearer to the front, so the glazier drew lots. The jewellers were last. They complained about it for eleven years.', back),
    topic('osmund', 'Ask about the big window', 'That\u2019s the mountain, and St Orrin\u2019s lamp in front of it. He went into the mine with it to look for lost people, and he always found them. In the end they never found him, but the lamp stood at the entrance in the morning, and it was still burning. That\u2019s the story, anyway. I like it.', back),
    topic('osmund', 'Ask about the bees', 'They\u2019re on the south side, behind the wall. All of the candles in here come from them. They fly as far as Hollin End, you know, for the lime trees. If you ever see a very tired bee on the road, it\u2019s probably one of mine.', back),
    ...(!S.love?.home ? [topic('osmund', 'Ask whether people still get married here', 'Married? Oh, yes! Seven couples last year! I do love a wedding. When you\u2019ve got somebody, come and see me. But live together for a few days first, that\u2019s my advice. Then you know whether you can stand each other at breakfast.', back)] : []), bye()]);
};

function bind(g) {
  G = g; Town.annex.chapel = { arrive: () => { }, use: (id, room) => { void room; if (id === 'candle') candles(); else if (id === 'bell') bell(); } }; Town.extra.push(['The chapel', { gives }]);
}
return { gives, bind };
})();
const Chapel = $chapel;
// ---- enamel.js
const $enamel = (() => {
// Enamel at home: who can do it, what it costs, and what happens to the piece. The patterns are in enamelwork.js, the work at the bench is in craft_enamel.js.
// Corwin gets a small kiln in once you make glass in three colours of your own (morning). S.en: { d: the day he wrote, n: { pattern: how many good ones }, t: good ones altogether, k: patterns that you have found since, c: the colours you used last }














let G = null; const bind = g => { G = g; G.enamel = open; G.enMorning = morning; };
const F = () => { const e = S.en ||= {}; e.n ||= {}; e.t ||= 0; e.k ||= []; return e; }, AT = [2, 4, 6, 9, 12, 16], HEART = 5;
const shades = () => { const g = Gc.st(); return [...(g.co || g.sh.length ? [Gc.WHITE] : []), ...g.sh]; }, rods = id => id === 'w' ? 99 : Gc.st().rods[id] || 0, low1 = t => t.charAt(0).toLowerCase() + t.slice(1), nm = q => q.u ? q.n : low1(q.n), css = q => { const o = q.o || 0, m = (patch(q, 1.5 + (1 - o)).match(/[\d.]+/g) || [200, 200, 200]).slice(0, 3).map(Number), k = o > .5 ? 1 : .80; return `rgb(${m.map((v, i) => Math.round(v * k * (o > .5 ? 1 : [.94, 1, 1.03][i]))).join(',')})`; }; /* you see the metal through clear glass, so it is a little darker than white */
const known = () => [...EFIRST, ...(S.en?.k || [])];
// A message in the morning: three colours of your own, a goldsmith's bench, and a few finished pieces
function morning(L) { if (S.en || !S.own.bench || (S.stat.made || 0) < 12 || Gc.st().sh.length < 3 || !Object.keys(Gc.st().rods).length) return; F().d = S.day; L.push('There’s a note from Corwin Ashe under the door. “A small oven came in with a cart of old tools. It’s for enamel, which is coloured glass, melted onto silver or gold. You need somebody who makes good glass for that, and it seems that’s you. It’s standing in my shop, if you want it.”'); }

const need = it => clamp(Math.round(Math.pow(DESIGNS$enamel[it.design].mass, .55) * .5), 1, 8), byHeart = p => (S.en?.n[p] || 0) >= HEART, heartQ = () => Math.min(.94, .80 + .03 * X.sk('gquill') + .02 * X.sk('both47')), worth = it => priceParts(it).total;
// What the piece is like with enamel on it. Good work makes it better, and clumsy work can spoil it a little
const laid = (it, p, C, q) => ({ ...it, ...(X.sk('both47') ? { b: Math.round(((it.b || 1) + .08) * 100) / 100 } : {}), em: { p, c: C.map(css), n: nm(C[2]) }, sc: { ...it.sc, ena: Math.round(q * 1000) / 1000 }, q: Math.round(clamp(q >= .4 ? it.q + (1 - it.q) * .22 * (q - .4) / .6 : it.q - (.4 - q) * .12) * 1000) / 1000 });
const L0 = { it: null, p: 'petal', c: null };
const stat = (a, b) => el('div', 'stat', el('span', '', a), el('span', '', b));
function open() {
  const P = L0, all = S.items.filter(i => canFil(i) && !i.fg && !i.em && !DESIGNS$enamel[i.design].apart); if (!all.includes(P.it)) P.it = all.sort((a, b) => worth(b) - worth(a))[0] || null; if (!known().includes(P.p)) P.p = EFIRST[0];
  sheet('Enamel', 'Your own glass, melted onto jewellery that is finished', draw => {
    const it = P.it, sh = shades(), want = it ? need(it) : 1; if (!P.c) P.c = (S.en?.c || []).slice(); for (let i = 0; i < 3; i++) if (!sh.some(q => q.id === P.c[i])) P.c[i] = (sh.filter(q => !P.c.includes(q.id) && rods(q.id) >= want)[0] || sh[i % sh.length])?.id; const C = P.c.map(id => sh.find(q => q.id === id)), use = {}; for (const q of C) if (q && q.id !== 'w') use[q.id] = (use[q.id] || 0) + want; const lack = C.find(q => q && rods(q.id) < (use[q.id] || 0)), ok = it && C.every(Boolean) && !lack, v0 = it ? worth(it) : 0, v = q => worth(laid(it, P.p, C, q)), n = S.en?.n[P.p] || 0;
    const colour = (i, t) => el('div', '', el('small', 'note', t), el('div', 'chips', ...sh.map(q => { const b = btn(q.n, () => { P.c[i] = q.id; sfx('click'); draw(); }, { cls: P.c[i] === q.id ? 'on' : '', note: q.id === 'w' ? '' : `${rods(q.id)} rods` }), d = el('i', 'swatch'); d.style.background = css(q); b.prepend(d); return b; })));
    return split(el('div', '', h4('Which piece'), all.length ? grid(...all.map(i => itemCell(i, () => { P.it = i; draw(); }, i === it ? 'on' : ''))) : empty(S.items.some(i => canFil(i)) ? 'All the pieces that have room for it are decorated already.' : 'You have nothing with room for it. It needs a smooth plate or a band: a plain ring, a signet, a bangle, a medallion, a bowl, a crown.'),
      h4('Which pattern'), grid(...known().map(k => { const c = el('canvas'); c.width = c.height = 150; if (C.every(Boolean)) drawEn(c, k, C.map(css)); const q = el('button', 'cell' + (k === P.p ? ' on' : ''), c, el('b', '', EPAT[k].n), el('small', '', byHeart(k) ? 'By heart' : `Up to ${Math.round(30 * EPAT[k].k)}% more for the work`)); q.onclick = e => { e.stopPropagation(); sfx('click'); P.p = k; draw(); }; return q; })),
      h4('Which colours'), colour(0, 'The large shapes'), colour(1, 'The small shapes'), colour(2, 'Everything else')),
    el('div', '', it && C.every(Boolean) ? el('div', 'bigpic', pic.item(laid(it, P.p, C, .9))) : null, el('div', 'bigv', EPAT[P.p].n), el('p', 'note', EPAT[P.p].d), it ? stat('Uses', `${want} ${want > 1 ? 'rods' : 'rod'} of each colour`) : null, it ? stat('Worth now', crowns(v0)) : null, it && C.every(Boolean) ? stat('Worth afterwards', `${fmt(v(.45))} to ${crowns(v(.95))}`) : null, n ? stat('Good ones so far', String(n)) : null,
      el('div', 'acts', btn('Start work', () => { close(true); start({ it, p: P.p, C, use }); }, { pri: 1, key: 'E', code: 'KeyE', off: !ok }), byHeart(P.p) ? btn(`By heart: ${Math.round(heartQ() * 100)}, worth ${ok ? fmt(v(heartQ())) : ''}`, () => { close(true); finish({ it, p: P.p, C, use }, heartQ(), 1); }, { off: !ok }) : null), lack ? el('p', 'warn', `There aren’t enough rods of ${nm(lack)}. You draw them at the glassworks.`) : null, it && !byHeart(P.p) ? el('p', 'note', `After ${HEART - n} more good ${HEART - n > 1 ? 'ones' : 'one'} in this pattern, you will know it by heart.`) : null));
  });
}
function start(o) {
  const { it, p, C } = o, v0 = worth(it), back = () => G.toShop('bench'); G.stage(() => new EnamelBench({ it, al: alloy$enamel(it.comp), p, c: C.map(css), names: C.map(nm), name: low1(itemName(it)), steady: Math.min(1, .5 * X.sk('gquill')), watch: Math.min(1, .5 * X.sk('gquill')),
    describe: r => { const n = laid(it, p, C, r.q), v = worth(n); return { name: itemName(n), grade: String(Math.round(r.q * 100)), bars: [['Colours', r.fill], ['Fire', r.fire], ['Level', r.rub]], text: v >= v0 ? `It was worth ${fmt(v0)}. Now it is worth ${crowns(v)}.` : `It was worth ${fmt(v0)}, and now it is only worth ${crowns(v)}.` }; },
    onCancel: () => sheet('Put it down?', 'You can brush the powder off again. The piece is unharmed, and you keep your rods.', () => el('div', 'acts', btn('Keep working', () => close(), { pri: 1 }), btn('Put it down', () => { close(true); back(); })), { size: 'small' }), onDone: r => finish(o, r.q) }), 'bench');
}
function finish(o, q, heart) {
  const { it, p, C, use } = o, f = F(), n = laid(it, p, C, q), R = Gc.st().rods; Object.assign(it, { em: n.em, sc: n.sc, q: n.q, ...(n.b ? { b: n.b } : {}) }); for (const k in use) R[k] = Math.max(0, (R[k] || 0) - use[k]); f.c = C.map(c => c.id); L0.it = null; X.gain(Math.round(X.XP.make(it.design, q) * .5)); S.stat.ena = (S.stat.ena || 0) + 1; G.clock(heart ? .3 : .5); changed('stock');
  const good = q >= .72; let news = null; if (good && !heart) { f.n[p] = (f.n[p] || 0) + 1; f.t++; if (f.n[p] === HEART) toast(`You could fill in ${EPAT[p].n.toLowerCase()} with your eyes shut now. From now on you can do this pattern by heart.`, 'good', 7000); const k = AT.indexOf(f.t), id = ELATER[k]; if (id && !f.k.includes(id)) { f.k.push(id); news = id; } }
  G.save(); if (heart) { sfx('good'); toast(`${itemName(it)}: judged ${Math.round(it.q * 100)}, worth ${crowns(worth(it))}.`, 'good', 5000); return open(); }
  return Promise.resolve(G.toShop('bench')).then(() => { if (news) toast(`There was a bit of wire left, and you bent it into something new. You know another pattern now: ${EPAT[news].n.toLowerCase()}.`, 'good', 8000); });
}
return { bind, known, morning, open };
})();
const Enm = $enamel;
// ---- farmfolk.js
const $farmfolk = (() => {
// Who comes by at your farm: Posy in the evening, every other day, with the cart and with Bishop, and Gudrun early in the morning before she opens the shop.












let G = null; const bind = g => { G = g; };
const hr = () => S.hour % 24, pick = (...A) => A[S.day % A.length], here = () => G.mode === 'farm';
const posyIn = () => F$farmfolk.big() && S.day > S.fm.own && S.day % 2 === 0 && hr() >= 19.2 && hr() < 21.6, gudrunIn = () => F$farmfolk.big() && S.day > S.fm.own && S.day % 2 === 1 && hr() >= 5 && hr() < 6.95;
// while there are only the four strips: the cart that brings you there and back, and Gudrun, as long as she is teaching you
folk9.push(I => { if (F$farmfolk.pupil()) I.who('gudrun', -4.3, 13.1, PI / 2 + .1, 'hips', { r: 3.2 }); });
yard9.build.push((b, I, _, HH) => { if (!F$farmfolk.here() || F$farmfolk.big()) return; const x = 10.6, z = 12.2, y = HH(x, z); b.at(x, y, z, PI / 2 + .25); cart(b, RNG(5)); b.at(0, 0, 0, 0); b.solid(x, z, 2.6, 1.5, { y1: y + 1.2 }); I.spot('cart9', x - .4, y + .9, z, 2.7, 'Take the cart back to town'); });
folk9.push(I => { if (!F$farmfolk.big()) return; I.who('posy', 4.6, .4, -PI / 2 + .3, 'fold', { when: posyIn, r: 3.2 }); I.who('gudrun', -20.4, .8, -PI / 2, 'behind', { when: gudrunIn, r: 3.2 }); });

// Bishop, who thinks that every cabbage is his
yard9.live.push((I, dt) => { const on = !!posyIn(), w = I.w.pos, q = I.bishop; if (I.bs9) I.bs9.off = !on; if (!on) { if (q) q.o.visible = false; return; } if (!q) { const B = I.bishop = new Beast('horse', 'flaxen', { v: .3 }); B.o.position.set(10.6, I.H(10.6, -1.6), -1.6); B.o.rotation.y = .9; I.scene.add(B.o); I.bs9 = { x: 10.6, z: -1.6, hx: .5, hz: 1.1, a: .9, y0: -99, y1: 99 }; I.solids.add(I.bs9); } const B = I.bishop, d = Math.hypot(w.x - 10.6, w.z + 1.6); B.o.visible = d < 80; if (d < 80) { I.bt9 = (I.bt9 || 0) + dt; const k = I.bt9 % 17; B.update(dt, { dn: k < 10 ? 1 : 0, chew: k < 10 ? 1 : .3 }); } });
yard9.dispose.push(I => { I.bishop?.dispose(); I.bishop = null; });

const old = { posy: TALK2.posy, gudrun: TALK2.gudrun }, met = k => { const f = S.fm.mt ||= {}, was = f[k]; f[k] ||= S.day; return !was || was === S.day; };
const root = (k, t, o) => say(k, t, [...o, bye()]);
function hint() { // the one thing on the farm that needs looking after most
  const f = S.fm, B = Object.values(f.f || {}).filter(q => q && q.s !== undefined), ripe = B.filter(q => q.s === 3 && F$farmfolk.stage(q) > 1).length, dry = B.filter(q => q.s === 3 && q.w < .15).length, weeds = B.filter(q => q.s === 3 && q.x > .5).length, poor = B.filter(q => q.s && q.n < .35).length;
  if (ripe) return 'You’ve got something ripe standing out there. It won’t spoil, it can wait for you. But every day that it stands there, nothing new is growing in that strip.';
  if (dry) return 'It’s dry over there. You can see it from the road, the leaves are hanging. It won’t die on you, but it only grows when it has something to drink.';
  if (weeds) return 'I’d pull the weeds out. They drink first, and what you’ve sown gets what’s left over.';
  if (poor) return 'The soil’s tired in some places. Put some dung on it, or sow peas or beans there. They give back what the others take out.';
  if (!f.h) return 'Start with something quick. Lettuce, spinach, turnips. Then you’ve got something to eat, and you know what your soil is like.';
  return 'Honestly? It looks good. Grandad would walk along it once with his hands behind his back and find nothing to say, and then he’d be in a bad mood.';
}
TALK2.posy = () => {
  if (!here()) return old.posy(); const back = TALK2.posy;
  root('posy', met('posy') ? 'I hope you don’t mind. I’ve come up here every other evening since I could walk, and Bishop doesn’t know any other road. He just turned in at the gate.' : pick('There’s a light in the yard again. I could see it from the bend, and I sat on the cart for a moment and just looked.', 'Evening! Bishop has already had one of your thistles. He says that they’re better than mine.', 'I’m just on my way round with the cart. It smells right here again. It smelled of nothing for nine years.', 'Don’t let me keep you. I only want to stand here for a bit and look at things growing.'), [
    topic('posy', 'Ask how the fields look to her', hint, back),
    topic('posy', 'Ask what it was like here', 'Loud! There were eleven of us at that table on a Sunday, and nine chairs. Gran cooked, and Grandad counted the potatoes. And in the evening he went round and said good night to all the animals, one after the other, with their names. We laughed at him. I do it too now, and I’ve only got a horse.', back),
    topic('posy', 'Ask about the names on the well', 'That’s Gran and Grandad. He cut them into the stone the summer before they got married. Her father was furious, because it was his well. So Grandad told him that the frost had done it.', back),
    topic('posy', 'Ask what should be sown where', 'Never the same thing twice in one place. That’s all that he ever taught me, really. Something with roots, then something with leaves, then corn, and then peas or beans, because they feed the soil. And if you’ve got animals, you’ve got dung, and then you’ve got everything.', back)]);
};
function animals() { const A = S.fm.an || []; if (!A.length) return 'Which animals? I looked over the fence and there was a sparrow. If you want some, come and look at the pens. I write down who’s for sale every morning, and I only sell the ones that I’d keep myself.'; const m = A.reduce((a, q) => a + q.m, 0) / A.length, mu = S.fm.mu || 0; if (m > .8) return 'They come when they hear you. Did you see that? You can’t buy that anywhere. That’s only from somebody turning up every day and not being in a hurry.'; if (mu > 3) return 'They’re well fed. But you wouldn’t want to lie in that straw, and they don’t want to either. Muck it out, and put the dung on your fields. It’s worth money there.'; if ((S.fm.fd || 0) < 2) return 'There’s hardly anything in the racks. Nobody’s going to starve here, there’s grass enough. But an animal that’s a bit hungry gives you half of what it could.'; return 'They’re all right. Not more than that. Take a brush with you next time, and go in without wanting anything from them. They notice that.'; }
TALK2.gudrun = () => {
  if (!here()) return old.gudrun(); const back = TALK2.gudrun; if (!F$farmfolk.big()) return root('gudrun', pick('I’m still here. My knee says hello.', 'Go on. It won’t come out of the ground because you’re looking at it.', 'That’s good earth, that. Take a bit of it in your hand. You can smell it.'), [
    topic('gudrun', 'Ask how she knows when something’s ripe', 'You look, you press it with your thumb, and then you eat one. People always want a secret, but that’s all there is. If it tastes good, it’s ripe.', back),
    topic('gudrun', 'Ask why she kept the four strips', 'My mother had me out here when I could hardly walk. I pulled up more carrots than weeds. When everybody left, I thought, somebody has to keep it warm. That’s all. And my cows like the leaves.', back)]);
  root('gudrun', met('gudrun') ? 'Good morning. I’m not here to buy anything. I’ve got an hour before I open, and I like to know who’s keeping animals out here, and how.' : pick('Morning. I’m only looking over the fence. Don’t get up because of me.', 'Morning! There’s mist on the pasture. That’s the best hour of the day, and everybody in town is asleep.', 'You’re up early. Good. They’re always up before you anyway.'), [
    topic('gudrun', 'Ask what she thinks of your animals', animals, back),
    topic('gudrun', 'Ask how often a cow has to be milked', 'Once a day, and in the same place, and don’t talk to anybody else while you do it. If you don’t come, she doesn’t give any more until you do. She won’t be ill from it, not this kind. She’ll just look at you for a long time.', back),
    topic('gudrun', 'Ask how you bring an animal to her', 'You don’t have to come with it. You tell me which one, and I fetch it myself, in the evening when it’s calm, and in the morning the meat is in your barn. And if there’s one that you don’t want me to ask about, put a mark on it. I never ask about those.', back)]);
};
void THREE; void L;
return { bind, gudrunIn, posyIn };
})();
const Folk9 = $farmfolk;
// ---- mate.js
const $mate = (() => {
// Whoever takes the other end of the long saw: the woodcutter that you have hired, or the golem that does the job. They come into the forest with you, walk in your footsteps, and when you start to saw they go round to the far handle.
// The walking is the same as that of the golems at your side (guards.js). Where the saw is at the moment comes from treework.js (saw).









let G = null, M = null; const bind = g => { G = g; };
// Who it could be, and whether you want them to come
const who = () => { const p = Crew$mate.at('forest'); return p && !p.kid && Crew$mate.here(p) && (!p.gm || p.mana > 1) ? p : null; };
const nameOf = p => p.gm ? p.nm : Crew$mate.WHO[p.id]?.n || 'Your woodcutter', wants = () => !!S.fo?.mate && !!who() && !!Kit$mate.tools().longsaw;
Kit$mate.mate.of = () => { const p = who(); return p && { n: nameOf(p), on: !!S.fo?.mate, set: v => { S.fo.mate = v ? 1 : 0; place(G?.cur, G?.mode); } }; };

const SIT = .10, A = V3(), B = V3(), H = V3(), EL = { R: V3(-.72, -.62, -.25), L: V3(.72, -.62, -.25) };
class Mate extends Guard {
  lives() { return 1; }
  body(p) { return p.gm ? golem(p) : new Person(Crew$mate.lookSpec(p.id), this.m.scene); }
  constructor(m, mode, p, i) { super(m, mode, p, i); this.R.smith = this; this.nod = .35; this.at = 'with'; this.low = 0; }
  // Over a trunk that lies in the way they climb
  hump(x, z) { let h = 0; for (const L of this.m.fell?.lying || []) { if (L.done || !L.marks?.length || !L.C?.g || L.B) continue; const e = L.ends0 ||= [L.C.g.localToWorld(V3(0, L.C.y1 || 0, 0)), L.marks[L.marks.length - 1].p.clone()], [a, b] = e, dx = b.x - a.x, dz = b.z - a.z, k = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)), d = Math.hypot(x - a.x - dx * k, z - a.z - dz * k), r = (L.r || .2) + .28; if (d < r) h = Math.max(h, Math.max(0, lerp(a.y, b.y, k) + (L.r || .2) * .8 - this.m.floor(x, z)) * Math.min(1, (r - d) / .24)); } return Math.min(h, 1); }
  // The place at the far handle, or nothing if nobody can stand there
  post(q) { const P = this.w.pos, d = q.far - .50, x = q.p.x + q.X.x * (d - .34 * q.ph), z = q.p.z + q.X.z * (d - .34 * q.ph), y = this.ground(x, P.y, z); return y === null || Math.abs(y - this.m.floor(P.x, P.z)) > .8 || q.p.y - y > 1.35 || q.p.y - y < -.05 || Math.hypot(x - P.x, z - P.z) < .8 ? null : { x, y, z }; }
  show() { } // the saw is in your hands already (treework.js)
  // Called by the figure itself, after it has moved its legs and its back and before it moves its head
  tick(dt, tk) { if (this.R.act !== 'work' || !this.q) return; void tk; const R = this.R, b = R.b, q = this.q, k = this.low, g = q.ph;
    b.spine.rotation.x += lerp(.10, .06, k) + .36 * g; b.chest.rotation.x += .08 * g; b.hips.position.z = (this.z0 ??= b.hips.position.z) + .12 * g; if (k < .99) for (const n of ['thL', 'thR']) b[n].rotation.x += (.14 * g + (n === 'thL' ? -.16 : .16)) * (1 - k); /* one foot in front of the other */
    if (k > .01) { const th = b.shL.position.length(); b.hips.position.y = lerp(b.hips.position.y, th + SIT, k); const s = (o, v) => { o.rotation.x = lerp(o.rotation.x, v, k); }; s(b.thL, -1.46); s(b.shL, 1.44); s(b.ftL, .03); s(b.thR, .16); s(b.shR, 1.42); s(b.ftR, .5); if (b.skL) { s(b.skL, -1.0); s(b.skR, .3); } }
    R.root.updateMatrixWorld(true); const w = R.root, X = q.X, Y = q.Y, to = (o, u) => w.worldToLocal(o.copy(q.p).addScaledVector(X, q.far).addScaledVector(Y, u)); H.copy(Y).transformDirection(w.matrixWorld.clone().invert()); to(A, .045); reach$mate(R, 'R', A, H, EL.R); to(B, -.075); reach$mate(R, 'L', B, H, EL.L); }
  drop() { this.R.smith = null; this.R.dispose(); }
  step2(dt) {
    const m = this.m, w = this.w, P = w.pos, p = this.p, R = this.R, X = m.fell?.X, up = P.y - m.floor(P.x, P.z) > 1.3 || !!w.frozen; this.t += dt; let sp = 0, face = null;
    if (!up) { if (P.distanceTo(this.lp) > 3.4) { this.at = 'with'; this.beside(); } else if (Math.hypot(P.x - this.lp.x, P.z - this.lp.z) > .3) { this.trail.push(P.clone()); this.lp.copy(P); if (this.trail.length > 90) this.trail.shift(); } } else this.lp.copy(P);
    const q = X?.sawing && X.saw && m.t - X.saw.t < .3 ? X.saw : null, to = q ? this.post(q) : null; if (to) { this.to = to; this.left = 1.6; this.q = q; } else if ((this.left = (this.left || 0) - dt) < 0) { this.to = null; if (this.at === 'saw' || this.at === 'go') this.at = 'back'; }
    if (this.to) { const l = Math.hypot(this.to.x - p.x, this.to.z - p.z); if (l > (this.at === 'saw' ? .30 : .10)) { this.at = 'go'; const r = this.step(this.to.x, this.to.z, Math.min(4.2, .6 + l * 3), dt); sp = r || 0; if (r === null && (this.bad = (this.bad || 0) + dt) > 1.2) { this.left = 0; this.bad = 0; } } else { this.at = 'saw'; this.bad = 0; } }
    else if (this.at === 'back') { const l = p.distanceTo(P); if (l < 2.6) { this.at = 'with'; this.trail = [P.clone()]; } else { const r = this.step(P.x, P.z, 4.4, dt); sp = r || 0; if (r === null && (this.bk = (this.bk || 0) + dt) > .9 || l > 16) { this.bk = 0; this.at = 'with'; this.beside(); } } }
    else { let len = 0, o = p; for (const v of this.trail) { len += Math.hypot(v.x - o.x, v.z - o.z); o = v; } const over = len - this.gap; if (over > .12 && this.trail.length) { sp = Math.min((w.run || 6.2) * 1.16, over * 2.4); let go = Math.min(sp * dt, over); while (go > 0 && this.trail.length) { const v = this.trail[0], l = Math.hypot(v.x - p.x, v.z - p.z); if (l <= go + .01) { p.copy(v); this.trail.shift(); go -= l; } else { this.head(Math.atan2(v.x - p.x, v.z - p.z), dt); p.x += (v.x - p.x) / l * go; p.z += (v.z - p.z) / l * go; go = 0; } } if (len > 17) this.beside(); } sp = Math.max(sp, this.aside(dt)); }
    p.y = m.floor(p.x, p.z); const on = this.at === 'saw' && !!q; this.on = on; if (on) { face = Math.atan2(q.X.x, q.X.z); this.head(face, dt); } else if (this.at === 'with' && sp < .15 && p.distanceTo(P) < 6) { const a = Math.atan2(P.x - p.x, P.z - p.z); if (Math.abs(Math.atan2(Math.sin(a - this.yaw), Math.cos(a - this.yaw))) > .9) this.head(a, dt * .35); R.look = A.set(P.x, P.y + 1.6, P.z).clone(); } if (on || this.at !== 'with') R.look = null;
    this.low = damp(this.low, on && q.p.y - p.y < .82 ? 1 : 0, 7, dt); R.act = this.at === 'saw' && this.to ? 'work' : 'idle'; R.grip = R.grip2 = damp(R.grip || 0, R.act === 'work' ? .92 : 0, 10, dt); const y = p.y + this.hump(p.x, p.z); this.vy = damp(this.vy ?? y, y, 12, dt); if (Math.abs(this.vy - y) > 1.4) this.vy = y; R.sp = damp(R.sp || 0, sp, 9, dt); R.root.position.set(p.x, this.vy, p.z); R.yaw = this.yaw; if (this.go.gm) R.on = 1; R.update(dt); R.root.visible = Math.hypot(P.x - p.x, P.z - p.z) > .5;
  }
}

function leave() { if (!M) return; if (M.m.fell?.X) M.m.fell.X.mate = null; M.drop(); M = null; }
function place(m, mode) { leave(); if (!m?.w || !m.scene || mode !== 'forest' || !m.fell?.X || !wants()) return; try { M = new Mate(m, mode, who(), m.guards ? 2 : 0); m.fell.X.mate = M; S.fo.mday = S.day; } catch (e) { console.error(e); M = null; } }
function tick(dt) { if (!M) return; if (M.m !== G.cur) return leave(); M.step2(Math.min(dt, .05)); }
onChange(k => { if (k === 'load') return leave(); if (k === 'crew' && G?.cur?.fell && !G.busy && !!M !== wants()) place(G.cur, G.mode); });
void PI;
return { bind, who, leave, place, tick };
})();
const Mate = $mate;
// ---- filbench.js
const $filbench = (() => {
// Filigree: who can do it, what it costs, and what happens to the piece. The patterns are in filwork.js, the work at the bench is in craft_filigree.js.
// Brokk Andvar teaches it once the great forge is burning (dun.js). After the first good piece he gives you his grandfather's draw plate, and from then on it can also be done at home.
// S.fil: { n: { pattern: how many good ones }, t: good ones altogether, k: patterns that you have found since, home: 1 }












let G = null; const bind = g => { G = g; G.filigree = open; };
const F = () => S.fil ||= { n: {}, t: 0, k: [] }, AT = [2, 4, 6, 9], HEART = 5; // a new pattern after so many good ones; and so many of one pattern until you know it by heart
const learnt = () => !!S.dc?.fil, atHome = () => learnt() && !!S.fil?.home, known = () => [...FIRST, ...(S.fil?.k || [])];
const wire = d => clamp(Math.round(DESIGNS$filbench[d].mass * .1 * 10) / 10, 1, 40), byHeart = p => (S.fil?.n[p] || 0) >= HEART, heartQ = () => .82 + .02 * X.sk('fillay') + .01 * X.sk('fildraw') + .01 * X.sk('filheat');
// What the piece is like with the filigree on it. Good work makes it better; clumsy work can spoil it a little
const laid = (it, p, c, q) => ({ ...it, fg: { p, c }, sc: { ...it.sc, fil: Math.round(q * 1000) / 1000 }, q: Math.round(clamp(q >= .4 ? it.q + (1 - it.q) * .22 * (q - .4) / .6 : it.q - (.4 - q) * .12) * 1000) / 1000 });
const worth = it => priceParts(it).total;
const L0 = { it: null, p: 'scroll', b: null };

function open(where) {
  const P = L0, all = S.items.filter(i => canFil(i) && !i.fg && !DESIGNS$filbench[i.design].apart), back = () => where === 'dun' ? G.toDun('forge') : G.toShop('bench'); if (!all.includes(P.it)) P.it = all.sort((a, b) => worth(b) - worth(a))[0] || null; if (!known().includes(P.p)) P.p = FIRST[0];
  sheet('Filigree', 'Twisted wire and grains, laid on a piece that is finished', draw => {
    const it = P.it, need = it ? wire(it.design) : 0, bars = S.ingots.filter(b => !b.ps && !badOf(b.comp)), cold = b => where !== 'dun' && alloy$filbench(b.comp).mp > upv('torch'), fits = b => it && b.mass >= need - .05 && !cold(b); if (!P.b || !bars.includes(P.b) || !fits(P.b)) P.b = bars.filter(fits).sort((a, b) => score(b, it) - score(a, it))[0] || null;
    const ok = it && P.b, v0 = it ? worth(it) : 0, v = q => worth(laid(it, P.p, P.b.comp, q)), n = S.fil?.n[P.p] || 0, go = () => ({ it, p: P.p, b: P.b, need, where, back });
    return split(el('div', '', h4('Which piece'), all.length ? grid(...all.map(i => itemCell(i, () => { P.it = i; draw(); }, i === it ? 'on' : ''))) : empty(S.items.some(i => canFil(i)) ? 'All the pieces that have room for it carry filigree already.' : 'You have nothing with room for it. It needs a smooth plate or a band: a plain ring, a signet, a bangle, a medallion, a bowl, a crown.'),
      h4('Which pattern'), grid(...known().map(k => { const c = el('canvas'); c.width = c.height = 150; drawFil(c, k); const q = el('button', 'cell' + (k === P.p ? ' on' : ''), c, el('b', '', FPAT[k].n), el('small', '', byHeart(k) ? 'By heart' : `Up to ${Math.round(32 * FPAT[k].k)}% more for the work`)); q.onclick = e => { e.stopPropagation(); sfx('click'); P.p = k; draw(); }; return q; })),
      h4('Wire from which bar'), bars.length ? grid(...bars.map(b => { const q = el(fits(b) ? 'button' : 'div', 'cell ' + (b === P.b ? 'on' : fits(b) ? '' : 'lock'), pic.bar(b), el('b', '', alloy$filbench(b.comp).name), el('small', '', cold(b) ? 'Too hard for your torch' : `${b.mass.toFixed(0)} grams`)); if (fits(b)) q.onclick = e => { e.stopPropagation(); sfx('click'); P.b = b; draw(); }; return q; })) : empty('You need a bar for the wire.')),
    el('div', '', ok ? el('div', 'bigpic', pic.item(laid(it, P.p, P.b.comp, .9))) : null, el('div', 'bigv', FPAT[P.p].n), el('p', 'note', FPAT[P.p].d), it ? stat('Uses', `${need} grams of wire`) : null, it ? stat('Worth now', crowns(v0)) : null, ok ? stat('Worth afterwards', `${fmt(v(.45))} to ${crowns(v(.95))}`) : null, n ? stat('Good ones so far', String(n)) : null,
      el('div', 'acts', btn('Start work', () => { close(true); start(go()); }, { pri: 1, key: 'E', code: 'KeyE', off: !ok }), byHeart(P.p) ? btn(`By heart: ${Math.round(heartQ() * 100)}, worth ${ok ? fmt(v(heartQ())) : ''}`, () => { close(true); finish(go(), heartQ(), 1); }, { off: !ok }) : null), byHeart(P.p) ? null : el('p', 'note', `After ${HEART - n} more good ${HEART - n > 1 ? 'ones' : 'one'} in this pattern, you will know it by heart.`)));
  });
}
const stat = (a, b) => el('div', 'stat', el('span', '', a), el('span', '', b));
const score = (b, it) => { const a = alloy$filbench(b.comp), c = alloy$filbench(it.comp), d = Math.abs(a.c[0] - c.c[0]) + Math.abs(a.c[1] - c.c[1]) + Math.abs(a.c[2] - c.c[2]); return d * 2 + a.grade * .3 + ((b.comp.au || 0) > .5 && (it.comp.au || 0) < .3 ? 1.5 : 0); }; // a wire that stands out against the piece
function start(o) {
  const { it, p, b } = o; let v0 = worth(it); G.stage(() => new Filigree({ it, al: alloy$filbench(it.comp), wal: alloy$filbench(b.comp), wc: { ...b.comp }, wname: alloy$filbench(b.comp).name.toLowerCase().split(',')[0], p, home: o.where !== 'dun', name: itemName(it), sk: X.sk, describe: r => { const v = worth(laid(it, p, b.comp, r.q)); return v >= v0 ? `It was worth ${fmt(v0)}. Now it is worth ${crowns(v)}.` : `It was worth ${fmt(v0)}, and now it is only worth ${crowns(v)}.`; },
    onCancel: begun => { if (!begun) return o.back(); sheet('Put it down?', 'The piece is unharmed. You keep the bar as well, but you will have to start this again.', () => el('div', 'acts', btn('Keep working', () => close(), { pri: 1 }), btn('Put it down', () => { close(true); o.back(); })), { size: 'small' }); }, onDone: r => finish(o, r.q) }));
}
function finish(o, q, heart) {
  const { it, p, b, need } = o, f = F(), n = laid(it, p, { ...b.comp }, q); Object.assign(it, { fg: n.fg, sc: n.sc, q: n.q }); b.mass = Math.round((b.mass - need) * 10) / 10; if (b.mass < 1) S.ingots = S.ingots.filter(k => k !== b); L0.it = null; X.gain(Math.round(X.XP.make(it.design, q) * .5)); S.stat.fil = (S.stat.fil || 0) + 1; G.clock(heart ? .3 : .5); changed('stock');
  const good = q >= .72; let news = null; if (good && !heart) { f.n[p] = (f.n[p] || 0) + 1; f.t++; if (f.n[p] === HEART) toast(`You could lay ${FPAT[p].n.toLowerCase()} with your eyes shut now. From now on you can do this pattern by heart.`, 'good', 7000); const k = AT.indexOf(f.t), id = LATER[k]; if (id && !f.k.includes(id)) { f.k.push(id); news = id; } }
  G.save(); if (heart) { sfx('good'); toast(`${itemName(it)}: judged ${Math.round(it.q * 100)}, worth ${crowns(worth(it))}.`, 'good', 5000); return o.where === 'dun' ? open('dun') : open('bench'); }
  const gift = good && !f.home && o.where === 'dun'; if (gift) f.home = 1; return Promise.resolve(o.back()).then(() => { if (news) toast(`There was a bit of wire left, and you played with it. That turned into a new pattern: ${FPAT[news].n.toLowerCase()}.`, 'good', 8000); if (gift) G.filGift?.(); });
}
return { bind, atHome, known, learnt, open };
})();
const Fil = $filbench;
// ---- brewlinks.js
const $brewlinks = (() => {
// Where brewing touches the rest of the game: the house at the harbour, who tells you which recipe, pages in old chests, and what a few glasses too many do. Only game.js brings this in.












let G = null; const low = t => t[0].toLowerCase() + t.slice(1);
const bind = g => { G = g; Bk$brewlinks.bind(g); };
const room = (id, m) => ['brewhouse', 'brewcellar'].includes(m.def.id) ? Bk$brewlinks.use(id, m) : false;
const city = id => { if (id !== 'nx:brew') return false; Bk$brewlinks.doorUse(); return true; };
B.hooks.learnt.push((k, quiet) => { if (!quiet) toast(`New recipe for the brewhouse: ${low(B.def(k).n)}.`, 'good', 7000); });

// ---------- who tells you what (TOLD in brew.js) ----------
const TELL = {
  cider: ['Ask how she makes her cider', ['You need ugly apples. The pretty ones are for eating, and there’s nothing in them. Take the small, spotty ones that nobody wants.', 'Squeeze them, put the juice in a tun with some wine yeast, and then go away. People always want to help it along. It doesn’t want any help.']],
  spruceb: ['Ask what they drink up here instead of beer', ['It is beer. We just don’t have any hops in the forest, so we take the young tips of the spruces, the light green ones. Two handfuls for every two sacks of malt.', 'You have to pick them in spring, or have somebody who does. It tastes like standing outside.']],
  bitter: ['Ask what the dock workers used to drink', ['Harbour bitter. Matthias made it, up in the old brewhouse, and when he stopped, there were grown men crying in here. I’m not exaggerating. I had to put out bowls.', 'It’s two parts pale malt and one part amber, and then three of hops. He told me that himself, one night. If you ever get it right, then bring me the first barrel, and I’ll pay you what you ask.']],
  elderl: ['Ask about the pale drink in the jug', ['That’s elderflower. You put the flowers in cold water with sugar and a lemon, and you wait. It’s the only thing in this house that I don’t have to heat.', 'Don’t wash the flowers, just shake them. The yellow dust is what tastes of something.']],
  elderw: ['Ask what’s in the dark bottle', ['It’s for my cough. ... I don’t have a cough, dear. I’ve never had one. Both my husbands believed it to the end.', 'Three parts of elderberries, two of sugar, and then you must forget about it until the winter. At my age that’s easy.']],
  mead: ['Ask what one can make out of so much honey', ['Mead. You stir honey into warm water until it’s all gone, and then you put yeast in it. That’s the whole recipe. My gran could say it in one breath.', 'She always said that you should leave one barrel for the grandchildren. We found it, too. It was the best thing I ever drank.']],
  plumb: ['Ask what keeps him warm at night', ['You’ve got a good nose. It’s plum brandy, just a small flask, and only when there’s frost. An old man on a ladder has to be careful.', 'First you make wine out of the plums. Then that goes through the still, slowly, drop by drop. Pour the first glass away, that one’s no good for anybody. The rest is like having a lamp inside you.']],
};
ASKERS.push(w => {
  if (!w || !G) return []; const o = [], back = () => G.talkTo(w);
  if (B.own()) for (const k in TELL) { const [who, l] = B.TOLD[k] || []; if (who !== w || B.knows(k) || FOLK[w] && lvOf(w) < l) continue; o.push({ t: TELL[k][0], note: 'A recipe', fn: () => chain(w, TELL[k][1], () => { B.learn(k); G.save(); back(); }, 1) }); break; }
  if (w === 'tobit' && B.known()) o.push(B.big() ? topic(w, 'Talk about the brewhouse', () => (S.bw.nb || 0) < 1 ? 'You’ve got the key, and you’ve still got both your eyebrows. That’s a good start. Light the fire under the copper, and don’t go away from it. Matthias once did, for one minute.' : B.stars() < 2 ? 'I opened my window this morning, and it smelled of malt. I stood there until my tea was cold. Half the harbour did the same.' : 'The captains ask me about you now. They don’t ask about the depth or the wind any more. They ask if there’s any of your beer left.', back) : topic(w, 'Ask about the old brewhouse', () => 'It’s the last house in the row, with the tall chimney. It belonged to Matthias Kroll, until his knees wouldn’t take the stairs any more. He never sold it. He just locked the door one evening, and gave me the key. The council wants 13,000 crowns for it. I’d have asked for less, but then nobody asked me.', back));
  return o;
});

// ---------- pages out of old brewing books, in everything that has a lid ----------
const PG = { cache: .07, vault: .16, coffer: .1, box: .05, iron: .06, camp: .12 };
{ const f0 = XP$brewlinks.find; XP$brewlinks.find = (k, l) => { if (PG[k] && S.bw?.own && S.bw.pg !== S.day && Math.random() < PG[k] && B.PAGES.some(q => !B.knows(q))) { S.bw.pg = S.day; setTimeout(() => B.page(), 3200); } return f0(k, l); }; }

// ---------- all the time ----------
let T9 = 0; function tick(dt) {
  T9 += dt; const t = S?.bw?.tip; let k = 0; if (t && t.n >= 4) { const h = B.now() - t.t; k = clamp(1 - h / 3) * clamp((t.n - 3) / 4); if (h > 6) delete S.bw.tip; } if (W.working()) k *= .4; woozy.z = Math.sin(T9 * .9) * .04 * k; woozy.x = Math.sin(T9 * .63) * .015 * k; woozy.y = Math.sin(T9 * .47) * .025 * k;
}
function morning(L) { const N = []; if (S.bw?.gw) { S.bw.gl += S.bw.gw; N.push(`${S.bw.gw} empty bottles have come from your glassworks, packed in straw.`); S.bw.gw = 0; } if (S.bw?.wl && S.bw.wl < S.day && !S.bw.yc?.wild) { delete S.bw.wl; S.bw.yc.wild = { g: 0 }; N.push('The bowl at the window of your brewhouse has begun to bubble by itself. Something has moved in. You have wild yeast now.'); } B.morning(N, saleDay(S.day - 1)); for (const t of N) L.push([t, 0]); if (N.length) changed('brew'); }
void CAST;
return { bind, room, city, tick, morning };
})();
const Brew9 = $brewlinks;
// ---- foodmagic.js
const $foodmagic = (() => {
// What the four spells from spells7.js do: a low flame in the kitchen, a fresh larder, a shower over the farm, and yeast that wakes up. Each of them is a button in the place where it is useful, and only once you know the spell.















let G = null; const bind = g => { G = g; };
// Their questions come up only when you know the work
Object.assign(need7, { lowf: () => (S.ck?.n || 0) >= 8, morn: () => (S.ck?.n || 0) >= 20, rain9: () => Fm.own() && (S.fm.h || 0) >= 6, wyeast: () => B.own() && (S.bw?.nb || 0) >= 2 });

// ---------- a low flame ----------
// C: the dish that is being made (craft_cook.js). Nothing gets darker than golden, and the soup doesn't stick
const HOT = C => ['pan', 'pot', 'oven', 'grill'].includes(C.k9);
aid.spell = C => C.low9 || !HOT(C) ? [] : Sw.act('lowf', 'Low flame', p => { C.low9 = p; sfx('ignite', .4); toast('The flames get small and blue. Nothing can burn now.', 'good', 3600); C.btns(C.bl || []); });
aid.low = C => { if (!C.low9) return; const s = C.st, cap = (d, m) => { for (let i = 0; i < d.length; i++) if (d[i] > m) d[i] = m; }; if (s.P && Array.isArray(s.L)) for (const e of s.L) cap(e.d, s.mode === 'egg' ? .92 : 1); else if (Array.isArray(s.I)) { for (const e of s.I) cap(e.d, 1); } else if (s.stick !== undefined) s.stick = Math.min(s.stick, .3); else if (s.pale !== undefined && s.p > 1) s.p = 1; };

// ---------- as fresh as this morning ----------
const old = st => Object.values(st.l).some(q => q.d < S.day) || st.c.some(q => q.d < S.day);
Kt.extra.larder.push(draw => { const m = S.mg, today = m?.fr7 === S.day, any = old(F$foodmagic.home()) || old(F$foodmagic.basket()); return Sw.button('morn', 'Fresh as this morning', p => { m.fr7 = S.day; const n = 2 + Math.round(clamp(p)); for (const st of [F$foodmagic.home(), F$foodmagic.basket()]) { for (const q of Object.values(st.l)) q.d = Math.min(S.day, q.d + n); for (const q of st.c) q.d = Math.min(S.day, q.d + n); } toast('There’s a cracking sound, like thin ice. Then it smells of rain and cold milk.', 'good', 4200); changed('wear'); draw(); }, { why: today ? 'You’ve done that today' : !any ? 'Everything is fresh already' : '' }); });

// ---------- a shower over the farm ----------
const beds = () => [...(S.fm?.f || []), ...(S.fm?.g || [])].filter(q => q && q.s === 3);
let wet = 0, at = null, RN = null; // how long it goes on raining, and over which strip
Fb.extra.acts.push((e, draw) => { const m = S.mg, L = beds(); return Sw.button('rain9', 'Shower, for the whole farm', () => { m.rn7 = S.day; for (const q of L) q.w = 1; const [ax, az] = at9(e.i, e.glass); at = { x: ax, z: az }; wet = e.glass ? 0 : 9; changed('farm'); for (const b of G?.cur?.beds || []) G.cur.show(b); toast('A small cloud comes over the hedge. It takes its time, and it doesn’t leave anything out.', 'good', 4600); draw(); }, { why: m?.rn7 === S.day ? 'It has rained today' : !L.some(q => q.w < .9) ? 'Everything is wet already' : '' }); });
yard9.live.push((I, dt) => { // the cloud and the rain, over the field that you were standing at
  if (wet <= 0 && !RN) return; wet -= dt; const x0 = at?.x ?? I.w.pos.x, z0 = at?.z ?? I.w.pos.z, y0 = I.floor(x0, z0), T = 9 - wet, k = clamp(wet / 1.5) * clamp((T - 1.2) / 1.2), R = Math.random, N = 900; loop('rain', wet > 0 ? .55 * k : 0);
  if (wet <= 0 || RN && RN.I !== I) { if (RN) { RN.m.removeFromParent(); RN.m.geometry.dispose(); RN.m.material.dispose(); RN = null; } if (wet <= 0) return; }
  if (!RN) { const g = new THREE.BufferGeometry(), a = new Float32Array(N * 6), P = Array.from({ length: N }, () => [(R() - .5) * 15, R() * 7, (R() - .5) * 13, .8 + R() * .4]); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); const m = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0xdce8f4, transparent: true, opacity: 0, depthWrite: false })); m.frustumCulled = false; I.scene.add(m); RN = { I, m, P, a }; }
  const { P, a, m } = RN; for (let i = 0; i < N; i++) { const p = P[i]; p[1] -= dt * 10.5 * p[3]; if (p[1] < 0) { p[1] += 7; if (R() < .10) I.dust.add(x0 + p[0], y0 + .10, z0 + p[2], 0, .7, 0, { life: .22, size: .05, grav: 5, c: [.85, .92, 1], a: .5 * k }); } const x = x0 + p[0] + p[1] * .05, y = y0 + p[1], z = z0 + p[2]; a[i * 6] = x; a[i * 6 + 1] = y; a[i * 6 + 2] = z; a[i * 6 + 3] = x + .018; a[i * 6 + 4] = y + .36; a[i * 6 + 5] = z; } m.geometry.attributes.position.needsUpdate = true; m.material.opacity = .42 * k;
  if (R() < dt * 30 && wet > 1.2) { const b = R(); I.dust.add(x0 + (R() - .5) * 15, y0 + 6.9 + b * 1.6, z0 + (R() - .5) * 12, .25, .02, 0, { life: 3.4, size: 3.2, size1: 5.2, grav: 0, drag: .1, c: b > .6 ? [.58, .61, .67] : [.27, .30, .36], a: .62, fadeIn: .7 }); }
});

// ---------- yeast that wakes up ----------
Bb.extra.tun = (t, draw) => t.wy7 || B.ready(t) ? null : Sw.button('wyeast', 'Wake the yeast', p => { t.wy7 = 1; t.at -= 24 * clamp(.7 + .3 * p, .7, 1.2); sfx('bubble', .6); toast('It begins to whisper in there, and then to talk, and then there’s foam under the lid.', 'good', 4200); changed('brew'); draw(); });
return { bind };
})();
const Mgf9 = $foodmagic;
// ---- minehut.js
const $minehut = (() => {
// The hut in the yard of the Old Adit that goes with claim number 111. A miner lives in it (dwelling.js), for everybody else the door is locked.









const HUT = { x: -109.6, z: -13.4, yaw: 0 }; // the door looks at the road
const W = 5.6, D = 4.4, OAK = [.62, .47, .34], IRON = [.42, .42, .45];
let glow = null, DX = 0;
function make(C) {
  roomMats(); const g = new THREE.Group(), b = new Builder(), r = RNG(111), P = [[-W / 2, -D / 2], [W / 2, -D / 2], [-W / 2, D / 2], [W / 2, D / 2], [0, D / 2]].map(([x, z]) => ground(HUT.x + x, HUT.z + z)), y = Math.max(...P) + .04, lo = Math.min(...P) - y;
  b.box('rubble', 0, lo - .5, 0, W + .16, -lo + .52, D + .16, { c: [.86, .84, .80] }); // evens out the slope
  const K = To.kit(RNG(7), { style: 'stone', g: 'rubble', gc: [.98, .94, .88], wc: [1.0, .92, .76], sh: [.16, .10, .055], tim: [.52, .40, .30], lat: 1, sash: [.60, .54, .42], rc: [.80, .76, .72] }), h = To.house(b, K, W, D, { fl: 1, door: 1, gate: 0, oriel: 0, dc: [.13, .075, .035], ends: [1, 1], plain: 1 }), d = h.bays.find(q => q.k === 'door') || { x: 0 }; DX = d.x;
  W2(b, 'stone', 1.35, .16, .52, DX, -.02, D / 2 + .30, { c: [.70, .67, .62], r: .02 }); W2(b, 'stone', 1.7, .16, .60, DX, -.16, D / 2 + .62, { c: [.62, .60, .56], r: .02 });
  // the number of the claim over the door, a lantern, firewood, a tub with the lamp oil, an old cart wheel and the tools of somebody who left them there
  W2(b, 'oak', .52, .26, .035, DX, 2.42, D / 2 + .05, { c: [.80, .72, .56], r: .01 }); for (const s of [-1, 0, 1]) W2(b, 'iron', .026, .15, .01, DX + s * .10, 2.42, D / 2 + .072, { c: [.16, .14, .13], r: .003 }); for (const s of [-1, 1]) b.geo('iron', new THREE.SphereGeometry(.012, 10, 8), DX + s * .22, 2.42, D / 2 + .07, { c: IRON });
  rod(b, 'iron', [[DX + .86, 2.12, D / 2 + .01], [DX + .86, 2.20, D / 2 + .18], [DX + .86, 2.14, D / 2 + .30]], .010, { c: IRON }); lantern(b, DX + .86, 1.94, D / 2 + .30, 2.13);
  const s0 = DX > 0 ? -1 : 1; inside(b, s0 * (W / 2 - 1.15), 0, D / 2 + .36, 0, () => { logs(b, 0, 0, 1.7, 1.0, .5, { seed: 11 }); W2(b, 'wood', 1.95, .035, .66, 0, 1.16, .02, { c: OAK, rx: .16, r: .006 }); for (const s of [-1, 1]) W2(b, 'oak', .06, 1.22, .06, s * .92, .60, .26, { c: OAK }); });
  inside(b, W / 2 + .10, 0, -.4, PI / 2, () => { for (const [x, t] of [[-.5, 0], [-.18, 1], [.14, 2]]) { rod(b, 'wood', [[x, .0, .28], [x + .02, 1.18, .06]], .017, { c: [.70, .55, .38] }); if (t === 0) { b.geo('iron', new THREE.TorusGeometry(.24, .020, 7, 22, 1.7), x + .02, .97, .10, { rz: PI / 2 - .85, c: IRON }); } else if (t === 1) W2(b, 'iron', .21, .28, .014, x, .13, .27, { c: IRON, r: .006, rx: -.15 }); else W2(b, 'iron', .22, .10, .10, x + .02, 1.17, .07, { c: IRON, r: .012 }); } });
  crate(b, 'box', -W / 2 - .42, 0, .7, .2, { tilt: 0, seed: 4, w: .55, d: .45, h: .42 }); sack(b, -W / 2 - .40, 0, -.1, [.30, .28, .26], { s: .85, bag: [.36, .30, .20] });
  b.build(g, {}); const L = new THREE.Mesh(new THREE.SphereGeometry(.020, 14, 10), new THREE.MeshBasicMaterial({ color: 0xffc070 })); L.scale.y = 1.9; L.position.set(DX + .86, 1.94, D / 2 + .30); g.add(L); glow = L;
  g.position.set(HUT.x, y, HUT.z); g.rotation.y = HUT.yaw; g.updateMatrixWorld(true); C.scene.add(g); g.traverse(o => { if (o.isMesh && o !== L) { o.castShadow = o.receiveShadow = true; o.matrixAutoUpdate = false; } }); void r;
  const c = Math.cos(HUT.yaw), s = Math.sin(HUT.yaw), at = (x, z) => [HUT.x + x * c + z * s, HUT.z - x * s + z * c], solid = (x, z, hx, hz) => { const [X, Z] = at(x, z); C.solids.add({ x: X, z: Z, hx, hz, a: HUT.yaw, y0: -99, y1: 99 }); };
  solid(0, 0, W / 2 + .06, D / 2 + .06); solid(s0 * (W / 2 - 1.15), D / 2 + .36, .95, .36); solid(W / 2 + .28, -.55, .22, .55); solid(-W / 2 - .42, .3, .32, .7);
  const [X, Z] = at(DX, D / 2 + .1), [ox, oz] = at(DX, D / 2 + 1.6); C.spot('hut9', V3(X, y + 1.2, Z), 2.5, () => isHome('mine') ? 'Go into your hut' : 'The hut by the mine'); PLACES.hut9 = [ox, oz, HUT.yaw]; return g;
}
extras.push({ make(C) { this.C = C; make(C); }, tick() { if (glow && S) glow.material.color.setHex(S.hour >= 18 || S.hour < 7 ? 0xffd08a : 0x6b4a2a); } });
return { HUT };
})();
// ---- movebook.js
const $movebook = (() => {
// What you've found out about the things that fight you: every blow that you know by now, what it looks like before it comes, and what helps against it.
  
   

let P = null; const bind = p => { P = p; };
const name = k => FOE[k]?.n || k, N = ['no', 'one', 'two', 'three', 'four', 'five'], known = k => Object.keys(Mv.MV[k]).filter(id => Mv.learnt(k, id));
const line = (a, b, t, x) => el('div', 'mvl', Mv.icon(a), el('div', '', el('b', '', b), el('p', '', t), x || null));
function one(k, back) {
  const T = Mv.MV[k], L = known(k), left = Object.keys(T).length - L.length;
  P.sheet(name(k), Mv.all(k) ? 'You know every blow of this one, and you hit it harder for it' : `${L.length} of its ${Object.keys(T).length} blows`, () => [...L.map(id => line(T[id].a, T[id].n, T[id].how, el('small', '', `${Mv.DO[T[id].a]}. ${Mv.sure(k, id) ? 'You\u2019ve got this one.' : `You\u2019ve done it right ${['never', 'once', 'twice'][Mv.know(k, id)[0]] || 'often'}.`}`))), left ? el('p', 'note', `There ${left === 1 ? 'is' : 'are'} ${N[left] || left} more that you haven\u2019t worked out yet. Do the right thing once, or be hit by it often enough, and you know it.`) : null], { back: () => show(back) });
}
function show(back) {
  const w = fighting().w, d = w?.design, L = Mv.met().filter(k => known(k).length).sort((a, b) => (Mv.BOSSES.includes(a) ? 1 : 0) - (Mv.BOSSES.includes(b) ? 1 : 0)), tap = input.touch ? 'Tap Dig' : 'Click';
  P.sheet('How they fight', `${Mv.count()} ${Mv.count() === 1 ? 'blow' : 'blows'} that you know by now`, () => [
    el('p', '', d && ARMS[d]?.w?.bow ? 'You fight with a crossbow. Every bolt counts as a heavy blow.' : `${tap} for a light blow. Hold it down for a heavy one, and let go. ${d ? `${ARMS[d].name}: ${Mv.RSAY[d] || Mv.RSAY.axe}` : 'You have no weapon with you at the moment, so it\u2019s the pick.'}`),
    P.h4('What the marks mean'), ...Object.keys(Mv.WHY).map(a => line(a, Mv.DO[a], Mv.WHY[a])),
    el('p', 'note', 'Whoever has lost its balance can\u2019t do anything for a while. Your first heavy blow after that counts for much more than any other.'),
    L.length ? P.h4('What you know about them') : null, L.length ? P.rows(...L.map(k => P.row(name(k), known(k).map(id => Mv.MV[k][id].n).join(', ') + (known(k).length < Object.keys(Mv.MV[k]).length ? ', and there\u2019s more' : '.'), null, btn('Look', () => { close(true); one(k, back); })))) : null], back ? { back } : {});
}
const row = back => Mv.met().length || S.seen.beast ? P.row('How they fight', `${Mv.count()} ${Mv.count() === 1 ? 'blow' : 'blows'} in your notes, and what helps against ${Mv.count() === 1 ? 'it' : 'them'}.`, null, btn('Open', () => { close(true); show(back); })) : null;
return { bind, show, row };
})();
const Mb = $movebook;
// ---- amberfind.js
const $amberfind = (() => {
// What you do with a block of amber once it is out of the rock (amber.js): the museum gets the first of each kind if you like, or you have it cut into stones, or you sell it whole.







const given = () => (S.dm ||= {}).ag ||= {}, left = () => KINDS.filter(k => !given()[k]).length, low = k => IN[k].charAt(0).toLowerCase() + IN[k].slice(1);
const STATE = c => !c ? 'There isn\u2019t a single crack in it.' : c < 3 ? `It has ${c === 1 ? 'one crack' : 'two cracks'} in it.` : 'It has a lot of cracks in it.';
function found(m, q) {
  gain$amberfind(XP$amberfind.favour); changed('own'); const has = !!given()[q.k], gift = Math.round(q.worth * .5 / 100) * 100, done = f => () => { close(true); f(); m.o.onSave?.(); };
  const cut = () => { const n = q.cr > 3 ? 2 : 3; for (let i = 0; i < n; i++) { const g = m.gemFor(1, 'amber', 0, Math.random); g.ct = Math.round((17 + Math.random() * 9) * 10) / 10; g.clarity = Math.max(.5, .97 - .06 * q.cr - Math.random() * .04); g.col = Math.max(g.col, .72); m.o.onGem?.(g); } toast(`${n === 2 ? 'Two' : 'Three'} very large pieces of amber.`, 'good', 5000); };
  const give = () => { given()[q.k] = 1; earn(gift); warm$amberfind('philippa', 10); S.rep.commons += 2; sfx('quest'); toast(left() ? `The men carry it up for you, wrapped in a coat. Philippa Orme sends you ${crowns(gift)}, and your name is on the label.` : `That was the last one! Philippa Orme has all eight now. She sends you ${crowns(gift)}, and ${crowns(40000)} from the city on top of it.`, 'good', 9000); if (!left()) earn(40000); };
  const sell = () => { earn(q.worth); sfx('coin'); toast(`The men carry it up for you, and a collector pays you ${crowns(q.worth)}.`, 'coin', 6000); };
  const opt = (t, d, b) => el('div', 'row', el('div', '', el('b', '', t), el('small', '', d)), el('span'), b);
  panel(IN[q.k], 'A whole block of amber', el('div', '', el('p', '', `You lift it out and hold your lamp behind it. ${IN[q.k]}, and it looks as if it had sat down there this morning. ${STATE(q.cr)}`), el('div', 'rows',
    has ? null : opt('Give it to the museum', `Philippa Orme would like one of each kind. She has ${8 - left()} of 8. She pays ${crowns(gift)}, and people will hear of it.`, btn('Give it to her', done(give), { pri: 1 })),
    opt('Have it cut into stones', `You get ${q.cr > 3 ? 'two' : 'three'} pieces of about 20 carats, for your own jewellery.`, btn('Cut it up', done(cut), { pri: has })),
    opt('Sell it whole', 'There are people who put this kind of thing on their mantelpiece.', btn(`Sell it, ${crowns(q.worth)}`, done(sell))))), { size: 'mid', noClose: true });
}
bind(found);
return { found };
})();
// ---- payback.js
const $payback = (() => {
// Since 31 December 2026 the houses and tools of the poorer trades cost less, because these trades pay less. Whoever had already bought some of them at the old price gets the difference back, once.





const more = (k, now) => now * (1 / PAY9[k].k - 1), house = { clocks: ['clock', 33000], wood: ['wood', 61000], glass: ['glass', 80000], smithy: ['arms', 64000], stand: ['arms', 30000], armoury: ['arms', 280000] };
function payback() {
  if (!S || S.pb9 !== undefined) return 0; let v = 0;
  for (const k in house) if (S.own[k]) v += more(house[k][0], fair9(...house[k]));
  for (const k in OFTRADE) for (const u of OFTRADE[k]) UP[u].lv.forEach((l, i) => { if (i && i <= (S.up[u] || 0) && l.cost) v += more(k, l.cost); });
  for (const k in FITOF) for (const w of FITOF[k]) FIT[w].forEach((l, i) => { if (i && i <= (S.fit?.[w] || 0) && l.cost) v += more(k, l.cost); });
  for (const [k, at, P, L] of [['farm', S.fm, FARMP, FARM], ['brew', S.bw, BREWP, BREW], ['herb', S.po, CLEAR, POT]]) if (at?.own) { v += more(k, P); for (const u in L) L[u].lv.forEach((l, i) => { if (i < (at.up?.[u] || 0)) v += more(k, l[1]); }); }
  if (S.inn?.own) { v += more('inn', INNP); for (const u in INN) INN[u].c.forEach((c, i) => { if (i < (S.inn.up?.[u] || 0)) v += more('inn', c); }); }
  S.pb9 = Math.round(v / 100) * 100; S.money += S.pb9; return S.pb9;
}
return { payback };
})();
const Pb9 = $payback;
// ---- farmlinks.js
const $farmlinks = (() => {
// Where the farm touches the rest of the game. Only game.js brings this in.














let G = null;
yard9.dispose.push(I => { for (const w of [FW, HW]) if (w.cur()?.I === I) w.stop(I); }); // nobody goes on working on a farm that is being rebuilt
function bind(g) { G = g; Book.bind(g); House.bind(g); Book.extra.house = House.into; HB.bind(g); Folk9.bind(g); spots.farm = () => S.fm?.k ? G.toFarm() : toast('The gate is chained shut. The road behind it is overgrown.'); Town.annex.farmhouse = { arrive() {}, use() {} }; }
const morning = L => { Book.morning(L); HB.morning(L); };
const room = (id, r) => House.use(id, r);
void F$farmlinks; void Herd;
return { bind, morning, room };
})();
const Farm9 = $farmlinks;
 voices(); import * as Me from './me.js';  import * as You from './you.js'; import { figure as stand9 } from './smithy.js'; import './millplan.js'; import './millstream.js';   import * as Stor9 from './store.js'; import * as Wr9 from './wrights.js'; import * as WrR9 from './wrightrooms.js';  import * as Small9 from './small.js';  import * as Ij9 from './ironjobs.js';   import * as Dw from './dwell.js';      

export const G = { mode: 'none', cur: null, city: null, shop: null, busy: false, dirty: false, story: Story, set: {} };
G.devices = b => Dev.devices(b); bindTree(G); bindDress(G); Crew.bind(G); const over9 = (it, fine) => { const x = it.q + fine - 1; if (x > .0005) it.xq = Math.round(x * 1000) / 1000; }; /* better than perfect */ extra.bk = Bk; extra.kind = Bk.kindUp; G.staff = () => Crew.home(); G.hiring = () => Crew.board(); Yard.bindYard(G); Guards.bind(G); Mate.bind(G); for (const q of [Story, P, Folk, Events, Errands, Guild, Town, Nether, Smith, Works, Clk, Lane, Dn, Fil, Enm, Gk, Stl]) q.bind(G); G.goTo = (...a) => to(...a); G.furnace = () => P.furnace(); G.hallMap = m => Old.map(m); const F = () => S.q.f, WALK = { city: 1, shop: 1, store: 1, mine: 1, garden: 1, indoors: 1, hollin: 1, alder: 1, forest: 1, dun: 1, shore: 1, farm: 1 };
try { G.set = JSON.parse(localStorage.getItem('precious.set') || '{}'); } catch { G.set = {}; }
Mv9.opt.set = () => G.set;
G.saveSet = () => { try { localStorage.setItem('precious.set', JSON.stringify(G.set)); } catch { } };
// Whoever has not chosen a picture quality gets the one that suits the computer: speed() is about .15 on a good graphics card and 1 or more on a plain laptop.
let suits = ''; function suited() { if (suits) return suits; const s = G.set; let v = 0; try { v = document.hidden ? 0 : speed(); } catch { } if (v) { s.sp = Math.min(s.sp || 1e9, +v.toFixed(3)); G.saveSet(); } return suits = (s.sp || 0) > 1 ? 'low' : (s.sp || 0) > .42 ? 'medium' : 'high'; }
export function applySet() { const s = G.set; if (QUALITY[s.q]) setQuality(s.q); else setQuality(input.touch ? 'phone' : suited()); for (const k of ['master', 'music', 'sfx', 'voice']) if (typeof s[k] === 'number') vol[k] = s[k]; if (s.sens) input.sens = s.sens; if (s.tsens) touch.sens = s.tsens; input.invert = !!s.invert; input.still = !!s.still; }
G.save = () => { if (G.mode === 'mine' && G.cur?.dug) Still.pack(G.cur); if (S.slot && G.mode !== 'title') store(S.slot); };
addEventListener('pagehide', () => { if (WALK[G.mode] && !G.busy) G.save(); });
const log = t => { (S.log ||= []).push(`Day ${S.day}. ${t}`); if (S.log.length > 40) S.log.shift(); };

// ---------- levels ----------
const lvl = (n = 0, snap) => hud.level(X.into(), X.points(), n, snap), sk = X.sk; G.learned = () => { lvl(); pace(); changed('stock'); }; G.tree = tree; hud.onLevel(() => { if (WALK[G.mode] && !modal() && !G.busy) tree(); });
X.onLevel((n, a, b) => { lvl(n); if (b <= a) return; sfx('quest'); const p = X.points(), five = Math.floor(b / 5) > Math.floor(a / 5); toast(`Level ${b}. ${a < 2 ? `You have learned something. ${input.touch ? 'Tap Skills at the top' : 'Press K'} to choose what.` : `${five ? 'Two more points' : 'One more point'} for your skills${p > (five ? 2 : 1) ? `, and ${p} in all` : ''}.`}`, 'good', a < 2 ? 12000 : 6500); });
const gain = X.gain, XP = X.XP, NEWS = [ // for games that were begun before there was all this
  () => P.note('Something new in the workshop', ['There\u2019s a dress form by the window now, for the things that you\u2019d like to keep.', 'You can wear what you make. Every metal and every stone gives you a different advantage, and better work gives you more of it. You can wear eight pieces at once.'], () => setTimeout(() => dress(), 30), 'Show me'),
  () => { S.seen.packet = 1; Herbs.addSeed('marigold'); P.note('A packet on the doorstep', ['Somebody has pushed a paper packet under your door. There are seeds in it, and a note.', '\u201cThese are marigolds. There\u2019s a garden behind your house, and I\u2019ve got the key to it. Come and see me, and it\u2019s yours. Bettany Reeve, at the flower cart on Market Square.\u201d'], null, 'Put it in your pocket'); },
  () => P.note('Doors that open', ['You can go into five more buildings in Caldmere now. They\u2019re all on your map.', 'The Drowned Lantern on the quay serves supper, and people talk about everything there. St Orrin\u2019s Library is down the lane. The museum and the playhouse are at the top of Guild Row. The Small Council meets up at the palace every tenth day.', 'The people there all have work for a goldsmith.'], null, 'Go and look'),
  () => P.note('Somebody on a folding chair', ['There\u2019s a second way into the mountain. It\u2019s in the corner of the mine yard, under an iron lid with a chain across it. Wren Thorne looks after it.', 'Under the lid there are five more levels, with twenty-six kinds of stone and seven metals that nobody in Caldmere has worked for nine years. There are also creatures down there that attack people.', rankAny() >= 3 || S.q.f.tally ? 'You have a good reason to go down there. Tell Wren Thorne about it.' : 'Wren Thorne will open it for somebody with a good name in one of the guilds, or for a friend of old Isaac, who sits by the fire in the Drowned Lantern.'], null, 'Good'),
  () => P.note('Behind the boards', [S.own.smithy ? 'The smithy next door is yours.' : 'There\u2019s an old door between the chests in your workshop, with boards nailed across it. Lately you can smell coal through the gaps.', 'There\u2019s iron under the lid, in grey veins with rust on them. Nobody in Caldmere has worked iron for nine years. If you bring some home, you may hear from somebody who used to.', 'You can make swords, helmets, shields and armour, and set them with stones. Wear them against the creatures down there, or sell them to people who need protection.'], null, 'I will keep an ear open'),
  () => P.note('A door that is on no plan', ['In the Lantern Wood, the second level under the iron lid, there\u2019s a door without a handle. It\u2019s right beside the landing, behind some fallen timber. Wren Thorne says that it\u2019s only a cupboard, but doesn\u2019t sound very sure.', 'Behind it there are three halls that are older than the city, one below the other, with locked rooms, old puzzles, and empty suits of armour that attack you. You can find twenty heirlooms down there, and there is only one of each.', Nether.nt().lv >= 2 ? 'You can walk to it, or choose it at the iron lid, under The old halls. It opens when you show it something that you\u2019ve made, if the work is good enough.' : 'The rope has to reach the Lantern Wood before you can get to it.'], null, 'Good'),
  () => { const n = X.spent('sale') || sk('both7'); if (n) S.skd.free = 1; P.note('A card with a gilt edge', ['Gaunt & Daughters hold a sale every third day from now on, and no longer every day. \u201cIt\u2019s better for the prices,\u201d writes Lucian Gaunt.', `The next one is ${inDays(nextSale())}. The dates are on the noticeboard on Market Square, and you can bring him things for the next sale on any day.`, ...(n ? ['Some of the auction skills have changed with it, so you can start your skill tree again once, free of charge. You will find that at the bottom of the page with the whole tree.'] : [])], null, 'Good'); },
  () => P.note('Somebody humming', [S.own.smithy ? 'There\u2019s an iron door in the corner of your smithy, with a wheel on it. Lately you can hear somebody working on the other side.' : 'There\u2019s a second door in the smithy behind your workshop, an iron one with a wheel on it. Have a look at it once you can get in there.', 'An engineer lives behind it, with an old boiler and drawings for four machines. They pour bars, look after a garden, cut small stones and stamp plain rings. They work as well as a good apprentice, but never as well as you do.', 'You forge the parts, you teach the machines what you know, and you bring the coal.'], null, 'I will go and knock'),
  () => P.note('The house next to the clock tower', ['There\u2019s a clock workshop on Guild Row, right next to the tower. Henrike Tack works there alone, and there\u2019s an empty bench at the window.', 'You can make clocks, watches and orreries there, and repair the ones that people bring you. You cut the wheels yourself, out of brass that you have cast yourself. Some of the drawings are for clockwork animals that will follow you around.', S.civic.clock ? 'The tower clock that you paid for has stopped again, by the way. The workmen never found out what was wrong with it.' : Clk.mayBuy() ? 'Go and talk to Henrike Tack about the bench.' : 'Henrike Tack would like to share it with somebody who has learned a craft. Come back when you\u2019re a Journeyman, or when you have a shop on Guild Row.'], null, 'Good'),
  () => { if (S.own.clocks || En.watches()) P.note('Watches to wear', ['Watches have a place of their own now under What you wear, next to your rings and your belt. You can wear one at a time.', 'Every watch saves you time at work, and each kind does something else as well. The better it runs, the more it does for you.', ...(S.own.table ? ['There are also nine enchantments that only work in watches. You know three of them as soon as you have a watch. For the others, burn two plants at the enchanting table while you are wearing one.'] : [])], null, 'Good'); },
  () => { if (S.stat.clocks) P.note('Engraving for clocks', ['You can engrave clocks and watches now. When you plan one at the clock bench, open Dial, hands and engraving at the top, and choose a design and a few words if you like. You cut it by hand.', 'You can also choose the dial, the numbers and the shape of the hands there, and give the hands a colour over a small flame.', 'You don\u2019t have to do any of it, but a piece with good engraving sells for more, and some customers ask for it. Henrike has better gravers for you.'], null, 'Good'); },
  () => { if (S.own.engine) P.note('Machines for the forge and for clocks', ['There\u2019s a cellar under the engine room now. Philo Sprake can put three new machines down there: a drop hammer that forges plain arms, a mill that rolls brass, and an assembler that makes plain clocks. The watch buys the arms, and Henrike sells the clocks.', 'The hammer and the assembler can also do the first step of a piece that you make yourself, if you want to get to the fine work sooner.', 'Ask Philo about a hammer to begin with. When you have the cellar, there is a new branch in your skill tree as well.'], null, 'Good'); },
  () => { if (S.own.smithy || rankAny() >= 3 || S.permit >= 3) P.note('A forest, and a joiner\u2019s workshop', ['There is a gate on the Miners\u2019 Road, and it is open now. It leads out to Hollin End, where Gerda Holt looks after the forest. She needs somebody who can swing an axe.', 'The forest has six parts, with different trees in each of them, and with plants that don\u2019t grow in any garden. You forge the axes yourself. Not everything that lives in there is friendly.', 'Next to her lodge is a joinery. Anselm Birk, who runs it, is looking for somebody to take it over. If you do, you can make spoons, furniture, carvings and instruments out of your own wood, and cases for your clocks.', 'There are two new branches in your skill tree for all this.'], null, 'Good'); },
  () => { if (S.fo?.st) P.note('Hollin House', ['The big house on the hill at Hollin End has been empty since the Hunger Winter. When you have made a name for yourself with wood, the city will sell it to you, and it needs every craft that you know. You furnish it with things you have made yourself, and they do something for you as long as they stand there.', 'There are also two old places in the forest that you can go down into. One is in the Mere and the other in the Old Dark, and you\u2019ll need to bring something along that you have made out of wood.', 'Many people in the city have something new to ask you, so it is worth talking to them again.'], null, 'Good'); },
  () => { if (S.own.stall || S.own.shop) P.note('People who work for you', ['You can take people on now. When you are a Journeyman and have a shop of your own, Tamsin Reeve writes to you, and then there is a board in the Commons Hall with cards from people who are looking for work. You can walk into the hall, on the east side of Market Square.', 'They can look after your stall and your shops, and they can work at your furnace, your bench and everywhere else you have a workshop. You tell them what to make, and you pay them every morning. They get better with time, and you can teach them.', 'Good people can be as good as you are. They are slower, though. There is a new branch in your skill tree for them as well.'], null, 'Good'); },
  () => { if (S.own.stall || S.own.shop) P.note('Somebody to go out with', ['When somebody in the city is a close friend of yours, you can ask them to go out with you now. There are eleven people it could be, and as many places to go. Everybody likes different ones. The better you get to know each other, the more they do for you, and everybody does something else.', 'You can walk along the quay, eat at the Drowned Lantern, sit in the theatre, or cook at home. If it goes well for long enough, you can live together. For that you need Hollin House, a large bedroom with a four-poster bed, and a ring that you have made yourself.', 'Hollin House has two more rooms, behind the gallery. The second one is a child\u2019s room. When it is ready, you can have a baby, or give a home to a child from the infirmary. Children grow up, and they like to learn what you do.'], null, 'Good'); },
  () => { if (S.own.stall || S.own.shop) P.note('The chapel is open', ['The door of the chapel in St Orrin\u2019s Yard is open now, from seven in the morning until nine in the evening. Brother Osmund looks after it. You can light a candle there, and at noon you can help him with the bell.', 'If somebody has been living with you for a few days, you can ask them to marry you. You need two rings, and you have to make both of them yourself. Then you talk to Brother Osmund and choose the day, the flowers, the music, and who stands next to you.', 'After the chapel there is a feast at Hollin House. Somebody who is married to you helps you more than before.'], null, 'Good'); },
  () => { P.note('More doors are open', ['The Copper Kettle is a tea house on Market Square. Mina has a different tea every day, and each of them does something else for you. There is also a board with stones on it, and people who like to win.', 'You can go into the Assay House and the Guild Hall now, and up to the lamp room of the lighthouse. Once its roof is mended, the infirmary on the quay is open, too.', 'And several people in the city have something on their mind. If there is something to look at, you will see a small light there.'], null, 'Good'); },
  () => { P.note('Four new animals', [S.own.clocks ? 'There are four more clockwork animals to build, and all of them like the forest: a squirrel, a woodpecker, a hare and a badger.' : 'Clockmakers can build four more animals now, and all of them like the forest.', 'Gerda Holt in Hollin End knows who drew them first. Ask her who used to sit in the old hide.'], null, 'Good'); },
  () => { P.note('Things that nobody can explain', ['There are seven mysteries in the city now. Roz has the first one for you, at the Drowned Lantern, and others will come to you by themselves. Everything that you find out goes into your casebook, which is in the ledger.', 'You can visit the observatory on Guild Row in the evening. And one of the mysteries leads to a place under the mine that isn\u2019t on any plan. It is not a nice place. Take your best weapon with you.'], null, 'Good'); },
  () => { const r = Book2.ready(); P.note('A new investigation', ['Two doors in the city are open now that used to be shut: Oona Merrit\u2019s glove shop in Tinker\u2019s Lane, and the town archive on Guild Row.', r ? 'There\u2019s also a new investigation, a long one, and you\u2019re ready for it. It begins by itself on one of the next mornings.' : 'There\u2019s also a new investigation, a long one. It begins by itself one morning, once you\u2019ve found out about the stone without a name, improved your enchanting table and become a Goldsmith of the Guild.'], null, 'Good'); },
  () => { const v = hasVoices(); P.note(v ? 'Everybody has a voice' : 'What you are working on', [v ? `The people in the city talk out loud now. ${input.touch ? 'Tap the text' : 'Press E'} once to see all of it, and once more to stop the voice. You can also just give your answer. In the settings you can turn the voices down or off.` : null, 'If you have more than one quest, open your ledger and choose the one that you want to follow. The next step is then shown in the top right corner.', S.crew?.L?.length ? 'You can also see now whether the people who work for you are busy, or waiting for something to do.' : null].filter(Boolean), null, 'Good'); },
  () => { if (S.mg?.key) P.note('The hatch above the stairs', ['There’s more to the round house on the Miners’ Road than you’ve seen so far. As soon as you’ve answered both questions in the notebook, you’ll have an idea about the hatch above the stairs.', 'Fifteen new spells are waiting for you up there. Some of them are for a fight, and others are for your work, your customers, your garden, or a good night’s sleep. Magic also has its own branch in the skill tree now.'], null, 'Good'); },
  () => { if (S.mg?.rank) P.note('Questions that you can’t answer indoors', ['There are eighteen more questions for your notebook. For some of them you have to leave the workshop: you’ll need a windy meadow, a clock at midnight, or the first loaf of the morning.', 'Among the new spells there are some that help the people who work for you, and one that lets you hear what old walls remember. Your friends from the Second Book have new things to ask of you, too.'], null, 'Good'); },
  () => { if (S.mg?.rank) P.note('Flowers that only open at night', ['Bettany at the garden stall has a seed that never came up, and she’d like your opinion on it. If you help her, you can turn your glasshouse into a moon house and grow eight plants there that need moonlight instead of the sun.', 'You need those plants for the enchanting table. It can get a fourth circle now, made of silver, and there are nine new enchantments for it. You find them out with experiments, in the same way as your spells.'], null, 'Good'); },
  () => { if (S.mg?.rank) P.note('The armour with the cup', ['Somebody has told Sunniva Garrow about a suit of armour in the Counting House that doesn’t attack anybody. She’d like you to have a look at it, as soon as you’ve got your moon house.', 'If you follow this story, you’ll learn how to build golems. You make their parts at all of your workbenches, and then you put them together yourself. They work in your workshops like the people you hire, and they need mana instead of wages.'], null, 'Good'); },
  () => { if (S.mg?.rank) P.note('A road under the city', ['Thaddeus Aske has found a drawing in the second book that he can’t explain. He’ll tell you about it when you’ve finished the story behind the wall in the golem hall, and when you can cast Echo, Push and Spark.', 'For your notebook there are eighteen new spells and nine new enchantments, and some of the experiments have to be done out of doors. You can also build golems now that go underground with you and fight at your side.'], null, 'Good'); },
  () => { if (S.mg?.rank) P.note('Three grey things', ['A few things in town have lost their colour, and hardly anybody has noticed. Philippa Orme at the museum would like to talk to you about it, as soon as you’ve finished the story of the road and can cast Echo.', 'It’s the longest story so far. There’s a house to explore that nobody else can see, with something in it that you’ll have to fight, and at the end of it you become a mage of the third circle.'], null, 'Good'); },
  () => { if (S.mg?.rank) P.note('Spells for once a day', ['There are six new spells in your notebook for a mage of the third circle, and they’re the biggest so far. You can cast each of them once a day. One of them opens hollow walls in the mine, and nobody has been behind those walls before you.', 'Something has started to happen in town as well, now and then: a crack in the air, with light behind it. Letters come from the south, too, from people who would like to have a piece of jewellery with one of your spells in it. Philomena Drake brings them on the Magpie.'], null, 'Good'); },
  () => { if (S.mg?.rank) P.note('A plan with nine red crosses', ['There’s an old plan on Thaddeus Aske’s desk at the archive, and he’d like to know what you think of it. He’ll show it to you as soon as you’re a mage of the third circle and have finished the story of the jar on the square.', 'It’s the last big story, and nearly everybody you know in town has a part in it. You’ll be building something together that costs more than twenty million crowns, so it’s good to have some savings. And don’t throw away the first stones that you ever cut, because you can use them for it.'], null, 'Good'); },
  () => P.note('More to do in the rock', ['When you dig, a crack sometimes opens next to the place you hit. Strike that, and then the next one, and a whole slab of rock comes down. There are big blocks with a vein running through them, too. Set five wedges in one and tap them until they all sound the same, and it opens in two halves. And if a crack in the wall glows, or the rock sounds hollow, it’s worth digging deeper.', 'Bram sells wedges, blasting powder and a few other things for the mine, and you can pack a kit bag before every trip. He has better chisels and drills now as well.', 'Zinc ore is only found in some of the mines from now on, just like the other metals. It goes in your bag, and you can see there how much of it you have.'], null, 'Good'),
  () => P.note('Down there for longer', ['Bram\u2019s people have worked out why the mine is a different one every time: the rock moves while nobody is in it. You can stop that now, on one level at a time. Build an arch at the landing, cut a keystone for it, and everything stays just as you left it. There is a small room behind the arch, too, and you can make a camp there with a bed, a chest and somewhere to cook.', 'Somebody at the museum would like to know what it looks like down there. Before one of your next trips there\u2019ll be a parcel for you at the gate, with a field book in it. And the people who work in the mine have put up a notice board, with small jobs for anybody who has the time. There\u2019s a second one by the iron lid.', 'Your clockwork animals are more use in the mine than before: each of them can do something new. There are three more that you can build, once you\u2019ve found somebody who has the drawings.'], null, 'Good'),
  () => P.note('Three places that aren\u2019t on the plan', ['There are three new places to find under the city, and none of them is on Bram\u2019s plan. People in town have noticed something strange, each of them in a different place, and you\u2019ll hear about it when you talk to them. Every one of these places has a metal and stones that don\u2019t grow anywhere else.', 'You can find new metals of your own as well. If you mix the right ones in the right amounts, something new comes out of the furnace. Nobody will tell you how, but a small test bar costs you next to nothing. Some metals can\u2019t stand each other, and then the bar is ruined. Keep the slag from it, because it\u2019s good for something.', 'Old bars can be melted into bigger ones now, on top of the ore that fits in your mould. And if somebody works at your furnace for you, they can do all of this too.'], null, 'Good'),
  () => P.note('Three more, and further down', ['There are three more places to find under the city, and you get around differently in each of them. Dilys Pike, Brother Osmund and Bram each know something about one of them. They\u2019ll tell you once you have one of the later permits and a good pick. There are two more metals to dig up as well, and with them come new mixes for you to find.', 'Bram sells a cart now. It runs on rails, it carries more ore than your bag does, and you can ride in it. The first rails are quite cheap. The last ones go all the way down.', 'And Pip works for you like everybody else now, for fifteen crowns a day. You can send him to the stall or to the shop, or let him go. You\u2019ll find him in the ledger under Staff, or you can just talk to him.'], null, 'Good'),
  () => P.note('Room to spread out', ['There\u2019s so much to keep these days that your workshop is getting crowded. The house next door in Tinker\u2019s Lane is for sale, on the left when you look at your own front door. You can buy it as soon as you\u2019ve started to need the room for your ore and your bars. The house beyond it comes after that.', 'You\u2019ll find the price on the board on its door, or in the sheets for your ore, bars, stones and finished pieces.', 'The smithy and the engine room have doors to the lane now as well. If they\u2019re yours, look for them on the other side of your workshop.'], null, 'Good'),
  () => P.note('Three knocks', ['The miners don\u2019t like to talk about it, but some of them have heard something at the very bottom of the mine, behind the rock. It sounds as if somebody were knocking.', 'Nobody has gone to look. It\u2019s a long way down, and you have to be able to get back up again. If you\u2019ve been to the bottom of the Great Drop, and you\u2019ve done what Bram asked of you there, talk to him again.'], null, 'Good'),
  () => P.note('Amber, ash and black water', ['There are three more places under the city, and they are the oldest and the strangest so far. Philippa Orme at the museum has something on her desk that she can\u2019t explain. The other two are for people who have been all the way down, and who have friends there. Each of the three has its own metal and its own stones.', 'Sunniva has found an old drawing of a crossbow. The bow is made at the forge, the stock in the joinery and the lock at the clock bench. You can shoot with it in the mines and in the forest.', 'And there is a new way to work metal: two bars, folded together until you can see the layers. The one who can teach you that doesn\u2019t live in the city.'], null, 'Good'),
  () => P.note('Doors that nobody has opened for a long time', ['There is a lot more to do now in the place where the knocking came from. Several doors there have been shut for a very long time, and the people would like to see them open again. For most of them you need something that you have made yourself, so ask everybody what they are waiting for.', 'You will find old drawings behind them, a metal that nobody has made for ages, and a room that you can keep for your own treasures.', 'One of the doors has a beam across it. Make yourself something good to fight with before you ask about that one.'], null, 'Good'),
  () => P.note('It’s worth hitting the cracks now', ['The cracks that open next to you while you dig only show up where something is behind them, and they shine in the colour of it. Strike three of them in a row, and the slab that comes down brings ore with it, and sometimes a stone. If you hit them right in the middle, you get more.', 'The big blocks with a vein in them are easier to find. They glitter in the light of your lamp, there is one near the top of every mine, and if you have never had any wedges, somebody has left a set lying in front of the first one.', 'Wedges are good for something else as well. Some walls down there are cracked from top to bottom, and there is a hollow behind them. Five wedges bring the whole wall out in one piece.'], null, 'Good'),
  () => P.note('A new season at Gaunt & Daughters', ['The people in the saleroom have changed. Every one of them is looking for something, brings a purse that gets emptier with everything they buy, and has somebody that they can’t stand. Two wishes are always on the board by the door. For the others, walk round the room before the sale and talk to people.', 'During the sale, look at their faces: most of them do something with their hands shortly before they give up. If they still look calm, you can bid on your own lots now and drive the price up. But if nobody goes higher, you keep the piece and pay the house its share, and if you do it too often, people notice.', 'Nobody wants the same crown twice. What has just been sold here fetches less, and it takes a few sales until people have forgotten it. You can change the order of your lots when you hand them in. There are also new auction skills, and every now and then a famous stone comes up.'], null, 'Good'),
  () => P.note('They don’t all fight the same way', ['Every creature and every suit of armour has several blows of its own now, and a mark shows you what helps against each one. At a golden star, you hit. At a white ring, you catch the blow, with your shield or with a heavy blow that you have held back. At a red mark, you step aside. And if there is a circle on the floor, you leave it. Do the right thing, and whoever tried it loses its balance.', input.touch ? 'Tap Dig for a light blow. Hold it down for a moment and let go, and it becomes a heavy one. The first heavy blow on somebody who is off balance counts for much more than any other. Every kind of weapon has a rhythm of its own.' : 'Click for a light blow. Hold the button down for a moment and let go, and it becomes a heavy one. The first heavy blow on somebody who is off balance counts for much more than any other. Every kind of weapon has a rhythm of its own.', 'Whatever you find out about them goes into your notes: in the ledger under Finds, and wherever you get ready to go down. If you know every blow of a creature, you hit it harder. There are five new skills for it as well.'], null, 'Good'), () => P.note('Something new for your garden', ['There are plants beyond rare now: six fabled ones and four mythical ones. You can’t buy the seeds anywhere. Some come up when two rare plants from opposite sides of the ring flower side by side for a while. Others grow by themselves deep in the mine, and there’s one or two that somebody will only swap with you.', 'Each of them wants something. One only grows at night, another one wants to be alone, and one wants to be fed. If you look at the bed, you can see what it’s waiting for. They always leave you a seed, so you can’t lose them.', 'Put a sprig into an enchantment, and it gets much stronger. Burn one together with a rare plant of the same element, and you’ll find an enchantment that nobody else has. Wren makes a new kind of salve from them, and as tea they’re better than anything else. The machine in your garden waters them, but it leaves the picking to you.'], null, 'Good'), () => P.note('News from eight harbours', ['The Magpie now comes from a different harbour each time, and she sails on to another one. What she has in her hold depends on where she has been, and seventeen new treasures only turn up when she comes from the right place.', 'Ask Philomena Drake for the news. If people are talking about a certain stone or a certain kind of jewellery over there, it will sell better in Caldmere for a few days. She’ll also tell you what they’re short of in the next harbour, and pay you well for it. After a while, they’ll know your name there.', 'You can order things now, too: a rough stone, a crate of metal, drawings, or seeds. She brings them the next time.', 'And the crew comes down to the quay. Talk to the captain, to the cook, and to the girl who’s the lookout. They’ll tell you a bit more every time they’re here.'], null, 'Good'), () => P.note('Two new levels of the mine', ['Cyprian Vale at the observatory has needles that point at the floor, and Brokk Andvar in Dun Orrin has an old ladle on his wall. Ask them about it. Once you’ve got far enough down, each of them knows the way to a new level.', 'In one of them there’s a storm under the ground, and you can lead the lightning wherever you want it. In the other one melted rock runs through channels in the floor, and you decide where it goes next. Both of them change with every trip.', 'There are four new stones to find, and a metal that never gets cold. It makes everything at your benches go a little faster if you wear it, and there are five new ways to mix it.'], null, 'Good'), () => P.note('Two more levels of the mine', ['Once you’ve got far enough down, ask Bettany Reeve on Market Square what she’s been digging for under her beans. It leads to a garden that has gone on growing under the mountain, without anybody to look after it. The brambles down there grow back when you cut them. Fire works better, and Bram sells larger flasks of lamp oil now.', 'When you’ve finished in one of the three newest places, go and see Hild Karr at the gate of Dun Orrin, and ask her whether she has slept. The level she tells you about is full of deep gorges, with bridges that have no railing. If you fall, you’ll climb out again, but you’ll lose some of the loose ore from your bag. The creatures down there can fall as well: a heavy blow at the edge is usually enough.', 'There are four new stones, and your lamp stays brighter now when something is standing right in front of you.'], null, 'Good'), () => P.note('The last level of the mine', ['When you’ve finished in the four newest places, and the door with the beam in Dun Orrin is behind you too, go and see Yrsa in the great hall. She’s thinking about something, and she can’t do it without you.', 'It leads to the lowest level there is. Some of the doors down there open and shut by themselves, so take a few wedges. There are two new stones, and what’s waiting at the very end takes longer than anything you’ve fought so far.', 'At the end you’ll be asked to decide something. It goes for every mine from then on, and both answers are good ones.'], null, 'Good'), () => P.note('Logs that split', ['When you cut a felled trunk through now, the two pieces spring apart and land on their own, so you can see which cuts are done. Each blow also opens the cut a little further.', 'Gerda’s red and white paint sits properly on the bark of every marked tree, and the yews and hollies in the Old Dark have no leaves in the way any more, so you can see it. People’s hats sit in the middle of their heads.'], null, 'Good'), () => P.note('A storm in the forest', ['Hardly a tree out there stands straight any more. Walk round it before you cut the notch: a strip of light on the ground shows where it will come down, and what it would hit. Some lean the wrong way, some get stuck in others, some are hollow, and some have rare grain.', 'Sunniva Garrow has the drawings of five new tools: a long saw, wedges, a log hook, climbing irons and a bark knife. You forge them like an axe. She also gives you the pattern for your first axe now, if Gerda has sent you for one.', 'In a fight, a tap is always a light blow now. Hold the button until you hear the click for a heavy one.'], null, 'Good'), () => P.note('Gerda\u2019s map', ['Every part of the forest has twelve places with names now, and Gerda offers you three of them every day. A place remembers what you did there: the stumps stay, and what you plant grows.', 'There is weather out there, there are deer, hares and squirrels, and now and then somebody is sitting by a fire. Look for small hoof prints that leave the path.', 'When you have cut a few trees, Gerda has young ones for you. And there is an old nursery just inside the gate that you can buy, to grow trees of your own.'], null, 'Good'), () => P.note('A village across the river', ['There are people living in the forest. Their village is called Low Alder, it lies on the other side of the river, and they haven\u2019t spoken to anybody from the city for a long time. When you have done four of Gerda\u2019s jobs and know your way as far as the Mere, she has something to tell you about them.', 'The village needs somebody who can work with wood. A roof leaks, the ferry is sinking, and there is more on the list. You can see everything that you have built for them standing there afterwards, and they find a way to thank you.', 'Go there in the evening at least once. They sit round a fire, and every evening somebody tells a story.'], null, 'Good'), () => P.note('Behind the Heartwood', ['The forest goes on. There are three more places out there, and each of them opens with one of Gerda\u2019s jobs, after her brother has come home. At one of them you need to watch the wind, at the next one you work high above the ground, and in the third one the forest does its best to keep what you have come for.', 'There are four new kinds of wood, two new kinds of trouble, six new skills, and a few things that you can only find there. The captain of the Magpie pays well for wood that has grown crooked.', 'Your woodcutters go to the new places too, once they are good enough, and so do the travellers.'], null, 'Good'), () => P.note('Old places in the forest', ['The six nearer parts of the forest have changed. There are sunken paths, rock faces and glades full of flowers. In each of them there are two old places that somebody left behind a long time ago. Gerda draws a small cross on her list where there might be one.', 'If you have a long saw, your woodcutter can come along and take the other end of it. You choose that at the gate, where your tools are. Whole trunks can go home now too.', 'Customers, the auction house and the harbours ask for the rarer woods, and for boxes and instruments.'], null, 'Good'), () => P.note('Up the mountain, and over it', ['Two more parts of the forest open after the Fern Valley, one after the other, and each of them with one of Gerda\u2019s jobs. In the first one it is always winter, and you ride down with your logs. In the second one the trees have turned to stone, so you need your pickaxe as well as your saw.', 'There are six new kinds of wood and twenty-five new things to make in the joinery. Some of them take one whole trunk. You can mix your own colours for the finish there too.', 'Sefa in Low Alder shows you how to make a bow, once she knows you well enough. You can carry it in the forest and in the mines.'], null, 'Good'), () => P.note('The last piece of the map', ['Gerda\u2019s map has a white patch on it, and she has never told anybody why. When you have done all of her jobs up to the Stone Wood, go for a walk in one of the six nearer parts of the forest, and keep an eye on your compass.', 'There are six new jobs, one more place, a new kind of wood and new trouble. At the end you have to make a decision, and nobody can make it for you. Take a good weapon with you.', 'Your woodpecker can hear whether something is wrong with a tree.'], null, 'Good'), () => P.note('The old halls have changed', ['The first three of the old halls are much bigger now. The way down is as long as it was, but there are other ways beside it, with new rooms, new riddles, people to talk to and things that you haven\u2019t met. A notice at the fork tells you which way goes where. If you have already been down there, go again: nothing in there is the way you left it.', 'You only take what you fight with. Your pickaxe and your chisel stay at the door when there\u2019s nothing to dig. There\u2019s a flask on your belt that you fill at every stove, and flasks and pots to throw.', 'Fights cost you breath now: every blow, every step aside and every blow on your shield. Watch what somebody does before you hit them. You can keep your eyes on one of them, and you can learn to dash, under Skills.', 'In each of the three there\u2019s a stove before the last door. If you fall behind that door, you wake up at the stove.'], null, 'Good'), () => P.note('Treasure hunting', ['You can live from the old halls now. There is a good deal more money in them, and it gets more with every floor that you go down without a break, and with every room that you clear without being hit.', 'Two kinds of things down there are for your workshop. Old marks go into the back of a finished piece and raise its price for good: open the piece at home, and set one in. Broken old pieces you can mend at your workbench, with stones of your own, and they are worth more than new ones.', 'At the door you can see which jobs somebody pays for at the moment. Treasure hunting has its own branch under Skills as well.'], null, 'Good'), () => P.note('Books of your own', ['There are more than a hundred books to find now. Each of them can be read as often as you like, and the first time it teaches you something for good. There is no limit to how much that can become.', 'Leonie Pagett sells books from a barrow in front of the library, and has new ones every few days. They also turn up on the trading ship, in the village, at auctions, and in chests in the mines, the forest and the old halls. Some of them have fallen to pieces. Those can be saved too, but you need a bookbinder\u2019s bench for that.', 'Your books stand on a shelf in your workshop, and you can read them in your ledger as well.', ...(S.mn?.own ? ['In Hollin House there is a new door in the study. Behind it are the bare walls of a library. If you finish it, all of your books move in there, and everything that they have taught you counts for more.'] : [])], null, 'Good'), () => P.note('Something at the harbour', ['People in the city have noticed strange things at the harbour. When you have been to the bottom of the first of the old halls, ask Josse about his lamps at the west end. Much later, Captain Venn has something to tell you as well.', 'Both of them lead to a new place that is as big as the old halls, with its own rooms, riddles and creatures, and with things to find that you won\u2019t get anywhere else. One of the two is only there on some nights, and it doesn\u2019t wait for you.', 'If you feel ill when the ground rocks, you can switch that off under Settings.'], null, 'Good'), () => P.note('The deeper halls, and the big ones outside', ['The dungeons that lie further down under the mountain and further back in the forest are new now as well. Each of them has its own rules, creatures, rooms and riddles, somebody who sits down there and would be glad of some help, and two fights that you won\u2019t find anywhere else.', 'The big creatures that live in the mine itself and in the old part of the forest have learned a great deal too. They have about ten new moves each, and they change when you hurt them. The first time that you beat one of them, you get its weapon and a skill point, and every time there is something from it for your workshop.', 'If you have beaten one, go and see Philippa Orme at the museum. She has an empty wall. Sunniva Garrow and Roz Tarry will have something for you to do later on as well.'], null, 'Good'), () => P.note('The stump of wall above the market', ['On the terrace above the market there\u2019s a round stump of an old wall with a door in it. When you have beaten whoever is in charge of the First Forge, and whoever is in charge of the ship that comes at night, Henrike Tack in the clock workshop has something to tell you about it.', 'It\u2019s another new place, as big as the others, and for once you climb up instead of down. Before you walk through a door in there, look where it leads.'], null, 'Good'), () => P.note('A second door in the Salt Rooms', ['There\u2019s something underneath the Salt Rooms in the mine as well. When you know your way about in there, and you have beaten whoever is in charge of the Carriers\u2019 Road, Sister Agathe in the infirmary has something to ask you about it.', G.touch?.() || document.documentElement.classList.contains('touch') ? 'It\u2019s the first dungeon with rock in it, so your pickaxe and your chisel come along. Tap Pick to take the pickaxe into your hand, and tap the same button again for the chisel and then for your weapon.' : 'It\u2019s the first dungeon with rock in it, so your pickaxe and your chisel come along. Press 2 for the pickaxe, 2 again for the chisel, and 1 for your weapon.'], null, 'Good'), () => P.note('The Carriers\u2019 Road has been done anew', ['There are side passages now, rooms that you haven\u2019t seen, different enemies, and somebody waiting halfway. Whoever is at the bottom has learned a great deal, too.', 'The wagons are running again. When you hear a bell, look where the sparks are, and don\u2019t stand there.'], null, 'Good'), () => P.note('The House Without a Number has been done anew', ['There are side passages now, rooms that you haven\u2019t seen, different enemies, and somebody waiting halfway. The furniture has woken up as well.', 'There\u2019s a notice in the hall. It\u2019s worth reading before you sit down anywhere.'], null, 'Good'), () => P.note('The Other Caldmere has been done anew', ['There are side streets now, places that you haven\u2019t seen, different creatures, and somebody waiting halfway. The bells have been hung up again as well.', 'When one of them strikes three times, look for a post and stand next to it.'], null, 'Good'), () => P.note('The Lower Halls have been done anew', ['The watch under Dun Orrin has got company. There are side passages now, new rooms and riddles, and something halfway down that\u2019s still working.', 'Some of the floors turn. If you see a lever next to one, you may want to think twice about it.'], null, 'Good'), () => P.note('A door with a chain', ['There\u2019s a door in St Orrin\u2019s Library, at the end of the west wall, that nobody has opened for a long time. It\u2019s only for people who have read a good many books, and who have found most of the missing pages in the old books down in the dungeons.', 'Barnaby Quill knows more about it than he likes to say.', 'And the Long Dark has got bigger. On every floor down there you may now meet the rooms and the creatures of any dungeon that you\u2019ve been all the way through.'], null, 'Good'), () => Bk.any() && P.note('A bench for torn books', S.mn?.own ? ['Torn books need a proper bookbinder\u2019s bench now, and there is only one place for it: the library of Hollin House, between the two windows. Your workbench is for rings again.', 'You build it yourself: the table in the joinery, and an iron press in the smithy. Sunniva Garrow has the drawing. The library needs a roof first.'] : ['A goldsmith\u2019s bench is no place for torn books any more. They need a real bookbinder\u2019s bench, with a press, and a library of your own to put it in.', 'Until you have one, they are safe on your shelf.'], null, 'Good'), () => Field.open9() && P.note('A new room in the museum', ['Miss Orme has opened the long room behind the large door on the left. The drawings that you\u2019ve handed in are hanging there now, all of them in frames, and with lamps over them.', 'There are still plenty of empty hooks for the others.'], null, 'Good'), () => P.note('Something is cooking', ['You can cook now, and you need very little for it. Corwin sells a small iron stove for your workshop. Flour, meat and milk are at Grice and Thwaite, next to the Copper Kettle, vegetables are on Posy Larkin’s stall, and fish comes from Kester Doyle on the quay. Or look around: there’s something to eat in the forest, on the beach and down in the mine.', 'You never have to eat. But a good meal helps you for a few hours: with digging, with fighting, with haggling, or with any of your crafts. You can have one meal, one small thing and one drink at the same time. You can also take food with you and warm it over a fire, in your camp, in the dungeons and in the forest.', 'You’ll find recipes in old cookbooks, you’ll hear them from people, or you can simply throw something into a pan and see what comes out. And when you’ve cooked for a while, have a look at the closed inn on Market Square.'], null, 'Good'), () => P.note('The last farm on the road', ['Past Hollin End, behind Birk’s joinery, there’s a farm that nobody has worked for nine years. It’s for sale, and Posy Larkin will push a note under your door about it.', 'You plough, sow, water and harvest there with your own hands, thirty kinds of vegetables, corn and fruit. Later you can build stables for hens, ducks, pigs, sheep, goats, cows and horses, and a dairy, a smokehouse, beehives, a greenhouse and the old windmill. The harvest goes to the market, to people who write their names on your slate, or into your own kitchen.', 'Nothing dies there while you’re away. A dry field waits for you, and hungry animals only give you less until you’re back.', 'Cooking and farming each have a page in your skills now, too.'], null, 'Good'), () => P.note('The house with the tall chimney', ['At the end of the row of houses at the harbour there’s an old brewhouse. Nobody has brewed in it for eleven years. Tobit Gull has the key, and he’ll write to you about it.', 'You mash, boil, press and distil there yourself: beer, cider, wine, mead, spirits, and plenty without any alcohol. The tuns bubble for a few days, and some barrels get better and better if you leave them alone.', 'What you’ve made can go to the taverns, onto the trading ship, to the auction house, or behind the bar of your own inn. Your grain, your fruit and your honey can go into it, and there’s a new page in your skills.'], null, 'Good'), () => P.note('The room under the roof', ['There’s a steep staircase in the brewhouse, and a door at the top that sticks. Matthias Kroll’s sister worked up there for forty years. She was the apothecary.', 'Once the room has been cleared, you can make potions: crush things in the mortar, heat them until the colour is right, distil them, and fill them into bottles of your own. Some are for fights, some are for work, and some are good for nothing except a laugh.', 'You find out what’s in a plant or a stone by trying. If a mixture goes wrong, nothing bad happens, but it may be a silly afternoon.'], null, 'Good'), () => P.note('Three more guilds', ['The cooks, the brewers and the farmers had guilds once, too, and all three were given up in the same winter. Now somebody would like to have them back. When you’ve cooked, brewed or farmed for a while, a letter will come.', 'Each of them has five ranks, and an examination for every one. There are three new contests in the calendar as well, new quarrels in town, and new laws for the council.', 'Food, farming, drinks, potions and glass can now be improved like everything else: with books, with enchantments, with a candle in the chapel, and with things from the trading ship.'], null, 'Good'), () => P.note('Help for the farm, the brewhouse and the kitchen', ['You can take people on for your fields, your animals, your dairy, the brewhouse, the potion room and the cart that goes to the market. Look at the board in the Commons. Some of the people you already employ have done this kind of work before, so ask them.', 'If you build golems, there are three new kinds. One brews, one farms, and one washes up in the kitchen of your inn.', 'There are machines as well: a seed drill, a plough that’s pulled by steam, sprinklers, a milking machine, one that fills bottles, and three for the kitchen. You’ll find each of them on its own list of improvements once you’re ready for it.'], null, 'Good'), () => P.note('Somebody has left you a note', ['People have noticed that you cook, or brew, or grow things, and some of them would like to ask you for something. It’ll be in the morning post, one thing at a time.', 'There are twenty short stories, and three long ones: one begins on your farm, one in your brewhouse, and one in your inn. What comes after those three, you’ll see for yourself.', 'Your tasks are in the ledger, as always, and the arrow shows you the way.'], null, 'Good'), () => P.note('Your own table', ['You can invite people to dinner in the manor now, as soon as the dining room is finished. You choose the dishes and the drinks, and they’ll tell you things that they don’t tell you in the street. With a picnic hamper you can take your friends or your family out into the open.', 'There are new patterns for the forge: a kitchen knife, a frying pan, a ploughshare and a blade for a scythe. You can build a kitchen timer at the clock bench. And there’s a small door in the kitchen of the manor.', 'If you know somebody in the right trade, you’ll find four new clockwork animals in the post, one after the other. And if you do magic, there are four new questions for you.'], null, 'Good'),
  () => P.note('Somebody in the mirror', ['There\u2019s a small mirror next to your bed now, and for the first time you can see yourself in it. You can choose what you look like, what your name is, where you grew up and what you\u2019re good at. It brings you a skill, two gifts and something small from home. If you admit to a flaw, you get a third gift.', 'You keep everything that you own and everything that you\u2019ve learned. The game has a new name, too: ' + GAME + '. It\u2019s what sailors call Caldmere, because there\u2019s a guild for everything here.', 'You can do it now, or later at the mirror. You can also change how you look there whenever you like.'], () => { if (!Me.made()) setTimeout(() => You.open(), 30); }, Me.made() ? 'Good' : 'Look in the mirror', !Me.made()),
  () => P.note('Caldmere has grown', ['Behind the Assay House there\u2019s a whole new quarter now: Linden Square with its old tree and its small workshops, the Millstream with its bridges and its water wheel, and a park with a waterfall. From the Overlook above it you can see the bay. If you\u2019re in a hurry, you can go to any of them straight from the map.', 'The old streets look better, too. There are trees along Guild Row, a new pavement round the fountain, tables outside the tea house, lanterns over the lanes, and signposts wherever the ways part. And there\u2019s more going on: a wagon on the quay, children at the fountain, dogs, hens and ducks.', 'Most of the workshops on Linden Square and on the Millstream are still empty. That won\u2019t stay so for long.']),
  () => P.note('A storeroom behind every workshop', ['All your workshops have a storeroom of their own now, just like the one in Tinker\u2019s Lane: the smithy, the clock workshop, the joinery, the glassworks, the inn, the brewhouse, the farmhouse and the potion room. There is a new door in each of them. Behind it you find your chests, your stores, and shelves for everything you have made there, and you can have more shelves put up.', 'You can also choose where you mainly work. Go to the chests in that storeroom and have your money brought over, and it will lie there from then on, in a strongroom as large as the old one if you have one. You can change your mind as often as you like.', 'And there is one more change: for a shop on Guild Row it no longer matters which guild you have made your name in.']),
  () => P.note('You can see what you work with', ['In the smithy, the joinery, the clock workshop and the glassworks, every tool that you own really stands or hangs in its place now. Buy a better one, and next time you come in you\u2019ll find it there: a second pair of bellows, a water hammer, a steam box, a lathe with a flywheel, a new set of pipes. You see them while you work, too.', 'The smithy also has five things that you can improve one by one: the anvil, the hammers, the bellows, the quench tub and the grindstone. You need fewer blows, the work is hot again sooner, and a slip of the hand does less harm. Ask Sunniva Garrow about them.']),
  () => P.note('Six new shops', ['Better tools and bigger chests no longer come out of a list. Somebody in town makes them, and you buy them in their shop. Sidonie Kilby builds locks, chests and strongrooms, on Linden Square. Along the Millstream you\u2019ll find Jasper Sedge for racks and cabinets, Ulrike Harth for everything that burns, Hamish Staveley for barrels and tubs, and Nerys Cobbold for crucibles and pots. Dorothea Whetstone makes tools for all trades in the old watermill.', 'The simple things stand in the window, and you can have them the same day. The better ones are made for you and delivered a few mornings later. For the very best they would like to have something in return that you\u2019ve made yourself, and it gets a place on their shelf. Whoever comes back often pays less.', 'Wherever you could buy an upgrade before, you\u2019ll now see who makes it, and one button takes you there with the compass.']),
  () => P.note('Learn another trade', ['You can learn every trade in the town now, whatever you\u2019ve done until today: wood, clocks, iron, glass, herbs, beer, cooking, farming, trading goods, and going down into the old cellars. Ask the people who do it, look at the board in the Commons Hall, or wait until there\u2019s a note under your door. You spend a day with them and do three small jobs. After that you can have a small place of your own for between 400 and 1,500 crowns, and the big one can wait.', 'Gideon Plumb, the master builder, lets some of those houses. You\u2019ll find him on the Overlook. He also builds barns, cellars and rooms for your farm, your brewhouse and your inn. Tuns, stoves, plates and shelves for them come from the shops in the town as well, so there\u2019s no list in a book any more.', 'A smith doesn\u2019t begin with swords any more, but with nails, hooks, horseshoes and hinges. You bend them at the anvil until they lie on the chalk line. If you have no metal, Hesper Quill sells cast bars at the Assay House.', 'And the trades don\u2019t all pay the same any more. Gold and clocks bring in the most, wood and farming the least. In return, the houses and tools of the poorer trades cost less.' + (S.pb9 > 0 ? ` You bought some of them at the old price, so you\u2019ve got the difference back: ${crowns(S.pb9)}.` : '')]),
  () => P.note('Josse’s sheet of paper', ['Josse Bellwether has found something in his coat that he meant to give you on your first day: a sheet with everything on it that he’d want to know if he were new in Caldmere. Selling, storing, tools, guilds, the mine, the forest, the kitchen, the old cellars, and who can tell you about each of them.', 'Everything that you’ve done already is ticked off. For the rest, you talk to somebody, they tell you what matters, and the sheet shows you the way. You can do it in any order, and you can leave out whatever you know already. Josse is in Tinker’s Lane. After that, the sheet is in your ledger.']),
  () => P.note('Twelve ways to begin', ['If you start a new game, you choose the trade that you come to Caldmere with: goldsmith, miner, clockmaker, glassblower, blacksmith, woodworker, apothecary, merchant, brewer, innkeeper, farmer or delver. Each of them has its own workshop, its own first weeks, and its own letter. It says how hard each one is, and why. You came as a miner, and that stays as it is.', 'There’s something new for you as well. The sign over the Guild Hall no longer belongs to the goldsmiths alone, and the rolls on Ysolde Marchetti’s desk tell you what each guild is waiting for. And people who need something made of iron now write it on a slate next to the door of the smithy.']),
  () => P.note('A beginning of your own', ['Every trade has a beginning of its own now. If you start a new game as anything but a goldsmith, you arrive in front of your own door, somebody is waiting for you there, and they tell you why you were asked to come. You live behind your workshop, with a bed, a stove, a desk, a wardrobe, and room for your things and your money. The miner has a hut by the mine, and the farmer has a whole farm.', 'The house in Tinker’s Lane belongs to the goldsmith’s story. Everybody else can buy it later, if they’d like to learn the trade.', 'The old sword in the lantern house is a real one now. You take it from the rack and put it on. And before you go down into any of the old halls with empty hands, somebody will ask you if you’re sure.', 'The people in town hold their arms and hands properly now, so that nothing disappears into their clothes any more.']),
  () => P.note('A home that grows', ['Your home can grow now. Gideon Plumb’s people break through a wall and add a bedroom and a storeroom, clear the yard, or build on a workroom for another trade that you have learned. If you own the big workshop of a trade, you can move into the rooms behind it, and let your old house to somebody.', 'The clothes and the hair in town are new. They follow the body, sleeves end at the wrist, and hats sit on the head and not on the forehead. When you start a new game, there are more hairstyles to choose from.', 'Armour is made to the measure of whoever wears it now, over a padded jacket. You see it in the mirror, on the stand at home, and on your own hands when you fight. Everything that you forged before keeps its worth and its stones. And there are three new pieces for the anvil: spaulders and an arm harness for your arms, and cuisses for your thighs.']),
  () => P.note('A story for every trade', ['Every trade has a story of its own now, in five chapters. It’s about the thing that hangs over your desk: where it comes from, and why somebody gave this place to you.', 'You don’t have to look for it. Some mornings you’ll hear that somebody would like to see you, or you’ll find something on your desk. The story goes on when your home grows, so it can take a while until the next chapter.', 'Each of the stories leaves something behind in town that stays there. If you began before there were homes for every trade, you’ll get the thing it’s about first. The goldsmith’s story is still Osric Thale’s.']),
  () => P.note('Four big houses for sale', ['Until now four trades had nowhere to move to when their small place got too small. Gideon Plumb on the Overlook has something for each of them now.', 'For merchants there’s a warehouse at the harbour, and for miners the old company house in the yard of the mine, with beds for people who dig for you. The lantern house gets a hall with a place for your armour and a bath. And apothecaries can have a potion room built on top of their own shop.', 'There are rooms behind all of them where you can live, just like behind the other big workshops.']),
];
X.bonus.again = k => { const n = { tongue: 1, slow: sk('slow'), best: sk('w:best'), sign: sk('sign'), twice: sk('twice'), 'h:spark': heir('spark') }[k], t = Date.now(); if (!n || t - (X.bonus.at || 0) < 3000) return; X.bonus.at = t; setTimeout(() => toast('Your watch jumps back a little. What you can only do once a day, you can do once more.', 'good', 5000), 1600); };
const news = () => { if (S.pback) { const n = S.pback; delete S.pback; const c = permitCost(2); earn(c); G.save(); setTimeout(() => toast(`Your permit for ${LEVELS[n].name.replace('The', 'the')} is valid again. The Regent should never have replaced it. He has had the ${crowns(c)} for your old permit for the Deep paid back to you.`, 'good', 14000), 2500); } Pb9.payback(); mendHeirs(); Golem.wake(); Old.settle(); Eng.remember(); if (S.due9) setTimeout(() => Errands.owed(), 3000); if (!S.skd.news) { if ((S.nw || 0) < NEWS.length) { const i = S.nw || 0; S.nw = i + 1; if (S.stat.made > 2) { NEWS[i](); if (S.nw < NEWS.length) { const t = setInterval(() => { if (!S || G.busy || modal() || (G.mode !== 'shop' && G.mode !== 'city')) return; clearInterval(t); news(); }, 1500); } } else news(); } return; } delete S.skd.news; const p = X.points(), l = X.level(); if (l > 1) P.note('You have been learning all along', [`Everything you do from now on teaches you something, whether you\u2019re digging, melting, cutting, making or selling. What you\u2019ve done already counts as well, all ${G.played()} of it.`, `You are at level ${l}, and you have ${p} points to spend on whatever you like doing best. ${input.touch ? 'Tap Skills at the top of the screen' : 'Press K'} at any time to see the tree.`], () => setTimeout(() => tree(null), 30), 'Show me'); };

// ---------- changing places ----------
// to.at: says more exactly where it goes, for the picture on the way (loadscreen.js)
async function to(mode, make, ...args) {
  const at = to.at; to.at = null; if (G.busy) return; G.busy = true; G.next = WALK[mode]; if (G.next) input.wantLock = true; close(true); if (AS) { AS.m.dispose?.(); AS = null; } if (G.sv) endServe(true); Events.clear(); Events.ensure(); await away(mode, at, G.mode); G.cur?.leave?.(); if (G.cur && G.cur !== G.city && G.cur !== G.shop && G.cur !== G.garden && G.cur !== G.store && !(G.cur instanceof Indoors)) G.cur.dispose?.(); let m; try { m = await make(); } catch (e) { console.error(e); toast('Something went wrong there. You are back on the street.', 'bad', 6000); mode = 'city'; m = G.city; args = ['door']; }
  view.hold = 1; /* nothing is drawn until the new place is ready, or it would be made ready piece by piece */ input.lift = 0; G.mode = mode; G.cur = m; view.scene = m.scene; view.camera = m.camera; m.camera.aspect = innerWidth / innerHeight; m.camera.updateProjectionMatrix(); if (!WALK[mode]) { input.wantLock = false; releaseLock(); } m.enter?.(...args); Court.arrived(m); if (WALK[mode]) Pets.place(m, mode); else Pets.leave(); Guards.place(m, mode); Mate.place(m, mode); if (WALK[mode]) { const g = ready(lookOf(12)) ? quality.level !== 'low' && GUESTS.find(s => !ready(s)) : lookOf(12); /* the boy first: he stops you in the street */ if (g) prepare(g); } hud.show(!!WALK[mode]); hud.compass(0, []); hud.bag(null); hud.find(null); if (mode === 'city') { cityBag(); pace(); const n = Ship.shipIn(); if (n && S.seen.mag !== n && F().bram) { S.seen.mag = n; setTimeout(() => { if (G.mode === 'city') toast('A trading ship called the Magpie has tied up in the harbour. You can recognise her by the black and white hull.', 'good', 9000); }, 2500); } } hud.keys(mode === 'mine' || mode === 'forest' ? [] : [...(mode === 'city' && bagUsed() >= 1 ? [['B', 'Bag']] : []), ['K', 'Skills'], ['I', 'Worn'], ['M', 'Map'], ['Tab', 'Ledger'], ['Esc', 'Menu']]); hud.money(S.money, true); lvl(); G.gt = 0; await new Promise(r => setTimeout(r, 60)); await warm(m.scene, m.camera, mode === 'city'); try { m.photo?.(); fit(mode); } catch (e) { console.error(e); } view.hold = 0; await arrive(); G.busy = false; return m;
}
const bagCap = () => Math.round(upv('bag') * (repOf('yard', 2) ? 1.06 : 1) * (1 + sk('w:bag')) * (lvOf('bram') > 2 ? 1.15 : 1) * (tre('net') ? 7 / 6 : 1) * Pets.bagK());
const bagLines = () => [...MK.filter(k => S.bag.ore[k] >= .5).map(k => `${METALS[k].name}, ${Math.round(S.bag.ore[k])} g`), ...(znBag() >= .5 ? [`Calamine (zinc ore), ${Math.round(znBag())} g`] : []), ...(S.bag.gems.length ? [`${S.bag.gems.length} rough ${S.bag.gems.length > 1 ? 'stones' : 'stone'}`] : []), ...(G.mode === 'mine' && S.eng?.dug >= .5 ? [`Coal for the boiler, ${Math.round(S.eng.dug)}`] : [])];
const cityBag = () => { const U = bagUsed(), c = bagCap(); hud.bag(U >= 1 ? { fill: U / c, lines: bagLines(), label: `Mine bag ${Math.round(U)} of ${c}. Unpacks at your workshop`, say: 1 } : null); }; G.bagNow = () => { if (G.mode === 'forest') return Wood.bagNow(); const L = G.mode === 'mine' && G.cur?.o?.bagLines?.() || bagLines(); return { U: bagUsed(), c: bagCap(), more: L.slice(MK.filter(k => S.bag.ore[k] >= .5).length + (znBag() >= .5 ? 1 : 0) + (S.bag.gems.length ? 1 : 0)) }; }; /* more: whatever else is in there, coal for one */ // what you came up with stays in sight until it is put away or sold
G.toMode = to; G.toCity = at => { if (S) { Pets.morning(); Jobs.fresh(); Jobs.pins(G.city); Pl9.fit(); } return to('city', () => G.city, at); };
G.toHollin = (from = 'start') => to('hollin', () => Wood.hollin(), from).then(() => { if (G.mode === 'hollin') Wood.arrive(); }); G.toForest = reg => { to.at = { wood: reg }; return to('forest', () => Wood.trip(reg)); }; G.chips = Eng.addChips; G.moreTasks = () => [...Wood.active(), ...Vil.active(), ...Joiner.active(), ...Gw.active(), ...Gu.active(), ...Contest.active(), ...Quarrel.active(), ...Tale9.active(), ...Tales9.active(), ...Big9.active(), ...Tl9.active(), ...Manor.active(), ...Court.active(), ...Wedding.active(), ...Family.active(), ...Learn9.active(), ...Op.active(), ...Pl9.active()]; G.clock = h => clock(h); G.woodMap = Wood.map; G.leaveWood = Wood.leave; G.wearAxe = it => { const was = Wear.put(it, 'axe'); sfx('set'); toast(`You are carrying the ${itemName(it).toLowerCase()} now${was ? `, and ${itemName(was).toLowerCase()} is back on the shelf` : ''}.`, 'good', 3600); G.save(); };
G.travel = at => { /* near enough to the door to go straight in */ const p = { yard: [30, 44, -PI / 2], clocks: [-11.2, -84.5, PI / 2], museum: [12.6, -105.1, -PI / 2], corwin: [-23.3, 48.9, PI], armoury: (h => h ? [h.p.x, h.p.z + 2.1, 0] : PLACES.armoury)(G.city?.hot?.find(h => h.id === 'armoury')) /* its house stands a little to one side when details are low */, lighthouse: [49.2, 74.8, -2.52] }[at] || (typeof at === 'string' ? PLACES[at] : at); const k = { door: 1.2, shop: 1.4, auction: 1.4, hall: 2.4, assay: 2.4 }[at] || 0; clock(.12); return G.toCity([p[0] + Math.sin(p[2]) * k, p[1] + Math.cos(p[2]) * k, p[2] + PI]); }; // face the building you came to see
G.toShop = async from => { if (G.benchAt === 'dun') { /* you were working in the great forge */ G.benchAt = null; fire.max = fire.deep = 0; if (from === 'furnace') return G.toDun('forge'); }
  const at9 = G.shop?.o.k || '', hm = Dw.home(), k9 = Dw.which(from, G.shop ? at9 : null); /* your own rooms, or Thale's house */ to.at = k9 || null; await to('shop', () => { const q = G.shop; if (q && (at9 !== k9 || G.remk)) { G.remk = 0; guestGone(); G.shop = null; q.dispose ? q.dispose() : q.scene.clear(); } if (!G.shop) { G.shop = k9 ? new Dwelling(hm, useShop, Gro.wing(hm), Gro.site(hm)) : new Workshop({ use: useShop }); G.shop.tickGuest = guestTick; } else if (G.dirty) G.shop.rebuild(); G.dirty = false; return G.shop; }, from === 'thale' ? 'door' : from); const got = G.unpack(); if (got.first) { G.shop.rebuild(); rareMetal(got); } if (!k9) Smith.arrive(); if (bagUsed() > 1) for (const t of leftIn()) toast(t, 'bad', 9000); if (Op.firstIn(k9)) ; else if (!F().inside) { F().inside = 1; P.note("Osric Thale's workshop", ['It\u2019s colder in here than it is in the lane. Somebody has swept the hearth. Thale\u2019s tools are all gone, but you can still see the hooks that they hung from.', 'They left the table. There\u2019s a felt tray on it with one rough garnet, and by the hearth there\u2019s a small heap of ore that he never got to melt.', 'Everything you earn will end up in this room, where you can see it. At the moment, that is twenty-four crowns in the corner.'], () => Story.check()); } if (!k9) guestPlan(from); else guestGone(); G.save();
};
const k9 = q => { const C = G.city; if (!C?.solids) return 1.5; const y = ground(q[0], q[1]); let ok = .6; for (let d = .6; d <= 3.4; d += .2) { const p = { x: q[0] + Math.sin(q[2]) * d, z: q[1] + Math.cos(q[2]) * d }; p.y = ground(p.x, p.z); if (Math.abs(p.y - y) > .3 || C.solids.push(p, .3, p.y)) break; ok = d; } return ok; }; /* how far back you can stand and still see your own front door */ G.toHome = from => G.toShop(from || 'bed'); G.startAt = () => { const d = Dw.door(), q = d === 'home' ? [-31.5, 44.4, PI * .75] : d === 'farm9' ? PLACES.hollin : PLACES[d.replace(/^(room|nx):/, '')] || PLACES.door; return d === 'home' || d === 'farm9' || d === 'hollin' ? q : [q[0] + Math.sin(q[2]) * k9(q), q[1] + Math.cos(q[2]) * k9(q), q[2] + PI]; };
// ---------- rooms in the city ----------
// The last few rooms are kept, so that going in and out is quick; a phone only keeps one.
G.toTable = () => S.mg?.tab ? G.toRoom('round2', 'table') : G.toGarden('table'); // the enchanting table can move into the round house (upstairs.js)
G.rooms = new Map(); G.toRoom = (id, from) => (to.at = id, to)('indoors', () => { let m = G.rooms.get(id); G.rooms.delete(id); if (m && m.gs9 !== gearSig(id)) { m.free(); m = null; } m ||= new Indoors(ROOMS[id], { id, use: useRoom, talking: () => G.city.talking }); m.gs9 = gearSig(id); G.rooms.set(id, m); while (G.rooms.size > (quality.level === 'high' ? 3 : 1)) { const k = G.rooms.keys().next().value; G.rooms.get(k).free(); G.rooms.delete(k); } return m; }, from).then(() => { if (G.mode === 'indoors') { if ((S.own[id] || id === 'joinery' && S.own.wood || id === 'glassworks' && S.own.glass || id === 'sawshed') && bagUsed() >= 1 && ['clocks', 'smithy', 'engine', 'cellar', 'joinery', 'glassworks', 'sawshed'].includes(id) || (id.startsWith('sm_') || ['whouse', 'cohouse', 'lhall'].includes(id)) && bagUsed() >= 1) { /* your own rooms share one store, so the bag unpacks in any of them */ const got = G.unpack(); if (got.first) { G.dirty = true; rareMetal(got); } if (bagUsed() > 1) for (const t of leftIn()) toast(t, 'bad', 10000); } Town.arrive(id); G.save(); } });
{ /* work that was started in a small place goes back there (small.js) */ const go = G.toRoom; G.toRoom = (id, from) => go(...(Small9.back(id, from) || [id, from])); }
G.map = () => P.map(); G.waitFor = async h => { if (G.busy) return; G.busy = true; await fade(true); clock(h); G.city.time(S.hour, true); G.city.folk(true); await fade(false); G.busy = false; }; G.choose2 = (t, L, cb, back) => P.sheet(t, '', () => [L.length ? P.grid(...L.map(i => P.itemCell(i, () => { close(true); cb(i); }))) : el('p', 'note', 'Nothing fits.'), el('div', 'acts', btn('Back', () => { close(true); back(); }))], { size: 'mid' });
function useRoom(id, room) { if (id === 'mirror') return You.open(); if (id === 'wing9') return Gro.wingDoor(); if (Gd9.use(id, room)) return; if (Learn9.room(id, room, () => useRoom(id, room))) return; if (Stor9.use(id, room)) return; if (Food9.room(id, room) || Farm9.room(id, room) || Brew9.room(id, room) || Po9.room(id, room) || FG9.room(id) || Mach9.room(id) || Tl9.room(id)) return; if (Big9.use(id)) return; if (Book2.use(id, room.def.id) || Magic.use(id, room.def.id)) return; if (id.startsWith('q:')) return Errands.look(id.slice(2)); if (id.startsWith('crew:')) return Crew.use(id); if (room.def.manor && !id.startsWith('npc:')) return Manor.use(id, room); if (room.def.dun && id !== 'out' && G.dunUse?.(id, room)) return; if (id === 'out' && room.def.dun?.startsWith('shore:')) return G.toShore(room.def.dun.slice(6)); if (id === 'out' && room.def.dun) return room.def.dun.startsWith('room:') ? G.toRoom(room.def.dun.slice(5), room.def.id) : G.toDun(room.def.dun); if (id === 'out' && Gro.out(room)) return; if (id === 'out' && room.def.id === 'joinery') return G.toHollin('joinery'); if (id === 'out' && room.def.id === 'glassworks') return G.toShore('glassworks_in'); if (id === 'out' && room.def.id === 'dryboot') return G.toAlder('inn'); if (id === 'out' && !['smithy', 'engine', 'cellar', 'sawshed'].includes(room.def.id)) return G.toCity(room.def.exit || room.def.id); /* the smithy opens into the workshop, the engine room into the smithy and the cellar into the engine room: those know the way themselves */ if (id.startsWith('npc:')) return Story.talkTo(id.slice(4)); Town.use(id, room); }
// ---------- the garden ----------
inGarden.push(climber); G.toGarden = from => { S.yd9 = from === 'home9' || Gro.yard() && !Dw.thale() ? 1 : 0; return to('garden', () => G.garden ||= new Garden({ use: useGarden, city: G.city, changed: () => { } }), from).then(() => { if (G.mode !== 'garden') return; G.save(); if (!S.seen.yard) { S.seen.yard = 1; P.note(S.yd9 ? 'Your yard' : Dw.thale() ? 'Behind the workshop' : 'Behind the empty house', ['The lock is stiff, but the key turns at the second try. There\u2019s a wall all the way round, and a glasshouse at the far end. It\u2019s quiet in here. You can hear the bees from next door.', 'Somebody has cleared one bed for you. The other three are brambles.', input.touch ? 'Walk up to the soil and tap to plant something. Then hold the Water button, and look where it should go.' : 'Go up to the soil and press E to plant something. Then hold the left mouse button to water it, and look where it should go.'], null, 'Roll up your sleeves'); } }); };
function useGarden(id, i) {
  if (G.moonUse?.(id, i)) return; if (id === 'home') return S.yd9 ? G.toShop('yard9') : Dw.thale() ? G.toShop('garden') : G.toCity('door'); if (id === 'butt') return Herbs.canSize() > 90 ? toast('The can never runs dry now.', '', 3000) : G.garden.fill(); if (id === 'book') return Yard.gardenBook(); if (id === 'wild') return Yard.gardenBook('work'); if (id === 'table') return Yard.tableWin(); if (id === 'heap') return P.note('The compost', ['The hive is warm, and you can hear them humming inside.']);
  if (id === 'hive') { const g = Herbs.gd(), n = g.wax; if (!n) return toast('The bees are busy. There\u2019s no wax to take out yet.', '', 3000); g.wax = 0; Herbs.addReag('wax', n); sfx('set'); return toast(`${n} ${n > 1 ? 'pieces' : 'piece'} of beeswax.`, 'good', 3000); }
  if (id !== 'plot') return; const p = Herbs.plot(i); if (!p.k) return Yard.plant(i); if (p.d) return Yard.weed(i); if (p.g >= 1) return Yard.pick(i); if (Herbs.dry(p)) return G.garden.water(i); Yard.lookPlot(i);
}
const rareMetal = got => { if (got.first) toast({ ms: 'Moonsilver. It stays cold, even in your hand. A blast furnace will melt it.', eg: 'Embergold. It is still warm. You will need a twin-bellows furnace and a twin-gas torch to work it.', dk: 'Nightsteel. It\u2019s almost black, even in the light of your lamp. Only a star-coal furnace will melt it.', fe: 'Black iron. It isn\u2019t worth much, but it\u2019s very hard and it lasts. A blast furnace will melt it.', sn: 'Tin. On its own it is good for buttons. With copper it makes bronze, and with silver it makes pewter.', co: 'Cobalt. It\u2019s blue all the way through. It needs the blast furnace.', mg: 'Mossgold. It has a green shimmer, and it smells of rain. It needs the blast furnace.', bs: 'Bonesilver. It weighs almost nothing. You will need a twin-bellows furnace to melt it.', ri: 'Rimesilver. There\u2019s frost on it that doesn\u2019t melt. Only a star-coal furnace will melt it.', he: 'Heartiron. It\u2019s warm, and you can feel a slow beat in it. No furnace that you know of is hot enough. Corwin might know of one.', ro: 'Rosemetal. It\u2019s pink and soft, and it takes to other metals very easily. Try mixing it with something.', ho: 'Honeygold. It\u2019s sticky when it\u2019s warm, and it holds on to whatever you melt it with. Try mixing it with something.', sy: 'Skysteel. If you hold it to your ear, it hums. It changes a great deal when you mix it with something.', be: 'Bellmetal. Drop a lump of it on the table, and it rings for half a minute. Try mixing it with something.', pk: 'Peacock metal. It\u2019s violet from here and blue from there, and a flame changes it again. Try mixing it with something.', as: 'Ashsteel. It\u2019s grey and plain, and it\u2019s still a little warm. Whatever you throw or shoot hits harder while you\u2019re wearing it, and nothing cuts through a shell like it. Try mixing it with something.', ls: 'Lanternsilver. Close the shutters, and it goes on shining for a while. Whatever takes hold of you can\u2019t hold on for long while you\u2019re wearing it. Try mixing it with something.', ev: 'Everbright. It has been out of the river for hours, and it\u2019s still warm. Everything at the bench goes faster while you\u2019re wearing it. Try mixing it with something.' }[got.first], 'good', 9000); };
// Put away what is in the mine bag, as far as there is room for it. Runs when you walk in, and again whenever some room turns up.
let unpacking = 0; G.unpack = () => { unpacking = 1; const got = unload(); const ws9 = Gd9.washed(got.ore); unpacking = 0; if (ws9) toast(`Your miners have washed it: ${ws9} g more.`, 'good', 3500); const o = Object.values(got.ore).reduce((a, b) => a + b, 0); if (got.crushed) toast(`The mill took ${got.crushed} cheap ${got.crushed > 1 ? 'stones' : 'stone'}, ${Object.values(got.dust).reduce((a, b) => a + b, 0).toFixed(1)} carats.`, 'good'); if (o >= 1 || got.gems || got.crushed) G.shop?.refresh(); if (o >= 1 || got.gems || got.zn >= 1) { const L = [o >= 1 ? Math.round(o) + ' grams of ore' : '', got.zn >= 1 ? `${Math.round(got.zn)} grams of calamine for brass` : '', got.gems ? `${got.gems} rough ${got.gems > 1 ? 'stones' : 'stone'}` : ''].filter(Boolean); toast(`Unpacked ${L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1] : L[0]}.`, 'good'); } return got; };
const fitsNow = () => (room('ore') >= 1 && MK.some(k => S.bag.ore[k] >= 1 || S.kart?.[k] >= 1)) || znBag() >= 1 || (room('gem') > 0 && S.bag.gems.length > 0) || autoCrush().length > 0;
G.grind = L => { const got = crush(L); changed('stock'); G.shop?.refresh(); G.shop?.grind(got); const n = L.length; toast(`${n} ${n > 1 ? 'stones' : 'stone'} crushed. ${Object.entries(got).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([g, c]) => `${c.toFixed(1)} carats of ${GEMS[g].name.toLowerCase()}`).join(', ')}${Object.keys(got).length > 3 ? ', and more' : ''}.`, 'good', 6000); G.save(); };
G.rebuild = () => { if (G.mode === 'store') { G.dirty = true; return G.cur.rebuild(); } G.dirty = false; G.shop?.rebuild(); }; G.openVault = () => { close(true); G.shop = null; if (G.mode === 'indoors') { if (S.hq) (S.hqv ||= {})[S.hq] = 1; G.dirty = true; G.save(); return toast(S.st.coin === DEEPV ? 'Sidonie sends the masons over at once. When you get there, the strongroom will go eight metres further back.' : 'Sidonie sends the masons over at once. When you get there, the wall will be open, and behind it you\u2019ll have a strongroom.', 'good', 8000); } if (G.mode === 'store') { const k = G.cur.o.k; if (S.hq === k) (S.hqv ||= {})[k] = 1; toast(S.hq !== k ? 'It\u2019s done, over there where your money is.' : S.st.coin === DEEPV ? 'The back wall is down. The strongroom goes eight metres further.' : 'The masons have opened the wall. You have a strongroom.', 'good', 6000); return G.toStore(k, 1); } toast(S.st.coin === DEEPV ? 'The back wall is down. The strongroom goes eight metres further into the hill.' : 'The arch is open. You have a strongroom.', 'good', 6000); G.mode = 'x'; const old = G.cur; if (old.o.k && S.hq === old.o.k) (S.hqv ||= {})[S.hq] = 1; G.cur = { leave: () => old.leave(), dispose() { } }; G.toShop(Dw.home() && !old.o.k ? 'thale' : 'bed'); };
export function look(at) { const w = G.cur?.w; if (!w) return; const c = G.cur.camera.position, dx = at.x - c.x, dz = at.z - c.z, y = Math.atan2(-dx, -dz), p = Math.atan2(at.y - c.y, Math.hypot(dx, dz)) - (document.querySelector('.talk') ? .27 : .08); w.yaw += Math.atan2(Math.sin(y - w.yaw), Math.cos(y - w.yaw)) * Math.min(1, G.dt * 7); w.pitch = damp(w.pitch, p, 7, G.dt); }

// ---------- the city ----------
export function useCity(id) {
  if (Food9.city(id) || Brew9.city(id) || Tl9.city(id) || Pl9.use(id)) return; if (Book2.use(id, 'city') || Magic.use(id, 'city')) return; if (id.startsWith('q:')) return Errands.look(id.slice(2)); if (id.startsWith('crew:')) return Crew.use(id);
  if (id.startsWith('npc:')) { const k = id.slice(4); return k === 'drake' ? drake() : Mates.is(k) ? Mates.talk(k) : Story.talkTo(k); } if (id === 'enc') return Events.meet(); if (id.startsWith('room:')) return Town.door(id.slice(5)); if (id.startsWith('nx:')) return Lane.use(id.slice(3)); if (id.startsWith('shut:')) return closed(id.slice(5)); if (id.startsWith('watch:')) return watch(id); if (id.startsWith('hall:')) return Old.enter(id.slice(5)); if (id === 'hut9') return Op.hut(); if (id === 'home') return S.q.id === 'arrive' ? Story.talkTo('josse') : Dw.thale() ? G.toShop(Dw.home() ? 'thale' : 'door') : Op.locked();
  if (id.startsWith('jobs:')) return Jobs.show(id.slice(5)); if (id === 'tokens') return Gu.tokenUse(); if (id === 'hunt') return Contest.open(); if (id === 'lid') return Nether.lidUse(); if (id === 'shore') return Gw.cityUse(); if (id === 'hollin') return Wood.known() || S.lr?.wood?.st || S.own.smithy || S.permit >= 3 || S.gl?.tl?.i >= 7 || S.fm?.k ? G.toHollin() : P.note('A gate in the city wall', ['The doors are shut, with a chain across them. \u201cHollin End\u201d is carved in the stone over the arch.', 'There\u2019s a paper nailed to the wood. \u201cForest closed until further notice. G. Holt, warden.\u201d']);
  if (id === 'mine') { if (!F().bram) return S.q.id === 'arrive' || S.q.id === 'inside' ? toast("You should see Thale\u2019s workshop first.") : outNow('bram') ? Story.talkTo('bram') : toast(`Bram Tolliver has locked the gate and gone home. He is back at ${opens('bram')}.`); return mineSheet(); }
  if (id === 'stall') { if (S.own.stall) return P.stock('stall'); return P.note('An empty stall', ['This stall is empty. It has a green awning, and it\u2019s in a good place next to the baker. There\u2019s a card on it: \u201cAsk Tamsin Reeve, Commons Hall.\u201d']); }
  if (id === 'stand' || id === 'armoury') return S.own[id] ? P.stock(id) : Smith.forSale(id);
  if (id === 'shop') return S.own.shop ? P.stock('shop') : P.shopForSale(); if (id === 'auction') return auctionDoor(); Story.look(id);
}
// Somebody's shop, when they are not in it.
function closed(k) {
  const n = KEEPS[k]; if (outNow(k)) return (async () => { if (G.busy) return; G.busy = true; await fade(true); G.city.folk(true); await fade(false); G.busy = false; })(); // they are late, so you knock
  const u = untilOpen(k), wait = async () => { close(true); if (G.busy) return; G.busy = true; await fade(true); clock(u + .02); G.city.time(S.hour, true); G.city.folk(true); await fade(false); G.busy = false; };
  P.sheet(n, `Closed until ${opens(k)}`, () => [el('p', 'note', u <= 2 ? 'There is a light on at the back, and somebody is moving about.' : 'There\u2019s no light on. Most of the city is asleep. The mine and your own workshop are always open.'), el('div', 'acts', u <= 2 ? btn('Wait until they open', wait, { pri: 1, key: 'E', code: 'KeyE' }) : F().inside ? btn('Go home and sleep until morning', async () => { close(true); await G.toShop('bed'); if (!modal()) sleep(); }, { pri: 1 }) : null, btn('Leave it', () => close()))], { size: 'small' });
}
const WATCH = ['The shops closed at eight, and they open again at seven. You\u2019ll have to wait until then, I\u2019m afraid.', 'Evening. It\u2019s all quiet so far, and I hope it stays that way.', 'You\u2019re up late. Is everything all right?', 'Dorcas Finch lights her oven at five. If you\u2019re still up then, you can buy the first bread of the day.', 'The mine\u2019s open all night, you know. I wouldn\u2019t go down there now, but I suppose it\u2019s just as dark at noon.', 'You get used to the quiet after a few weeks. When I started I jumped at every cat.', 'Old Gull will still be up, over in the lighthouse. He keeps the lamp going until morning.'];
function watch(id) { const p = G.city.crowd.find(q => q.watch === id); if (!p) return; const n = S.seen.watch = (S.seen.watch || 0) + 1; G.say({ n: 'The night watch', role: '', pitch: .78 }, lvOf('wick') > 1 && n % 4 === 0 ? 'There\u2019s somebody down on the quay past the crane most nights. He\u2019s never given me any trouble, so I leave him alone.' : WATCH[(n - 1) % WATCH.length], [{ t: 'Good night', fn: () => close() }], { at: () => p.headPos() }); G.city.talking = id; }
// The purser of the Magpie, while she is in.
function drake() {
  if (!Ship.shipIn()) return; const bye = { t: 'Goodbye', fn: () => close() }, back = { t: 'Something else', fn: drake }, w = Ship.hold().want, first = !S.seen.drake; S.seen.drake = 1;
  G.say('drake', first ? 'Philomena Drake, purser of the Magpie. We buy things in one port and sell them in the next, so you won\u2019t find most of this anywhere else in Caldmere. Have a look round.' : Ship.line(Ship.HELLO), [{ t: 'See what is in the hold', fn: () => P.trade('magpie') }, ...Errands.options('drake'), ...Works.drake(drake), ...Abroad.drake(drake), ...Mates.drake(drake), { t: 'Ask when she sails', fn: () => G.say('drake', `${Ship.lastDay() ? 'We sail tonight, so if there\u2019s something you want, buy it now.' : 'Not tonight. We\u2019re staying a little longer.'}${w.left ? ` And the captain is after ${Guild.kindName(w.k)} this time, if you have any.` : ''}`, [back, bye]) }, bye]);
}
const deepText = i => { const n = relicsOf(i).filter(rel).length, d = S.deep?.[i] || 0, p = Math.min(3, S.dia?.[i] || 0); return [d ? `The cage goes down to ${P.floorName(i, d)}` : 'You have not been below the first floor', `Rare things found: ${n} of ${relicsOf(i).length}`, ...(p ? [`Pages of a diary: ${p} of 3`] : [])].join('. ') + '.'; };
// Stones that somebody is waiting for and that you do not have yet, oldest first: [gem, who]. The mines make sure that there is one on every floor.
dig.L = LEVELS; const wanted = () => { const W = new Map(), add = (g, n, who) => { const w = W.get(g) || { n: 0, who }; w.n += n; W.set(g, w); }, mine = [...S.rough, ...S.bag.gems, ...S.stones].filter(s => !s.sh), have = g => mine.filter(s => s.gem === g).length;
  for (const o of S.orders) if (o.gem && !S.items.some(i => fits(o, i))) add(o.gem, Math.max(1, mainSlots(o.design)), o.who); for (const [L, at] of Errands.stones(Object.keys(GEMS))) if (!L.some(g => S.stones.some(s => s.gem === g))) for (const g of L.slice(0, 2)) add(g, 1, CAST[at].n); return [...W].filter(([g, w]) => have(g) < w.n).map(([g, w]) => [g, w.who]); };
// Through the loupe: what a gem in the rock is exactly, and the cut that would get most out of it.
function loupe(G) { const k = G.ct + G.gem; if (G.lk !== k) { G.lk = k; let b = null, bv = 0; for (const c of S.cuts) { if (!CUTS[c]) continue; const v = gemValue({ gem: G.gem, cut: c, ct: Math.max(.1, G.ct * fitCut(G.gem, G.seed, c, G.ch).keep), clarity: G.clarity, col: G.col, quality: .85, seed: G.seed, cr: G.cr }); if (v > bv) { bv = v; b = c; } } G.lt = `${G.ct.toFixed(1)} carats, ${clarityGrade(G.clarity).toLowerCase()}${b ? `. Best cut: ${CUTS[b].name.toLowerCase()}` : ''}`; } return G.lt; }
const an = g => { const n = GEMS[g].name.toLowerCase(); return (/^[aeiou]/.test(n) ? 'an ' : 'a ') + n; };
G.lidLabel = () => Nether.label(); Old.bind(G, { trip, to, wood: Wood, left: () => leftMine(G.cur.o.level, G.cur.o.loot, G.cur.seenPart()) }); Wood.bind(G); Joiner.bind(G); Gw.bind(G); Rp.bind(G); Gu.bind(G); Contest.bind(G); Quarrel.bind(G); Tale9.bind(G, { made: () => S.stat.glass || 0 }); Tales9.bind(G); Big9.bind(G); Food9.bind(G); Farm9.bind(G); Brew9.bind(G); Po9.bind(G); FG9.bind(G); FG9.install(); Mach9.bind(G); Tool9.bind(G); Cel9.bind(G); Din9.bind(G); Pic9.bind(G); Mgf9.bind(G); Hand9.bind(); Tl9.bind(G); Lamp9.spell.c = () => Big9.inLamp()?.c; Vil.bind(G, Joiner, Town); Manor.bind(G); Mates.bind(G); Home.bind(G); Court.bind(G); G.dating = Court.inside; Family.bind(G); Chapel.bind(G); Wedding.bind(G); Rooms3.bind(G); Tales.bind(G); Cases.bind(G); Bk.bind({ G, P, LIB: Read9.BOOK, libRead: Read9.libRead, libAdd: Read9.libAdd, puzzle: o => Read9.puzzle(-1, null, o), HALL: Old.HALL, hallOpen: h => Object.keys(S.hl?.op || {}).includes(h), kind: Bk.kindOf, bench: () => G.cur?.def?.id === 'mlibrary' && !!S.mn?.fx?.ltable, built: () => !!S.mn?.fx?.ltable, house: () => !!S.mn?.own, wing: () => !!S.mn?.done?.mlibrary }); Book2.bind(G); Magic.bind(G); Cast.bind(G); G.loved = Court.present; G.loveLine = k => [Court.line(k), k === Court.partner() ? Family.ledger() : null]; G.goMine = i => goMine(i); G.kitRow = () => Kit.row(null); G.kitRows = d => Kit.bagRows(G.cur, d); Camp.bind(G, { P, Kit, LEVELS }); Field.bind(G, { P, LEVELS }); Jobs.bind(G, { P, Kit, LEVELS }); Mb.bind(P); G.fieldRow = () => Field.row(); G.fightRow = () => Mb.row(); Nether.wire({ kit: b => [G.dunRow(b), Kit.row(b), Jobs.row('lid', b), Field.row(b), Mb.row(b)], slain: b => Jobs.slain(b, G.cur), held: Still.isHeld, go: i => goMine(i), wanted: () => wanted(), an, deep: i => deepText(i) });
function mineSheet() { const want = wanted(); P.sheet('The mine', 'The rock moves every time you go up, and it gets richer the further in you walk', () => el('div', 'rows', G.dunRow(mineSheet), Kit.row(mineSheet), Jobs.row('up', mineSheet), Field.row(mineSheet), Beside.sorted(0).map(i => { const l = LEVELS[i]; if (l.by === undefined && i > S.permit + 2) return null; const ok = l.by === undefined ? S.permit >= i : opened(i), pk = S.up.pick >= l.pick; return el('div', 'row', el('div', '', el('b', '', l.name), el('small', '', l.sub + '.'), el('small', '', `Metal: ${metalsOf(l)}`), el('small', '', `Gems: ${l.gems.map(g => GEMS[g[0]].name.toLowerCase()).join(', ')}`), alsoIn() ? el('small', '', alsoIn()) : null, ...want.filter(([g]) => l.gems.some(q => q[0] === g)).slice(0, 3).map(([g, who]) => el('small', 'want', `${who} is waiting for ${an(g)}. There is some here on every floor.`)), ok && pk ? el('small', 'has', deepText(i)) : null, Still.isHeld(i) ? el('small', 'has', 'Your keystone is holding this level. It\u2019s just as you left it.') : null, !ok ? el('small', 'warn', l.by === undefined ? 'Bram sells the permit.' : Beside.shut(i)) : !pk ? el('small', 'warn', 'The rock is too hard for your pick. Bram sells better ones.') : null), el('span'), btn('Go down', () => goMine(i), { pri: 1, off: !ok || !pk })); })), { size: 'mid' }); }
// Something is scratched on the wall, a long way down the Drowned Stair.
let mt = 0; function mineTick(dt) { if ((mt -= dt) > 0 || G.cur.o?.level !== 3 || S.cuts.includes('penta')) return; mt = 1; if (G.cur.camera.position.distanceTo(G.cur.exit) < 30) return; S.cuts.push('penta'); sfx('quest'); P.note('Scratches on the wall', ['You put your hand on the rock to steady yourself, and you can feel lines in it.', 'Somebody has scratched a drawing of a cut stone into the wall: a star with five points, and all the angles written next to it. You copy it on to the back of your hand.'], () => toast('You have learned a new cut: Five-sided star.', 'good', 9000), 'Copy it down'); }
// The company's cage: any floor of this level that you have ever walked down to.
function cage(m) { const l = m.o.level, n = Math.max(m.deepest || 0, S.deep?.[l] || 0); panel('The cage', n ? 'It goes to every floor of this level that you have walked down to' : 'It only goes to floors that you have walked down to, and so far that is this one', el('div', 'golist one', ...[...Array(Math.min(m.nF, n + 1))].map((_, f) => btn(P.floorName(l, f), () => ride(m, f), { off: f === m.floor, note: f === m.floor ? 'You are here' : '' })), sk('send') ? btn('Send your bag up', () => { m.sent = 1; close(true); sfx('winch'); const got = G.unpack(); rareMetal(got); if (bagUsed() > 1) for (const t of leftIn()) toast(t, 'bad', 10000); }, { off: m.sent || bagUsed() < 1, note: m.sent ? 'You have done that on this trip' : bagUsed() < 1 ? 'Your bag is empty' : 'It goes to your workshop, and you stay down here. Once on every trip' }) : null, btn('Leave the mine', () => G.leaveMine(), { note: 'All the way up, with everything you are carrying' })), { size: 'small' }); }
async function ride(m, f) { close(true); if (G.busy) return; G.busy = true; await away('mine', { level: m.o.level, floor: P.floorName(m.o.level, f) }); m.ride(f); if (f > (m.deepest || 0)) m.deepest = f; m.floor = f; await new Promise(r => setTimeout(r, 60)); await warm(m.scene, m.camera); await arrive(); G.busy = false; }
// A full bag, and something better on the ground: tip out the cheapest metal. Never what an order asks for.
function swap(k, g) { const ZP = .3, need = asked(), pr = q => q === 'zn' ? ZP : METALS[q].price, L = MK.filter(q => !need.has(q) && S.bag.ore[q] > .5 && pr(q) < pr(k) * .8).concat(k !== 'zn' && znBag() > .5 && znHome() >= 300 && ZP < pr(k) * .8 ? ['zn'] : []).sort((a, b) => pr(a) - pr(b)), q = L[0]; if (!q) return false; const less = v => Math.max(0, v - g - Math.max(0, bagUsed() - bagCap()) - .01), nm = q => q === 'zn' ? 'calamine' : METALS[q].name.toLowerCase(); if (q === 'zn') S.bag.zn = less(S.bag.zn); else S.bag.ore[q] = less(S.bag.ore[q]); if (G.tip !== G.cur) { G.tip = G.cur; toast(`Your bag is full, so you are tipping out ${nm(q)} to make room for ${nm(k)}.`, '', 6000); } return bagUsed() < bagCap(); }
// Something in the mine has been opened.
function found(kind, f, level, st) {
  gain(XP.find(kind, LEVELS[level].eq ?? level)); if (kind === 'cache' && st.nine) { st.nine = 0; Nether.nineFound(); return { coins: 60, text: [], quiet: 1 }; } const r = openFind(kind, level, f.w, st, Folk.TRIN); if (r.seed && !S.gd?.own && !S.seen.seed1) { S.seen.seed1 = 1; setTimeout(() => toast('Seeds keep for years in a dry place. Bettany Reeve, at the flower cart on Market Square, will know what to do with them.', '', 10000), 6000); } const show = (t, p, b) => setTimeout(function go() { if (G.mode !== 'mine') return; if (modal() || G.busy) return void setTimeout(go, 400); document.querySelectorAll('#ui .title').forEach(e => e.remove()); P.note(t, p, null, b); }, 1100);
  { const b = Works.box(kind); if (b) { sfx('done'); show(...b); toast('You have found Philo\u2019s last drawings.', 'good', 9000); G.save(); } }
  if (r.cut) { sfx('done'); show('A drawing of a cut', ['There is a sheet of oiled paper at the bottom, folded very small.', `Somebody has drawn a stone on it from above, from below and from the side, and written every angle down the margin. ${CUTS[r.cut].blurb}`], 'Learn it'); toast(`You have learned a new cut: ${CUTS[r.cut].name}.`, 'good', 9000); G.save(); }
  if (r.relic) { sfx('done'); const n = relicsOf(level).filter(k => !rel(k)).length; show(r.relic.n, [r.relic.d, n ? `You can\u2019t buy these anywhere. There ${n > 1 ? `are ${n} more like it` : 'is one more like it'} somewhere on this level, on another trip.` : 'You can\u2019t buy these anywhere. That was the last one on this level.'], 'Take it with you'); G.save(); }
  if (r.page) { show(`${r.page.who}, page ${r.page.n}`, [...r.page.p, ...(r.page.n > 2 ? [`That\u2019s the last page. The next time you\u2019re in ${LEVELS[level].name}, look for a wall that looks different from the rest.`] : [])], 'Put it in your ledger'); G.save(); } return r;
}
// Everything that a trip underground has to know about you, in the mine and in the old halls (halls.js)
function trip(level, loot, seek = []) { const lq = LEVELS[level].eq ?? level; return { sk, loupe: sk('both2') ? loupe : null, level, hour: S.hour, seed: S.mineSeed + level * 57, env: gemEnv.pm, kit: Kit.take(), seen: k => { const was = !!S.seen[k]; S.seen[k] = 1; return was; }, tools: { level: S.up.pick, chis: S.up.chis || 0, drill: S.up.drill || 0, pick: upv('pick') * (tre('whet') ? 7 / 6 : 1) * (heir('pitl9') ? 1.2 : 1), lamp: upv('lamp') * Gk.lamp() * (tre('oil') ? 1.2 : 1) * (heir('carrow') ? 1.25 : 1) * (1 + sk('w:lamp')) }, bag: { cap: bagCap(), next: !!UP.bag.lv[S.up.bag + 1] }, loot, seek: seek.map(q => q[0]), cartload: Math.max(24, bagCap() * .07), quick: (rel('frog') ? 1.125 : 1) * (heir('veil9') ? 1.1 : 1), dry: rel('frog'), quickChisel: rel('thin') ? 1.25 : 1, soft: rel('mitts'), hush: rel('hush'), black: rel('black'), fork: rel('fork'), canary: rel('canary'), onFloor: (f, t) => { gain(XP.find('floor', lq)); if (f > (S.deep?.[level] || 0) || level >= S.permit) Rp.did('deep', f > (S.deep?.[level] || 0) ? 1.4 : .5); S.deep = { ...S.deep, [level]: Math.max(f, S.deep?.[level] || 0) }; placeTitle(...t); if (f === 1 && !S.seen.cage) { S.seen.cage = 1; toast('There is a cage by the way down, on every floor. From now on, it can bring you straight here from the entrance.', '', 9000); } }, onCage: cage, swap, onCrack: () => { if (S.seen.crack2) return; S.seen.crack1 = S.seen.crack2 = 1; toast('There’s a crack in the rock next to you, and something shines in it. Strike the middle of it. Then another one opens, and after the third, a whole slab comes down, with whatever is behind it.', 'good', 10000); }, onSlab: (n, z) => { S.stat.slabs = (S.stat.slabs || 0) + 1; const t = S.seen.slab3 || 0; if (z?.k && t < 3 && !z.gem) { S.seen.slab3 = t + 1; const k = METALS[z.k]?.name.toLowerCase() || (z.k === 'coal' ? 'coal' : 'ore'); toast(z.ok > 2 ? `Three clean blows. The ${k} behind the slab comes away almost whole.` : `There was ${k} behind the slab. If you hit the cracks right in the middle, more of it comes away.`, 'good', 6000); } }, onCleft: how => { S.stat.clefts = (S.stat.clefts || 0) + 1; gain(XP.find('geode', lq) * (how > 1 ? 2 : 1.5)); }, onBlock: how => { if (how) { Jobs.split(); Food9.rock(); Po9.rock(); } S.stat.blocks = (S.stat.blocks || 0) + (how ? 1 : 0); if (how && !Still.dm().slab && Still.keys() < Still.most()) { Still.dm().slab = 1; setTimeout(() => toast('One of the pieces hasn\u2019t got a single crack in it. You take it along. It would fit into an arch, if somebody cut it to the right shape.', 'good', 9000), 2600); } if (how) gain(XP.find('geode', lq) * (how > 1 ? 2 : 1.5)); }, onPocket: () => { S.stat.pockets = (S.stat.pockets || 0) + 1; gain(XP.find('cache', lq)); }, onBlast: () => { S.stat.blasts = (S.stat.blasts || 0) + 1; }, onFind: (k, f) => found(k, f, level, loot), more: (lvOf('dilys') > 1 && Events.richLevel() === level ? 1.5 : 1) * Rp.goodK(level) * (tre('survey') ? 7 / 6 : 1) * (S.civic.column ? 7 / 6 : 1) * (S.dm?.tn === 1 ? 7 / 6 : 1), mark: tre('needle') ? 3 : lvOf('bram') > 1 ? 1 : 0, used: bagUsed, bagLines, zinc: S.own.clocks, zincFull: () => { if (znRoom() > 0) return false; if (G.znT !== G.cur) { G.znT = G.cur; toast('You already have four kilos of calamine, and there is no room for more of it at home. What you dig up now stays on the ground.', '', 7000); } return true; }, onZinc: g => { S.bag.zn = znBag() + g; if (!S.seen.zinc2) { S.seen.zinc2 = 1; toast(`Calamine, the pink ore that has the zinc in it. You need it for brass. It goes in your bag with the other ores. You can dig it up in ${zincAt() || 'some levels'}.`, 'good', 9000); } gain(XP.ore(lq) * .5); }, coal: Eng.own(), onCoal: g => { if (!Eng.addCoal(g) && !S.seen.coalfull) { S.seen.coalfull = 1; toast('There is no more room for coal at home, not in the bunker and not in the yard.', '', 6000); } if (!S.seen.coal1) { S.seen.coal1 = 1; toast('Coal. It does not go in your bag. It goes up with the next cart, and straight into your bunker.', 'good', 9000); } gain(XP.ore(lq) * .5); }, onOre: (k, g) => { S.bag.ore[k] += g; S.stat.mined += g; gain(XP.ore(lq)); if (S.mg?.rank && Math.random() < sk('w:sip')) S.mg.mana = Math.min(S.mg.max || 60, (S.mg.mana || 0) + 1); }, onGem: g => { S.bag.gems.push(g); if (!g.sh) gain(XP.gem(hardOf(g.gem), g.ct)); if (g.heart) { F().heart = 1; sfx('done'); toast('The Heart of Caldmere. It is still warm from the rock.', 'good', 8000); G.save(); } else toast(`${g.ct.toFixed(1)} carat ${GEMS[g.gem].name.toLowerCase()}. ${clarityGrade(g.clarity)}.${damageText(g) ? ' ' + damageText(g) + '.' : ''}`, g.sh ? 'bad' : 'good'); }, onMoss: n => { Food9.moss(n); const was = S.capn || 0, all = was + n; S.capn = all % 30; G.capT?.remove(); if (all >= 30) { Herbs.addReag('glowcap'); sfx('gem'); const g = Herbs.reags().glowcap; G.capT = toast(`Thirty small glowcaps, and together they do the work of a large one. You have ${g} ${g > 1 ? 'glowcaps' : 'glowcap'} now.`, 'good', 5000); } else if (!S.seen.capn) { S.seen.capn = 1; G.capT = toast(`Small glowcaps. They are much weaker than the large ones: you need thirty of them in place of one. You have ${all}.`, 'good', 7000); } else G.capT = toast(`Small glowcaps: ${all} of 30`, '', 2600); }, onReag: k => { Herbs.addReag(k); if (k === 'glowcap' && rel('jar')) Herbs.addReag(k); gain(5); sfx('gem'); const R = Herbs.REAG[k], n = S.seen['r_' + k] = (S.seen['r_' + k] || 0) + 1; toast(n > 1 ? `${R.n}. You have ${Herbs.reags()[k]}.` : S.own.table ? `${R.n}. ${R.d}` : `${R.n}. You don\u2019t know what it\u2019s for yet, but it keeps, so you put it in your pocket.`, 'good', n > 1 ? 2600 : 7000); }, onStuck: () => stuck(), onExit: () => G.leaveMine(), bagCap: () => bagCap(), onCart: got => rareMetal(got), heir }; }
function goMine(level) {
  if (Camp.told(() => goMine(level), under(level))) return; if (Field.parcel(() => goMine(level))) return; const heart = level === 2 && F().voss && !F().heart; let held = Still.held(level), slip = 0; if (held && heart && !held.o.heart) { delete Still.holds()[level]; held = null; slip = 1; } /* the one stone that no keystone can hold */ S.mineSeed = (S.mineSeed * 31 + 17 + Math.floor(Math.random() * 9000)) % 9973; clock(.25); Town.toll(); const st0 = stock(level), h0 = held?.o.loot, pg = S.dia?.[level] || 0, loot = held ? { ...h0, relic: h0.relic && !rel(h0.relic) ? h0.relic : null, fine: !!(h0.fine || h0.relic && rel(h0.relic)), page: h0.page !== null && h0.page !== undefined && pg < 3 ? pg : null, cache: !!h0.cache && pg === 3 } : st0, dn = under(level), lq = LEVELS[level].eq ?? level, seek = held ? [] : wanted().filter(([g]) => LEVELS[level].gems.some(q => q[0] === g)).slice(0, 3); if (dn && Nether.nineHere(level)) { loot.cache = true; loot.nine = 1; } if (Eng.own()) Eng.eng().dug = 0; to.at = { level }; const hallAt = Old.doorAt(level); /* also on the levels without anything in them that bites */ to('mine', () => new Mine({ ...(hallAt ? { hallAt, onHall: () => Old.visit(hallAt.id) } : {}), ...(dn ? { fight: Nether.armed(level), heartLabel: Nether.heartLabel, heartUse: Nether.heartUse } : {}), ...trip(level, loot, seek), heart, ...(held ? { held, seed: held.sd, seek: held.o.seek, more: held.o.more, coal: held.o.coal, zinc: held.o.zinc, heart: held.o.heart, rum: held.o.rum } : { rum: S.tw?.inn?.rum?.d === S.day && S.tw.inn.rum.l === level ? 1 : 0 }) })).then(() => { if (G.mode === 'mine') { if (G.cur.lost || slip) { delete Still.holds()[level]; toast(slip ? 'The keystone lies on the ground under the arch. Something down here is stronger than it is, and the rock has moved.' : 'The keystone lies on the ground under the arch, and the rock has moved. You can set it again.', '', 9000); G.cur.held = 0; Camp.redo(G.cur); } else if (held) toast(st0.cache && !h0.cache ? 'This level hasn\u2019t moved. But the chest that the diary talks about isn\u2019t in this rock. Take the keystone out and go up, and it may be here next time.' : G.cur.nu?.g.length ? 'Nothing has moved. In a few places, new ore has grown out of the walls.' : 'Nothing has moved. Your tunnels are where you left them.', 'good', 6500); if (!S.seen.bagtap) { S.seen.bagtap = 1; setTimeout(() => G.mode === 'mine' && toast(input.touch ? 'Tap Bag, next to your coins, to see what is in your bag.' : 'Press B to see what is in your bag.', '', 8000), 14000); } if (!S.tut.mine) { S.tut.mine = S.seen.deepmine = 1; toast('Hold the left button to dig. Bright streaks in the rock are ore.', '', 9000); } else if (!S.seen.deepmine) { S.seen.deepmine = 1; toast('The mine goes much further down than it used to. Press M to see the map that you are drawing, and keep an eye on the dead ends.', 'good', 11000); } if (dn) Nether.arrive(); if (hallAt && !hallAt.open && (S.seen.halltip || 0) < 3) { S.seen.halltip = (S.seen.halltip || 0) + 1; toast('There is a door in the wall, a few steps ahead of you, behind some fallen timber.', 'good', 9000); } if (seek.length) toast(`Look out for ${seek.map(q => an(q[0])).join(' and ')} for ${[...new Set(seek.map(q => q[1]))].join(' and ')}. There is at least one on every floor.`, '', 9000); if (heart) toast('Thale put the stone back past the last lamp. Follow the gold until it runs into black rock.', '', 10000); } });
}

// Out of a hole you cannot climb, or a corner you should not be in. You keep everything you are carrying.
export function stuck() { const mine = G.mode === 'mine'; if (G.mode === 'dun') return G.toDun('start'); if (G.mode === 'alder') return panel('Are you stuck?', 'Go back to the landing.', el('div', 'acts', btn('Go back', () => { close(true); G.toAlder(S.vl?.hi || S.vl?.ride ? 'land' : 'start'); }, { pri: 1 }), btn('Stay here', () => close()))); if (G.mode === 'forest' || G.mode === 'hollin' || G.mode === 'shore' || G.mode === 'farm') return panel('Are you stuck?', G.mode === 'farm' ? 'Go back to the gate.' : G.mode === 'shore' ? 'Go back to the steps by the quay.' : G.mode === 'forest' ? 'Go back to where you came in. You keep all your logs.' : 'Go back to the city gate.', el('div', 'acts', btn('Take me there', () => { close(true); const w = G.cur.w, q = G.cur.def.at.start; w.pos.set(q[0], G.cur.floor(q[0], q[1]), q[1]); w.vel.set(0, 0, 0); }, { pri: 1, key: 'E', code: 'KeyE' }), btn('Stay here', () => close())), { size: 'small' }); panel(mine ? 'Stuck?' : 'Are you stuck?', mine ? 'Go to the cage on this floor, or all the way back to the entrance. You keep everything in your bag.' : G.mode === 'shop' ? 'Go and stand by the workshop door.' : G.mode === 'store' ? 'Go and stand by the door of the storeroom.' : 'Go back to your own front door.', el('div', 'acts', mine && G.cur.floor > 0 ? btn('To the cage', () => ride(G.cur, G.cur.floor), { pri: 1 }) : null, btn(mine ? 'Back to the entrance' : 'Take me there', () => { close(true); mine ? G.cur.unstick() : G.mode === 'shop' ? G.toShop(Dw.home() && !G.cur.o.k ? 'thale' : 'door') : G.mode === 'store' ? G.toStore(G.cur.o.k) : G.toCity(Dw.home() ? G.startAt() : 'door'); }, { pri: 1, key: 'E', code: 'KeyE' }), mine ? btn('Leave the mine', () => G.leaveMine()) : null, btn('Stay here', () => close())), { size: 'small' }); }
G.stuck = stuck; G.leaveMine = async wat => { const deepw = G.mode === 'mine' && G.cur.hall && Old.inWood(), cist = G.mode === 'mine' && G.cur.hall && Old.inCist(), dun = wat === 'dun' && G.mode === 'mine' && !G.cur.hall, at = G.mode === 'mine' && under(G.cur.o.level) ? 'lid' : 'mine', out = G.mode === 'mine' && G.cur.hall && Old.wayOut(wat); close(true); if (G.mode === 'mine' && !G.busy) { if (G.cur.hall) Old.left(); else { leftMine(G.cur.o.level, G.cur.o.loot, G.cur.seenPart()); Still.pack(G.cur, 1); G.cur.dug = null; } } G.save(); await (dun ? G.toDun('drop') : out ? out() : deepw ? G.toHollin(typeof wat === 'string' ? wat : 'forest') : cist ? G.toRoom('cistern', 'well') : G.toCity(at)); if (bagUsed() >= 1) { const n = S.seen.bag = (S.seen.bag || 0) + 1; toast(n < 4 ? 'Your bag is not empty yet. It unpacks by itself when you walk into your workshop, or into any other room of your own. You can also sell straight from it to Hesper Quill at the Assay House.' : 'Your bag unpacks when you walk into your workshop.', '', n < 4 ? 10000 : 5000); } }; // straight back up, from anywhere, with everything you are carrying

// ---------- the workshop ----------
You.bind(G); stand9.on = You.stand; Stor9.bind(G, useShop); Wr9.bind(G); WrR9.bind(sfx); Learn9.bind(G); Starts.bind(G); Op.bind(G); G.remake = () => { G.remk = 1; if (G.mode === 'shop' && !G.busy && G.shop?.on) G.toShop('door'); }; Gro.bind(G); Gd9.bind(G); Pl9.bind(G); Firsts.bind(G); G.shelf9 = k => Stor9.shelf(k); G.need9 = r => r === 'home' ? { furnace: 'furnace', mould: 'furnace' } : {}; Town.extra.push(['What you brought with you', { gives: Me.gives }]); function useShop(id) { id = id.replace(/^v\d?:/, ''); if (Gro.use(id)) return; if (id === 'mirror') return You.open(); if (Food9.use(id)) return; if (id === 'nextout' || id === 'nextout2') return G.toCity(id === 'nextout' ? 'next' : 'next2'); if (Book2.use(id, 'shop') || Magic.use(id, 'shop')) return; if (id.startsWith('q:')) return Errands.look(id.slice(2)); if (id.startsWith('crew:')) return Crew.use(id); if (id === 'keeps') return P.keeps(); if (id === 'books') return Bk.shelf(null, 'shelf'); if (id === 'dress') return dress(); if (id === 'smithy') return Smith.door(); if (id === 'garden') return S.gd?.own ? G.toGarden() : P.note('An empty hook', ['There\u2019s a hook by the door with a green ribbon on it. A long key must have hung there for years, because the wall behind it is paler.', S.stat.made > 0 || S.day > 2 ? 'Josse Bellwether says that there is a garden behind this house. The council let it to Bettany Reeve, who sells flowers from a green cart on Market Square.' : 'It wasn\u2019t the key to the front door, that one is much smaller.']); if (id === 'cat') return P.note('The ship\u2019s cat', ['She opens one eye, looks at you, and goes back to sleep.', 'She purrs when you scratch her behind the ears.']);
  const o = S.own, need = (k, t) => P.note(t, [{ furnace: 'The hearth is swept and the chimney is cold. A clay furnace would fit here. Corwin Ashe, across the lane, sells them for 30 crowns.', bench: 'There are four dents in the floorboards where a heavy bench used to stand. Corwin can sell you one for 65 crowns.', lap: 'There\u2019s good light from the north here, and a hook in the beam for a water can. This is where Thale cut his stones. Corwin sells lapidary wheels.' }[k]]);
  ({ door: () => G.cur.o.k ? Op.leave() : G.toCity('door'), wardrobe9: () => dress(), desk9: () => Op.desk(), thing9: () => thing9(), bed: sleepAsk, orders: () => Dw.home() || !Pl9.onDesk() ? P.orders() : 0, furnace: () => o.furnace ? P.furnace() : G.cur.o.k ? Op.fire() : need('furnace', 'The cold hearth'), bench: () => o.bench ? P.bench() : need('bench', 'An empty space'), mill: () => P.mill(), lap: () => o.lap ? P.lap() : need('lap', 'Under the window'), ledger: () => P.ledger(), bars: () => P.storage('ingot'), ore: () => P.storage('ore'), gems: () => P.storage('gem'), pieces: () => P.storage('piece'), coin: () => P.storage('coin'), guest: guestTalk })[id]?.() ?? (['portrait', 'bricked'].includes(id) && Story.look(id));
}
G.rest = sleepAsk; // at: another bed than the one in the workshop. { wake } puts you back into the room where it stands, and may give back a line about the night
function sleepAsk(at) { if (Sw.more.canEarly?.()) return Sw.more.early(() => sleepNow(at)); sleepNow(at); }
function sleepNow(at) {
  const late = S.hour >= 17, watch = late && Sw.canWatch() && Eng.own() && Eng.lit(), D0 = late && Sw.canDream() && !S.mg.dr; if (watch) return P.sheet('Going to bed', 'The machines next door have stopped for the night', draw => [el('p', '', 'If you leave the night watch on, they go on working until the morning.'), D0 ? el('p', 'note', `Afterwards you can choose what to dream about, too. That takes ${Sw.cost('dream')} mana.`) : null, el('div', 'acts', Sw.watch(() => { close(true); sleepNow(at); }), btn(D0 ? 'Leave them off' : 'Just sleep', () => { close(true); dreamAsk(at); }), btn('Not yet', () => close()))], { size: 'small' }); dreamAsk(at); }
function dreamAsk(at) { if (Sw.canDream() && !S.mg.dr && S.hour >= 17) return P.sheet('What do you want to dream about?', 'The dream book is lying next to your pillow', () => [el('p', '', 'You can make one piece again and again in your sleep. In the morning, your best one of that kind counts for a little more, up to 86.'), P.grid(...Sw.dreams().slice(0, 24).map(d => P.kit.cell(DESIGNS[d].wood ? G.woodLook(d) : DESIGNS[d].glass ? Gw.look(d) : DESIGNS[d].arms ? Smith.lookAt(d) : DESIGNS[d].clk ? Clk.look(d) : P.pic.design(d), DESIGNS[d].name, `Your best one so far: ${Math.round(S.book[d] * 100)}`, null, () => { Sw.setDream(d); sleep(at); }))), el('div', 'acts', btn('Just sleep', () => sleep(at)), btn('Not yet', () => close()))], { size: 'mid' }); if (S.hour < 17) return P.sheet('Sleep?', 'There is plenty of day left', () => el('div', 'acts', btn('Sleep until tomorrow morning', () => sleep(at)), btn('Not yet', () => close(), { pri: 1 })), { size: 'small' }); sleep(at); }
async function sleep(at) {
  close(true); if (G.busy) return; G.busy = true; await fade(true); nap = 1; clock(Math.max(0, 20 - S.hour)); nap = 0; Eng.night();
  const { L, y, tot } = newDay(7 - sk('w:wake') * 100 / 60 - (at?.early || 0)); guestGone(); if (at?.wake) { const m = at.wake(); if (m) L.unshift(m); } else if (G.remk && G.mode === 'shop') { /* they have finished building: you wake up in the new rooms */ G.busy = false; await G.toShop('bed'); } else { G.shop.time(S.hour); G.shop.enter('bed'); } G.save(); await fade(false); G.busy = false; if (y.length || L.length) P.sheet(`Day ${S.day}`, y.length ? `You sold ${y.length} ${y.length > 1 ? 'pieces' : 'piece'} yesterday, for ${crowns(tot)}` : '', () => [y.length ? el('div', 'rows sumrows', y.slice(-24).map(q => el('div', 'row', el('div', '', el('b', '', q[0]), el('small', '', q[2])), el('span', 'v', fmt(q[1])), el('span')))) : null, L.map(t => el('p', 'note', t)), el('div', 'acts', btn('Good morning', () => close(), { pri: 1, key: 'E', code: 'KeyE' }))], { size: 'small' }); else toast(`Day ${S.day}. Good morning.`);
}

// One day ends and the next begins: when you wake up, or at six in the morning if you never went to bed.
function newDay(h) {
  const L = [], n = held(); { const d = Sw.dreamt(); if (d) L.push(d); } if (n > 100 && feeK()) { const c = Math.max(1, Math.round(n * feeK())); S.money -= c; L.push(`Hesper took ${crowns(c)} for looking after the coin that will not fit in here.`); }
  { const got = S.xp - (S.skd.dx ?? S.xp); if (sk('w:dream')) gain(Math.min(X.need(X.level()) * sk('w:dream'), got * .5)); S.skd.dx = S.xp; } /* you only dream of what you did that day */ S.day++; S.hour = h; S.guest = 0; Jobs.fresh(G.city); const later = Xe.xp('xorder') ? 2 : 0, gone = S.orders.filter(o => o.due + later < S.day); if (gone.length) { S.orders = S.orders.filter(o => o.due + later >= S.day); const kind = lvOf('agathe') > 0; Rp.did('late', 6 * gone.length); Rp.mood('row', -3 * gone.length); if (!kind) S.rep.renown = Math.max(0, S.rep.renown - 2 * gone.length); gone.forEach(o => L.push(`${o.who} ${kind ? 'had to go elsewhere, but Sister Agathe spoke up for you.' : 'got tired of waiting and took the order elsewhere.'}`)); }
  if (S.gd?.own) { const N = Herbs.growOn(); if (N?.ripe) L.push(`In the garden, ${N.ripe > 1 ? `${N.ripe} plots are` : 'one plot is'} ready to pick.`); if (rankAny() >= 2 && !S.own.table && !S.seen.stone) { S.seen.stone = 1; L.push('You\u2019re a Journeyman now, and the Guild has written to you about the bare stone in your glasshouse. There used to be a table on it. Go and have a look.'); } /* a word about what two rare ones can do */ if (!S.seen.fabn && !Herbs.met() && Object.keys(Herbs.bookG().g).filter(k => Herbs.PLANT[k]?.t === 3).length > 1) { S.seen.fabn = 1; L.push('There’s a note from Bettany Reeve on the garden gate: “I had a look over your wall, I hope you don’t mind. Two rare plants, and both of them in flower! My gran said that if two of them stand next to each other that can’t stand each other, like fire and water, you should leave them alone for a while and see what happens. It can take a week or two.”'); } } else if (S.stat.made > 5 && !S.seen.packet) { S.seen.packet = 1; Herbs.addSeed('marigold'); L.push('Somebody has pushed a packet of marigold seed under your door. \u201cI\u2019ve got the key to your garden. Come and see me about it. Bettany Reeve, at the flower cart on Market Square.\u201d'); } post(L); Mates.morning(L); Gro.morning(L); Gd9.morning(L); Pl9.morning(L); L.push(...Events.morning()); const y = S.today || []; S.today = []; Town.morning(L, y.reduce((a, q) => a + q[1], 0)); Nether.morning(L); Wood.morning(L); Joiner.morning(L); Gw.morning(L); Rp.morning(L); Gu.morning(L); Contest.morning(L); Quarrel.morning(L); Tale9.morning(L); Tales9.morning(L); Big9.morning(L); Food9.morning(L); Farm9.morning(L); Brew9.morning(L); Po9.morning(L); FG9.morning(L); Tl9.morning(L); Tool9.morning(L); Cel9.tick(); Pf9.morning(L); Manor.morning(L); Smith.morning(L); Eng.morning(L); Clk.morning(L); Staff.morning(L); Court.morning(L); Family.morning(L); Wedding.morning(L); Cases.morning(L); Bk.morning(L); Book2.morning(L); Magic.morning(L); Me.morning(L); Wr9.morning(L); Learn9.morning(L); Ij9.refill(L); hud.money(S.money); return { L, y, tot: y.reduce((a, q) => a + q[1], 0) };
}
const aWant = c => { const w = want(c); return (/\b(earrings|studs|hoops|drops|cufflinks)\b/i.test(w) ? 'a pair of ' : /^[aeiou]/i.test(w) ? 'an ' : 'a ') + w; };
// Orders that come by themselves, from people who are too grand to queue.
function post(L) { if (!S.own.bench || !F().band) return; const one = (k, t) => { if (S.orders.length > 8) return; const c = commission(Math.random, null, k); c.sent = 1; S.orders.push(c); L.push(`${c.who} ${t}: ${aWant(c)}, for ${crowns(c.pay)}. It is on your board, and you can turn it down there.`); }; if (sk('known') && X.ready('known', 7)) { X.used('known'); one(1.6, 'has sent for you'); } if (sk('both7') && S.skd.gone === S.day - 1) for (let i = 0; i < 2; i++) one(1.25, 'saw your work at the auction house, and has sent you an order'); }
function dawn() {
  const { L, y, tot } = newDay(6), n = S.seen.dawn = (S.seen.dawn || 0) + 1; if (y.length) L.unshift(`You sold ${y.length} ${y.length > 1 ? 'pieces' : 'piece'} yesterday, for ${crowns(tot)}.`); while (L.length > 4) L.splice(1, 2, L[1] + ' ' + L[2]);
  toast(`Day ${S.day}. ${n < 3 ? 'The sun is coming up, and you never went to bed. The shops open at seven.' : 'The sun is coming up.'}`, 'good', 8000); L.forEach((t, i) => toast(t, '', 9000 + i * 1500)); if (G.mode === 'shop') G.shop?.refresh(); if (G.city && G.mode === 'city') G.city.refresh();
}

// ---------- crafting ----------
const gainText = L => L.length ? `Your skills make it worth ${Math.round((X.total(L) - 1) * 100)}% more: ${L.map(q => q[0].toLowerCase()).join(', ')}. ` : '';
// Something that you look at without leaving the place where you are: the place waits behind it, just as it was
G.over = async make => { if (G.busy) return; G.busy = true; close(true); await fade(true); const o = { cur: G.cur, mode: G.mode }, show = (m, k) => { G.mode = k; G.cur = m; view.scene = m.scene; view.camera = m.camera; m.camera.aspect = innerWidth / innerHeight; m.camera.updateProjectionMatrix(); }; const m = make(); show(m, 'craft'); input.lift = 0; input.wantLock = false; releaseLock(); hud.show(false); G.back = async () => { G.busy = true; await fade(true); m.dispose?.(); show(o.cur, o.mode); input.wantLock = true; hud.show(true); await fade(false); G.busy = false; }; await fade(false); G.busy = false; };
// a small place that is laid over the one where you are, and that you can walk around in (hollow.js, crack.js). use(id, room) gets whatever you touch in there; G.out() leads back
G.pocket = async (def, use) => { if (G.busy) return null; G.busy = true; close(true); await fade(true); const o = { cur: G.cur, mode: G.mode, area: areaNow(), look: { ...LK, tint: LK.tint.clone(), fogCol: LK.fogCol.clone(), fogSun: LK.fogSun.clone(), sunDir: LK.sunDir.clone() } }, show = (m, k) => { G.mode = k; G.cur = m; view.scene = m.scene; view.camera = m.camera; m.camera.aspect = innerWidth / innerHeight; m.camera.updateProjectionMatrix(); }; stopLoops(); const m = new Indoors(def, { id: def.id, use, talking: () => null }); show(m, 'indoors'); m.enter(); try { await warm(m.scene, m.camera); m.photo?.(); } catch (e) { console.error(e); } G.out = async () => { G.busy = true; await fade(true); m.leave(); m.free(); const L = o.look; for (const k in L) if (L[k]?.copy && LK[k]?.copy) LK[k].copy(L[k]); else LK[k] = L[k]; show(o.cur, o.mode); setArea(o.area); input.wantLock = true; hud.show(true); await fade(false); G.busy = false; G.out = null; }; await fade(false); G.busy = false; return m; };
G.lapWin = s => { if (G.mode === 'shop' && !G.busy) P.lap(s); };
G.create = o => { to.at = 'mirror'; return to('craft', () => new Create(o)); }; // make your character, or change how you look
G.stage = (make, at) => { if (at) to.at = at; return to('craft', make); };
// A scene in the middle of a trip (cooking at the camp or over a fire): the place that you are in is kept, and G.back9 brings you back to it just as you left it.
let AS = null;
G.aside = async (make, at) => {
  if (G.busy || AS) return; const m0 = G.cur, w = m0.w; G.busy = true; close(true); input.wantLock = false; releaseLock(); await away('craft', at, G.mode); AS = { m: m0, mode: G.mode, p: w?.pos?.clone?.(), y: w?.yaw, q: w?.pitch }; m0.leave?.(); let m; try { m = await make(); } catch (e) { console.error(e); toast('Something went wrong there.', 'bad'); G.busy = false; return G.back9(); }
  show9('craft', m); m.enter?.(); hud.show(false); await new Promise(r => setTimeout(r, 60)); await warm(m.scene, m.camera, false); try { m.photo?.(); fit('craft'); } catch (e) { console.error(e); } view.hold = 0; await arrive(); G.busy = false; return m;
};
const show9 = (mode, m) => { view.hold = 1; input.lift = 0; G.mode = mode; G.cur = m; view.scene = m.scene; view.camera = m.camera; m.camera.aspect = innerWidth / innerHeight; m.camera.updateProjectionMatrix(); };
G.back9 = async () => {
  const a = AS; if (!a || G.busy) return; G.busy = true; await away(a.mode, null, G.mode); AS = null; const c = G.cur; if (c !== a.m) { c?.leave?.(); c?.dispose?.(); } show9(a.mode, a.m); input.wantLock = true; a.m.enter?.(); const w = a.m.w; if (w && a.p) { w.pos.copy(a.p); w.yaw = a.y; w.pitch = a.q; } hud.show(true); hud.money(S.money, true); lvl(); G.gt = 0; await new Promise(r => setTimeout(r, 60)); await warm(a.m.scene, a.m.camera, false); try { fit(a.mode); } catch (e) { console.error(e); } view.hold = 0; await arrive(); G.busy = false;
};
G.craft = (kind, d) => {
  const took = () => !['smelt', 'facet', 'enchant'].includes(kind) && Old.quick() ? 0 : clock((tre('watch') ? .3 : .6) * (1 - sk('w:time')) * (S.hour >= 5 && S.hour < 12 ? 1 - sk('w:morn') : 1) * Wear.pace() * Sw.hurry() * Gk.hour()), back = from => (took(), Story.check(), G.toShop(from)), cancel = from => started => { if (!started) return G.toShop(from); P.sheet('Put it down?', 'You keep the materials, but you will have to start this again.', () => el('div', 'acts', btn('Keep working', () => close(), { pri: 1 }), btn('Put it down', () => { close(true); G.toShop(from); })), { size: 'small' }); };
  if (kind === 'enchant') return to('craft', () => new Enchant({ ...d, sk, lv: En.tableLv(), onCancel: started => { if (!started) return G.toTable(); P.sheet('Stop here?', 'What you\u2019ve already burned is gone, but the piece itself is fine.', () => el('div', 'acts', btn('Keep going', () => close(), { pri: 1 }), btn('Stop', () => { close(true); G.toTable(); })), { size: 'small' }); }, onDone: r => { enchanted(d, r); took(); Story.check(); G.toTable(); } }));
  if (kind === 'smelt') { const bad = Mixes.badOf(d.grams); return to('craft', () => new Smelt({ bad, sk, kindle: S.mg?.key ? () => Magic.pay(8) : null, finish: r => { r.q = Math.min(1, r.q + (tre('fire') ? .05 : 0) + .02 * sk('bones') + sk('w:bars')); if (!bad && sk('star') && Math.random() < 1 / 8) { r.q = 1; r.star = 1; return 'There is a star in it. '; } return ''; }, grams: d.grams, dirt: d.dirt * (1 - .12 * sk('dross')) * (fire.max ? .5 : 1), furnace: { max: fmax(), k: upk('furnace').k * (fire.max ? 1.5 : 1) * (tre('glass') ? 1.25 : 1) * (rel('salamander') ? 7 / 6 : 1) }, moldCap: Math.max(upv('mould'), MK.reduce((a, k) => a + (d.grams[k] || 0), 0)), stamp: S.mark, onCancel: () => G.toShop('furnace'), onDone: r => { for (const k of MK) S.ore[k] = Math.max(0, S.ore[k] - d.take[k]); S.ingots = S.ingots.filter(b => !d.bars.includes(b)); if (d.flux) S.slag = Math.max(0, (S.slag || 0) - Mixes.FLUX); if (bad) { Mixes.ruined(r, bad); gain(XP.melt(.2)); return back('furnace'); } if (d.flux) r.q = Math.min(1, r.q + .04); Mixes.skimmed(MK.reduce((a, k) => a + (d.take[k] || 0), 0)); S.ingots.push({ comp: r.comp, mass: r.mass, q: r.q, ...(r.star ? { star: 1 } : {}) }); S.stat.melted++; { const n = Eng.nameOf(r.comp); if (n) Eng.learnt('pour', n, r.q); Sw.more.poured?.(r.comp, r.q); Mixes.poured(r.comp); } Golem.watched('furnace'); gain(XP.melt(r.q)); changed('stock'); back('furnace'); } })); }
  if (kind === 'facet') return to('craft', () => new Facet({ sk, heart: G.heartAt(d.cut), finish: (s, byHeart) => { if (d.rough.heart) s.heart = 1; if (d.rough.dug) s.dug = 1; if (rel('saw')) s.ct = Math.round(s.ct * 104) / 100; if (tre('lens') && !byHeart) s.quality = Math.min(1, Math.round((s.quality + .03) * 100) / 100); if (Gk.lens() && !byHeart) s.quality = Math.min(1, Math.round((s.quality + Gk.lens()) * 1000) / 1000); if (heir('loupe8') && !byHeart) s.quality = Math.min(1, Math.round((s.quality + .01) * 100) / 100); if (heir('pupil') && !byHeart && X.ready('h:pupil')) { s.quality = Math.min(1, Math.round((s.quality + .03) * 100) / 100); X.used('h:pupil'); } const L = X.stoneGains(s, { first: X.ready('sign') && !byHeart }); X.bake(s, L); s.L = L.some(q => q[0] === X.SKILL.sign.n); return gainText(L); }, rough: d.rough, cut: d.cut, manual: Math.max(0, upv('index') - (lvOf('odile') > 1 ? 1 : 0)), wheel: S.up.wheel, onCancel: cancel('lap'), onDone: (s, n) => { S.rough = S.rough.filter(x => x !== d.rough); if (s.L) X.used('sign'); delete s.L; if (sk('spare') && !d.rough.heart && Math.random() < .08 * sk('spare') && d.rough.ct > 1.5) { const { ch, cr, heart, ...r } = d.rough; S.rough.push({ ...r, ct: Math.max(.5, Math.round(r.ct / 3 * 10) / 10), seed: 1 + Math.floor(Math.random() * 9998) }); setTimeout(() => toast('There is enough left over for a second stone. It is with your rough ones.', 'good', 6000), 1200); } S.stones.push(s); Sw.more.cutDone?.(d.rough, s, n); const g = d.rough.gem; S.melee[g] = (S.melee[g] || 0) + n; S.stat.cut++; Eng.learnt('lap', s.cut, s.quality); Golem.watched('wheel'); const C = S.cn ||= {}; gain(XP.cut(s.quality, hardOf(g)) + (C[s.cut] ? 0 : XP.newCut)); C[s.cut] = (C[s.cut] || 0) + 1; if (S.stat.cut === 3 && !S.cuts.includes('asscher')) toast('Three stones cut. The Guild will now teach you the Asscher.', 'good', 7000); learnByCutting(s); changed('stock'); back('lap'); } }));
  const D = DESIGNS[d.d], barQ = d.bar ? Math.min(1, d.bar.q + (d.bar.mb ? .1 * sk('both18') : 0)) : 0, power = () => upv('hammer') * (1 + sk('w:swift') + sk('w:haste')) * (lvOf('agathe') > 1 ? 1.12 : 1) * (tre('silk') ? 1.1 : 1), describe = it => { if (D.tool9) return G.tools9.forged(it); if (D.gol) return G.golem.forged(it); if (D.house && D.part) return Manor.forged(it); if (D.part) return 'It is ready for a machine. You will find it in the engine room.'; const o = S.orders.find(q => fits(q, it)), p = priceParts(it); return `Worth about ${crowns(p.total)}: ${p.stones ? `stones ${fmt(p.stones)}, ` : ''}${p.inl ? `crushed stone ${fmt(p.inl)}, ` : ''}metal ${fmt(p.metal)}, workmanship ${fmt(p.work)}. ${gainText(it.L || [])}${o ? ` This is just what ${o.who} asked for.` : ''}`; };
  if (kind === 'forge') { const home = () => G.toRoom('smithy', 'forge'), sun = lvOf('sunniva'); return to('craft', () => new Forge({ blank: d.blank, sk: k => sk(k) + (k === 'coal' && sun > 1 ? .8 : 0), design: d.d, al: alloy(d.bar.comp), ps: d.bar.ps, ingotQ: barQ, gems: d.gems, trim: d.trim?.comp, stock: d.stock, lock: d.lock, power: power() * (1 + .1 * sk('arm')) * (sk('both20') && S.eng?.coal > 0 ? 1.15 : 1), describe,
    finish: (it, J) => { if (D.part) { it.q = Math.min(1, Math.round((it.q + .04 * sk('gpart')) * 1000) / 1000); return; } const fine = (heir('spark') && X.ready('h:spark') ? .02 : 0) + Gu.hand('smith') + sk('w:touch') + (X.ready('best') ? sk('w:best') : 0) + (sun > 2 ? .02 : 0) + .01 * sk('stamp'); over9(it, fine); if (fine) it.q = Math.min(1, Math.round((it.q + fine) * 1000) / 1000); if (sk('twice') && X.ready('twice')) it.tw = 1; it.L = X.pieceGains(it, { bar: d.bar, n: S.mk?.[d.d] || 0, first: X.ready('slow'), harmony: J.harmony }); X.bake(it, it.L); if (Smith.smi().end) it.b = Math.round((it.b || 1) * 1060) / 1000; },
    onCancel: started => { if (!started) return home(); P.sheet('Put it down?', 'You keep the metal and the stones, but you will have to start this again.', () => el('div', 'acts', btn('Keep working', () => close(), { pri: 1 }), btn('Put it down', () => { close(true); home(); })), { size: 'small' }); },
    onDone: it => { if (D.part) { d.bar.mass = Math.round((d.bar.mass - D.mass) * 10) / 10; if (d.bar.mass < 1) S.ingots = S.ingots.filter(q => q !== d.bar); D.tool9 ? G.tools9.add(it) : D.gol ? G.golem.part(it) : D.house ? Manor.addIron(it) : Eng.addPart(it); gain(XP.make(d.d, it.q)); changed('stock'); took(); Story.check(); return home(); } delete it.L; X.used('slow'); X.used('best'); if (heir('spark')) X.used('h:spark'); if (it.tw) X.used('twice'); if (D.need) G.bow.spent(d); const use = (b, g) => { b.mass = Math.round((b.mass - g) * 10) / 10; if (b.mass < 1) S.ingots = S.ingots.filter(q => q !== b); }, half = Math.random() < sk('w:refund'); use(d.bar, D.mass * (1 - .06 * sk('sweep') - .04 * sk('fold')) * (half ? .5 : 1)); if (d.trim) use(d.trim, D.mass * TRIM); S.stones = S.stones.filter(s => !d.gems.includes(s)); it.id = S.id++; it.day = S.day; S.items.push(it); if (d.blank) Eng.useStart('drop'); if (sk('both27')) Eng.warm(); S.stat.made++; S.stat.arms = (S.stat.arms || 0) + 1; const M = S.mk ||= {}, q = S.book[d.d] || 0; M[d.d] = (M[d.d] || 0) + 1; if (DESIGNS[d.d]?.iw) Smith.ironDone(); gain(XP.make(d.d, it.q) + (M[d.d] > 1 ? 0 : XP.newDesign)); Guild.finished(it); Golem.made(it); if (q < GOOD && (S.book[d.d] || 0) >= GOOD) gain(XP.page); if (S.stat.arms === 1) setTimeout(() => toast('You could sell this one, once you have a place for it, or you could take it down the mine with you. The wooden figure by the wall is where you put it on.', 'good', 10000), 2600); changed('stock'); took(); Story.check(); home(); } })); }
  if (['clock', 'brass', 'repair', 'tower', 'house'].includes(kind)) return clockwork(kind, d, { D, barQ, power, describe, took });
  return to('craft', () => new Bench({ sk, line: sk('line') && (S.mk?.[d.d] || 0) >= 5, finish: (it, J) => { const fine = (rel('comb') ? .02 : 0) + (heir('crook9') && D?.kind === 'Ring' ? .01 : 0) + (heir('pember9') && D?.kind === 'Earrings' ? .01 : 0) + (heir('flat9') && D?.kind === 'Necklace' ? .01 : 0) + (heir('sung9') && D?.kind === 'Bracelet' ? .01 : 0) + (heir('crownj9') && D?.kind === 'Crown' ? .01 : 0) + (heir('thread9') ? .01 : 0) + (S.sq?.sunmark === 'done' && isArms(it) ? .01 : 0) + (heir('spark') && X.ready('h:spark') ? .02 : 0) + sk('w:touch') + (X.ready('best') ? sk('w:best') : 0); over9(it, fine); if (fine) it.q = Math.min(1, Math.round((it.q + fine) * 1000) / 1000); if (rel('sky')) it.sky = 1; it.L = X.pieceGains(it, { bar: d.bar, n: S.mk?.[d.d] || 0, first: X.ready('slow'), harmony: J.harmony }); X.bake(it, it.L); if (d.mend) Dv.mendDone(it, d.mend); }, mend: d.mend, design: d.d, al: d.bar.ps ? folded(alloy(d.bar.comp), d.bar.ps, null, 1, foldFs(D)) : alloy(d.bar.comp), ps: d.bar.ps, ingotQ: barQ, gems: d.gems, melee: d.melee, inl: d.inl, power: upv('hammer') * (1 + sk('w:swift') + sk('w:haste')) * (lvOf('agathe') > 1 ? 1.12 : 1) * (tre('silk') ? 1.1 : 1), torch: upk('torch').k * (rel('coal') ? 7 / 6 : 1), canEngrave: S.own.graver, describe: it => { if (D.gol) return G.golem.forged(it); const o = S.orders.find(q => fits(q, it)); const p = priceParts(it); return `Worth about ${crowns(p.total)}: ${p.stones ? `stones ${fmt(p.stones)}, ` : ''}${p.inl ? `crushed stone ${fmt(p.inl)}, ` : ''}metal ${fmt(p.metal)}, workmanship ${fmt(p.work)}. ${gainText(it.L || [])}${o ? ` This is just what ${o.who} asked for.` : ''}`; }, onCancel: cancel('bench'), onDone: it => { if (D.gol) { d.bar.mass = Math.round((d.bar.mass - D.mass) * 10) / 10; if (d.bar.mass < 1) S.ingots = S.ingots.filter(b => b !== d.bar); G.golem.part(it); gain(XP.make(d.d, it.q)); changed('stock'); return back('bench'); } delete it.L; X.used('slow'); X.used('best'); if (heir('spark')) X.used('h:spark'); if (d.mend) Dv.mended(d.mend); const half = !d.mend && Math.random() < sk('w:refund'); d.bar.mass = Math.round((d.bar.mass - D.mass * (1 - .06 * sk('sweep')) * (half ? .5 : 1)) * 10) / 10; if (half) setTimeout(() => toast(`There is far more of the bar left than there should be: ${Math.round(D.mass * .5)} grams.`, 'good', 5000), 1500); if (d.bar.mass < 1) S.ingots = S.ingots.filter(b => b !== d.bar); S.stones = S.stones.filter(s => !d.gems.includes(s)); if (it.melee && S.melee[it.melee]) S.melee[it.melee] = Math.max(0, S.melee[it.melee] - meleeSlots(d.d)); if (it.inl) { S.dust[it.inl] = Math.round(Math.max(0, (S.dust[it.inl] || 0) - dustFor(d.d)) * 10) / 10; if (!S.dust[it.inl]) delete S.dust[it.inl]; } it.id = S.id++; it.day = S.day; S.items.push(it); if (d.mend) { gain(XP.make(d.d, it.q)); Guild.finished(it); changed('stock'); return back('bench'); } S.stat.made++; if (S.stat.made > 2 && Wear.slotOf(it.design) && !it.wd && !S.seen.wear && !Object.keys(S.worn).length) { S.seen.wear = 1; setTimeout(() => toast(`You could sell this one, or keep it and wear it. ${METALS[Wear.mixOf(it)[0][0]].name} and stones do things for whoever has them on. The dress form stands between the window and the door.`, 'good', 11000), 2600); } { const M = S.mk ||= {}, q = S.book[d.d] || 0; M[d.d] = (M[d.d] || (q ? 1 : 0)) + 1; gain(XP.make(d.d, it.q) + (M[d.d] > 1 ? 0 : XP.newDesign)); Guild.finished(it); Golem.made(it); if (q < GOOD && (S.book[d.d] || 0) >= GOOD) gain(XP.page); } changed('stock'); back('bench'); } }));
};
// ---------- clocks, brass, repairs and the tower (clockwork.js has the rules) ----------
function clockwork(kind, d, { D, barQ, power, describe, took }) {
  const home = () => G.toRoom('clocks', kind === 'brass' ? 'brass' : 'bench'), back = () => { took(); Story.check(); return home(); }, up = { cutter: S.up.cutter, lathe: S.up.lathe, timer: S.up.timer, burin: S.up.burin || 0 }, csk = k => sk(k) + ((k === 'kmark' || k === 'kturn') && sk('both22') && S.eng?.coal > 0 ? 1.5 : 0), stop = go => started => { if (!started) return go(); P.sheet('Put it down?', kind === 'clock' ? 'You keep the metal, the brass and the stones, but you will have to start this again.' : 'You will have to start this again.', () => el('div', 'acts', btn('Keep working', () => close(), { pri: 1 }), btn('Put it down', () => { close(true); go(); })), { size: 'small' }); };
  if (kind === 'brass') return to('craft', () => new Brass({ sk: csk, cu: d.cu, zn: d.zn, n: d.n, onCancel: stop(home), onDone: r => { r.q = Math.min(1, r.q + (tre('fire') ? .03 : 0)); Clk.brassDone(r, d); return back(); } }));
  const base = { sk: csk, up, hour: S.hour, power: power(), torch: 1, ingotQ: .7, gems: [] };
  if (kind === 'repair') { const j = d.job; return to('craft', () => new Clockwork({ ...base, job: j, design: j.it.design, al: alloy(j.it.comp), trim: j.it.trim, onCancel: stop(home), describe: r => `${j.who} pays you ${crowns(Clk.payOf(j) * (.45 + .55 * r.q))} for it.`, onDone: r => { Clk.jobDone(j, r); return back(); } })); }
  if (kind === 'house') return to('craft', () => new Clockwork({ ...base, ...d.T, al: alloy({ cu: .7, sn: .3 }), trim: { fe: 1 }, word: q => q > .85 ? d.T.design === 'gwork' ? 'It will never have to be wound' : d.T.design === 'xlock' ? 'It clicks like the lock of a good door' : 'It will run for another hundred years' : q > .6 ? 'Good work' : 'It will do', onCancel: stop(home), onDone: r => { took(); d.done(r.q); Story.check(); return home(); } }));
  if (kind === 'tower') { const T = { wheels: { design: 'greatwheels', steps: ['wheels'], count: 3, big: 1, name: 'Three great wheels', names: { wheels: 'Cut the great wheels' } }, anchor: { design: 'greatanchor', steps: ['turn', 'polish'], name: 'The anchor', names: { turn: 'Turn the arbor' } }, go: { design: 'greatclock', steps: ['train', 'beat'], name: 'The tower clock' } }[d.part], go = d.part === 'go', out2 = go ? () => G.toRoom('tower', 'works') : home; clockAt.set = go ? () => towerSet(S.hour) : null; const p = to('craft', () => new Clockwork({ ...base, ...T, al: alloy(d.part === 'wheels' ? { cu: .7, sn: .3 } : { fe: 1 }), trim: d.part === 'wheels' ? { fe: 1 } : { cu: .7, sn: .3 }, word: q => q > .85 ? 'Matthias Tack would be pleased' : q > .6 ? 'Good work' : 'It will do', onCancel: stop(out2), onDone: r => { took(); Clk.towerDone(d.part, r); Story.check(); const q = out2(); if (go) q.then(() => setTimeout(() => Clk.firstStrike(), 900)); return q; } })); return p.finally(() => { clockAt.set = null; }); }
  const pet = D.pet; return to('craft', () => new Clockwork({ ...base, ingotQ: barQ, design: d.d, pet, look: pet ? null : d.look, eg: pet ? null : d.eg, al: alloy(d.bar.comp), trim: d.trim?.comp, gems: d.gems, melee: d.melee, brassQ: (d.mill ? Eng.eng().brass : S.clk.br).q, blank: d.blank, onCancel: stop(home), describe: it => pet ? `${Pets.lines(d.d, it.q).slice(1).map(q => `${q[0]}: ${q[1][0].toLowerCase()}${q[1].slice(1)}`).join('. ')}.` : describe(it),
    finish: (it, J) => { const fine = (heir('spark') && X.ready('h:spark') ? .02 : 0) + sk('w:touch') + (X.ready('best') ? sk('w:best') : 0) + (lvOf('henrike') > 2 ? .02 : 0) + Gu.hand('clock'); if (fine) it.q = Math.min(1, Math.round((it.q + fine) * 1000) / 1000); if (pet) return; it.L = X.pieceGains(it, { bar: d.bar, n: S.mk?.[d.d] || 0, first: X.ready('slow'), harmony: J.harmony }); X.bake(it, it.L); if (S.clk.end) it.b = Math.round((it.b || 1) * 1060) / 1000; },
    onDone: it => { delete it.L; X.used('slow'); X.used('best'); if (heir('spark')) X.used('h:spark'); const use = (b, g) => { b.mass = Math.round((b.mass - g) * 10) / 10; if (b.mass < 1) S.ingots = S.ingots.filter(q => q !== b); }; use(d.bar, D.mass * (1 - .06 * sk('sweep')) * (Math.random() < sk('w:refund') ? .5 : 1)); if (d.trim) use(d.trim, D.mass * TRIM); S.stones = S.stones.filter(s => !d.gems.includes(s)); if (it.melee && S.melee[it.melee]) S.melee[it.melee] = Math.max(0, S.melee[it.melee] - meleeSlots(d.d)); { const B = d.mill ? Eng.eng().brass : S.clk.br; B.n = Math.max(0, B.n - d.need); if (d.blank) Eng.useStart('asm'); } if (d.cas) S.wd.cases = S.wd.cases.filter(q => q.id !== d.cas); else if (d.plain) { S.money = Math.max(0, S.money - d.plain); changed('buy'); } /* the case: your own, or a ready-made one */ it.id = S.id++; it.day = S.day; const M = S.mk ||= {}, q = S.book[d.d] || 0; M[d.d] = (M[d.d] || 0) + 1; gain(XP.make(d.d, it.q) + (M[d.d] > 1 ? 0 : XP.newDesign)); S.stat.made++;
      if (pet) Pets.made(it); else { S.items.push(it); S.stat.clocks = (S.stat.clocks || 0) + 1; if (it.eg) { S.clk.eng = (S.clk.eng || 0) + 1; if (S.clk.look) delete S.clk.look.t; } if (S.stat.clocks === 1) setTimeout(() => toast('From now on you can choose the dial and the hands of a clock, and engrave it. When you plan it at the bench, open Dial, hands and engraving at the top.', 'good', 11000), 9000); Guild.finished(it); Golem.made(it); if (q < GOOD && (S.book[d.d] || 0) >= GOOD) gain(XP.page); if (D.kind === 'Watch' && !S.seen.watch) { S.seen.watch = 1; setTimeout(() => toast('You can sell this watch, or wear it yourself: choose Wear it on the shelf, or open What you wear. Its clockwork saves you time, and there are enchantments that only work in watches.', 'good', 11000), S.stat.clocks === 1 ? 12800 : 2600); } if (S.stat.clocks === 1) setTimeout(() => toast('Your first clock. Show it to Henrike Tack. After that you can sell it at your stall or in your shop, like everything else that you make.', 'good', 10000), 2600); } changed('stock'); return back(); } }));
}
// An enchantment is finished, for better or worse. r: { q, broke }
function enchanted(d, r) {
  if (d.gol) return d.gol(r);
  const E = En.ENCH[d.id]; S.stat.ench = (S.stat.ench || 0) + 1; if (r.broke && d.it.pet) { delete d.it.en; delete d.it.over; gain(XP.enchant(E.t, .3)); changed('wear'); toast(`${Pets.nick(d.it)} has lost all its enchantments, but it\u2019s fine.`, 'bad', 7000); return; } if (r.broke) { const w = En.wrecked(d.it); G.take(d.it); const s = Object.keys(S.worn).find(k => S.worn[k]?.it === d.it); if (s) delete S.worn[s]; S.stones.push(...w.gems.filter(Boolean)); S.ingots.push(w.bar); gain(XP.enchant(E.t, .3)); changed('wear'); changed('stock'); if (sk('salvage')) { for (const [e, n] of En.dustOf(E)) { const g = Object.keys(S.dust).find(g => Wear.GEMW[g]?.[1] === e) || Object.keys(Wear.GEMW).find(g => Wear.GEMW[g][1] === e); S.dust[g] = Math.round(((S.dust[g] || 0) + n) * 10) / 10; } r.L?.forEach(([h, u]) => Herbs.addHerb(h, u, .7)); } toast(`It broke. You have picked up ${w.gems.length ? 'the stones, and ' : ''}${Math.round(w.bar.mass)} grams of the metal.`, 'bad', 9000); log(`Broke ${itemName(d.it).toLowerCase()} at the enchanting table.`); return; }
  const fresh = En.put(d.it, d.id, r.q, d.risk > 0, d.r); gain(XP.enchant(E.t, r.q)); if (E.x && S.mg && !(S.mg.xf ||= {})[d.id]) { S.mg.xf[d.id] = S.day; const t = setInterval(() => { if (!S || G.busy || modal() || G.mode === 'craft') return; clearInterval(t); P.note(E.n, QU4[d.id].first, null, 'Good'); }, 600); } log(`Put ${E.n.toLowerCase()} on ${itemName(d.it).toLowerCase()}.`); setTimeout(() => { for (const c of fresh) { sfx('quest'); toast(`${En.CHORD[c][2]}. ${En.ENCH[En.CHORD[c][0]].n} and ${En.ENCH[En.CHORD[c][1]].n.toLowerCase()} belong together: both are a quarter stronger.`, 'good', 9000); } }, 1200);
}
// Some cuts come from doing: the Guild opens up as you cut more stones, and enough good rose cuts show you what is on the other side of one.
// How well a stone comes out when you leave the wheel to finish it: 80, and a little more for each thing that helps. Never better than 95, so the very best stones are always cut by hand.
const HEARTQ = [.8, .95], heartQ = () => Math.min(HEARTQ[1], Math.round((HEARTQ[0] + .03 * sk('rote') + (upk('index').h || 0) / 100 + .2 * sk('w:wheel') + (rel('glove') ? .03 : 0) + (tre('lens') ? .03 : 0)) * 100) / 100);
G.heartAt = cut => sk('heart') && (S.cn?.[cut] || 0) >= 8 ? heartQ() : 0;
function learnByCutting(s) { for (const c in CUTS) if (CUTS[c].need === S.stat.cut && !S.cuts.includes(c)) toast(`${S.stat.cut} stones cut. The Guild will now teach you the ${CUTS[c].name.toLowerCase()}.`, 'good', 7000); if (s.cut === 'rose' && s.quality >= .6 && !S.cuts.includes('doublerose')) { S.stat.rose = (S.stat.rose || 0) + 1; if (S.stat.rose >= 4) { S.cuts.push('doublerose'); toast('Four good rose cuts. You turn the last one over and look at the flat side, and you see how to do that side as well. You have learned the double rose.', 'good', 11000); } } }
G.take = it => { for (const a of [S.items, S.stall, S.shop, S.stand, S.armoury, S.show, S.gshow || []]) { const i = a.indexOf(it); if (i >= 0) a.splice(i, 1); } changed('stock'); if (G.mode === 'shop') G.shop.refresh(); };

// ---------- dialogue ----------
G.say = (who, text, opts, o = {}) => { const c = typeof who === 'string' ? CAST[who] : who; talk(c.n, c.role, text, opts, { pitch: c.pitch || 1, onClose: () => { if (G.city) G.city.talking = null; G.face = null; } }); if (o.at) G.face = o.at; else if (typeof who === 'string') { if (G.city) G.city.talking = who; G.face = () => (['indoors', 'hollin', 'alder', 'forest', 'dun', 'mine', 'shore', 'farm'].includes(G.mode) ? G.cur.ppl?.[who]?.p : G.city?.npc?.[who])?.headPos?.(); } };
const OFFT = { home: 'I’ve just locked up for today, and I’d have to go back for the till. Come by in the morning, will you?', in: 'I’m only just on my way to open up. Give me a few minutes, and then you can have whatever you like.' };
Object.assign(G, { close, trade: k => { const t = G.mode === 'city' && G.city.npc[k]?.trip; return t ? Story.say(k, OFFT[t] || OFFT.in, [Story.bye()]) : P.trade(k); }, choose: P.choose, note: P.note, page: P.page }); G.chapter = n => placeTitle(n, 'A new chapter');
G.ending = async (end, tr, it, m) => { G.busy = true; await fade(true); S.hour = 11; S.day++; G.city.refresh(); G.city.time(11, true); G.busy = false; Story.check(); await G.toCity('palace'); panel('The Empty Crown', '', el('div', 'letter', Story.endingText(end, tr, it, m).map(t => el('p', '', t)), el('div', 'acts', btn('Go on', () => close(), { pri: 1 }))), { noClose: true, size: 'mid' }); sfx('done'); };

// ---------- the clock, and what sells while you are away ----------
export function clock(h) { if (heir('minute9')) h *= .9; if (S.hour >= 20 || S.hour < 6) h *= 1 - sk('w:late'); let a = S.hour, b = a + h; while (Math.floor(a) < Math.floor(b)) { a = Math.floor(a) + 1; if (a >= 30) { a -= 24; b -= 24; dawn(); } hourly(a); } S.hour = b; }
let nap = 0; // asleep: the shop goes on without you, and the machines do not
function hourly(h) { if (nap) Eng.sell(h); else { Eng.hour(1, h); Staff.hour(1, h); Golem.hour(1, h); } if (h === 19 && WALK[G.mode] && !G.busy && (S.seen.dusk = (S.seen.dusk || 0) + 1) < 4) toast('It is getting dark. The shops close at eight, and they open again at seven in the morning.', '', 9000); if (h === 24 && WALK[G.mode] && !G.busy && (S.seen.late = (S.seen.late || 0) + 1) < 3) toast('Midnight. You can go home and sleep, or work until the sun comes up. The mine and your workshop are always open.', '', 9000); if (h === 18 && Events.today('lantern') && G.mode === 'city') toast('The lanterns are being lit round the fountain. Everybody is on the way there.', 'good', 8000); if (h < 8 || h > shutAt()) return; for (const w of PLACES2) { if (!S.own[w === 'show' ? 'wood' : w] || !S[w].length || G.sv?.w === w || G.cur?.sv?.w === w) continue; const mk = Events.today('market') ? .16 : 0, ar = forArms(w), p = ar ? w === 'stand' ? .3 : .22 : w === 'show' ? (.2 + (lvOf('anselm') > 2 ? .04 : 0)) * (sk('both32') ? 1.25 : 1) : w === 'gshow' ? .22 + (lvOf('astrid') > 2 ? .04 : 0) + .02 * (S.gu?.glass?.r || 0) : (w === 'stall' ? .34 + (lvOf('dorcas') > 1 ? .1 : 0) + (lvOf('tamsin') > 1 ? .05 : 0) : .26) + mk + (S.civic.fountain ? .08 : 0) + (S.civic.infirmary ? .05 : 0) + (S.civic.garden ? .06 : 0) + (w === 'shop' && S.civic.clock ? .14 : 0) + (w === 'stall' && repOf('commons', 3) ? .05 : 0) + (knownFor('fair') ? .03 : 0) + Math.min(.2, S.rep.renown / 400), se = Staff.seller(w); if (!se && (w === 'stall' || w === 'shop')) continue; /* nobody is there */ if (Math.random() > p * (Sw.more.likeK?.(w) || 1) * (se ? se.often : 1) * (1 + .12 * sk('feet')) * (sk('pile') ? 1.4 : 1) * (sk('both23') && S[w].some(i => isClock(i.design)) ? 1.125 : 1) * (.45 + .55 * reach(w))) continue; const o = Rp.special(w) || buyerFor(S[w], Math.random, w); if (!o) continue; const v = Math.round(o.v * ((se ? se.price : ar ? .86 : .8) + Math.random() * .12) * (se?.p.kid ? 1 : 1 + .01 * sk('pip')) * (1 + sk('w:pip')) * lure(o.it)); const by = se ? Staff.WHO[se.p.id].n.split(' ')[0] : w === 'stand' ? 'Hob' : w === 'armoury' ? 'Agnes' : w === 'gshow' ? 'Astrid' : 'Anselm'; if (se) { Staff.sold(w, v); S.rep.renown += (.25 + o.it.q * .5) * (se.kind - 1); } soldIt(o.it, v, w, `${by} sold it from your ${w === 'show' ? 'front room' : w === 'gshow' ? 'showroom' : w}`); toast(`${by} sold your ${itemName(o.it).toLowerCase()} for ${crowns(v)}.`, 'coin', 5000); } }
// Three of a kind in one day, and tomorrow everybody wants one.
function trendy(it) { const k = DESIGNS[it.design].kind, C = S.skd.kinds?.d === S.day ? S.skd.kinds : (S.skd.kinds = { d: S.day }); C[k] = (C[k] || 0) + 1; if (C[k] === 3 && sk('trend')) { S.trend = { k, d: S.day + 1 }; toast(`Three ${kindN(k)} in a day. Everybody will want one tomorrow.`, 'good', 7000); } }
const kindN = k => { const n = k.toLowerCase(); return n === 'regalia' ? 'pieces of regalia' : n === 'automaton' ? 'automata' : n === 'orrery' ? 'orreries' : /s$/.test(n) ? 'pairs of ' + n : /ch$/.test(n) ? n + 'es' : n + 's'; };
const HELP = / sold it from your /; function soldIt(it, v, w, how) { if (!HELP.test(how) && w !== 'ship' && Math.random() < sk('w:tip')) { const t = Math.max(1, Math.round(v * .2)); v += t; setTimeout(() => toast(`They left ${crowns(t)} on top of it.`, 'coin', 3600), 900); } if (!HELP.test(how) && w !== 'ship' && sk('kcap') && going() && new Date().getMinutes() < 10) { const t = Math.max(1, Math.round(v * .12)); v += t; setTimeout(() => toast(`The clock has just struck, and they paid ${crowns(t)} more.`, 'coin', 3600), 1500); } if (!HELP.test(how) && w !== 'ship' && DESIGNS[it.design].wood && sk('wcap') && S.wd?.glow === S.day) { const t = Math.max(1, Math.round(v * .1)); v += t; setTimeout(() => toast(`They like the smell of fresh wood, and paid ${crowns(t)} more.`, 'coin', 3600), 1500); } if (!HELP.test(how) && w !== 'ship' && DESIGNS[it.design].glass && sk('gcap') && S.gl?.glow === S.day) { const t = Math.max(1, Math.round(v * .1)); v += t; setTimeout(() => toast(`They saw the light in the glassworks, and paid ${crowns(t)} more.`, 'coin', 3600), 1500); } G.take(it); earn(v); gain(XP.sold(v) * (HELP.test(how) ? .5 : 1)); S.stat.sold++; Rp.sold(it, v, w); Guild.sale(v, w); S.stat.best = Math.max(S.stat.best, v); S.rep.renown += (.5 + it.q * 1.1 * (w === 'shop' || w === 'armoury' ? 1.5 : 1)) * (lvOf('linnet') > 2 ? 1.3 : 1) * (1 + .08 * sk('word')) * (1 + sk('w:fame')) * (HELP.test(how) ? 1 : 1 + .15 * sk('maker')) * (sk('master') && it.q >= .905 ? 2 : 1); trendy(it); if (w === 'shop') S.rep.guild += .4; else S.rep.commons += .3; (S.today ||= []).push([itemName(it), v, how]); log(`Sold ${itemName(it).toLowerCase()} for ${crowns(v)}.`); if (G.city) G.city.refresh(); Story.check(); }

// ---------- serving customers in person ----------
const SPOT = { stall: { me: [-10, 11.0, PI], from: [[-21, 9.6, -14.6, 13.6], [1.2, 9.2, -5.4, 13.6]], look: i => [place('stall', fitOf('stall').slots, i)[0], 13.6, PI], at: [-10, 13.55, PI] }, shop: { me: [-12.2, -91.6, -PI / 2], from: [[-6, -79, -8.8, -86], [-6, -104, -8.8, -97.4]], look: i => [-9.3, -91.6 + Math.sign(place('shop', fitOf('shop').slots, i)[2] + 91.6) * (2 + (Math.abs(place('shop', fitOf('shop').slots, i)[2] + 91.6) - 3.35) * .3), -PI / 2], at: [-10.4, -91.6, -PI / 2] }, stand: { me: [-117, 10.2, 0], from: [[-103.5, 3, -109.4, 6.8], [-127, 3, -121.6, 5.6]], look: i => [-117 - (G.city.armed.stand?.keep.get(S.stand[i])?.x || 0), 7.05, 0], at: [-117, 7.6, 0], off: (q, k) => [q.x + k, 5] }, armoury: { me: [-39.4, -5.75, PI], from: [[-54, -.6, -47, -2.6], [-26, -.4, -32.6, -2.4]], look: i => [G.city.arm.x + (G.city.armed.armoury?.keep.get(S.armoury[i])?.x ?? 1.8), -4.75, PI], at: [-39.4, -3.7, PI], off: (q, k) => [q.x + k, -2.2] } };
const minds = w => Staff.at(w) ? Staff.WHO[Staff.at(w).id].n.split(' ')[0] : w === 'stand' ? 'Hob' : w === 'armoury' ? 'Agnes' : '';
G.serve = async w => { if (!S[w].length) return; if (w === 'show' || w === 'gshow') return Joiner.serve(w); Works.stoodBy(); const s = SPOT[w]; await G.toCity(s.me); const c = G.city; c.w.yaw = s.me[2]; c.w.pitch = -.06; G.sv = { w, t: 1.2, st: 'wait', n: 0 }; if (Staff.at(w)?.kid) c.folk('wick'); c.serving = true; c.w.speed = c.w.run = 0; toast({ stall: 'You take over the stall.', shop: 'You open the shop and wait at the counter.', stand: `You take over the stall from ${minds('stand')}.`, armoury: 'You open the armoury and wait at the counter.' }[w], '', 4000); };
const pace = () => { const w = G.city?.w, k = (tre('boots') ? 1.25 : 1) * (1 + .03 * sk('legs')) * (1 + sk('w:foot')); if (w && !G.sv) { w.speed = 3.3 * k; w.run = 6.6 * k; } };
// Once a week, after closing time: eight customers, one straight after another.
G.evening = async w => { X.used('evening'); await G.serve(w); if (!G.sv) return; G.sv.eve = 8; G.sv.t = 1; toast('You light all the lamps. There are people at the door already.', 'good', 5000); };
const gapK = () => (1 - .08 * sk('window')) * (sk('pile') ? .6 : 1) * (sk('coach') ? 1.2 : 1);
function endServe(quiet) { const v = G.sv, c = G.city; if (!v) return; if (v.p) { v.p.temp = 1; sendOff(v); } G.sv = null; c.serving = false; pace(); hud.sub(''); if (!quiet) toast(v.n ? `You served ${v.n} ${v.n > 1 ? 'customers' : 'customer'}.` : minds(v.w) ? `You leave it to ${minds(v.w)}.` : 'You leave it. Nobody sells anything here until you come back.'); }
function serveTick(dt) {
  const v = G.sv, s = SPOT[v.w], c = G.city; if (modal()) return; if (v.st === 'deal' && (v.idle = (v.idle || 0) + dt) > .7) return doneWith(v); if (input.hit.KeyQ) return endServe(); if (v.st === 'wait' && !S[v.w].length) { toast('Everything is sold.', 'good'); return endServe(true); } if (v.st === 'wait' && v.eve !== undefined && v.n >= v.eve) { toast('That is the last of them. You put out the lamps.', 'good', 6000); return endServe(true); } if (v.st === 'wait' && S.hour >= shutAt() && v.eve === undefined) { toast('The street has gone quiet. Time to close up.'); return endServe(true); } v.t -= dt;
  if (v.st === 'wait') { hud.sub(v.n ? 'Waiting for the next customer. Q to stop.' : 'Waiting for a customer. Q to stop.'); if (v.t > 0) return; const ask = v.eve === undefined && !v.frd && !forArms(v.w) && S.own.bench && S.orders.length < 5 + sk('board') + (repOf('row', 4) ? 1 : 0) && Math.random() < .2 + .06 * sk('board'); v.o = ask ? null : Rp.special(v.w, 1) || buyerFor(S[v.w], Math.random, v.w, (v.eve || v.frd ? 1.08 : 1) * (Pets.cur() ? 1 + .03 * sk('kcharm') : 1) * (S.skd.first1 !== S.day ? 1 + sk('w:first') : 1)); if (v.o) S.skd.first1 = S.day; if (v.frd && v.o) toast('A friend of theirs was waiting round the corner.', 'good', 3500); v.frd = 0; v.c = v.o ? null : commission(Math.random); const p = v.p = c.visitor(v.o ? lookOf(v.o.b.look) : faceOf(v.c)); v.idle = 0; v.two = v.again = 0; const f = s.from[Math.floor(Math.random() * 2)]; p.root.position.set(f[0], ground(f[0], f[1]), f[1]); v.way = [[f[2], f[3]]]; p.look = null; p.act = 'idle'; v.st = 'come'; v.t = 16; v.i = v.o ? S[v.w].indexOf(v.o.it) : 0; p.goal = (q, d) => goal(q, d); return; }
  function goal(p, d) { const q = p.root.position; q.y = ground(q.x, q.z); if (v.st === 'come') { if (v.way.length) { if (mv(p, d, ...v.way[0]) || Math.hypot(v.way[0][0] - q.x, v.way[0][1] - q.z) < .5) v.way.shift(); } else { const l = s.look(v.i); if (mv(p, d, l[0], l[1])) { p.yaw = l[2]; p.act = 'browse'; p.look = null; v.st = 'browse'; v.t = v.o ? 2.4 : 1.4; } } } else if (v.st === 'browse') { p.sp = damp(p.sp, 0, 8, d); } else if (v.st === 'step') { if (mv(p, d, s.at[0], s.at[1], 1.2)) { p.yaw = s.at[2]; v.st = 'talk'; v.t = .35; } } else { p.sp = damp(p.sp, 0, 8, d); if (v.st === 'talk' || v.st === 'deal') p.look = c.camera.position; } }
  if (v.st === 'come') { hud.sub('Somebody is coming over.'); if (v.t < 0) { const l = s.look(v.i); v.p.root.position.set(l[0], ground(l[0], l[1]), l[1]); v.way = []; } } if (v.st === 'browse' && v.t < 0) { v.p.act = 'idle'; v.st = 'step'; v.t = 5; } if (v.st === 'step' && v.t < 0) { v.p.root.position.x = s.at[0]; v.p.root.position.z = s.at[1]; } if (v.st === 'talk' && v.t < 0) { v.st = 'deal'; hud.sub(''); v.o ? deal(v) : askOrder(v); }
}
// Whoever brings an order has a face that goes with the name, and it is the same face every time.
const SHE = /^(Orla|Madam|Ines|Sister|Wilhelmina|Hedda|Beatrix|Mrs|Lettice|Philippa)\b/, faceOf = c => { const f = SHE.test(c.who), L = [...CROWD.slice(0, 9), ...GUESTS.filter(s => (s.h || 1) > .8)].filter(s => !!s.f === f); let h = 7; for (const q of c.who) h = (h * 31 + q.charCodeAt(0)) % 9973; return L[h % L.length]; };
// They step back from the counter before they go anywhere, if they had got as far as the counter.
function sendOff(v) { const q = v.p.root.position, st = v.w === 'stall', s = SPOT[v.w].at, near = Math.hypot(q.x - s[0], q.z - s[1]) < 4, k = (Math.random() - .5) * 1.4, O = SPOT[v.w].off; near && O ? G.city.depart(v.p, ...O(q, k)) : near ? G.city.depart(v.p, st ? q.x + k : s[0] + 1.7, st ? s[1] + 1.7 : q.z + k) : G.city.depart(v.p); }
function doneWith(v) { sendOff(v); v.p.temp = 1; v.n++; v.st = 'wait'; v.t = (1.5 + Math.random() * 2.5) * (tre('bell') ? .5 : 1) * (S[v.w].length ? 1.9 - .9 * reach(v.w) : 1) * gapK() / ((knownFor('fair') ? 1.08 : 1) * (v.w === 'stall' && repOf('commons', 3) ? 1.12 : 1)); if (v.eve || v.frd) v.t = .4; clock(v.eve ? .2 : .3); }
const deal = v => haggle(v, G, (it, p, how) => { if (p > 0 && Math.random() < .12 * sk('friend')) v.frd = 1; return soldIt(it, p, v.w, how || `You sold it to ${v.o.b.n.replace(/^(A|An|Two|The) /, m => m.toLowerCase())}`); }, () => doneWith(v));
const want = c => `${DESIGNS[c.design].name.toLowerCase()} in ${c.metal}${c.gem ? ', with ' + asks(c) : ''}${extra.asks(c)}`;
function orderTalk(c, at, end) { const sw = sk('other') - (c.sw || 0), adv = Math.round(c.pay * .04 * sk('front')), first = c.sw ? `Hm. Then what about ${aWant(c)}?` : `Do you take orders? I am after ${aWant(c)}.`; const g = c.q > .7 ? 'It has to be very good.' : c.q > .55 ? 'It has to be good.' : 'I\u2019d like it to look good, but I\u2019m not fussy.'; G.say({ n: c.who, role: 'Has a commission for you', pitch: .8 + (c.id % 5) * .13 }, `${first} ${g} I would pay ${crowns(c.pay)}, if I had it by day ${c.due}.`, [{ t: 'Take the order', note: `Judged ${Math.round(c.q * 100)} or better${adv ? `. They give you ${crowns(adv)} now, and the rest later` : ''}`, fn: () => { S.orders.push(c); if (adv) { earn(adv); sfx('coins', 6); } sfx('page'); toast('The order is on your board.', 'good'); if (G.mode === 'shop') G.shop.refresh(); G.say({ n: c.who, role: '', pitch: 1 }, 'Wonderful, thank you! I\u2019m looking forward to it.', [{ t: 'Goodbye', fn: () => { close(); end(); } }], { at }); } }, ...(sw > 0 ? [{ t: 'Ask whether they would like something different', note: sw > 1 ? 'You can ask twice' : '', fn: () => orderTalk({ ...commission(Math.random), who: c.who, id: c.id, sw: (c.sw || 0) + 1 }, at, end) }] : []), { t: 'Turn it down', fn: () => { close(); end(); } }], { at }); }
function askOrder(v) { orderTalk(v.c, () => v.p.headPos(), () => doneWith(v)); }

// ---------- visitors to the workshop ----------
// The person and the place where you talk to them always go together. A visitor waits while you work in the house, for up to three hours; when you go out, or to bed, they leave.
function guestGone() { const s = G.shop; if (s) { s.hot = s.hot.filter(h => h.id !== 'guest'); s.guest = null; } G.gv?.p.dispose(); G.gv = null; }
const HOME = ['bench', 'lap', 'furnace', 'mill', 'garden', 'smithy'];
function guestPlan(from) { const v = G.gv; if (v && v.st !== 'out' && HOME.includes(from) && v.p.root.parent === G.shop.scene && v.day === S.day && S.hour - v.h < 3) { v.t = Math.max(v.t, 45); return; } guestGone(); G.gw = S.own.bench && F().band && S.orders.length < 4 + sk('board') + (repOf('row', 4) ? 1 : 0) && S.hour >= 8 && S.hour < 20 && (S.guest || 0) < (lvOf('florian') > 2 ? 3 : 2) + (Xe.xp('xshow') ? 1 : 0) && Math.random() < (lvOf('florian') > 2 ? .9 : .65) + .08 * sk('board') + .2 * Xe.xp('xshow') ? 7 + Math.random() * 14 : 0; }
function guestTick(dt) {
  const s = G.shop; if (!s) return; if (G.gw > 0 && !modal()) { G.gw -= dt; if (G.gw <= 0) { G.gw = 0; S.guest = (S.guest || 0) + 1; const c = commission(Math.random), p = new Person(faceOf(c), s.scene); p.place(1.6, 0, 3.55, PI); G.gv = { p, t: 75, day: S.day, h: S.hour, st: 'in', c }; sfx('door'); toast('There is somebody at the door.'); s.guest = p.root.position; } } const v = G.gv; if (!v) return; v.t -= dt; const p = v.p; if (v.st === 'in') { if (mv(p, dt, 1.75, 2.35, 1)) { v.st = 'stand'; p.act = 'clasp'; s.spot('guest', 1.75, 1.45, 2.35, 2.6, 'Talk to your visitor'); } } else if (v.st === 'stand') { p.sp = 0; p.look = s.camera.position; const q = p.root.position; p.yaw = Math.atan2(s.camera.position.x - q.x, s.camera.position.z - q.z); if (v.t < 0 && !modal()) v.st = 'out'; } else { p.act = 'idle'; p.look = null; s.hot = s.hot.filter(h => h.id !== 'guest'); if (mv(p, dt, 1.6, 3.6, 1.1)) { p.dispose(); G.gv = null; s.guest = null; sfx('door'); return; } } p.update(dt);
}
function guestTalk() { const v = G.gv; if (!v) return guestGone(); orderTalk(v.c, () => v.p.headPos(), () => { v.st = 'out'; }); }

// ---------- auction ----------
const branches = () => { const n = X.opened(); if (!n.length) return; sfx('page'); toast(`${n.length > 1 ? 'New branches' : 'A new branch'} in your skills: ${n.map(b => X.BRANCH[b].n).join(', ').replace(/, ([^,]*)$/, ' and $1')}.${input.touch ? '' : ' Press K to look.'}`, 'good', 7000); };
function auctionDoor() {
  const C = S.cons || [], d = nextSale(), add = () => P.trade('gaunt', () => { close(true); auctionDoor(); }), mine = () => C.map(c => el('div', 'row', el('div', '', el('b', '', c.kind === 'piece' ? itemName(c.x) : `${c.x.ct.toFixed(2)} ct ${GEMS[c.x.gem].name.toLowerCase()}`), el('small', '', 'Yours')), el('span', 'v', c.reserve ? `Reserve ${fmt(c.reserve)}` : 'No reserve'), el('span'))); if (outNow('gaunt')) S.seen.sale = 1; else return toast(`The doors are locked. The next sale is ${inDays(d)}, between seven in the morning and nine at night.`);
  // No sale today, or no more of them: the dates, and a chance to bring something for the next one.
  if (!salesLeft()) return P.sheet('Gaunt & Daughters', `The next sale is ${inDays(d)}`, () => [el('p', '', saleDay() ? 'Today\u2019s sale is over. They are sweeping up.' : 'The room is empty, and the chairs are stacked along the wall.'), C.length ? el('div', 'rows', mine()) : null, SaleUi.board(), Events.sales(), el('div', 'acts', btn('Bring something for the next sale', add, { pri: 1, key: 'E', code: 'KeyE' }), btn('Not today', () => close()))], { size: 'mid' });
  const lots = makeLots(); P.sheet('Gaunt & Daughters', grandDay() ? 'The grand sale' : S.auc?.day === S.day ? 'The second sale of the day' : "Today's sale", () => [el('div', 'acts top', btn('Take your place', () => goAuction(lots), { pri: 1, key: 'E', code: 'KeyE' }), btn(Bd.left() ? 'Walk round the room first' : 'Look round the room', () => SaleUi.walk(lots, () => { close(true); auctionDoor(); })), btn('Add something of yours', add)), SaleUi.board(), P.h4('The lots'), el('div', 'rows', lots.map(l => el('div', 'row', el('div', '', el('b', '', lotName(l)), l.tale ? el('small', '', l.tale) : null), el('span', 'v', `${fmt(l.est[0])} to ${fmt(l.est[1])}`), el('span'))), mine())], { size: 'mid' });
}
function goAuction(lots) {
  Learn9.need('trade');
  Bd.room(); Bd.hold(S.day); const cons = S.cons || []; S.cons = []; S.auc = { day: S.day, n: S.auc?.day === S.day ? (S.auc.n || 1) + 1 : 1, own: (S.auc?.day === S.day ? S.auc.own || 0 : 0) + cons.length }; let box = false; S.cx = cons.slice(); const gone = l => { S.cx = (S.cx || []).filter(c => c.x !== l.x); }, home = c => { gone(c); (c.kind === 'piece' ? S.items : S.stones).push(c.x); }; to('auction', () => new Auction({ lots, consigned: cons, onWin: l => { gain(XP.lot); if (l.x.gem && sk('extra')) S.melee[l.x.gem] = (S.melee[l.x.gem] || 0) + 6 * sk('extra'); if (l.kind === 'stone' && sk('claim')) l.x.b = (l.x.b || 1) * (1 + .04 * sk('claim')); if (l.fam) { (Bd.room().own ||= []).push(l.fam - 1); toast(`${l.x.nm} is yours now. A stone with a name is worth almost a third more, wherever you set it.`, 'good', 7000); } if (l.kind === 'rough') S.rough.push(l.x); else if (l.kind === 'stone') S.stones.push(l.x); else if (l.kind === 'bar') S.ingots.push(l.x); else if (l.kind === 'piece') S.items.push(l.x); else if (l.kind === 'book') S.designs.push(l.x); else if (l.kind === 'novel') Bk.take(l.x); else { box = true; F().box = 1; } log(`Bought ${lotName(l)} at auction.`); G.save(); }, onHouse: (l, p) => { gone(l); earn(p); S.stat.sold++; gain(XP.sold(p)); (S.today ||= []).push([lotName(l), p, 'The auction house took it']); log(`The auction house took ${lotName(l).toLowerCase()} for ${crowns(p)}.`); }, onSold: (l, p) => { gone(l); gain(XP.sold(p) * 1.3); S.skd.gone = S.day; if (l.kind === 'piece') Guild.sale(p, 'auction'); (S.today ||= []).push([lotName(l), Math.round(p * (1 - houseCut())), 'Sold at the auction house']); log(`${lotName(l)} fetched ${crowns(p)} at auction.`); }, onUnsold: l => home(l), onExit: async () => { Bd.hold(0); delete S.cx; clock(1); await G.toCity('auction'); if (box) P.note('Lot seventeen', ['You carry it out to the steps, and Corwin has the lock open in about a minute. Then he steps back so that you can look first.', 'There are three things inside. The first is a set of drawings: a crown, from every side, with one large stone at the front. The second is a boiled sweet in a twist of paper.', 'The third is a letter with the seal of the Regency on it. It orders Osric Thale to take nineteen stones out of the coronation crown, to sell them for grain, and to say nothing. It is signed: Aldric Voss. Thale had it for nine years. He never showed it to anyone.'], () => Story.check()); G.save(); } }));
}

// ---------- where to go ----------
const BELOW = { hild: 'Hild Karr', brokk: 'Brokk Andvar', ragna: 'Ragna Toll', egil: 'Egil Moss', yrsa: 'Yrsa' }, OUTSIDE = { gerda: 'Gerda Holt', wilm: 'Wilm Holt', anselm: 'Anselm Birk', manor: 'Hollin House' }; // they live outside the city wall, so the way there leads through the gate
Follow.bind(G, [['firsts', Firsts.active], ['wright', Wr9.active], ['wood', Wood.active], ['joiner', Joiner.active], ['glass', Gw.active], ['guild', Gu.active], ['contest', Contest.active], ['quarrel', Quarrel.active], ['flue', Tale9.active], ['gtales', Tales9.active], ['table', Big9.active], ['manor', Manor.active], ['court', Court.active], ['wed', Wedding.active], ['family', Family.active], ['smith', Smith.active], ['clocks', Clk.active], ['works', Works.active], ['learn', Learn9.active], ['house', Op.active], ['favour', Errands.active], ['jobs', Jobs.active]]); G.hud = () => hudTick();
G.goalPos = () => { const to9 = Follow.goal().at, to = to9 === 'home' ? Dw.door() : to9 === 'lane9' ? 'home' : to9, at = to === 'farm9' ? 'hollin' : to === 'astrid' ? 'shore' : OUTSIDE[to] ? 'hollin' : BELOW[to] ? 'mine' : to, h = G.city?.hot; if (!at || !h) return null; const q = h.find(k => k.id === at) || h.find(k => k.id === 'npc:' + at) || h.find(k => k.id === Follow.door(at)) || h.find(k => k.id === { 'room:brewhouse': 'nx:brew', 'room:myinn': 'nx:inn' }[Follow.door(at)]) || h.find(k => k.id === { 'm6:pots': 'm6:pot2', verena: 'm6:door', farm: 'hollin', glassworks: 'shore', ludo: 'shore', 'hall:salt9': 'mine', 'hall:stacks9': 'room:library', garden: Dw.door() }[at]), p = q ? (typeof q.p === 'function' ? q.p() : q.p) : null; return p && p.x < -300 ? G.city.usual(at) : p; };
Object.assign(G, { soldIt, sold: soldIt, woodLook: (d, o) => Joiner.look(d, o), workTime: (h = .6) => clock((tre('watch') ? .5 : 1) * h * (1 - sk('w:time')) * (S.hour >= 5 && S.hour < 12 ? 1 - sk('w:morn') : 1) * Wear.pace()), power: () => (1 + .22 * (S.up.wchisel || 0)) * (1 + sk('w:swift') + sk('w:haste')) * (tre('silk') ? 1.1 : 1), present: P.present, pick: P.pick, sheet: P.sheet, fetchAsk: P.fetchAsk, fetched: P.fetched, clock, talkTo: Story.talkTo, fashText: Events.fashText, richName: () => LEVELS[Events.richLevel()].name });
const GOALN = { get home() { return Dw.short(); }, lane9: 'Thale’s workshop', mine: 'The mine', stall: 'Your stall', shop: 'The shop', auction: 'Auction house', grave: "Thale's grave", lighthouse: 'Lighthouse', sundial: 'Palace garden', cairn: 'The cairn' };
const time = () => { const h = Math.floor(S.hour) % 24, m = Math.floor(S.hour % 1 * 6) * 10; return `${S.hour >= 24 ? 'Night of day' : 'Day'} ${S.day}, ${h}:${String(m).padStart(2, '0')}${shopsShut() ? '. Shops shut' : ''}`; };
const ready4 = id => Errands.options(Errands.SIDE[id].steps[S.sq[id]].at).some(o => !o.off && o.id === id); // a favour whose next step you could do right now
function hudTick() {
  hud.when(time()); Firsts.tick(); if (G.mode === 'indoors') Starts.entered(G.cur?.def?.id); const g = Follow.goal(); hud.goal(g.t, g.s); if ((G.mode === 'shop' || G.mode === 'store') && !G.busy) G.cur.time?.(S.hour); if (G.mode === 'indoors' && !G.busy && !modal()) Town.tick(); if (G.mode === 'city') { setArea(G.city.nightK > .5 ? 'night' : 'city'); const w = G.city.w, m = [], p = G.goalPos(), A = q => Math.atan2(-(q.x - w.pos.x), -(q.z - w.pos.z)); if (p && !G.sv) m.push({ a: A(p), t: `${GOALN[g.at] || (OUTSIDE[g.at] ? `${OUTSIDE[g.at]}, through the gate` : BELOW[g.at] ? `${BELOW[g.at]}, down the mine` : short(g.at) || G.placeName?.(g.at) || 'Your quest')}, ${Math.round(Math.hypot(p.x - w.pos.x, p.z - w.pos.z))} m${CAST[g.at] && !outNow(g.at) ? ', closed' : ''}`, g: 1 }); for (const e of G.sv ? [] : Errands.active()) if (e.at !== g.at && CAST[e.at] && !m.some(q => q.k === e.at)) { const q = G.city.npc?.[e.at]?.root.position; if (q && q.x > -300 && ready4(e.id)) m.push({ k: e.at, a: A(q), t: `${short(e.at)}, ${Math.round(Math.hypot(q.x - w.pos.x, q.z - w.pos.z))} m` }); } hud.compass(w.yaw, m); const L = []; if (p && !CAST[g.at]) L.push([g.at, p]); if (F().page1) for (const [k, n] of [['lighthouse', 2], ['sundial', 3], ['cairn', 4]]) if (!F()['page' + n]) { const h = G.city.hot.find(q => q.id === k); L.push([k, h.p]); } G.city.glints = G.sv ? null : L; }
}

// ---------- title ----------
const SLOTS = ['1', '2', '3']; let menuEl = null; export const played = (s = 0) => { const m = Math.floor(s / 60), h = Math.floor(m / 60); return h ? `${h} h ${m % 60} min` : `${m} min`; }; G.played = () => played(S.played);
// The menu is there a moment before the picture behind it is. A click in that moment is kept until the game is ready for it.
const calm = f => async () => { if (calm.on) return; calm.on = 1; for (let i = 0; i < 200 && G.busy; i++) await new Promise(r => setTimeout(r, 30)); calm.on = 0; if (G.mode === 'title') f(); };
G.title = async () => {
  if (G.busy) return; flush(); G.busy = true; G.next = 0; await fade(true); G.cur?.leave?.(); if (G.cur && G.cur !== G.city && G.cur !== G.shop) G.cur.dispose?.(); if (G.shop) { G.shop.scene.clear(); G.shop = null; } G.gv = null; start(null); S.hour = 18.75; S.civic = { fountain: 1, lamps: 1, infirmary: 1 }; const c = G.city; c.refresh(); c.enter([0, 20, 0]); c.serving = true; hud.show(false); input.wantLock = false; releaseLock(); setArea('title'); G.mode = 'title'; G.tt = 0; G.cur = { scene: c.scene, camera: c.camera, w: null, leave: () => { c.serving = false; menuEl?.remove(); menuEl = null; }, update: titleTick }; view.scene = c.scene; view.camera = c.camera; c.camera.aspect = innerWidth / innerHeight; c.camera.updateProjectionMatrix(); titleMenu(); await fade(false); G.busy = false; setTimeout(() => { brew(kinds()); }, 900); /* while you read the menu, the stones are made ready to be drawn */
};
function titleTick(dt) { const c = G.city, C = c.camera, t = G.tt += dt; c.w.frozen = true; c.update(dt); hud.prompt(''); if (menuEl) menuEl.style.visibility = modal() ? 'hidden' : ''; const a = t * .03; C.position.set(-17 + Math.sin(a) * 7, 17 + Math.sin(a * .7) * 2, 77); C.lookAt(4 + Math.sin(a * .6) * 6, 12, -60); C.updateMatrixWorld(); c.dome.position.copy(C.position); }
G.menuNews = () => { if (G.mode === 'title' && menuEl) titleMenu(); }; G.playedFor = played;
G.syncNews = fresh => { Dev.told(); if (fresh) return G.menuNews(); const p = menuEl?.querySelector('.shared'); if (p) p.textContent = Dev.statusLine(); else if (sync.on) G.menuNews(); };
function titleMenu() {
  menuEl?.remove(); const L = SLOTS.map(n => ({ n, s: load(n) })).filter(q => q.s).sort((a, b) => b.s.when - a.s.when), desc = q => `Day ${q.s.day}, ${crowns(q.s.money)}. Played for ${played(q.s.played)}`; const play = async (q, newest) => { let slow = setTimeout(() => toast('Looking at your other devices.'), 400); await Promise.race([sync.first, new Promise(r => setTimeout(r, 6000))]); clearTimeout(slow); if (G.mode !== 'title' || G.busy || sync.clash) return; if (newest) q = SLOTS.map(n => ({ n, s: load(n) })).filter(k => k.s).sort((a, b) => b.s.when - a.s.when)[0]; start(load(q.n)); S.slot = q.n; G.shop = null; lvl(0, true); if (Dw.moveIn(S)) Op.moved(); await (F().inside ? G.toShop('bed') : Dw.home() === 'farm' ? G.toFarm('yard') : G.toCity(G.startAt())); news(); if (S.hf === 2) { S.hf = 1; toast(`Hesper has new terms for your spare coin. She ${feeText().slice(4)}. Once you have bought every coin storage upgrade, she will charge nothing.`, '', 9000); } { const k = Clk.mendTouch(); if (k) setTimeout(() => toast(`Turning the arbor and setting the regulator did not work by touch. They do now, and ${k > 1 ? `the ${k} clocks you made that way are` : 'the clock you made that way is'} worth as much as the rest of your work on ${k > 1 ? 'them' : 'it'}.`, 'good', 11000), 2500); } }; G.playSlot = n => play({ n }); const newIn = (n, over) => { start(null); S.slot = 0; lvl(0, true); close(true); G.create({ fresh: 1, done: m => { if (over) erase(n); S.slot = n; Me.settle(m, 1); Starts.begin(m.tr); letter(); }, back: () => G.title() }); };
  const pickSlot = () => panel('New game', 'Choose where to keep it', el('div', 'mb', SLOTS.map(n => { const q = L.find(k => k.n === n); return btn(q ? `Write over game ${n}` : `Game ${n}`, () => q ? panel('Write over it?', `Game ${n}, ${desc(q)}, will be gone for good`, el('div', 'acts', btn('Keep it', pickSlot, { pri: 1 }), btn('Write over it', () => newIn(n, 1))), { size: 'small' }) : newIn(n), { note: q ? desc(q) : 'Empty' }); })), { size: 'small' });
  menuEl = el('div', 'menu', el('h1', '', GAME), el('p', '', LINE), el('div', 'mb', L.length ? btn('Continue', calm(() => play(L[0], true)), { pri: 1, note: desc(L[0]) }) : null, btn('New game', calm(() => { const f = SLOTS.find(n => !L.some(q => q.n === n)); L.length ? pickSlot() : newIn(f); }), { pri: !L.length }), L.length > 1 ? btn('Load a game', () => panel('Load a game', '', el('div', 'mb', L.map(q => btn(`Game ${q.n}`, () => { close(true); play(q); }, { note: desc(q) }))), { size: 'small' })) : null, btn('How to play', () => { P.setHelpBack(() => close()); P.help(); P.setHelpBack(() => P.menu()); G.hb = 1; }), btn('Settings', () => P.settings()), btn('Phone and computer', () => Dev.devices(), { data: 'keep' }), btn('Credits', () => P.credits())), sync.on ? el('p', 'shared', Dev.statusLine()) : null); document.getElementById('ui').prepend(menuEl);
}
function letter() { panel('A letter', '', el('div', 'letter hand', Op.letter(Me.full()).map((p, i, L) => el('p', i === L.length - 1 ? 'sig' : '', p)), el('div', 'acts', btn('Go to Caldmere', async () => { close(true); await (Dw.home() === 'farm' ? G.toFarm('yard') : G.toCity(G.startAt())); setTimeout(() => toast('Click to look around. W A S D to walk, Shift to run, E to use things and talk.', '', 11000), 1500); G.save(); }, { pri: 1 }))), { noClose: true, size: 'mid' }); }

// Word gets round when you are ready for harder patterns.
function ranks() { const r = S.rep.renown >= 80 ? 4 : S.rep.renown >= 40 ? 3 : S.stat.made >= 10 ? 2 : S.stat.made >= 4 ? 1 : 0; if (r > (S.seen.rank || 0)) { S.seen.rank = r; toast(r > 2 ? 'Your name is known well enough now. The Guild has new patterns to show you.' : `You have made ${S.stat.made} pieces. The Guild will teach you harder patterns now.`, 'good', 8000); } }

// ---------- every frame ----------
input.onLock = (on, byGame) => { if (!on && !byGame && WALK[G.mode] && !modal() && !G.busy && document.hasFocus() && performance.now() - full.at > 1600) P.menu(); }; let cool = 0, ht = 0, st = 0;
export function tick(dt) {
  G.dt = dt; const c = G.cur; if (!c) return; Grey.tick(dt); Ward.tick(dt); Rp.tick(dt); if (!G.busy) { Food9.tick(dt); Brew9.tick(dt); Po9.tick(dt); Tl9.tick(dt); G.tick3?.(dt); Look.sync(G, dt); Book2.tick(dt, modal()); } { const t = performance.now(), d = (t - (G.pt || t)) / 1000; G.pt = t; if (G.mode !== 'title' && G.mode !== 'none' && !document.hidden) S.played = (S.played || 0) + Math.min(d, 1); } const m = modal(), walk = WALK[G.mode]; if (m) cool = .18; else cool -= dt; if (c.w?.pos) c.w.frozen = cool > 0 || G.busy; input.paused = !!m || !(G.busy ? G.next : walk); keepLock(); /* the click that sends you somewhere is also the one that keeps the mouse */ G.loose = input.paused || input.locked ? 0 : (G.loose || 0) + dt;
  if (walk && !m && !G.busy) { clock(dt * .0175 * (G.mode === 'mine' ? 1 - sk('w:trip') : 1)); if (input.hit.KeyM) P.map(); else if (input.hit.KeyB && G.mode === 'forest') Wood.sledge(); else if (input.hit.KeyB && (G.mode === 'mine' || G.mode === 'city')) P.bag(); else if (input.hit.KeyK) tree(); else if (input.hit.KeyI) dress(); else if (input.hit.Tab || input.hit.KeyJ) P.ledger(); else if (input.hit.Escape || (input.hit.KeyP && cool <= 0)) P.menu(); } if (!m) { G.face = null; if (G.city) G.city.talking = null; } else if (G.face && document.querySelector('.talk')) { const p = G.face(); if (p) look(p); } if (G.sv && !G.busy) serveTick(dt); if (G.mode === 'city' && !G.busy && !m) { if (!G.sv) Events.street(dt, G.city); Events.leftTalking(); Contest.tick(); } if (G.mode === 'mine' && !m && !G.busy) mineTick(dt); c.update?.(dt); if (walk) You.tick(dt, c); if (walk) { Cast.tick(dt, !!m); Xe.tick(dt, !!m || G.busy); } if (walk) { if (!G.busy) Crew.tick(dt); Court.tick(dt); Pets.tick(dt, m || G.busy); Guards.tick(dt, m || G.busy); Mate.tick(dt); const rh = new Date().getHours(); if (G.rh !== rh) { if (G.rh !== undefined && !G.busy && going() && !S.clk.mute && G.mode !== 'mine') Clk.strike(rh % 12 || 12, G.mode === 'city' ? 1 : .4); G.rh = rh; } /* the tower strikes when it is really that hour */ ht -= dt; if (ht <= 0) { ht = .12; hudTick(); } if (!m && !G.busy) { if (input.lockFailed && !input.touch && !G.dragTip) { G.dragTip = 1; toast('Hold the left mouse button and drag to look around.', '', 9000); } if (!input.touch && input.wantLock && !input.locked && !input.lockFailed && (!input.everLocked || G.loose > 3 || G.loose > .5 && atEdge())) hud.sub('Click to look around'); else if (G.mode !== 'mine' && G.mode !== 'forest' && !G.sv) hud.sub(''); } st += dt; if (st > .6 && !m && !G.busy) { st = 0; Story.check(); ranks(); branches(); } } G.at = (G.at || 0) + dt; if (G.at > 45 && walk && !m) { G.at = 0; G.save(); } endInput();
}
onChange(k => { if (!unpacking && (k === 'buy' || k === 'stock') && G.mode === 'shop' && !G.busy && fitsNow()) { const n = bagUsed(); G.unpack(); if (n > 1 && bagUsed() < 1) toast('Your mine bag is empty again.', 'good'); }
  hud.money(S.money); if (k === 'money') sfx('coin'); if (k === 'stock' && G.mode === 'shop') G.shop?.refresh(); if (k === 'stock' && G.mode === 'store') G.store?.refresh(); if (G.mode === 'city') cityBag(); });
void V3; void RNG; void clamp; void cap; void used; void room; void stopLoops; void setVol; void PLACES;
