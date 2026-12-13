// Turn-based battle rules: energy, draw/discard/exhaust piles, Block,
// Burn, Vulnerable, Weak, Strength, Heat and Encore combos, and the
// enemy intent cycle the player plans around.

import { CARD_DEFS, cardNumbers } from './cards.js';
import { ENEMIES, makeEnemy } from './enemies.js';
import { shuffle } from './random.js';

export function hasRelic(state, id) {
  return state.relics.some((r) => r.id === id);
}

export function startBattle(state, enemyIds, floor) {
  const battle = {
    enemies: enemyIds.map((id) => makeEnemy(id, floor)),
    drawPile: shuffle(state.rng, state.deck.slice()),
    hand: [], discard: [], exhausted: [],
    energy: 3, maxEnergy: 3, block: hasRelic(state, 'copperpan') ? 6 : 0,
    heat: hasRelic(state, 'chilicharm') ? 3 : 0,
    strength: 0, blockPerTurn: 0, heatPerTurn: 0,
    lastType: null, turn: 1, cardsPlayed: 0, firstAttackDone: false,
    log: 'The pantry fights back. Cook or be cooked.',
    floaters: [],
  };
  state.battle = battle;
  drawCards(state, hasRelic(state, 'spicebelt') ? 6 : 5);
  return battle;
}

export function drawCards(state, count) {
  const b = state.battle;
  for (let i = 0; i < count; i++) {
    if (b.hand.length >= 10) return;
    if (b.drawPile.length === 0) {
      if (b.discard.length === 0) return;
      b.drawPile = shuffle(state.rng, b.discard);
      b.discard = [];
      b.log = 'Discard shuffled back into the deck.';
    }
    b.hand.push(b.drawPile.pop());
  }
}

function floater(b, text, x, y, color) {
  b.floaters.push({ text, x, y, color, born: performance.now() });
}

