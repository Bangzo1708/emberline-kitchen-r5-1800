// The card pool of EMBERLINE KITCHEN: 24 recipe-cards built around HEAT.
// Playing Attacks stokes Heat; Kindled cards cash it in, and Encore cards
// reward alternating Attack / Skill instead of dumping one type.

export const CARD_DEFS = {
  chop:        { name: 'Cleaver Chop', cost: 1, type: 'attack', rarity: 'starter', hue: 8,   icon: 'knife', dmg: 7,  text: 'Deal 7 damage. Stoke +1 Heat.' },
  sear:        { name: 'Sear',         cost: 1, type: 'attack', rarity: 'starter', hue: 24,  icon: 'flame', dmg: 5, burn: 2, text: 'Deal 5. Apply 2 Burn.' },
  apron:       { name: 'Iron Apron',   cost: 1, type: 'skill',  rarity: 'starter', hue: 190, icon: 'shield', block: 8, text: 'Gain 8 Block.' },
  taste:       { name: 'Taste Test',   cost: 0, type: 'skill',  rarity: 'starter', hue: 130, icon: 'spoon', draw: 1, text: 'Draw 1 card. Encore: draw 2.' },
  flurry:      { name: 'Knife Flurry', cost: 1, type: 'attack', rarity: 'common',  hue: 350, icon: 'knives', dmg: 4, hits: 2, text: 'Deal 4 damage twice.' },
  flambe:      { name: 'Flambe!',      cost: 2, type: 'attack', rarity: 'common',  hue: 18,  icon: 'flame', dmg: 14, burn: 3, text: 'Deal 14. Apply 3 Burn.' },
  season:      { name: 'Season Well',  cost: 1, type: 'skill',  rarity: 'common',  hue: 280, icon: 'salt', vuln: 2, text: 'Apply 2 Vulnerable.' },
  steam:       { name: 'Steam Veil',   cost: 1, type: 'skill',  rarity: 'common',  hue: 200, icon: 'steam', block: 6, weakAll: 1, text: 'Gain 6 Block. Apply 1 Weak to all.' },
  stock:       { name: 'Rich Stock',   cost: 1, type: 'skill',  rarity: 'common',  hue: 42,  icon: 'pot', block: 5, draw: 1, text: 'Gain 5 Block. Draw 1.' },
  skewer:      { name: 'Skewer Line',  cost: 1, type: 'attack', rarity: 'common',  hue: 330, icon: 'skewer', dmg: 6, all: true, text: 'Deal 6 damage to ALL enemies.' },
  mise:        { name: 'Mise en Place',cost: 0, type: 'skill',  rarity: 'common',  hue: 160, icon: 'board', energy: 1, exhaust: true, text: 'Gain 1 Energy. Exhaust.' },
  whetstone:   { name: 'Whetstone',    cost: 1, type: 'power',  rarity: 'common',  hue: 220, icon: 'stone', strength: 2, text: 'Gain 2 Strength for this fight.' },
  deglaze:     { name: 'Deglaze',      cost: 1, type: 'attack', rarity: 'uncommon',hue: 36,  icon: 'pan', dmg: 8, heatBonus: true, text: 'Deal 8 + your Heat. Spend all Heat.' },
  souffle:     { name: 'Rising Souffle',cost: 2, type: 'skill', rarity: 'uncommon',hue: 52,  icon: 'souffle', block: 14, draw: 1, text: 'Gain 14 Block. Draw 1.' },
  peppermill:  { name: 'Pepper Mill',  cost: 1, type: 'attack', rarity: 'uncommon',hue: 265, icon: 'mill', dmg: 3, hits: 3, text: 'Deal 3 damage 3 times.' },
  marinade:    { name: 'Acid Marinade',cost: 1, type: 'skill',  rarity: 'uncommon',hue: 95,  icon: 'lemon', burn: 5, vuln: 1, text: 'Apply 5 Burn and 1 Vulnerable.' },
  encore:      { name: 'Encore Plate', cost: 1, type: 'attack', rarity: 'uncommon',hue: 305, icon: 'plate', dmg: 9, encoreDmg: 8, text: 'Deal 9. Encore: +8 damage.' },
  broth:       { name: 'Second Broth', cost: 1, type: 'skill',  rarity: 'uncommon',hue: 175, icon: 'bowl', heal: 4, draw: 1, text: 'Heal 4 HP. Draw 1. Exhaust.', exhaust: true },
  inferno:     { name: 'Inferno Wok',  cost: 2, type: 'attack', rarity: 'rare',    hue: 4,   icon: 'wok', dmg: 11, all: true, burn: 2, text: 'Deal 11 to ALL. Apply 2 Burn to all.' },
  grandmenu:   { name: 'Grand Menu',   cost: 2, type: 'skill',  rarity: 'rare',    hue: 48,  icon: 'menu', draw: 3, energy: 1, text: 'Draw 3 cards. Gain 1 Energy.' },
  ironstomach: { name: 'Iron Stomach', cost: 2, type: 'power',  rarity: 'rare',    hue: 210, icon: 'shield', blockPerTurn: 4, text: 'At each turn start, gain 4 Block.' },
  lastcourse:  { name: 'The Last Course',cost: 3,type: 'attack', rarity: 'rare',    hue: 355, icon: 'cloche', dmg: 26, exhaust: true, text: 'Deal 26 damage. Exhaust.' },
  emberheart:  { name: 'Ember Heart',  cost: 1, type: 'power',  rarity: 'rare',    hue: 14,  icon: 'heart', heatPerTurn: 2, text: 'At each turn start, Stoke +2 Heat.' },
  flashfry:    { name: 'Flash Fry',    cost: 0, type: 'attack', rarity: 'uncommon',hue: 28,  icon: 'flame', dmg: 4, text: 'Deal 4 damage. Stoke +2 Heat.', extraHeat: 1 },
};

