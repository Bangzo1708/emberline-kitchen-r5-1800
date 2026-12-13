// EMBERLINE KITCHEN — run orchestration. You are the last chef climbing
// a volcano restaurant: draft recipe-cards, read enemy intents, stoke
// Heat, spend gold, and deflate the Grand Souffle at the top.

import { RELICS, draftPool, makeCard, starterDeck } from './cards.js';
import { encounterFor } from './enemies.js';
import { availableNodes, generateMap, nodeById } from './map.js';
import { battleWon, endTurn, hasRelic, playCard, startBattle } from './battle.js';
import { makeRng, pick, randInt, sample } from './random.js';
import { draw } from './render.js';
import { bindInput } from './input.js';
import { sfx } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261213;

const EVENTS = [
  {
    text: 'A pot bubbles on its own. Something inside smells like treasure and trouble.',
    a: 'TASTE IT (+40 gold, -6 HP)', b: 'SEASON IT (upgrade a card)',
    applyA: (s) => { s.gold += 40; s.hp -= 6; },
    applyB: (s) => upgradeRandom(s),
  },
  {
    text: 'A retired spice merchant naps beside a cart of glowing peppers.',
    a: 'BUY A PEPPER (-30 gold, +12 Max HP)', b: 'LET HIM SLEEP (heal 10)',
    applyA: (s) => { if (s.gold >= 30) { s.gold -= 30; s.maxHp += 12; s.hp += 12; } },
    applyB: (s) => { s.hp = Math.min(s.maxHp, s.hp + 10); },
  },
  {
    text: 'The dumbwaiter rattles. It could carry you up — or drop a crate on you.',
    a: 'RIDE IT (gain a rare card, -8 HP)', b: 'TAKE THE STAIRS (+25 gold)',
    applyA: (s) => { s.deck.push(makeCard(pick(s.rng, ['inferno', 'grandmenu', 'lastcourse']))); s.hp -= 8; },
    applyB: (s) => { s.gold += 25; },
  },
];

function upgradeRandom(state) {
  const plain = state.deck.filter((c) => !c.up);
  if (plain.length) pick(state.rng, plain).up = true;
}

function newRun() {
  const rng = makeRng(seed);
  return {
    screen: 'title', seed, rng,
    hp: 80, maxHp: 80, gold: 60,
    deck: starterDeck(), relics: [],
    map: generateMap(rng), currentId: null, available: [], floor: 0,
    battle: null, draft: [], draftRelic: null, rewardGold: 0,
    shop: null, event: null, roomTitle: '',
    selected: null, targetIndex: 0, hoverCard: null,
    toast: '', toastUntil: 0,
  };
}

let state = newRun();
const shot = params.get('shot');
if (shot) stageShot(shot, state, { availableNodes });

function toast(message) {
  state.toast = message;
  state.toastUntil = performance.now() + 2600;
  status.textContent = message;
}

function refreshAvailable() {
  state.available = availableNodes(state.map, state.currentId).map((n) => n.id);
}

function gainRelic(relic) {
  if (!relic || hasRelic(state, relic.id)) return;
  state.relics.push(relic);
  if (relic.id === 'castiron') { state.maxHp += 12; state.hp += 12; }
  toast(`Relic gained: ${relic.name} — ${relic.text}`);
}

function randomRelic() {
  const owned = new Set(state.relics.map((r) => r.id));
  const left = RELICS.filter((r) => !owned.has(r.id));
  return left.length ? pick(state.rng, left) : null;
}

function enterRoom(id) {
  const node = nodeById(state.map, id);
  state.currentId = id;
  state.floor = node.floor;
  state.selected = null;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    state.roomTitle = node.type === 'boss' ? 'BOSS — THE GRAND SOUFFLE'
      : node.type === 'elite' ? `ELITE — FLOOR ${node.floor + 1}`
      : `FLOOR ${node.floor + 1} — THE PANTRY FIGHTS BACK`;
    startBattle(state, encounterFor(node.type, node.floor, state.rng), node.floor);
    state.screen = 'battle';
    sfx.bell();
  } else if (node.type === 'rest') {
    state.screen = 'rest';
  } else if (node.type === 'shop') {
    state.shop = {
      cards: sample(state.rng, draftPool(), 3).map((cid) => ({
        card: makeCard(cid), price: randInt(state.rng, 45, 95), sold: false,
      })),
      relic: randomRelic() || RELICS[0],
      relicPrice: 150, relicSold: false, healSold: false,
    };
    state.screen = 'shop';
  } else {
    state.event = pick(state.rng, EVENTS);
    state.screen = 'event';
  }
}

function finishRoom() {
  const node = nodeById(state.map, state.currentId);
  if (node) node.done = true;
  refreshAvailable();
  state.screen = 'map';
}

