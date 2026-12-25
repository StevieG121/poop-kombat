// ============================================================
// 🌲 WILDERNESS.JS — Realistic Painted 4-Biome Exploration Engine
// Uses our realistic painted wilderness artwork + real walking Beef!
// ============================================================

const WORLD = {
  w: 1920,
  h: 1280,
  midX: 960,
  midY: 640,
  obstacles: [],
  waters: [
    { x: 110, y: 800, w: 300, h: 130 },
    { x: 540, y: 800, w: 310, h: 130 },
  ],
  bridges: [
    { x: 405, y: 785, w: 140, h: 160 },
  ],
  muds: [
    { x: 260, y: 260, rx: 85, ry: 55 },
    { x: 640, y: 430, rx: 90, ry: 55 },
  ],
  ices: [
    { x: 1260, y: 860, rx: 165, ry: 105 },
    { x: 1600, y: 1040, rx: 145, ry: 90 },
  ],
  brambles: [
    { x: 1180, y: 250, r: 34 },
    { x: 1520, y: 430, r: 36 },
    { x: 1710, y: 240, r: 34 },
  ],
  predators: [
    { id: "wolf",      name: "Timber Wolf",     emoji: "🐺", art: "spr_wolf",      x: 260,  y: 220, homeX: 390,  homeY: 250, patrolRx: 185, patrolRy: 115, patrolSpeed: 0.46, chaseSpeed: 102, detectR: 195, leashR: 340, chasing: false, facingLeft: true, phase: 0.0 },
    { id: "lion",      name: "Savanna Lion",    emoji: "🦁", art: "spr_lion",      x: 1440, y: 290, homeX: 1410, homeY: 310, patrolRx: 215, patrolRy: 135, patrolSpeed: 0.50, chaseSpeed: 108, detectR: 205, leashR: 350, chasing: false, facingLeft: true, phase: 1.6 },
    { id: "crocodile", name: "Giant Crocodile", emoji: "🐊", art: "spr_crocodile", x: 470,  y: 1030,homeX: 470,  homeY: 1035,patrolRx: 225, patrolRy: 95,  patrolSpeed: 0.42, chaseSpeed: 96,  detectR: 190, leashR: 330, chasing: false, facingLeft: true, phase: 3.1 },
    { id: "polarbear", name: "Titan Polar Bear",emoji: "🐻‍❄️", art: "spr_polarbear", x: 1440, y: 940, homeX: 1430, homeY: 940, patrolRx: 215, patrolRy: 130, patrolSpeed: 0.45, chaseSpeed: 104, detectR: 205, leashR: 350, chasing: false, facingLeft: true, phase: 4.7 },
  ],
  poops: [],
  goldenPoop: null,
  pawprints: [],
  weather: Array.from({ length: 55 }, () => ({
    x: Math.random() * 920,
    y: Math.random() * 430,
    s: 1.5 + Math.random() * 2.5,
    vx: -10 + Math.random() * 20,
    vy: 22 + Math.random() * 38,
  })),
};

const POOP_NAMES = [
  "Steaming Forest Poop", "Dino Canyon Poop", "Murky Swamp Poop",
  "Frozen Tundra Poop", "Forbidden Mega Poop"
];

function buildWildernessObstacles() {
  WORLD.obstacles = [];
  // Scattered natural rocky/tree collision zones so Beef navigates trails through the painted biomes!
  const forestBlockers = [
    [150, 140], [490, 150], [790, 210], [140, 420], [770, 520], [340, 520],
  ];
  forestBlockers.forEach(([x, y]) => WORLD.obstacles.push({ kind: "pine", x, y, r: 34 }));

  const canyonBlockers = [
    [1100, 160], [1560, 170], [1790, 310], [1080, 440], [1680, 520],
  ];
  canyonBlockers.forEach(([x, y]) => WORLD.obstacles.push({ kind: "rock", x, y, r: 36 }));

  const swampBlockers = [[150, 700], [820, 710], [220, 1140], [780, 1140]];
  swampBlockers.forEach(([x, y]) => WORLD.obstacles.push({ kind: "swampTree", x, y, r: 32 }));

  const tundraBlockers = [[1080, 740], [1760, 760], [1120, 1120], [1780, 1140]];
  tundraBlockers.forEach(([x, y]) => WORLD.obstacles.push({ kind: "snowPine", x, y, r: 34 }));
}