export const RELICS = [
  { id: 'copperpan', name: 'Copper Pan',   icon: 'pan',    text: 'Start each fight with 6 Block.' },
  { id: 'chilicharm',name: 'Chili Charm',  icon: 'flame',  text: 'Start each fight with 3 Heat.' },
  { id: 'silverladle',name:'Silver Ladle', icon: 'spoon',  text: 'Heal 3 HP after each fight.' },
  { id: 'spicebelt', name: 'Spice Belt',   icon: 'salt',   text: 'Draw 1 extra card on turn 1.' },
  { id: 'tipjar',    name: 'Tip Jar',      icon: 'coin',   text: 'Gain 25% more gold.' },
  { id: 'castiron',  name: 'Cast-Iron Heart', icon: 'heart', text: '+12 Max HP.' },
  { id: 'sharpknife',name: 'First Knife',  icon: 'knife',  text: 'Your first Attack each fight deals +6.' },
  { id: 'emberglove',name: 'Ember Glove',  icon: 'flame',  text: 'Heat no longer cools between turns.' },
];

let nextUid = 1;
export function makeCard(id, upgraded = false) {
  return { uid: nextUid++, id, up: upgraded };
}

export function starterDeck() {
  return [
    makeCard('chop'), makeCard('chop'), makeCard('chop'), makeCard('chop'),
    makeCard('sear'), makeCard('sear'),
    makeCard('apron'), makeCard('apron'), makeCard('apron'),
    makeCard('taste'),
  ];
}

export function draftPool() {
  return Object.keys(CARD_DEFS).filter((id) => CARD_DEFS[id].rarity !== 'starter');
}

/** Numbers a card actually shows, with the upgrade bonus folded in. */
export function cardNumbers(card) {
  const d = CARD_DEFS[card.id];
  const up = card.up ? 1 : 0;
  return {
    ...d,
    cost: Math.max(0, d.cost - (card.up && d.cost >= 2 ? 1 : 0)),
    dmg: d.dmg ? d.dmg + up * 3 : 0,
    block: d.block ? d.block + up * 3 : 0,
    burn: d.burn ? d.burn + up : 0,
    displayText: card.up ? d.text.replace(/\d+/, (n) => String(Number(n) + 3)) : d.text,
  };
}
