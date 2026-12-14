// Lantern Cove Tycoon — game state, cast/bite/fight loop, shop, quests, rival league, boss.
import { DOCKS, SPECIES, UPGRADES, QUESTS, RIVALS, speciesAtDock, marketPrice } from './data.js';
import { drawScene } from './render.js';
import { sfx, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
let seed = Number(params.get('seed') || 20261214);
function rand() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }

const state = {
  dockIndex: 0, coins: 160, day: 1, clock: '17:42', earnedToday: 0,
  caughtToday: 0, totalCaught: 0, speciesSeenSet: new Set(), speciesSeen: 0,
  log: [], questIndex: 0, quest: QUESTS[0], questProgress: 0,
  rivals: RIVALS.map((r) => ({ ...r })), upgradesOwned: 0, upgradeKinds: {},
  unlocked: DOCKS.map((d) => d.unlock === 0), phase: 'idle', power: 0.5, powerDir: 1,
  tension: 0.2, stamina: 1, distance: 100, fish: null, fishName: '', boss: false, bossPhase: 0,
  bobber: { x: 820, y: 444 }, shadowX: 980, message: 'Hold SPACE to aim — release to cast!', banner: '',
  marketTop: [], nextUpgrade: UPGRADES[0], muted: false, holding: false,
  timers: { phase: 0, biteAt: 0, surgeAt: 0, surge: 0, banner: 0 }, castFrom: null, castTo: null,
};

function refreshDerived() {
  state.speciesSeen = state.speciesSeenSet.size;
  state.nextUpgrade = UPGRADES[state.upgradesOwned] || null;
  const priceBoost = state.upgradeKinds.price || 0;
  state.marketTop = SPECIES.map((sp, i) => ({ sp, i }))
    .filter((x) => x.sp[1] === state.dockIndex)
    .sort((a, b) => marketPrice(b.i, state.day, priceBoost) - marketPrice(a.i, state.day, priceBoost))
    .slice(0, 3)
    .map((x) => ({
      name: x.sp[0], price: marketPrice(x.i, state.day, priceBoost),
      trend: Math.sin(state.day * 1.7 + x.i * 0.61),
    }));
  const you = state.rivals.find((r) => r.name === 'You');
  state.rivals.sort((a, b) => b.points - a.points);
  if (you && state.phase !== 'demo' && state.quest.kind === 'rival' && state.rivals[0].name === 'You') advanceQuest(1);
}

function say(msg) { state.message = msg; state.banner = ''; }
function showBanner(msg) { state.banner = msg; state.timers.banner = 2.6; }

function advanceQuest(amount) {
  state.questProgress += amount;
  if (state.questProgress >= state.quest.goal) {
    state.coins += state.quest.reward; sfx.quest();
    showBanner(`QUEST DONE +🪙${state.quest.reward}`);
    state.questIndex = Math.min(state.questIndex + 1, QUESTS.length - 1);
    state.quest = QUESTS[state.questIndex]; state.questProgress = 0;
  }
}

function startCast() {
  state.phase = 'cast'; state.timers.phase = 0;
  state.castFrom = { x: 590, y: 308 };
  const reach = 0.72 + (state.upgradeKinds.cast || 0) * 0.09;
  state.castTo = { x: 600 + state.power * 380 * reach, y: 444 };
  sfx.cast();
}

function landBobber() {
  state.phase = 'wait'; state.timers.phase = 0;
  const biteBoost = state.upgradeKinds.bite || 0;
  state.timers.biteAt = Math.max(0.9, 2.6 - biteBoost * 0.35) * (0.6 + rand() * 0.9);
  state.shadowX = state.bobber.x + 240;
  say('Bobber down… watch the shadow. Hook the instant it bites!');
  sfx.splash();
}