export function damageEnemy(state, enemy, amount, label) {
  const b = state.battle;
  let dmg = amount;
  if (enemy.vuln > 0) dmg = Math.round(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  dmg -= blocked;
  enemy.hp -= dmg;
  enemy.flash = 1;
  floater(b, blocked && !dmg ? 'BLOCKED' : `-${dmg}`, enemy.x || 900, (enemy.y || 300) - 120, '#ffd23f');
  if (label) b.log = label;
  return dmg;
}

function applyToEnemy(state, enemy, nums, encore) {
  const b = state.battle;
  if (nums.dmg) {
    const hits = nums.hits || 1;
    for (let h = 0; h < hits; h++) {
      if (enemy.hp <= 0) break;
      let dmg = nums.dmg + b.strength;
      if (nums.heatBonus) dmg += b.heat;
      if (encore && nums.encoreDmg) dmg += nums.encoreDmg;
      if (!b.firstAttackDone && hasRelic(state, 'sharpknife')) dmg += 6;
      damageEnemy(state, enemy, dmg);
    }
    b.firstAttackDone = true;
  }
  if (nums.burn) enemy.burn += nums.burn;
  if (nums.vuln) enemy.vuln += nums.vuln;
  if (nums.weak) enemy.weak += nums.weak;
}

/** Play hand[index] at target (an enemy object, or null for self/all). */
export function playCard(state, index, target) {
  const b = state.battle;
  const card = b.hand[index];
  if (!card) return false;
  const nums = cardNumbers(card);
  if (nums.cost > b.energy) { b.log = 'Not enough Energy.'; return false; }
  const needsTarget = nums.type === 'attack' && !nums.all || (nums.burn && !nums.all && !nums.dmg) || nums.vuln;
  if (needsTarget && !target) return 'need-target';

  b.energy -= nums.cost;
  b.hand.splice(index, 1);
  const encore = b.lastType !== null && b.lastType !== nums.type;
  b.lastType = nums.type;
  b.cardsPlayed++;

  if (nums.type === 'attack') b.heat = Math.min(10, b.heat + 1 + (nums.extraHeat || 0));
  if (nums.all) {
    for (const enemy of b.enemies.filter((e) => e.hp > 0)) applyToEnemy(state, enemy, nums, encore);
  } else if (target) {
    applyToEnemy(state, target, nums, encore);
  }
  if (nums.heatBonus) b.heat = 0;
  if (nums.block) b.block += nums.block;
  if (nums.draw) drawCards(state, nums.draw + (encore && card.id === 'taste' ? 1 : 0));
  if (nums.energy) b.energy += nums.energy;
  if (nums.heal) state.hp = Math.min(state.maxHp, state.hp + nums.heal);
  if (nums.strength) b.strength += nums.strength;
  if (nums.blockPerTurn) b.blockPerTurn += nums.blockPerTurn;
  if (nums.heatPerTurn) b.heatPerTurn += nums.heatPerTurn;
  if (nums.weakAll) {
    for (const enemy of b.enemies) enemy.weak += nums.weakAll;
  }
  b.log = `${nums.name}${encore ? ' — ENCORE!' : ''} Heat ${b.heat}/10.`;
  if (nums.exhaust || nums.type === 'power') b.exhausted.push(card);
  else b.discard.push(card);
  b.enemies = b.enemies.filter((e) => e.hp > 0 || e.dying);
  return true;
}

function enemyAttack(state, enemy, base, hits = 1) {
  const b = state.battle;
  for (let i = 0; i < hits; i++) {
    let dmg = base + enemy.strength;
    if (enemy.weak > 0) dmg = Math.round(dmg * 0.75);
    const blocked = Math.min(b.block, dmg);
    b.block -= blocked;
    dmg -= blocked;
    state.hp -= dmg;
    floater(b, dmg ? `-${dmg} HP` : 'BLOCKED', 210, 250, '#ff5a5a');
  }
}

const MOVE_DAMAGE = {
  atk7x2: [7, 2], atk8x2: [8, 2], atk9: [9, 1], atk9x2: [9, 2], atk10: [10, 1],
  atk10x2: [10, 2], atk11: [11, 1], atk12: [12, 1], atk13: [13, 1], atk14: [14, 1],
  atk15: [15, 1], atk16: [16, 1],
};

/** End the player turn: enemies act on their shown intent, then a new hand. */
export function endTurn(state) {
  const b = state.battle;
  b.discard.push(...b.hand);
  b.hand = [];
  for (const enemy of b.enemies.filter((e) => e.hp > 0)) {
    if (enemy.burn > 0) {
      enemy.hp -= enemy.burn;
      floater(b, `BURN -${enemy.burn}`, enemy.x || 900, (enemy.y || 300) - 150, '#ff8c42');
      enemy.burn = Math.max(0, enemy.burn - 1);
      if (enemy.hp <= 0) continue;
    }
    const move = enemy.intent;
    if (MOVE_DAMAGE[move]) enemyAttack(state, enemy, MOVE_DAMAGE[move][0], MOVE_DAMAGE[move][1]);
    else if (move === 'block') enemy.block += 12;
    else if (move === 'burn') { state.hp -= 3; b.log = `${enemy.name} splashes you with chili oil: -3 HP.`; }
    else if (move === 'weak') { b.strength = Math.max(0, b.strength - 1); b.log = `${enemy.name} inks your knife hand: -1 Strength.`; }
    else if (move === 'grow') enemy.strength += 3;
    else if (move === 'drain') { enemyAttack(state, enemy, 10); enemy.hp = Math.min(enemy.maxHp, enemy.hp + 8); }
    else if (move === 'summon' && b.enemies.length < 3) {
      b.enemies.push(makeEnemy('chili', state.floor));
      b.log = 'The Grand Souffle calls a Chili Imp to the pass!';
    }
    if (enemy.vuln > 0) enemy.vuln--;
    if (enemy.weak > 0) enemy.weak--;
    enemy.moveIndex = (enemy.moveIndex + 1) % ENEMIES[enemy.id].moves.length;
    enemy.intent = ENEMIES[enemy.id].moves[enemy.moveIndex];
    if (state.hp <= 0) break;
  }
  b.enemies = b.enemies.filter((e) => e.hp > 0);
  if (state.hp <= 0 || b.enemies.length === 0) return;
  b.turn++;
  b.energy = b.maxEnergy;
  b.block = b.blockPerTurn;
  b.lastType = null;
  if (!hasRelic(state, 'emberglove')) b.heat = Math.max(0, b.heat - 1);
  b.heat = Math.min(10, b.heat + b.heatPerTurn);
  drawCards(state, 5);
  b.log = `Turn ${b.turn}. Read the intents, then cook.`;
}

export function battleWon(state) {
  return state.battle && state.battle.enemies.every((e) => e.hp <= 0);
}
