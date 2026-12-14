// Canvas renderer: full-frame dock scene, giant diagonal fish, permanent HUD panels.
import { DOCKS, SPECIES } from './data.js';

const W = 1280, H = 720, WATERLINE = 438;
const FONT = 'Arial, Helvetica, sans-serif';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

function panel(c, x, y, w, h, title, accent) {
  c.save();
  c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 14; c.shadowOffsetY = 4;
  rr(c, x, y, w, h, 14); c.fillStyle = 'rgba(16,18,38,.88)'; c.fill();
  c.shadowBlur = 0; c.lineWidth = 2.5; c.strokeStyle = accent; c.stroke();
  rr(c, x, y, w, 34, 14); c.fillStyle = accent; c.fill();
  c.fillRect(x, y + 20, w, 14);
  c.fillStyle = '#191228'; c.font = `900 19px ${FONT}`; c.textAlign = 'left'; c.textBaseline = 'middle';
  c.fillText(title, x + 14, y + 18);
  c.restore();
}

function bar(c, x, y, w, h, frac, colour, label) {
  rr(c, x, y, w, h, h / 2); c.fillStyle = 'rgba(255,255,255,.16)'; c.fill();
  const fw = Math.max(h, Math.min(1, Math.max(0, frac)) * w);
  rr(c, x, y, fw, h, h / 2); c.fillStyle = colour; c.fill();
  if (label) { c.fillStyle = '#fff'; c.font = `800 14px ${FONT}`; c.textAlign = 'left'; c.fillText(label, x + 8, y + h / 2 + 1); }
}

function text(c, s, x, y, size, colour = '#fff', align = 'left', weight = 800) {
  c.fillStyle = colour; c.font = `${weight} ${size}px ${FONT}`; c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(s, x, y);
}

function drawSky(c, dock, t) {
  const g = c.createLinearGradient(0, 0, 0, WATERLINE);
  dock.sky.forEach((col, i) => g.addColorStop(i / (dock.sky.length - 1), col));
  c.fillStyle = g; c.fillRect(0, 0, W, WATERLINE);
  // stars / sparkles in upper sky
  c.fillStyle = 'rgba(255,255,255,.75)';
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % W, y = (i * 67) % 210;
    const tw = 0.5 + 0.5 * Math.sin(t * 2 + i);
    c.globalAlpha = 0.25 + 0.55 * tw; c.fillRect(x, y, 2.4, 2.4);
  }
  c.globalAlpha = 1;
  // aurora ribbons on the fjord dock
  if (dock.id === 'aurora') {
    for (let band = 0; band < 3; band++) {
      c.beginPath();
      for (let x = 0; x <= W; x += 32) {
        const y = 92 + band * 34 + Math.sin(x / 190 + t * 0.7 + band) * 26;
        x === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
      }
      c.lineWidth = 20 - band * 4; c.strokeStyle = `rgba(80,255,190,${0.20 - band * 0.045})`; c.stroke();
    }
  }
  // sun / moon with halo
  const sx = 648, sy = WATERLINE * dock.sunY + 40;
  const halo = c.createRadialGradient(sx, sy, 10, sx, sy, 190);
  halo.addColorStop(0, 'rgba(255,240,190,.85)'); halo.addColorStop(0.35, 'rgba(255,190,110,.38)'); halo.addColorStop(1, 'rgba(255,190,110,0)');
  c.fillStyle = halo; c.fillRect(sx - 200, sy - 200, 400, 400);
  c.beginPath(); c.arc(sx, sy, 62, 0, Math.PI * 2); c.fillStyle = dock.sun; c.fill();
  c.beginPath(); c.arc(sx, sy, 62, 0, Math.PI * 2); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.65)'; c.stroke();
  // clouds
  c.fillStyle = 'rgba(255,235,220,.34)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 260 + t * 9) % (W + 260)) - 130, cy = 96 + (i % 3) * 52;
    c.beginPath(); c.ellipse(cx, cy, 92, 17, 0, 0, Math.PI * 2); c.ellipse(cx + 52, cy + 7, 64, 13, 0, 0, Math.PI * 2); c.fill();
  }
  // layered hills / headlands
  for (let layer = 0; layer < 3; layer++) {
    c.beginPath(); c.moveTo(0, WATERLINE);
    for (let x = 0; x <= W; x += 40) {
      const y = WATERLINE - 44 - layer * 30 - Math.abs(Math.sin(x / (210 - layer * 40) + layer * 1.7)) * (92 - layer * 18);
      c.lineTo(x, y);
    }
    c.lineTo(W, WATERLINE); c.closePath();
    c.globalAlpha = 0.34 + layer * 0.24; c.fillStyle = dock.hill; c.fill(); c.globalAlpha = 1;
  }
  // distant boats with lantern sails
  for (let i = 0; i < 3; i++) {
    const bx = 470 + i * 265 + Math.sin(t * 0.8 + i * 2) * 7, by = WATERLINE - 16 - (i % 2) * 12;
    c.fillStyle = 'rgba(20,16,40,.88)';
    c.beginPath(); c.moveTo(bx - 42, by); c.lineTo(bx + 46, by); c.lineTo(bx + 30, by + 13); c.lineTo(bx - 28, by + 13); c.closePath(); c.fill();
    c.fillRect(bx - 2, by - 58, 4, 58);
    c.beginPath(); c.moveTo(bx + 3, by - 56); c.lineTo(bx + 3, by - 4); c.lineTo(bx + 40, by - 4); c.closePath();
    c.fillStyle = 'rgba(255,214,150,.92)'; c.fill();
    c.beginPath(); c.arc(bx - 26, by - 22, 6, 0, Math.PI * 2); c.fillStyle = dock.accent; c.fill();
  }
}