function winBattle() {
  const node = nodeById(state.map, state.currentId);
  if (hasRelic(state, 'silverladle')) {
    state.hp = Math.min(state.maxHp, state.hp + 3);
  }
  if (node && node.type === 'boss') {
    node.done = true;
    state.screen = 'victory';
    sfx.win();
    return;
  }
  let gold = node && node.type === 'elite' ? randInt(state.rng, 55, 85) : randInt(state.rng, 22, 42);
  if (hasRelic(state, 'tipjar')) gold = Math.round(gold * 1.25);
  state.rewardGold = gold;
  state.gold += gold;
  state.draftRelic = node && node.type === 'elite' ? randomRelic() : null;
  if (state.draftRelic) gainRelic(state.draftRelic);
  state.draft = sample(state.rng, draftPool(), 3).map((id) => makeCard(id));
  state.screen = 'draft';
  sfx.coin();
}

function afterBattleCheck() {
  if (state.hp <= 0) {
    state.hp = 0;
    state.screen = 'defeat';
    sfx.hurt();
  } else if (battleWon(state)) {
    winBattle();
  }
}

function tryPlay(index, targetIndex = null) {
  const b = state.battle;
  if (!b || !b.hand[index]) return;
  const target = targetIndex !== null ? b.enemies[targetIndex]
    : b.enemies.length === 1 ? b.enemies[0] : null;
  const result = playCard(state, index, target);
  if (result === 'need-target') {
    state.selected = index;
    state.targetIndex = 0;
    toast('Choose a target — click an enemy.');
    return;
  }
  if (result) {
    state.selected = null;
    sfx.hit();
    afterBattleCheck();
  } else {
    toast(b.log);
  }
}

const actions = {
  'start-run': () => { refreshAvailable(); state.screen = 'map'; sfx.bell(); },
  'restart': () => { state = newRun(); refreshAvailable(); state.screen = 'map'; },
  'room': (id) => enterRoom(id),
  'card': (index) => tryPlay(index),
  'card-key': (index) => { if (state.screen === 'battle') tryPlay(index); },
  'enemy': (index) => {
    if (state.screen !== 'battle') return;
    state.targetIndex = index;
    if (state.selected !== null) tryPlay(state.selected, index);
  },
  'target-next': () => {
    if (state.battle) state.targetIndex = (state.targetIndex + 1) % Math.max(1, state.battle.enemies.length);
  },
  'target-prev': () => {
    if (state.battle) {
      const n = Math.max(1, state.battle.enemies.length);
      state.targetIndex = (state.targetIndex + n - 1) % n;
    }
  },
  'confirm': () => {
    if (state.screen === 'title') actions['start-run']();
    else if (state.screen === 'battle' && state.selected !== null) tryPlay(state.selected, state.targetIndex);
  },
  'cancel': () => { state.selected = null; },
  'show-map': () => { if (state.screen === 'battle') toast('Finish this fight first, chef.'); },
  'help': () => toast('Click a card, then an enemy. Attacks stoke Heat; alternate types for Encore.'),
  'end-turn': () => {
    if (state.screen !== 'battle') return;
    state.selected = null;
    const hpBefore = state.hp;
    endTurn(state);
    if (state.hp < hpBefore) sfx.hurt(); else sfx.block();
    afterBattleCheck();
  },
  'draft-card': (index) => {
    state.deck.push(state.draft[index]);
    toast(`Added to deck. Deck is now ${state.deck.length} cards.`);
    sfx.draft();
    finishRoom();
  },
  'draft-skip': () => finishRoom(),
  'shop-card': (index) => {
    const item = state.shop.cards[index];
    if (item.sold || state.gold < item.price) { toast('Not enough gold.'); return; }
    state.gold -= item.price;
    item.sold = true;
    state.deck.push(item.card);
    sfx.coin();
  },
  'shop-relic': () => {
    if (state.shop.relicSold || state.gold < state.shop.relicPrice) { toast('Not enough gold.'); return; }
    state.gold -= state.shop.relicPrice;
    state.shop.relicSold = true;
    gainRelic(state.shop.relic);
    sfx.coin();
  },
  'shop-heal': () => {
    if (state.shop.healSold || state.gold < 55) { toast('Not enough gold.'); return; }
    state.gold -= 55;
    state.shop.healSold = true;
    state.hp = Math.min(state.maxHp, state.hp + 18);
    sfx.bell();
  },
  'leave-room': () => finishRoom(),
  'rest-heal': () => {
    state.hp = Math.min(state.maxHp, state.hp + Math.round(state.maxHp * 0.3));
    sfx.bell();
    finishRoom();
  },
  'rest-upgrade': (uid) => {
    const card = state.deck.find((c) => c.uid === uid);
    if (card) card.up = true;
    sfx.card();
    finishRoom();
  },
  'event-a': () => { state.event.applyA(state); afterEvent(); },
  'event-b': () => { state.event.applyB(state); afterEvent(); },
};

function afterEvent() {
  if (state.hp <= 0) { state.hp = 0; state.screen = 'defeat'; return; }
  finishRoom();
}

bindInput(canvas,
  (action, data) => { if (actions[action]) actions[action](data); },
  (point, zone) => {
    state.hoverCard = zone && (zone.action === 'card' || zone.action === 'draft-card') ? zone.data : null;
    canvas.style.cursor = zone ? 'pointer' : 'default';
  });

function frame() {
  if (state.battle) {
    for (const enemy of state.battle.enemies) enemy.flash = Math.max(0, enemy.flash - 0.04);
  }
  draw(ctx, state);
  requestAnimationFrame(frame);
}
frame();
