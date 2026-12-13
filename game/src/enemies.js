// The rebelling pantry: every enemy is a rogue ingredient with a big
// silhouette, a readable intent cycle and one nasty trick.

import { chance } from './random.js';

export const ENEMIES = {
  chili:   { name: 'Chili Imp',      kind: 'chili',   hp: 34, hue: 4,   scale: 1.0, moves: ['atk9', 'atk9', 'burn'] },
  onion:   { name: 'Onion Knight',   kind: 'onion',   hp: 52, hue: 285, scale: 1.08, moves: ['block', 'atk12', 'atk12'] },
  shroom:  { name: 'Shroom Brute',   kind: 'shroom',  hp: 58, hue: 350, scale: 1.12, moves: ['atk11', 'grow', 'atk14'] },
  squid:   { name: 'Ink Squid',      kind: 'squid',   hp: 44, hue: 262, scale: 1.05, moves: ['atk8x2', 'weak', 'atk13'] },
  egg:     { name: 'Cracked Egg',    kind: 'egg',     hp: 40, hue: 46,  scale: 0.98, moves: ['atk10', 'block', 'atk10'] },
  pepper:  { name: 'Bell Pepper',    kind: 'pepper',  hp: 48, hue: 125, scale: 1.05, moves: ['atk7x2', 'atk12', 'grow'] },
  crab:    { name: 'Copper Crab',    kind: 'crab',    hp: 64, hue: 18,  scale: 1.15, moves: ['block', 'atk15', 'atk9x2'] },
  garlic:  { name: 'Garlic Vampire', kind: 'garlic',  hp: 74, hue: 40,  scale: 1.18, moves: ['drain', 'atk13', 'weak'] },
  souffle: { name: 'GRAND SOUFFLE',  kind: 'souffle', hp: 210, hue: 32, scale: 1.65, moves: ['atk16', 'summon', 'atk10x2', 'grow'] },
};

export const MOVE_TEXT = {
  atk7x2: 'ATK 7x2', atk8x2: 'ATK 8x2', atk9: 'ATK 9', atk9x2: 'ATK 9x2',
  atk10: 'ATK 10', atk10x2: 'ATK 10x2', atk11: 'ATK 11', atk12: 'ATK 12',
  atk13: 'ATK 13', atk14: 'ATK 14', atk15: 'ATK 15', atk16: 'ATK 16',
  block: 'BLOCK 12', burn: 'BURN +3', weak: 'WEAKEN', grow: 'GROWS +3',
  drain: 'DRAIN 10', summon: 'SUMMONS',
};

const POOL_EARLY = ['chili', 'egg', 'onion', 'pepper'];
const POOL_LATE = ['shroom', 'squid', 'crab', 'garlic', 'onion', 'chili'];

/** Who shows up in a room, scaled by how deep the run is. */
export function encounterFor(nodeType, floor, rng) {
  if (nodeType === 'boss') return ['souffle'];
  if (nodeType === 'elite') return floor > 6 ? ['garlic', 'chili'] : ['crab'];
  const pool = floor < 4 ? POOL_EARLY : POOL_LATE;
  const count = floor < 2 ? 1 : chance(rng, 0.55) ? 2 : 3;
  const out = [];
  for (let i = 0; i < count; i++) out.push(pool[Math.floor(rng() * pool.length)]);
  return out;
}

export function makeEnemy(id, floor) {
  const d = ENEMIES[id];
  const hp = Math.round(d.hp * (1 + floor * 0.035));
  return {
    id, name: d.name, kind: d.kind, hue: d.hue, scale: d.scale,
    hp, maxHp: hp, block: 0, burn: 0, vuln: 0, weak: 0, strength: 0,
    moveIndex: 0, intent: d.moves[0], flash: 0,
  };
}