function drawSea(c, dock, t) {
  const g = c.createLinearGradient(0, WATERLINE, 0, H);
  dock.sea.forEach((col, i) => g.addColorStop(i / (dock.sea.length - 1), col));
  c.fillStyle = g; c.fillRect(0, WATERLINE, W, H - WATERLINE);
  // sun glitter path on the water
  for (let i = 0; i < 90; i++) {
    const y = WATERLINE + 8 + (i * 29) % (H - WATERLINE - 16);
    const spread = 26 + (y - WATERLINE) * 0.55;
    const x = 648 + Math.sin(i * 12.9898) * spread + Math.sin(t * 2.4 + i) * 9;
    c.globalAlpha = 0.18 + 0.5 * Math.abs(Math.sin(t * 3 + i * 1.3));
    c.fillStyle = dock.sun; c.fillRect(x, y, 16 + (i % 4) * 9, 3);
  }
  c.globalAlpha = 1;
  // wave strokes
  c.lineWidth = 2.4;
  for (let row = 0; row < 7; row++) {
    c.beginPath();
    const y0 = WATERLINE + 22 + row * 36;
    for (let x = 0; x <= W; x += 26) {
      const y = y0 + Math.sin(x / 74 + t * 2.1 + row * 1.4) * 4.5;
      x === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
    }
    c.strokeStyle = `rgba(255,255,255,${0.20 - row * 0.018})`; c.stroke();
  }
  // bright waterline
  c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(0, WATERLINE - 2, W, 4);
  c.fillStyle = dock.accent; c.globalAlpha = 0.55; c.fillRect(0, WATERLINE + 2, W, 3); c.globalAlpha = 1;
  // underwater silhouettes
  c.fillStyle = 'rgba(8,12,34,.42)';
  for (let i = 0; i < 5; i++) {
    const x = ((i * 331 + t * (16 + i * 4)) % (W + 220)) - 110;
    const y = 560 + (i % 3) * 44 + Math.sin(t * 2 + i) * 6;
    drawFishBody(c, x, y, 74 + i * 13, Math.sin(t * 3 + i) * 0.08, '#101a3e', '#101a3e', true);
  }
}