function isPointBlocked(x, y, pad = 20) {
  if (x < 45 || x > WORLD.w - 45 || y < 45 || y > WORLD.h - 45) return true;
  for (const ob of WORLD.obstacles) {
    if (Math.hypot(x - ob.x, y - ob.y) < ob.r + pad) return true;
  }
  let onBridge = false;
  for (const br of WORLD.bridges) {
    if (x >= br.x && x <= br.x + br.w && y >= br.y && y <= br.y + br.h) { onBridge = true; break; }
  }
  if (!onBridge) {
    for (const wa of WORLD.waters) {
      if (x > wa.x - pad * 0.4 && x < wa.x + wa.w + pad * 0.4 && y > wa.y - pad * 0.4 && y < wa.y + wa.h + pad * 0.4) return true;
    }
  }
  return false;
}

function spawnWildernessPoops(playerX, playerY) {
  WORLD.poops = [];
  const spots = [
    { x: 240,  y: 190,  biome: "Dark Forest" },
    { x: 710,  y: 340,  biome: "Dark Forest" },
    { x: 1240, y: 190,  biome: "Red Canyon" },
    { x: 1710, y: 390,  biome: "Red Canyon" },
    { x: 1420, y: 520,  biome: "Red Canyon" },
    { x: 475,  y: 1090, biome: "Murky Swamp" },
    { x: 280,  y: 1060, biome: "Murky Swamp" },
    { x: 1260, y: 980,  biome: "Frozen Tundra" },
    { x: 1660, y: 1020, biome: "Frozen Tundra" },
    { x: 1520, y: 740,  biome: "Frozen Tundra" },
  ];
  const shuffled = spots
    .filter((s) => Math.hypot(s.x - playerX, s.y - playerY) > 260 && !isPointBlocked(s.x, s.y, 16))
    .sort(() => Math.random() - 0.5);

  shuffled.slice(0, 3).forEach((spot, i) => {
    // Offset the big blue minimap search circle randomly so the poop isn't always dead-center!
    const ang = Math.random() * Math.PI * 2;
    const offDist = 35 + Math.random() * 85;
    WORLD.poops.push({
      x: spot.x, y: spot.y, biome: spot.biome,
      zoneX: Math.max(90, Math.min(WORLD.w - 90, spot.x + Math.cos(ang) * offDist)),
      zoneY: Math.max(90, Math.min(WORLD.h - 90, spot.y + Math.sin(ang) * offDist)),
      name: POOP_NAMES[Math.floor(Math.random() * POOP_NAMES.length)],
      stink: 25 + i * 5,
    });
  });
}

// 🌟 SPAWN THE LEGENDARY GOLDEN POOP (Leads straight to FINAL BOSS LEXI!)
function spawnGoldenPoop(playerX, playerY) {
  const candidates = [
    { x: 960,  y: 640,  biome: "Center Crossroads" },
    { x: 740,  y: 360,  biome: "Dark Forest" },
    { x: 1320, y: 310,  biome: "Red Canyon" },
    { x: 475,  y: 1050, biome: "Murky Swamp" },
    { x: 1460, y: 920,  biome: "Frozen Tundra" },
  ].filter((s) => Math.hypot(s.x - playerX, s.y - playerY) > 220 && !isPointBlocked(s.x, s.y, 18));

  const spot = candidates[Math.floor(Math.random() * candidates.length)] || { x: 960, y: 640, biome: "Center Crossroads" };
  const ang = Math.random() * Math.PI * 2;
  const offDist = 25 + Math.random() * 65;
  WORLD.goldenPoop = {
    x: spot.x, y: spot.y, biome: spot.biome,
    zoneX: Math.max(95, Math.min(WORLD.w - 95, spot.x + Math.cos(ang) * offDist)),
    zoneY: Math.max(95, Math.min(WORLD.h - 95, spot.y + Math.sin(ang) * offDist)),
    name: "🌟 LEGENDARY GOLDEN POOP",
    stink: 100,
    isGolden: true,
  };
}