function hookFish() {
  const isBoss = state.totalCaught > 0 && state.totalCaught % 10 === 9 || state.quest.kind === 'boss' && rand() < 0.4;
  state.boss = isBoss; state.bossPhase = isBoss ? 3 : 0;
  const speciesIndex = isBoss ? 47 : speciesAtDock(state.dockIndex, rand(), state.upgradeKinds.rare || 0);
  const sp = SPECIES[speciesIndex];
  const kg = sp[5] * (0.7 + rand() * 0.9 + state.power * 0.25);
  state.fish = { speciesIndex, kg, x: 850, y: 372, angle: -0.55, size: 240 + sp[2] * 46 + Math.min(90, kg) };
  state.fishName = `${sp[0]} · ${kg.toFixed(1)} kg`;
  state.phase = 'fight'; state.tension = 0.45; state.stamina = 1; state.distance = 100;
  state.timers.surgeAt = 1.4 + rand(); state.timers.surge = 0;
  say(isBoss ? '👑 BOSS LEVIATHAN! Survive 3 surge phases!' : 'Hooked! HOLD to reel in the green zone, release on red!');
  if (isBoss) { sfx.boss(); showBanner('👑 BOSS LEVIATHAN!'); if (state.quest.kind === 'boss') advanceQuest(1); }
  sfx.hook();
}

function loseFish(reason) {
  state.phase = 'idle'; state.fish = null; state.boss = false; state.tension = 0.2; state.distance = 100;
  say(reason); sfx.snap();
}

function landCatch() {
  const sp = SPECIES[state.fish.speciesIndex];
  const coins = Math.round(marketPrice(state.fish.speciesIndex, state.day, state.upgradeKinds.price || 0) * (0.8 + state.fish.kg / sp[5] * 0.35));
  state.coins += coins; state.earnedToday += coins;
  state.caughtToday++; state.totalCaught++;
  state.speciesSeenSet.add(state.fish.speciesIndex);
  state.log.unshift({ speciesIndex: state.fish.speciesIndex, kg: state.fish.kg, coins });
  state.log = state.log.slice(0, 8);
  const you = state.rivals.find((r) => r.name === 'You');
  you.points += Math.round(coins / 9) + sp[2] * 4;
  state.rivals.forEach((r) => { if (r.name !== 'You') r.points += Math.round(rand() * 26); });
  if (state.quest.kind === 'catch') advanceQuest(1);
  if (state.quest.kind === 'earn') advanceQuest(coins);
  if (state.quest.kind === 'tier3' && sp[2] >= 3) advanceQuest(1);
  showBanner(`CAUGHT ${sp[0].toUpperCase()} +🪙${coins}`);
  sfx.catchFish(sp[2]); sfx.coin();
  state.phase = 'idle'; state.fish = null; state.boss = false; state.tension = 0.2; state.distance = 100; state.stamina = 1;
  DOCKS.forEach((d, i) => { if (state.coins >= d.unlock) state.unlocked[i] = true; });
  refreshDerived();
}

function press() {
  if (state.phase === 'idle') { state.phase = 'aim'; say('Release to cast — gold zone = rarer fish!'); }
  else if (state.phase === 'bite') hookFish();
  else if (state.phase === 'fight') state.holding = true;
}

function release() {
  if (state.phase === 'aim') startCast();
  state.holding = false;
}

function buyUpgrade() {
  const next = UPGRADES[state.upgradesOwned];
  if (!next) { say('Shop maxed — every upgrade owned!'); return false; }
  if (state.coins < next[1]) { say(`Need 🪙${next[1]} for ${next[0]} — sell more fish!`); return false; }
  state.coins -= next[1]; state.upgradesOwned++;
  state.upgradeKinds[next[2]] = (state.upgradeKinds[next[2]] || 0) + 1;
  say(`Bought ${next[0]}! (${state.upgradesOwned}/14 upgrades)`);
  sfx.coin(); refreshDerived(); return true;
}

function travel(dir) {
  const next = (state.dockIndex + dir + DOCKS.length) % DOCKS.length;
  if (!state.unlocked[next] && state.coins < DOCKS[next].unlock) {
    say(`🔒 ${DOCKS[next].name} needs 🪙${DOCKS[next].unlock} lifetime dock fees.`); return false;
  }
  state.unlocked[next] = true; state.dockIndex = next;
  state.phase = 'idle'; state.fish = null;
  say(`⛵ ${DOCKS[next].name} — ${DOCKS[next].mood}. New species in these waters!`);
  refreshDerived(); return true;
}