export function drawFishBody(c, x, y, len, angle, body, belly, silhouette = false, tier = 3) {
  c.save(); c.translate(x, y); c.rotate(angle);
  const hgt = len * 0.255;
  // tail fin
  c.beginPath();
  c.moveTo(-len * 0.42, 0); c.lineTo(-len * 0.63, -hgt * 1.15); c.lineTo(-len * 0.56, 0); c.lineTo(-len * 0.63, hgt * 1.15);
  c.closePath(); c.fillStyle = body; c.globalAlpha = silhouette ? 1 : 0.92; c.fill(); c.globalAlpha = 1;
  // dorsal + pectoral fins
  c.beginPath(); c.moveTo(-len * 0.12, -hgt * 0.42); c.quadraticCurveTo(len * 0.08, -hgt * 1.25, len * 0.30, -hgt * 0.40); c.closePath();
  c.fillStyle = body; c.fill();
  c.beginPath(); c.moveTo(len * 0.10, hgt * 0.30); c.quadraticCurveTo(-len * 0.02, hgt * 1.05, -len * 0.22, hgt * 0.42); c.closePath(); c.fill();
  // body
  const g = c.createLinearGradient(0, -hgt, 0, hgt);
  g.addColorStop(0, body); g.addColorStop(0.55, body); g.addColorStop(1, belly);
  c.beginPath();
  c.moveTo(-len * 0.48, 0);
  c.quadraticCurveTo(-len * 0.10, -hgt * 1.05, len * 0.34, -hgt * 0.52);
  c.quadraticCurveTo(len * 0.56, -hgt * 0.10, len * 0.56, 0);
  c.quadraticCurveTo(len * 0.56, hgt * 0.22, len * 0.32, hgt * 0.58);
  c.quadraticCurveTo(-len * 0.12, hgt * 1.02, -len * 0.48, 0);
  c.closePath(); c.fillStyle = g; c.fill();
  c.lineWidth = Math.max(2, len * 0.012); c.strokeStyle = 'rgba(20,14,40,.55)'; c.stroke();
  if (!silhouette) {
    // scale arcs
    c.strokeStyle = 'rgba(255,255,255,.38)'; c.lineWidth = Math.max(1.6, len * 0.008);
    for (let col = 0; col < 6; col++) for (let row = 0; row < 3; row++) {
      const sx = -len * 0.30 + col * len * 0.115, sy = -hgt * 0.42 + row * hgt * 0.42 + (col % 2) * 5;
      c.beginPath(); c.arc(sx, sy, len * 0.055, -0.9, 0.9); c.stroke();
    }
    // lateral stripe + tier spots
    c.beginPath(); c.moveTo(-len * 0.44, 0); c.quadraticCurveTo(0, -hgt * 0.16, len * 0.48, -hgt * 0.05);
    c.lineWidth = Math.max(3, len * 0.02); c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke();
    c.fillStyle = 'rgba(255,240,190,.9)';
    for (let i = 0; i < tier + 2; i++) { c.beginPath(); c.arc(-len * 0.28 + i * len * 0.13, hgt * 0.30, len * 0.022, 0, Math.PI * 2); c.fill(); }
    // gill curve, eye, open mouth
    c.beginPath(); c.arc(len * 0.30, 0, hgt * 0.62, -1.15, 1.15); c.lineWidth = Math.max(2.5, len * 0.014); c.strokeStyle = 'rgba(20,14,40,.6)'; c.stroke();
    c.beginPath(); c.arc(len * 0.40, -hgt * 0.24, len * 0.032, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill();
    c.beginPath(); c.arc(len * 0.412, -hgt * 0.24, len * 0.018, 0, Math.PI * 2); c.fillStyle = '#14102a'; c.fill();
    c.beginPath(); c.arc(len * 0.425, -hgt * 0.27, len * 0.010, 0, Math.PI * 2); c.fillStyle = '#fff'; c.fill();
    c.beginPath(); c.ellipse(len * 0.545, hgt * 0.10, len * 0.045, hgt * 0.24, 0.25, 0, Math.PI * 2);
    c.fillStyle = '#5e1830'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke();
  }
  c.restore();
}

function drawSplash(c, x, y, scale, t) {
  c.save(); c.translate(x, y);
  for (let ring = 0; ring < 3; ring++) {
    c.beginPath(); c.ellipse(0, 0, (46 + ring * 34) * scale, (11 + ring * 8) * scale, 0, 0, Math.PI * 2);
    c.lineWidth = 3.5 - ring * 0.7; c.strokeStyle = `rgba(255,255,255,${0.85 - ring * 0.22})`; c.stroke();
  }
  c.fillStyle = 'rgba(255,255,255,.95)';
  for (let i = 0; i < 34; i++) {
    const a = -Math.PI * (0.08 + 0.84 * ((i * 37) % 100) / 100);
    const dist = (30 + ((i * 53) % 95)) * scale * (0.85 + 0.25 * Math.sin(t * 9 + i));
    const dx = Math.cos(a) * dist * 1.25, dy = Math.sin(a) * dist * 0.82;
    c.beginPath(); c.arc(dx, dy, (2 + (i % 4)) * scale, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}

function drawDockAndAngler(c, dock, t, state) {
  // dock platform sweeping in from lower-left
  c.save();
  c.fillStyle = dock.dock;
  c.beginPath(); c.moveTo(0, 596); c.lineTo(468, 522); c.lineTo(492, 556); c.lineTo(0, 660); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    const x = 18 + i * 54, y = 590 - i * 8.4;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 16, y + 58); c.stroke();
  }
  c.fillStyle = 'rgba(255,210,150,.28)'; c.fillRect(0, 592, 470, 5);
  // posts into the water
  c.fillStyle = '#2c1c14';
  [[70, 606], [230, 578], [402, 548]].forEach(([x, y]) => c.fillRect(x, y, 17, 112));
  // crates, barrel, lantern pole + string lights
  c.fillStyle = '#6e4a2c'; c.fillRect(96, 548, 58, 46); c.fillRect(112, 512, 46, 38);
  c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 3; c.strokeRect(96, 548, 58, 46); c.strokeRect(112, 512, 46, 38);
  c.fillStyle = '#7e5636'; c.beginPath(); c.ellipse(196, 562, 24, 30, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#3a2a1c'; c.beginPath(); c.ellipse(196, 548, 24, 8, 0, 0, Math.PI * 2); c.stroke();
  c.fillStyle = '#241a30'; c.fillRect(292, 372, 8, 176);
  c.beginPath(); c.moveTo(70, 392); c.quadraticCurveTo(300, 452, 560, 386); c.lineWidth = 2.5; c.strokeStyle = 'rgba(20,16,40,.8)'; c.stroke();
  for (let i = 0; i <= 10; i++) {
    const u = i / 10, x = 70 + u * 490, y = 392 + Math.sin(u * Math.PI) * 34 - u * 6 + Math.sin(t * 2.6 + i) * 2.5;
    const glow = c.createRadialGradient(x, y, 1, x, y, 26);
    glow.addColorStop(0, 'rgba(255,220,150,.95)'); glow.addColorStop(1, 'rgba(255,180,80,0)');
    c.fillStyle = glow; c.fillRect(x - 27, y - 27, 54, 54);
    rr(c, x - 8, y - 11, 16, 22, 6); c.fillStyle = i % 2 ? '#ffb347' : '#ff7a6e'; c.fill();
    c.lineWidth = 2; c.strokeStyle = 'rgba(60,30,10,.8)'; c.stroke();
  }
  // angler silhouette with hat, jacket, bent rod
  const ax = 392, ay = 528, lean = state.phase === 'fight' ? 0.16 : 0.05;
  c.save(); c.translate(ax, ay); c.rotate(-lean);
  c.strokeStyle = '#1c1633'; c.lineCap = 'round';
  c.lineWidth = 15; c.beginPath(); c.moveTo(0, -58); c.lineTo(-16, 0); c.moveTo(0, -58); c.lineTo(24, -2); c.stroke(); // legs
  c.lineWidth = 21; c.beginPath(); c.moveTo(0, -58); c.lineTo(10, -118); c.stroke(); // torso
  c.strokeStyle = dock.accent; c.lineWidth = 9; c.beginPath(); c.moveTo(2, -96); c.lineTo(13, -96); c.stroke(); // sash
  c.strokeStyle = '#1c1633'; c.lineWidth = 12;
  c.beginPath(); c.moveTo(10, -112); c.lineTo(48, -92); c.moveTo(10, -112); c.lineTo(38, -78); c.stroke(); // arms to rod
  c.beginPath(); c.arc(14, -138, 17, 0, Math.PI * 2); c.fillStyle = '#f2c49b'; c.fill(); // head
  c.fillStyle = '#e8b45a'; c.beginPath(); c.ellipse(14, -150, 30, 8, -0.08, 0, Math.PI * 2); c.fill(); // hat brim
  rr(c, -4, -172, 36, 24, 8); c.fillStyle = '#d99a3a'; c.fill();
  c.restore();
  c.restore();
  return { handX: ax + 48, handY: ay - 92 };
}

function drawTopBar(c, dock, s) {
  c.fillStyle = 'rgba(13,15,34,.94)'; c.fillRect(0, 0, W, 56);
  c.fillStyle = dock.accent; c.fillRect(0, 56, W, 4);
  text(c, 'LANTERN COVE TYCOON', 18, 29, 27, '#ffe9a8');
  text(c, '48 species · 6 docks · 14 upgrades', 408, 29, 19, '#cfd8ff');
  const chips = [
    [`$ ${s.coins.toLocaleString()}`, '#ffd24d'],
    [`caught ${s.caughtToday}`, '#7fe0a8'],
    [`species ${s.speciesSeen}/48`, '#8ad8ff'],
    [`Day ${s.day} ${s.clock}`, '#ffb3c8'],
  ];
  let x = 708;
  chips.forEach(([label, col]) => {
    const w = label.length * 9.8 + 20;
    rr(c, x, 10, w, 36, 18); c.fillStyle = 'rgba(255,255,255,.10)'; c.fill();
    c.lineWidth = 1.6; c.strokeStyle = col; c.stroke();
    text(c, label, x + w / 2, 29, 16.5, col, 'center');
    x += w + 9;
  });
}

function drawQuestPanel(c, dock, s) {
  panel(c, 14, 72, 262, 212, 'QUEST + RIVAL LEAGUE', dock.accent);
  text(c, s.quest.text, 30, 126, 19, '#fff');
  bar(c, 30, 142, 230, 20, s.questProgress / s.quest.goal, '#7fe0a8', `${Math.min(s.questProgress, s.quest.goal)} / ${s.quest.goal}`);
  text(c, `Reward $${s.quest.reward}`, 30, 180, 17, '#ffd24d');
  c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(30, 198, 230, 2);
  s.rivals.forEach((r, i) => {
    const y = 218 + i * 17;
    text(c, `${i + 1}. ${r.name}`, 30, y, 16, r.colour);
    text(c, `${r.points} pts`, 260, y, 16, r.colour, 'right');
  });
}

function drawLogPanel(c, dock, s) {
  panel(c, 1004, 72, 262, 228, 'CATCH LOG', dock.accent);
  if (!s.log.length) text(c, 'No catch yet — cast!', 1020, 130, 18, '#cfd8ff');
  s.log.slice(0, 5).forEach((e, i) => {
    const y = 128 + i * 33;
    const sp = SPECIES[e.speciesIndex];
    drawFishBody(c, 1046, y, 52, -0.12, sp[3], sp[4], false, sp[2]);
    text(c, sp[0], 1084, y - 8, 16.5, '#fff');
    text(c, `${e.kg.toFixed(1)} kg · $${e.coins}`, 1084, y + 10, 15, '#ffd24d');
  });
  text(c, `Today's worth: $${s.earnedToday.toLocaleString()}`, 1020, 284, 17, '#7fe0a8');
}

function drawMarketPanel(c, dock, s) {
  panel(c, 14, 500, 262, 206, 'MARKET + SHOP', dock.accent);
  s.marketTop.forEach((m, i) => {
    const y = 556 + i * 27;
    text(c, m.name.length > 19 ? m.name.slice(0, 18) + '…' : m.name, 30, y, 16, '#fff');
    text(c, `$${m.price}`, 260, y, 16.5, m.trend >= 0 ? '#7fe0a8' : '#ff8a9e', 'right');
    text(c, m.trend >= 0 ? '▲' : '▼', 196, y, 14, m.trend >= 0 ? '#7fe0a8' : '#ff8a9e', 'right');
  });
  c.fillStyle = 'rgba(255,255,255,.18)'; c.fillRect(30, 640, 230, 2);
  text(c, `Upgrades owned ${s.upgradesOwned}/14`, 30, 658, 16, '#8ad8ff');
  if (s.nextUpgrade) text(c, `[B] ${s.nextUpgrade[0]} — $${s.nextUpgrade[1]}`, 30, 684, 16.5, '#ffd24d');
  else text(c, 'Shop maxed out!', 30, 684, 16.5, '#ffd24d');
}

function drawFightPanel(c, dock, s) {
  panel(c, 952, 500, 314, 206, s.boss ? 'BOSS LEVIATHAN FIGHT' : 'FIGHT — TENSION GAUGE', s.boss ? '#ffd24d' : dock.accent);
  const label = (s.phase === 'fight' || s.phase === 'demo') ? s.fishName : s.phase === 'bite' ? 'BITE! Hook it — SPACE!' : s.phase === 'wait' ? 'Waiting for a bite…' : 'Cast with SPACE / click';
  text(c, label, 968, 556, 19, '#fff');
  // tension gauge with green sweet zone + red danger
  const gx = 968, gy = 578, gw = 282, gh = 24;
  rr(c, gx, gy, gw, gh, 12); c.fillStyle = '#3a4a6e'; c.fill();
  c.fillStyle = '#2ecc71'; c.fillRect(gx + gw * 0.38, gy, gw * 0.34, gh);
  c.fillStyle = '#e84a4a'; c.fillRect(gx + gw * 0.82, gy, gw * 0.18, gh);
  const tx = gx + Math.min(1, s.tension) * gw;
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(tx, gy - 7); c.lineTo(tx - 8, gy - 19); c.lineTo(tx + 8, gy - 19); c.closePath(); c.fill();
  c.fillRect(tx - 2.5, gy - 4, 5, gh + 8);
  text(c, 'slack', gx, gy + gh + 14, 13, '#9fb4d8');
  text(c, 'SWEET ZONE — hold reel', gx + gw / 2, gy + gh + 14, 13, '#7fe0a8', 'center');
  text(c, 'SNAP!', gx + gw, gy + gh + 14, 13, '#ff8a9e', 'right');
  bar(c, gx, 648, gw, 19, s.stamina, '#ffb347', `fish stamina ${Math.round(s.stamina * 100)}%`);
  bar(c, gx, 676, gw, 19, 1 - s.distance / 100, '#8ad8ff', `reel-in ${Math.round(100 - s.distance)}%`);
}

function drawDockTabs(c, dock, s) {
  const x0 = 372, y = 676;
  DOCKS.forEach((d, i) => {
    const x = x0 + i * 92, active = i === s.dockIndex, locked = s.coins + s.earnedToday < d.unlock && !s.unlocked[i];
    rr(c, x, y, 86, 34, 10);
    c.fillStyle = active ? d.accent : 'rgba(16,18,38,.82)'; c.fill();
    c.lineWidth = 2; c.strokeStyle = d.accent; c.stroke();
    text(c, locked ? `$${d.unlock}` : d.name.split(' ')[0], x + 43, y + 18, 14.5, active ? '#191228' : '#fff', 'center');
  });
  text(c, `${dock.name} — ${dock.mood} · A/D to travel`, 640, 660, 16, 'rgba(255,255,255,.92)', 'center');
}

export function drawScene(c, s, t) {
  const dock = DOCKS[s.dockIndex];
  drawSky(c, dock, t);
  drawSea(c, dock, t);

  // approaching shadow / bobber while waiting
  if (s.phase === 'wait' || s.phase === 'bite') {
    drawFishBody(c, s.shadowX, WATERLINE + 34, 150, 0.05, 'rgba(10,16,44,.75)', 'rgba(10,16,44,.75)', true);
    drawSplash(c, s.bobber.x, WATERLINE + 4, s.phase === 'bite' ? 0.85 : 0.4, t);
    c.beginPath(); c.arc(s.bobber.x, s.bobber.y, 10, 0, Math.PI * 2); c.fillStyle = '#ff4a4a'; c.fill();
    c.beginPath(); c.arc(s.bobber.x, s.bobber.y - 4, 10, Math.PI, Math.PI * 2); c.fillStyle = '#fff'; c.fill();
    if (s.phase === 'bite') text(c, '❗ BITE!', s.bobber.x, WATERLINE - 64, 40, '#ffe14d', 'center', 900);
  }

  const hand = drawDockAndAngler(c, dock, t, s);

  // rod: bent under load, tip tracks the fish
  const fish = s.fish;
  const tipX = hand.x + 150, tipY = hand.y - 128 + (s.phase === 'fight' ? s.tension * 46 : 0);
  c.beginPath(); c.moveTo(hand.x - 26, hand.y + 16);
  c.quadraticCurveTo(hand.x + 74, hand.y - 92, tipX, tipY);
  c.lineWidth = 7; c.lineCap = 'round'; c.strokeStyle = '#6e4a2c'; c.stroke();
  c.lineWidth = 2.4; c.strokeStyle = dock.accent; c.stroke();
  c.beginPath(); c.arc(hand.x + 6, hand.y + 8, 13, 0, Math.PI * 2); c.fillStyle = '#c8ccd8'; c.fill();
  c.beginPath(); c.arc(hand.x + 6, hand.y + 8, 6, 0, Math.PI * 2); c.fillStyle = '#3a3f52'; c.fill();

  if (fish && (s.phase === 'fight' || s.phase === 'caught' || s.phase === 'demo')) {
    const sp = SPECIES[fish.speciesIndex];
    // diagonal line, sagging with slack, straight + glowing under tension
    const mouthX = fish.x + Math.cos(fish.angle) * fish.size * 0.54;
    const mouthY = fish.y + Math.sin(fish.angle) * fish.size * 0.54;
    const sag = (1 - s.tension) * 70;
    c.beginPath(); c.moveTo(tipX, tipY);
    c.quadraticCurveTo((tipX + mouthX) / 2, (tipY + mouthY) / 2 + sag, mouthX, mouthY);
    c.lineWidth = 3.2; c.strokeStyle = s.tension > 0.82 ? '#ff5a5a' : 'rgba(255,255,255,.95)'; c.stroke();
    c.lineWidth = 7; c.globalAlpha = 0.22; c.strokeStyle = dock.accent; c.stroke(); c.globalAlpha = 1;
    drawSplash(c, fish.x + fish.size * 0.10, WATERLINE + 6, fish.size / 330, t);
    drawFishBody(c, fish.x, fish.y, fish.size, fish.angle, sp[3], sp[4], false, sp[2]);
    // name plate over the fish
    const label = `${s.boss ? 'BOSS · ' : ''}${sp[0]} · ${fish.kg.toFixed(1)} kg · tier ${sp[2]}`;
    c.font = `900 21px ${FONT}`;
    const lw = c.measureText(label).width + 34;
    rr(c, fish.x - lw / 2, fish.y - fish.size * 0.34 - 52, lw, 38, 19);
    c.fillStyle = 'rgba(16,18,38,.9)'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = dock.accent; c.stroke();
    text(c, label, fish.x, fish.y - fish.size * 0.34 - 32, 21, '#ffe9a8', 'center', 900);
  } else if (s.phase === 'cast') {
    c.beginPath(); c.moveTo(tipX, tipY); c.quadraticCurveTo(s.bobber.x - 90, s.bobber.y - 90, s.bobber.x, s.bobber.y);
    c.lineWidth = 2.6; c.strokeStyle = 'rgba(255,255,255,.9)'; c.stroke();
    c.beginPath(); c.arc(s.bobber.x, s.bobber.y, 10, 0, Math.PI * 2); c.fillStyle = '#ff4a4a'; c.fill();
  } else if (s.phase === 'aim' || s.phase === 'idle') {
    // cast power arc + target ring on the water
    const tx = 620 + s.power * 360;
    c.setLineDash([8, 9]); c.beginPath(); c.moveTo(tipX, tipY);
    c.quadraticCurveTo((tipX + tx) / 2, 150, tx, WATERLINE + 6);
    c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke(); c.setLineDash([]);
    c.beginPath(); c.ellipse(tx, WATERLINE + 8, 52, 13, 0, 0, Math.PI * 2);
    c.lineWidth = 3.5; c.strokeStyle = '#ffe14d'; c.stroke();
    bar(c, 500, 118, 300, 26, s.power, s.power > 0.85 ? '#ff8a4d' : '#7fe0a8', `CAST POWER ${Math.round(s.power * 100)}%`);
  }

  drawTopBar(c, dock, s);
  drawQuestPanel(c, dock, s);
  drawLogPanel(c, dock, s);
  drawMarketPanel(c, dock, s);
  drawFightPanel(c, dock, s);
  drawDockTabs(c, dock, s);

  if (s.banner) {
    c.font = `900 44px ${FONT}`;
    const bw = c.measureText(s.banner).width + 64;
    rr(c, 640 - bw / 2, 96, bw, 64, 20);
    c.fillStyle = 'rgba(16,18,38,.92)'; c.fill(); c.lineWidth = 3.5; c.strokeStyle = '#ffd24d'; c.stroke();
    text(c, s.banner, 640, 129, 44, '#ffe14d', 'center', 900);
  } else if (s.message) {
    text(c, s.message, 640, 128, 24, 'rgba(255,255,255,.96)', 'center', 900);
  }
  if (s.muted) text(c, '🔇 muted (M)', 640, 640, 16, '#cfd8ff', 'center');
}