function resetPredatorsToHome() {
  for (const pr of WORLD.predators) {
    pr.chasing = false;
    pr.x = pr.homeX + Math.cos(pr.phase) * pr.patrolRx;
    pr.y = pr.homeY + Math.sin(pr.phase) * pr.patrolRy;
  }
}

function getBiomeName(x, y) {
  if (x < WORLD.midX && y < WORLD.midY) return "🌲 DARK PINE FOREST";
  if (x >= WORLD.midX && y < WORLD.midY) return "🏜️ RED ROCK CANYON";
  if (x < WORLD.midX && y >= WORLD.midY) return "🐊 MURKY SWAMP";
  return "🏔️ FROZEN TUNDRA";
}

function drawWildernessScene(ctx, canvas, player, time) {
  const w = canvas.width; const h = canvas.height;
  const camX = Math.max(0, Math.min(WORLD.w - w, player.x - w / 2));
  const camY = Math.max(0, Math.min(WORLD.h - h, player.y - h / 2));

  ctx.save();
  ctx.translate(-camX, -camY);

  // 1. REALISTIC PAINTED 4-BIOME WILDERNESS BACKDROPS!
  if (imgReady("map_forest")) ctx.drawImage(IMAGES.map_forest, 0, 0, WORLD.midX, WORLD.midY);
  else { ctx.fillStyle = "#1f4228"; ctx.fillRect(0, 0, WORLD.midX, WORLD.midY); }

  if (imgReady("map_canyon")) ctx.drawImage(IMAGES.map_canyon, WORLD.midX, 0, WORLD.midX, WORLD.midY);
  else { ctx.fillStyle = "#8f4e32"; ctx.fillRect(WORLD.midX, 0, WORLD.midX, WORLD.midY); }

  if (imgReady("map_swamp")) ctx.drawImage(IMAGES.map_swamp, 0, WORLD.midY, WORLD.midX, WORLD.midY);
  else { ctx.fillStyle = "#293822"; ctx.fillRect(0, WORLD.midY, WORLD.midX, WORLD.midY); }

  if (imgReady("map_tundra")) ctx.drawImage(IMAGES.map_tundra, WORLD.midX, WORLD.midY, WORLD.midX, WORLD.midY);
  else { ctx.fillStyle = "#c8e0f0"; ctx.fillRect(WORLD.midX, WORLD.midY, WORLD.midX, WORLD.midY); }

  // Soft natural biome seam blending (misty cross-blends between zones!)
  const seamV = ctx.createLinearGradient(WORLD.midX - 55, 0, WORLD.midX + 55, 0);
  seamV.addColorStop(0, "rgba(18,14,12,0)"); seamV.addColorStop(0.5, "rgba(18,14,12,0.52)"); seamV.addColorStop(1, "rgba(18,14,12,0)");
  ctx.fillStyle = seamV; ctx.fillRect(WORLD.midX - 55, 0, 110, WORLD.h);

  const seamH = ctx.createLinearGradient(0, WORLD.midY - 55, 0, WORLD.midY + 55);
  seamH.addColorStop(0, "rgba(18,14,12,0)"); seamH.addColorStop(0.5, "rgba(18,14,12,0.52)"); seamH.addColorStop(1, "rgba(18,14,12,0)");
  ctx.fillStyle = seamH; ctx.fillRect(0, WORLD.midY - 55, WORLD.w, 110);

  // Subtle interactive zone markers (Swamp Bridge, Mud, Slippery Ice!)
  for (const m of WORLD.muds) {
    const mg = ctx.createRadialGradient(m.x, m.y, 10, m.x, m.y, m.rx);
    mg.addColorStop(0, "rgba(62, 36, 18, 0.72)"); mg.addColorStop(1, "rgba(40, 22, 10, 0)");
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.ellipse(m.x, m.y, m.rx, m.ry, 0, 0, Math.PI * 2); ctx.fill();
  }

  for (const ic of WORLD.ices) {
    const ig = ctx.createRadialGradient(ic.x, ic.y, 15, ic.x, ic.y, ic.rx);
    ig.addColorStop(0, "rgba(210, 248, 255, 0.45)"); ig.addColorStop(1, "rgba(144, 224, 239, 0)");
    ctx.fillStyle = ig;
    ctx.beginPath(); ctx.ellipse(ic.x, ic.y, ic.rx, ic.ry, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Swamp deep water & weathered wooden crossing bridge
  for (const wa of WORLD.waters) {
    ctx.fillStyle = "rgba(12, 42, 30, 0.65)";
    ctx.beginPath(); ctx.roundRect(wa.x, wa.y, wa.w, wa.h, 28); ctx.fill();
    ctx.strokeStyle = "rgba(110, 185, 130, 0.35)"; ctx.lineWidth = 3; ctx.stroke();
  }
  for (const br of WORLD.bridges) {
    ctx.fillStyle = "rgba(0,0,0,0.42)"; ctx.fillRect(br.x + 5, br.y + 5, br.w, br.h);
    ctx.fillStyle = "#6e431e"; ctx.fillRect(br.x, br.y, br.w, br.h);
    ctx.strokeStyle = "#2b1606"; ctx.lineWidth = 3;
    for (let py = br.y + 12; py < br.y + br.h; py += 16) {
      ctx.beginPath(); ctx.moveTo(br.x, py); ctx.lineTo(br.x + br.w, py); ctx.stroke();
    }
    ctx.strokeRect(br.x, br.y, br.w, br.h);
  }

  // Fading pawprints behind Beef!
  for (let i = WORLD.pawprints.length - 1; i >= 0; i--) {
    const fp = WORLD.pawprints[i];
    fp.life -= 0.008;
    if (fp.life <= 0) { WORLD.pawprints.splice(i, 1); continue; }
    ctx.save(); ctx.globalAlpha = fp.life * 0.7; ctx.fillStyle = fp.color;
    ctx.beginPath(); ctx.arc(fp.x, fp.y, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(fp.x + 5, fp.y - 3, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(fp.x + 5, fp.y + 3, 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Canyon thorns
  for (const br of WORLD.brambles) {
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.beginPath(); ctx.ellipse(br.x + 4, br.y + 18, 22, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.font = "34px sans-serif"; ctx.textAlign = "center"; ctx.fillText("🌵", br.x, br.y + 12);
  }

  // Hidden Steaming Poop Piles — only revealed as Beef gets close inside the blue search zone!
  let nearestPoop = null; let nearestDist = Infinity;
  for (const poop of WORLD.poops) {
    const d = Math.hypot(poop.x - player.x, poop.y - player.y);
    if (d < nearestDist) { nearestDist = d; nearestPoop = poop; }

    if (d < 340) {
      // Fade in smoothly as Beef discovers the hidden poop!
      const vis = Math.min(1, (340 - d) / 140);
      ctx.save();
      ctx.globalAlpha = vis;
      const pulse = 26 + Math.sin(time * 5) * 6;
      ctx.fillStyle = "rgba(158, 240, 26, 0.22)";
      ctx.beginPath(); ctx.arc(poop.x, poop.y, pulse, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(158, 240, 26, 0.85)"; ctx.lineWidth = 3; ctx.stroke();
      ctx.font = "36px sans-serif"; ctx.textAlign = "center"; ctx.fillText("💩", poop.x, poop.y + 12);
      ctx.restore();
    } else if (d < 460) {
      // Faint green stink shimmer when nearby!
      ctx.save();
      ctx.globalAlpha = 0.28 * (1 - (d - 340) / 120);
      ctx.strokeStyle = "#9ef01a"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(poop.x, poop.y, 18 + Math.sin(time * 6) * 5, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }

  // 🌟 LEGENDARY GOLDEN POOP IN THE WILDERNESS (Unlocked after all 3 Wild Sets!)
  if (WORLD.goldenPoop) {
    const gp = WORLD.goldenPoop;
    const gd = Math.hypot(gp.x - player.x, gp.y - player.y);
    if (gd < nearestDist) { nearestDist = gd; nearestPoop = gp; }
    if (gd < 460) {
      const vis = Math.min(1, (460 - gd) / 150);
      ctx.save();
      ctx.globalAlpha = vis;
      const pulse = 36 + Math.sin(time * 6) * 8;
      const gg = ctx.createRadialGradient(gp.x, gp.y, 4, gp.x, gp.y, pulse + 16);
      gg.addColorStop(0, "rgba(255, 232, 120, 0.95)");
      gg.addColorStop(0.55, "rgba(245, 184, 46, 0.55)");
      gg.addColorStop(1, "rgba(245, 184, 46, 0)");
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.arc(gp.x, gp.y, pulse + 16, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#ffe394"; ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(gp.x, gp.y, pulse, 0, Math.PI * 2); ctx.stroke();

      // Golden tinted poop + floating crown!
      ctx.shadowColor = "#ffd447"; ctx.shadowBlur = 22;
      ctx.filter = "sepia(1) saturate(4.5) hue-rotate(8deg) brightness(1.35)";
      ctx.font = "44px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("💩", gp.x, gp.y + 14);
      ctx.filter = "none";
      ctx.font = "24px sans-serif";
      ctx.fillText("👑", gp.x, gp.y - 26 + Math.sin(time * 5) * 4);

      ctx.font = "900 13px Impact, sans-serif"; ctx.fillStyle = "#ffe394";
      ctx.fillText("🌟 GOLDEN POOP (FINAL BOSS LEXI!)", gp.x, gp.y + 42);
      ctx.restore();
    }
  }

  // 🐾 ROAMING WILD ANIMAL PREDATORS (Real painted sprites patrolling & chasing Beef!)
  for (const pr of WORLD.predators) {
    ctx.save();
    // Pulsing red alert / vision zone ring
    const ringR = pr.chasing ? 54 + Math.sin(time * 12) * 6 : 42 + Math.sin(time * 4) * 3;
    ctx.fillStyle = pr.chasing ? "rgba(230, 30, 53, 0.28)" : "rgba(230, 30, 53, 0.14)";
    ctx.beginPath(); ctx.ellipse(pr.x, pr.y + 12, ringR, ringR * 0.45, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = pr.chasing ? "#ff2a3c" : "rgba(255, 77, 109, 0.55)";
    ctx.lineWidth = pr.chasing ? 3 : 1.8;
    ctx.stroke();

    // Realistic Wild Beast Sprite (sprites natively face LEFT; flipX when chasing/moving RIGHT!)
    const bob = Math.abs(Math.sin(time * (pr.chasing ? 13 : 6) + pr.phase)) * (pr.chasing ? 9 : 4);
    const spriteH = pr.id === "polarbear" ? 96 : pr.id === "crocodile" ? 64 : 84;
    if (imgReady(pr.art)) {
      drawAnchoredSprite(ctx, pr.art, pr.x, pr.y + 24 - bob, spriteH, !pr.facingLeft, 1.0, 1.0, 0, 1.0, false);
    } else {
      ctx.font = "38px sans-serif"; ctx.textAlign = "center"; ctx.fillText(pr.emoji, pr.x, pr.y + 12);
    }

    // Flashing chase exclamation badge!
    if (pr.chasing) {
      ctx.font = "900 15px Impact, sans-serif"; ctx.textAlign = "center";
      ctx.fillStyle = "#ff2a3c"; ctx.strokeStyle = "#000"; ctx.lineWidth = 4;
      const alertTxt = `⚠️ ${pr.name.toUpperCase()} CHASING!!`;
      ctx.strokeText(alertTxt, pr.x, pr.y - spriteH + 14);
      ctx.fillText(alertTxt, pr.x, pr.y - spriteH + 14);
    }
    ctx.restore();
  }

  // Only show close-range sniff arrow once Beef is ALREADY searching inside the blue zone!
  if (nearestPoop && nearestDist < 230) {
    const ang = Math.atan2(nearestPoop.y - player.y, nearestPoop.x - player.x);
    ctx.save();
    ctx.translate(player.x + Math.cos(ang) * 52, player.y + Math.sin(ang) * 52);
    ctx.rotate(ang);
    ctx.fillStyle = "#9ef01a"; ctx.strokeStyle = "#102106"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(-8, -9); ctx.lineTo(-4, 0); ctx.lineTo(-8, 9); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // 🐶 REALISTIC FULL-BODY WALKING BEEF (Natural real dog, NO clothes!)
  const speed = Math.hypot(player.vx, player.vy);
  drawWildernessBeef(ctx, player.x, player.y, player.walkCycle, player.facingLeft ? -1 : 1, player.vy, speed > 10, player.inMud, player.onIce, time);

  ctx.restore(); // end camera

  // Biome-aware weather (Falling Snow in Tundra, Fireflies in Forest, Dust in Canyon!)
  const inTundra = player.x >= WORLD.midX && player.y >= WORLD.midY;
  const inForest = player.x < WORLD.midX && player.y < WORLD.midY;
  for (const pt of WORLD.weather) {
    pt.x += pt.vx * 0.016; pt.y += pt.vy * 0.016;
    if (pt.y > h) { pt.y = -5; pt.x = Math.random() * w; }
    if (pt.x < 0) pt.x = w; if (pt.x > w) pt.x = 0;
    ctx.fillStyle = inTundra ? "rgba(255,255,255,0.85)" : inForest ? "rgba(180,255,120,0.5)" : "rgba(255,215,150,0.3)";
    ctx.beginPath(); ctx.arc(pt.x, pt.y, inTundra ? pt.s : pt.s * 0.85, 0, Math.PI * 2); ctx.fill();
  }

  // Wilderness HUD + Live Minimap
  const biome = getBiomeName(player.x, player.y);
  const scentText = WORLD.goldenPoop
    ? "🌟 GOLDEN POOP SPAWNED!! FIND THE GOLD ZONE!"
    : (nearestDist < 170 ? "🔥 POOP RIGHT HERE!!" : nearestDist < 400 ? "🟠 SCENT: HOT!" : nearestDist < 720 ? "🟡 SCENT: WARM" : "❄️ SCENT: COLD");

  ctx.fillStyle = "rgba(10, 8, 14, 0.86)";
  ctx.strokeStyle = WORLD.goldenPoop ? "#ffd447" : "#f5b82e"; ctx.lineWidth = WORLD.goldenPoop ? 3 : 2;
  ctx.beginPath(); ctx.roundRect(12, 12, 370, 56, 8); ctx.fill(); ctx.stroke();
  ctx.font = "900 15px Impact, sans-serif"; ctx.fillStyle = "#f5b82e"; ctx.textAlign = "left";
  ctx.fillText(biome, 24, 34);
  ctx.font = "bold 13px Trebuchet MS, sans-serif"; ctx.fillStyle = WORLD.goldenPoop ? "#ffe394" : "#9ef01a";
  ctx.fillText(`👃 ${scentText}`, 24, 56);

  // Minimap (uses real painted biome thumbnails!)
  const mmW = 160; const mmH = 106; const mmX = w - mmW - 12; const mmY = 12;
  ctx.fillStyle = "rgba(10, 8, 14, 0.9)"; ctx.fillRect(mmX - 3, mmY - 3, mmW + 6, mmH + 6);
  if (imgReady("map_forest")) ctx.drawImage(IMAGES.map_forest, mmX, mmY, mmW / 2, mmH / 2);
  if (imgReady("map_canyon")) ctx.drawImage(IMAGES.map_canyon, mmX + mmW / 2, mmY, mmW / 2, mmH / 2);
  if (imgReady("map_swamp"))  ctx.drawImage(IMAGES.map_swamp,  mmX, mmY + mmH / 2, mmW / 2, mmH / 2);
  if (imgReady("map_tundra")) ctx.drawImage(IMAGES.map_tundra, mmX + mmW / 2, mmY + mmH / 2, mmW / 2, mmH / 2);
  ctx.strokeStyle = "#f5b82e"; ctx.lineWidth = 2; ctx.strokeRect(mmX, mmY, mmW, mmH);

  // 🔵 BIG BLUE SEARCH ZONES on the minimap (shows general poop area, NOT exact spot!)
  ctx.save();
  ctx.beginPath(); ctx.rect(mmX, mmY, mmW, mmH); ctx.clip();
  for (const poop of WORLD.poops) {
    const zx = mmX + ((poop.zoneX ?? poop.x) / WORLD.w) * mmW;
    const zy = mmY + ((poop.zoneY ?? poop.y) / WORLD.h) * mmH;
    const zoneR = 19 + Math.sin(time * 3.5) * 1.5;
    const bg = ctx.createRadialGradient(zx, zy, 2, zx, zy, zoneR);
    bg.addColorStop(0, "rgba(56, 182, 255, 0.58)");
    bg.addColorStop(0.7, "rgba(29, 128, 255, 0.36)");
    bg.addColorStop(1, "rgba(29, 128, 255, 0.08)");
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.arc(zx, zy, zoneR, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(110, 210, 255, 0.85)";
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  // 🌟 PULSING GOLDEN SEARCH ZONE on the minimap when the Golden Poop spawns!
  if (WORLD.goldenPoop) {
    const gp = WORLD.goldenPoop;
    const gzx = mmX + ((gp.zoneX ?? gp.x) / WORLD.w) * mmW;
    const gzy = mmY + ((gp.zoneY ?? gp.y) / WORLD.h) * mmH;
    const gR = 22 + Math.sin(time * 5.5) * 2.5;
    const gg = ctx.createRadialGradient(gzx, gzy, 2, gzx, gzy, gR);
    gg.addColorStop(0, "rgba(255, 232, 110, 0.88)");
    gg.addColorStop(0.65, "rgba(245, 184, 46, 0.5)");
    gg.addColorStop(1, "rgba(245, 184, 46, 0.1)");
    ctx.fillStyle = gg;
    ctx.beginPath(); ctx.arc(gzx, gzy, gR, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#fff3a6"; ctx.lineWidth = 2.2; ctx.stroke();
  }
  ctx.restore();
  // Roaming Wild Predators blips on minimap (pulsing orange-red dots!)
  for (const pr of WORLD.predators) {
    const px = mmX + (pr.x / WORLD.w) * mmW;
    const py = mmY + (pr.y / WORLD.h) * mmH;
    ctx.fillStyle = pr.chasing ? "#ff002b" : "#ff7b00";
    ctx.strokeStyle = "#000"; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(px, py, pr.chasing ? 4.2 : 3.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  // Beef dot on minimap
  ctx.fillStyle = "#ff2a3c";
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.arc(mmX + (player.x / WORLD.w) * mmW, mmY + (player.y / WORLD.h) * mmH, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
}
