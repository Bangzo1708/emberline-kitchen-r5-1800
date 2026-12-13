// Deterministic screenshot scenes (?shot=cover|map|draft|boss&seed=7).
// Each scene is a real mid-run state built with the game's own rules:
// a drafted deck, relics, gold, a half-climbed map and live intents.

import { makeCard, RELICS } from './cards.js';
import { startBattle } from './battle.js';

function midRunDeck() {
  return [
    'chop', 'chop', 'chop', 'sear', 'sear', 'apron', 'apron', 'taste',
    'flambe', 'skewer', 'season', 'stock', 'deglaze', 'encore', 'flashfry',
  ].map((id, i) => makeCard(id, i === 8));
}

function dressMidRun(state) {
  state.deck = midRunDeck();
  state.hp = 58;
  state.maxHp = 80;
  state.gold = 187;
  state.relics = RELICS.slice(0, 4);
  state.floor = 6;
  const path = [];
  let node = state.map.nodes.find((n) => n.floor === 0);
  while (node && node.floor <= 6) {
    node.done = node.floor < 6;
    path.push(node.id);
    node = state.map.nodes.find((n) => n.id === node.next[0]);
  }
  state.currentId = path[path.length - 1];
  state.available = [];
}

function stageBattle(state, enemyIds, handIds, title) {
  dressMidRun(state);
  state.roomTitle = title;
  startBattle(state, enemyIds, state.floor);
  const b = state.battle;
  b.hand = handIds.map((id) => makeCard(id, id === 'flambe'));
  b.drawPile = state.deck.slice(0, 9);
  b.discard = state.deck.slice(9, 15);
  b.energy = 3;
  b.heat = 5;
  b.block = 9;
  b.turn = 3;
  b.log = 'Heat 5/10 — Deglaze would hit for 13. Read the intents!';
  state.screen = 'battle';
  state.selected = 2;
  state.targetIndex = 0;
}

export function stageShot(name, state, helpers) {
  if (name === 'map') {
    dressMidRun(state);
    state.floor = 6;
    state.available = helpers.availableNodes(state.map, state.currentId).map((n) => n.id);
    state.screen = 'map';
  } else if (name === 'draft') {
    dressMidRun(state);
    state.rewardGold = 64;
    state.draftRelic = RELICS[4];
    state.draft = [makeCard('inferno'), makeCard('grandmenu'), makeCard('peppermill')];
    state.screen = 'draft';
  } else if (name === 'boss') {
    stageBattle(state, ['souffle', 'chili'],
      ['lastcourse', 'inferno', 'souffle', 'season', 'grandmenu'],
      'BOSS — THE GRAND SOUFFLE');
    state.floor = 12;
    state.hp = 41;
    state.battle.enemies[0].hp = 132;
    state.battle.enemies[0].burn = 4;
    state.battle.enemies[0].vuln = 2;
    state.battle.heat = 7;
    state.battle.log = 'Heat 7/10. The Souffle rises... Burn ticks for 4. Finish the service!';
  } else {
    // Cover: the whole game in one frame — three intents, five big cards,
    // energy, deck/discard, HP, gold, relics and the room strip to BOSS.
    stageBattle(state, ['chili', 'onion', 'squid'],
      ['flambe', 'apron', 'deglaze', 'encore', 'skewer'],
      'FLOOR 7 — THE PANTRY FIGHTS BACK');
    const [chili, onion, squid] = state.battle.enemies;
    chili.hp = 26; chili.burn = 3;
    onion.hp = 44; onion.block = 12; onion.intent = 'atk12'; onion.moveIndex = 1;
    squid.hp = 38; squid.vuln = 2; squid.intent = 'atk8x2'; squid.moveIndex = 0;
  }
}
