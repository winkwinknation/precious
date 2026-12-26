// Every room in the city that has a door you can use. door: where you stand in the street when you come out, and which way you look.
import { PI } from './core.js';
import { TAVERN, LIBRARY } from './rooms1.js';
import { SMITHY } from './smithy.js';
import { ENGINE } from './engineroom.js';
import { CELLAR } from './cellar.js';
import { MUSEUM, THEATRE, COUNCIL } from './rooms2.js';
import { CLOCKROOM } from './clockroom.js';
import { TOWER } from './towerroom.js';
import { JOINERY } from './joinery.js'; import { SAWSHED } from './sawshed.js'; import { MANOR } from './manorrooms.js'; import './familyrooms.js';

import { COMMONS } from './rooms3.js'; import { CHAPEL } from './rooms4.js'; import { INFIRMARY, TEAHOUSE, LAMPROOM } from './rooms5.js'; import { ASSAY, GUILDHALL } from './rooms6.js'; import { LOCKED, OBSERV } from './rooms7.js';
export const ROOMS = { commons: COMMONS, chapel: CHAPEL, infirmary: INFIRMARY, teahouse: TEAHOUSE, lamproom: LAMPROOM, assay: ASSAY, guildhall: GUILDHALL, locked: LOCKED, observ: OBSERV, smithy: SMITHY, engine: ENGINE, cellar: CELLAR, tavern: TAVERN, library: LIBRARY, museum: MUSEUM, theatre: THEATRE, council: COUNCIL, clocks: CLOCKROOM, tower: TOWER, joinery: JOINERY, sawshed: SAWSHED, ...MANOR };
Object.assign(TAVERN, { door: [21.07, 64, PI] }); Object.assign(LIBRARY, { door: [20.2, 42.4, PI] }); Object.assign(MUSEUM, { door: [10.4, -105, PI / 2] }); Object.assign(THEATRE, { door: [-10.4, -105.4, -PI / 2] }); Object.assign(COUNCIL, { door: [0, -168, PI] }); Object.assign(CLOCKROOM, { door: [-10.6, -82.8, -PI / 2] }); Object.assign(TOWER, { door: [0, -75.6, PI] }); Object.assign(COMMONS, { door: [24.1, 11.45, PI / 2], exit: [24.1, 11.45, -PI / 2] }); Object.assign(CHAPEL, { door: [48, 49.6, PI], exit: [48, 49.6, 0] }); Object.assign(INFIRMARY, { door: [-29.1, 63.8, PI], exit: [-29.1, 63.8, 0] }); Object.assign(TEAHOUSE, { door: [17.6, 22.2, 0], exit: [17.6, 22.2, PI] }); Object.assign(LOCKED, { door: [-29.2, 45.4, 0], exit: [-29.2, 45.4, PI] }); Object.assign(OBSERV, { door: [-10.9, -78.8, -PI / 2], exit: [-10.9, -78.8, PI / 2] }); Object.assign(LAMPROOM, { door: [49.4, 75.6, PI / 2], exit: [49.4, 75.6, -PI / 2] }); Object.assign(ASSAY, { door: [23.2, -9.7, PI / 2], exit: [23.2, -9.7, -PI / 2] }); Object.assign(GUILDHALL, { door: [-13.4, -60.2, -PI / 2], exit: [-13.4, -60.2, PI / 2] });
