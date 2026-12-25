// What you have done in the rooms of the city. Made the first time that it is asked for, so that older games have it too.
import { S } from './state.js';
export function tw() {
  const T = S.tw ||= {}; T.been ||= {}; T.inn ||= { won: {}, day: {}, tale: 0 }; T.lib ||= { read: [], d: 0, n: 0, kin: 0 }; T.mus ||= { gem: {}, metal: {}, kind: {}, nine: {}, set: {}, draw: [], seen: 0 }; T.stg ||= { run: null, n: 0, saw: 0 }; T.cou ||= { law: [], n: 0, fav: 0, past: [] }; return T;
}
// One line of a small bonus: which one, how much, and until when.
export const lasting = (o, d) => o && o.d >= d;
