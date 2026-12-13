// The climb: 13 floors of branching rooms up the volcano kitchen,
// ending at the Grand Souffle's pass. Every path is a real choice:
// elites pay relics, rests heal or sharpen, shops spend the gold.

import { randInt } from './random.js';

export const NODE_LABEL = {
  battle: 'BATTLE', elite: 'ELITE', rest: 'REST', shop: 'SHOP',
  event: 'MYSTERY', boss: 'BOSS',
};

export const NODE_ICON = {
  battle: 'knife', elite: 'skull', rest: 'flame', shop: 'coin',
  event: 'question', boss: 'crown',
};

export function generateMap(rng) {
  const floors = 13;
  const nodes = [];
  let id = 0;
  for (let floor = 0; floor < floors; floor++) {
    const isBoss = floor === floors - 1;
    const isRest = floor === floors - 2;
    const count = isBoss || isRest ? 1 : floor === 0 ? 2 : randInt(rng, 2, 3);
    for (let i = 0; i < count; i++) {
      let type = 'battle';
      if (isBoss) type = 'boss';
      else if (isRest) type = 'rest';
      else if (floor > 0) {
        const roll = rng();
        if (floor >= 3 && roll < 0.16) type = 'elite';
        else if (roll < 0.30) type = 'event';
        else if (roll < 0.42) type = 'shop';
        else if (roll < 0.52) type = 'rest';
      }
      nodes.push({
        id: id++, floor, row: i, rows: count, type,
        x: 90 + floor * 92, y: count === 1 ? 360 : 170 + i * (380 / Math.max(1, count - 1)),
        next: [], done: false,
      });
    }
  }
  // Guarantee at least one shop and one elite on the way up, so every
  // seed offers a gold sink and a relic fight before the boss.
  const mid = nodes.filter((n) => n.floor >= 3 && n.floor <= 8 && n.type === 'battle');
  if (mid.length > 1 && !nodes.some((n) => n.type === 'shop')) mid[0].type = 'shop';
  if (mid.length > 2 && !nodes.some((n) => n.type === 'elite')) mid[1].type = 'elite';
  for (const node of nodes) {
    const above = nodes.filter((n) => n.floor === node.floor + 1);
    for (const target of above) {
      if (above.length === 1 || node.rows === 1 || Math.abs(target.row - node.row) <= 1) {
        node.next.push(target.id);
      }
    }
    if (above.length && node.next.length === 0) node.next.push(above[0].id);
  }
  return { nodes, floors };
}

export function nodeById(map, id) {
  return map.nodes.find((n) => n.id === id);
}

/** Rooms the player may enter next: floor 0 at the start, then edges. */
export function availableNodes(map, currentId) {
  if (currentId === null || currentId === undefined) {
    return map.nodes.filter((n) => n.floor === 0);
  }
  const current = nodeById(map, currentId);
  return current.next.map((id) => nodeById(map, id)).filter(Boolean);
}