function updateFight(dt, t) {
  const tensionHelp = (state.upgradeKinds.tension || 0) * 0.06;
  const reelHelp = 1 + (state.upgradeKinds.reel || 0) * 0.16 + (state.upgradeKinds.boss || 0) * 0.1;
  state.timers.surgeAt -= dt;
  if (state.timers.surgeAt <= 0) {
    state.timers.surge = state.boss ? 0.95 : 0.7;
    state.timers.surgeAt = (state.boss ? 1.7 : 2.4) + rand() * 1.2;
    say(state.boss ? '⚠️ LEVIATHAN SURGE — release the reel!' : '⚠️ Fish surges — release before red!');
  }
  if (state.timers.surge > 0) state.timers.surge -= dt;
  const surging = state.timers.surge > 0;
  if (state.holding) {
    state.tension += dt * (surging ? 0.85 : 0.34) * (1 - tensionHelp);
    if (state.tension >= 0.38 && state.tension <= 0.82) {
      state.distance -= dt * 15 * reelHelp * (state.boss ? 0.55 : 1);
      state.stamina -= dt * 0.085 * reelHelp;
      if (rand() < 0.35) sfx.reel();
    } else if (state.tension < 0.38) state.distance -= dt * 5 * reelHelp;
  } else {
    state.tension -= dt * (surging ? 0.16 : 0.5);
    state.distance += dt * (surging ? 6.5 : 2.2);
    state.stamina += dt * 0.012;
  }
  state.tension = Math.max(0.04, state.tension);
  state.stamina = Math.max(0, Math.min(1, state.stamina));
  state.distance = Math.max(0, Math.min(112, state.distance));
  const f = state.fish, sp = SPECIES[f.speciesIndex];
  const near = 1 - state.distance / 100;
  f.x = 880 - near * 250 + Math.sin(t * 2.2) * 16;
  f.y = 386 - near * 44 + Math.sin(t * 3.1) * 15;
  f.angle = -0.58 + Math.sin(t * 2.7) * 0.13;
  f.size = 235 + sp[2] * 44 + Math.min(95, f.kg) + near * 46;
  if (state.tension >= 1) return loseFish('💥 Line snapped! Release during surges, reel in the green.');
  if (state.distance >= 112) return loseFish('The fish shook free at range. Keep pressure in the sweet zone!');
  if (state.distance <= 0 || state.stamina <= 0) {
    if (state.boss && state.bossPhase > 1) {
      state.bossPhase--; state.stamina = 1; state.distance = 62; state.tension = 0.5;
      showBanner(`LEVIATHAN PHASE ${4 - state.bossPhase}/3!`); sfx.boss(); return;
    }
    landCatch();
  }
}

function update(dt, t) {
  if (state.timers.banner > 0) { state.timers.banner -= dt; if (state.timers.banner <= 0) state.banner = ''; }
  state.timers.phase += dt;
  if (state.phase === 'idle' || state.phase === 'aim') {
    state.power += state.powerDir * dt * (state.phase === 'aim' ? 0.85 : 0.4);
    if (state.power > 1) { state.power = 1; state.powerDir = -1; }
    if (state.power < 0.08) { state.power = 0.08; state.powerDir = 1; }
  } else if (state.phase === 'cast') {
    const u = Math.min(1, state.timers.phase / 0.72);
    state.bobber.x = state.castFrom.x + (state.castTo.x - state.castFrom.x) * u;
    state.bobber.y = state.castFrom.y + (state.castTo.y - state.castFrom.y) * u - Math.sin(u * Math.PI) * 190;
    if (u >= 1) landBobber();
  } else if (state.phase === 'wait') {
    state.bobber.y = 444 + Math.sin(t * 3) * 4;
    state.shadowX += (state.bobber.x + 26 - state.shadowX) * dt * 0.55;
    if (state.timers.phase >= state.timers.biteAt) {
      state.phase = 'bite'; state.timers.phase = 0; sfx.bite();
      say('❗ BITE! SPACE / click NOW to hook!');
    }
  } else if (state.phase === 'bite') {
    state.bobber.y = 452 + Math.sin(t * 16) * 5;
    if (state.timers.phase > 1.15) { state.phase = 'idle'; say('Too slow — it stole the bait. Cast again!'); }
  } else if (state.phase === 'fight') updateFight(dt, t);
  else if (state.phase === 'demo' && state.fish) {
    state.fish.y = state.fish.baseY + Math.sin(t * 2.4) * 9;
    state.fish.angle = state.fish.baseAngle + Math.sin(t * 2.1) * 0.045;
  }
}

// Screenshot/demo presets: real game state, staged mid-fight at four docks.
function demoScene(n) {
  const presets = [
    { dock: 0, species: 47, kg: 164.2, size: 452, x: 738, y: 386, angle: -0.50, boss: true, coins: 2840, caught: 9, earned: 3915, seen: 21, tension: 0.68, stamina: 0.62, distance: 38, log: [7, 5, 4, 3, 1], quest: 5, questProgress: 1 },
    { dock: 1, species: 12, kg: 6.4, size: 408, x: 748, y: 388, angle: -0.48, boss: false, coins: 1180, caught: 7, earned: 1640, seen: 16, tension: 0.57, stamina: 0.74, distance: 46, log: [14, 12, 10, 9, 8], quest: 1, questProgress: 410 },
    { dock: 2, species: 23, kg: 61.8, size: 440, x: 740, y: 384, angle: -0.52, boss: false, coins: 2210, caught: 11, earned: 2980, seen: 27, tension: 0.74, stamina: 0.48, distance: 29, log: [22, 20, 19, 17, 16], quest: 2, questProgress: 0 },
    { dock: 4, species: 37, kg: 8.1, size: 420, x: 746, y: 386, angle: -0.50, boss: false, coins: 3960, caught: 13, earned: 4720, seen: 34, tension: 0.63, stamina: 0.57, distance: 34, log: [36, 35, 33, 32, 34], quest: 4, questProgress: 0 },
  ];
  const p = presets[n - 1]; if (!p) return;
  state.dockIndex = p.dock; state.boss = p.boss; state.coins = p.coins;
  state.caughtToday = p.caught; state.totalCaught = p.caught + 14; state.earnedToday = p.earned;
  state.tension = p.tension; state.stamina = p.stamina; state.distance = p.distance;
  state.upgradesOwned = 6; state.upgradeKinds = { cast: 2, tension: 1, bite: 1, reel: 1, rare: 1 };
  state.unlocked = DOCKS.map(() => true);
  state.speciesSeenSet = new Set(Array.from({ length: p.seen }, (_, i) => i));
  state.questIndex = p.quest; state.quest = QUESTS[p.quest]; state.questProgress = p.questProgress;
  state.log = p.log.map((i) => ({ speciesIndex: i, kg: SPECIES[i][5] * 1.18, coins: marketPrice(i, state.day, 0) }));
  state.rivals = [
    { name: 'You', points: 1392, colour: '#ffffff' }, { name: 'Mara the Net', points: 1318, colour: '#ff8a9e' },
    { name: 'Old Bimo', points: 1174, colour: '#ffd24d' }, { name: 'Sinta Squid', points: 1026, colour: '#7fe0a8' },
  ];
  state.fish = { speciesIndex: p.species, kg: p.kg, x: p.x, y: p.y, baseY: p.y, angle: p.angle, baseAngle: p.angle, size: p.size };
  state.fishName = `${SPECIES[p.species][0]} · ${p.kg.toFixed(1)} kg`;
  state.phase = 'demo'; state.message = '';
  refreshDerived();
  state.rivals.sort((a, b) => b.points - a.points);
}

const scene = Number(params.get('scene') || 0);
if (scene >= 1 && scene <= 4) demoScene(scene); else refreshDerived();

canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); press(); });
window.addEventListener('pointerup', release);
window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  if (e.code === 'Space') { e.preventDefault(); press(); }
  else if (e.code === 'KeyA' || e.code === 'ArrowLeft') travel(-1);
  else if (e.code === 'KeyD' || e.code === 'ArrowRight') travel(1);
  else if (e.code === 'KeyB') buyUpgrade();
  else if (e.code === 'KeyM') state.muted = toggleMute();
});
window.addEventListener('keyup', (e) => { if (e.code === 'Space') release(); });

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  update(dt, now / 1000);
  drawScene(ctx, state, now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Headless bot / playtest hooks (not used by the shipped UI).
window.__lantern = { state, press, release, buyUpgrade, travel, hookFish, landCatch, SPECIES, DOCKS, UPGRADES };
