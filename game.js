// ============================================================
// ⚔️ GAME.JS — Core 60 FPS Loop, Combat Choreography & Tag-Team
// ============================================================

// 🎄 EASY CHRISTMAS TOGGLE: Set to false the day after Christmas to remove the "Merry Christmas Mom!" pop-up!
const SHOW_CHRISTMAS_MOM_POPUP = true;

let activeTab = "poop";
function switchTab(tab) {
  activeTab = tab;
  document.getElementById("viewPoop").classList.toggle("active", tab === "poop");
  document.getElementById("viewSound").classList.toggle("active", tab === "sound");
  document.getElementById("tabPoop").classList.toggle("active", tab === "poop");
  document.getElementById("tabSound").classList.toggle("active", tab === "sound");
}

const canvas = document.getElementById("gameCanvas");
const ctx2d = canvas.getContext("2d");

const keysHeld = { up: false, down: false, left: false, right: false };
function setTouchDir(dir, state) { keysHeld[dir] = state; }

const game = {
  squadUnlocked: false,
  state: "explore", // explore | squad_select | vs_splash | boss_player | boss_anim | boss_end
  time: 0,
  stateTimer: 0,
  shake: 0,
  particles: [],
  projectiles: [],
  shockwaves: [],
  embers: Array.from({ length: 30 }, () => ({
    x: Math.random() * 920, y: Math.random() * 430, vy: 18 + Math.random() * 35, r: 1.5 + Math.random() * 2.5,
  })),
  player: {
    x: 520, y: 340, vx: 0, vy: 0,
    facingLeft: false, walkCycle: 0, stepAccum: 0,
    stunTimer: 0, onIce: false, inMud: false,
  },
  nextFamilyIdx: 0,
  nextWildIdx: 0,
  activeWildSet: 1,
  winsPerFamily: { ella: 0, unclet: 0, stacy: 0, papa: 0, stephen: 0, grandma: 0, ben: 0 },
  winsPerWild: {
    hyena: 0, wolf: 0, lion: 0, polarbear: 0,
    crocodile: 0, gorilla: 0, rhino: 0, elephant: 0,
    shark: 0, cobra: 0, komodo: 0, trex: 0,
  },
  totalBossWins: 0,
  lexiWins: 0,
  poopsEaten: 0,
  stink: 0,
  coins: 0,
  hpUpgrades: 0,
  ownedItems: {},
  ownedStarterItems: {},
  ownedOutfits: {},
  equippedOutfits: {},
  predatorGraceTimer: 0,
  shopOpen: false,
  bossModalOpen: false,
  ambushModalOpen: false,
  pendingAmbushPred: null,
  congratsModalOpen: false,
  christmasModalOpen: false,
  logs: [],
  activePoop: null,
  battle: {
    isWild: false,
    enemy: FAMILY_BOSSES[0],
    round: 1,
    turnCount: 0,
    activeFighterIdx: 0,
    squadHp: {},
    heroDisplayHp: 140,
    enemyHp: 75,
    enemyMaxHp: 75,
    enemyDisplayHp: 75,
    enemyWeakened: false,
    enemyPoopHat: false,
    heroQuote: "",
    enemyQuote: "",
    // Full-body skeletal pose & choreography states!
    heroPose: { name: "idle", t: 0, dur: 0.7 },
    enemyPose: { name: "idle", t: 0, dur: 0.7 },
    heroDash: 0,
    enemyDash: 0,
    heroFlash: 0,
    enemyFlash: 0,
    tagFlash: 0,
    comboUsed: {},
    comboAnimTimer: 0,
    comboBannerText: "",
    // 💪🗡️ Ben's Swole / Normal Mode Toggle & 6 Shop Item Ultimate Animations!
    benBuffMode: true,
    itemAnim: { active: false, type: "", t: 0, dur: 1.0, hitDone: false, phase2Done: false, dmg: 0 },
    enemySquish: 0,
    // Special animations
    heroFlyActive: false, heroFlyTimer: 0, heroFlyX: 0, heroFlyY: 0, heroSpin: 0,
    enemyFlyActive: false, enemyFlyTimer: 0, enemyFlyX: 0, enemyFlyY: 0, enemySpin: 0,
    poopDropActive: false, poopDropT: 0, poopDropped: false, poopDropDmg: 0,
    result: null,
    pendingEnemyTurn: false,
  },
};

function isBattleState() { return game.state !== "explore"; }
function getActiveFighter() { return SQUAD_ROSTER[game.battle.activeFighterIdx]; }
function getFighterMaxHp(fighter, isWild = game.battle.isWild, round = game.battle.round) {
  const base = isWild ? fighter.maxHp : (round >= 2 ? 140 : 120);
  return base + (game.hpUpgrades || 0) * HEALTH_BAR_UPGRADE.hpPerLevel;
}
function getR2DoneCount() { return FAMILY_BOSSES.filter((b) => (game.winsPerFamily[b.id] || 0) >= 2).length; }
function getWildBeatenCount() { return WILD_ANIMALS.filter((a) => (game.winsPerWild[a.id] || 0) >= 1).length; }
function getWildSetBeatenCount(setNum) {
  return WILD_ANIMALS.filter((a) => a.set === setNum && (game.winsPerWild[a.id] || 0) >= 1).length;
}

function triggerHeroPose(name, dur = 0.75) {
  game.battle.heroPose = { name, t: 0, dur };
}
function triggerEnemyPose(name, dur = 0.75) {
  game.battle.enemyPose = { name, t: 0, dur };
}

function addLog(text) {
  game.logs.unshift(text);
  game.logs = game.logs.slice(0, 5);
  document.getElementById("poopLog").innerHTML =
    game.logs.map((t) => `<span class="log-pill">${t}</span>`).join("");
}

function addParticles(x, y, emoji, count) {
  for (let i = 0; i < count; i++) {
    game.particles.push({ x, y, vx: (Math.random() - 0.5) * 240, vy: -90 - Math.random() * 170, emoji, life: 1.0 });
  }
}

function spawnFloaters(emoji, count = 6) {
  for (let i = 0; i < count; i++) {
    const el = document.createElement("div"); el.className = "floater"; el.textContent = emoji;
    el.style.left = (20 + Math.random() * 60) + "vw"; el.style.top = (35 + Math.random() * 30) + "vh";
    document.body.appendChild(el); setTimeout(() => el.remove(), 1000);
  }
}

function launchProjectile(fromX, fromY, toX, toY, emoji, speed, onHit) {
  game.projectiles.push({ x: fromX, y: fromY, startX: fromX, startY: fromY, toX, toY, t: 0, speed: speed || 2.6, emoji, onHit });
}

function saveGameProgress() {
  try {
    localStorage.setItem("poopKombatSave", JSON.stringify({
      squadUnlocked: game.squadUnlocked,
      nextFamilyIdx: game.nextFamilyIdx,
      nextWildIdx: game.nextWildIdx,
      winsPerFamily: game.winsPerFamily,
      winsPerWild: game.winsPerWild,
      totalBossWins: game.totalBossWins,
      lexiWins: game.lexiWins,
      poopsEaten: game.poopsEaten,
      stink: game.stink,
      coins: game.coins,
      hpUpgrades: game.hpUpgrades,
      ownedItems: game.ownedItems,
      ownedStarterItems: game.ownedStarterItems,
      ownedOutfits: game.ownedOutfits,
      equippedOutfits: game.equippedOutfits,
    }));
  } catch (e) {}
}

function loadGameProgress() {
  try {
    const raw = localStorage.getItem("poopKombatSave");
    if (!raw) return;
    const d = JSON.parse(raw);
    if (typeof d.squadUnlocked === "boolean") game.squadUnlocked = d.squadUnlocked;
    if (typeof d.nextFamilyIdx === "number") game.nextFamilyIdx = d.nextFamilyIdx;
    if (typeof d.nextWildIdx === "number") {
      game.nextWildIdx = Math.max(0, Math.min(WILD_ANIMALS.length - 1, d.nextWildIdx));
      game.activeWildSet = WILD_ANIMALS[game.nextWildIdx].set || 1;
    }
    if (d.winsPerFamily) Object.assign(game.winsPerFamily, d.winsPerFamily);
    if (d.winsPerWild) Object.assign(game.winsPerWild, d.winsPerWild);
    if (typeof d.totalBossWins === "number") game.totalBossWins = d.totalBossWins;
    if (typeof d.lexiWins === "number") game.lexiWins = d.lexiWins;
    if (typeof d.poopsEaten === "number") game.poopsEaten = d.poopsEaten;
    if (typeof d.stink === "number") game.stink = d.stink;
    if (typeof d.coins === "number") game.coins = d.coins;
    if (typeof d.hpUpgrades === "number") game.hpUpgrades = Math.max(0, Math.min(HEALTH_BAR_UPGRADE.maxLevel, d.hpUpgrades));
    if (d.ownedItems) game.ownedItems = d.ownedItems;
    if (d.ownedStarterItems) game.ownedStarterItems = d.ownedStarterItems;
    if (d.ownedOutfits) game.ownedOutfits = d.ownedOutfits;
    if (d.equippedOutfits) game.equippedOutfits = d.equippedOutfits;
  } catch (e) {}
}

// ============================================================
// 🐱 WHISKERS THE CAT'S KOMBAT SHOP
// ============================================================
function openCatShop() {
  if (isBattleState()) {
    document.getElementById("statusBanner").textContent = "🐱 Whiskers says: Finish your battle first, then come shop!";
    playErrorBuzz();
    return;
  }
  game.shopOpen = true;
  playMeow();
  document.getElementById("catShopQuote").textContent =
    '"Meow... welcome, Beef! Defeat stronger bosses for bigger coin drops & buy legendary items!"';
  renderCatShop();
  document.getElementById("shopModal").classList.remove("hidden");
}

function closeCatShop() {
  game.shopOpen = false;
  document.getElementById("shopModal").classList.add("hidden");
}

// ============================================================
// ⚡ BOSS SELECT — SKIP DIRECTLY TO ANY BOSS (FAMILY, WILD, OR LEXI!)
// ============================================================
function openBossSelectModal() {
  if (game.shopOpen) closeCatShop();
  game.bossModalOpen = true;
  renderBossSelectModal();
  document.getElementById("bossSelectModal").classList.remove("hidden");
}

function closeBossSelectModal() {
  game.bossModalOpen = false;
  document.getElementById("bossSelectModal").classList.add("hidden");
}

function renderBossSelectModal() {
  const wrap = document.getElementById("bossSelectContent");
  wrap.innerHTML = "";

  // 👑 GRAND FINAL BOSS SHOWCASE: QUEEN LEXI!
  const lexiHtml = `
    <div class="boss-section-title">👑 GRAND FINAL BOSS — GOLDEN POOP SHOWDOWN (ALL 6 SQUAD MEMBERS!)</div>
    <div class="lexi-featured-card">
      <div class="lexi-featured-info">
        <img src="${ART_PATHS.lexi}" alt="Final Boss Lexi" />
        <div>
          <h3>👑 QUEEN LEXI THE DOG ${game.lexiWins > 0 ? `(✅ BEATEN x${game.lexiWins})` : ""}</h3>
          <p><strong>${FINAL_BOSS_LEXI.hp} HP • 💰 ${FINAL_BOSS_LEXI.coins} COINS</strong> — Signature Move: <strong>💥 MEGA BUTT CHECK!!</strong> All 6 family squad fighters can tag-switch &amp; unleash shop ultimates!</p>
        </div>
      </div>
      <div class="lexi-warp-actions">
        <button class="lexi-fight-btn" onclick="warpToFinalBossLexi()">⚡ FIGHT LEXI RIGHT NOW!</button>
        <button class="golden-spawn-btn" onclick="spawnGoldenPoopNow()">🌟 SPAWN GOLDEN POOP ON MAP</button>
      </div>
    </div>
  `;

  // 🏠 FAMILY BOSSES — ROUND 1
  let r1Cards = "";
  FAMILY_BOSSES.forEach((b, idx) => {
    r1Cards += `
      <button class="warp-card" onclick="warpToFamilyBoss(${idx}, 1)">
        <img src="${ART_PATHS[b.art]}" alt="${b.name}" />
        <div><strong>${b.title}</strong><span>R1 • ${b.hp} HP • 💰${b.coins}</span></div>
      </button>
    `;
  });

  // 🔥 FAMILY BOSSES — ROUND 2 REMATCHES
  let r2Cards = "";
  FAMILY_BOSSES.forEach((b, idx) => {
    r2Cards += `
      <button class="warp-card" onclick="warpToFamilyBoss(${idx}, 2)">
        <img src="${ART_PATHS[b.r2Art]}" alt="${b.r2Title}" />
        <div><strong>${b.r2Title}</strong><span>R2 • ${b.r2Hp} HP • 💰${b.r2Coins}</span></div>
      </button>
    `;
  });

  // 🦁 WILD ANIMAL BOSSES — SETS 1, 2 & 3
  let wildSections = "";
  WILD_SETS.forEach((ws) => {
    let cards = "";
    WILD_ANIMALS.forEach((a, idx) => {
      if (a.set !== ws.set) return;
      const beaten = (game.winsPerWild[a.id] || 0) > 0;
      cards += `
        <button class="warp-card" onclick="warpToWildBoss(${idx})">
          <img src="${ART_PATHS[a.art]}" alt="${a.title}" />
          <div><strong>${a.emoji} ${a.title}</strong><span>${a.hp} HP • 💰${a.coins}${beaten ? " • ✅" : ""}</span></div>
        </button>
      `;
    });
    wildSections += `<div class="boss-section-title">${ws.label}</div><div class="boss-warp-grid">${cards}</div>`;
  });

  wrap.innerHTML =
    lexiHtml +
    `<div class="boss-section-title">🏠 FAMILY TOURNAMENT — ROUND 1</div><div class="boss-warp-grid">${r1Cards}</div>` +
    `<div class="boss-section-title">🔥 FAMILY TOURNAMENT — ROUND 2 REMATCHES (SIGNATURE MOVES!)</div><div class="boss-warp-grid">${r2Cards}</div>` +
    wildSections;
}

function warpToFamilyBoss(idx, forcedRound) {
  closeBossSelectModal();
  game.squadUnlocked = false;
  game.nextFamilyIdx = idx;
  game.activePoop = { name: "Boss Select Warp Poop", stink: 25 };
  launchBattleWithFighter(0, { forcedMode: "family", forcedEnemy: FAMILY_BOSSES[idx], forcedRound });
}

function warpToWildBoss(idx) {
  closeBossSelectModal();
  game.squadUnlocked = true;
  game.nextWildIdx = idx;
  game.activeWildSet = WILD_ANIMALS[idx].set || 1;
  game.activePoop = { name: "Boss Select Warp Poop", stink: 30 };
  openSquadSelectForEnemy(WILD_ANIMALS[idx], false);
}

function warpToFinalBossLexi() {
  closeBossSelectModal();
  game.squadUnlocked = true;
  game.activePoop = { name: "🌟 LEGENDARY GOLDEN POOP", stink: 100, isGolden: true };
  playGoldenPoopSound();
  openSquadSelectForEnemy(FINAL_BOSS_LEXI, true);
}

function spawnGoldenPoopNow() {
  closeBossSelectModal();
  if (isBattleState()) {
    game.state = "explore";
  }
  game.squadUnlocked = true;
  spawnGoldenPoop(game.player.x, game.player.y);
  playGoldenPoopSound();
  spawnFloaters("🌟", 12);
  document.getElementById("statusBanner").textContent =
    "🌟 THE GOLDEN POOP HAS SPAWNED!! Check the PULSING GOLD ZONE on the minimap & walk Beef there to battle FINAL BOSS LEXI!!";
  addLog("🌟 Golden Poop spawned in the wilderness!");
  updateAllUI();
}

function buyShopItem(itemId) {
  const item = SHOP_ITEMS.find((i) => i.id === itemId);
  if (!item || game.ownedItems[item.id]) return;

  if (game.coins < item.price) {
    playErrorBuzz();
    document.getElementById("catShopQuote").textContent =
      `"Hisss! You need ${item.price - game.coins} more coins for ${item.name}! Go beat more bosses!"`;
    return;
  }

  game.coins -= item.price;
  game.ownedItems[item.id] = true;
  saveGameProgress();
  playShopBuySound();
  spawnFloaters("💰", 8);
  spawnFloaters("✨", 6);
  document.getElementById("catShopQuote").textContent =
    `"Purrr-fect choice! ${item.ownerName} now owns ${item.name}!"`;
  addLog(`🐱 Bought ${item.name} for ${item.ownerName}!`);
  renderCatShop();
  updateAllUI();
}

function buyHealthBarUpgrade() {
  const lvl = game.hpUpgrades || 0;
  if (lvl >= HEALTH_BAR_UPGRADE.maxLevel) return;
  const price = HEALTH_BAR_UPGRADE.prices[lvl];
  if (game.coins < price) {
    playErrorBuzz();
    document.getElementById("catShopQuote").textContent =
      `"Hisss! You need ${price - game.coins} more coins to lengthen your Health Bar to Level ${lvl + 1}!"`;
    return;
  }

  game.coins -= price;
  game.hpUpgrades = lvl + 1;
  saveGameProgress();
  playShopBuySound();
  spawnFloaters("❤️", 10);
  spawnFloaters("✨", 6);
  const totalBonus = game.hpUpgrades * HEALTH_BAR_UPGRADE.hpPerLevel;
  document.getElementById("catShopQuote").textContent =
    `"Purrr-fect!! Health Bar upgraded to LV ${game.hpUpgrades}/${HEALTH_BAR_UPGRADE.maxLevel} (+${totalBonus} MAX HP for Beef & the entire Squad)!!"`;
  addLog(`❤️ Bought Longer Health Bar LV ${game.hpUpgrades} (+${totalBonus} Max HP)!`);
  renderCatShop();
  updateAllUI();
}

function buyStarterItem(itemId) {
  const item = STARTER_SHOP_ITEMS.find((i) => i.id === itemId);
  if (!item || game.ownedStarterItems[item.id]) return;

  if (game.coins < item.price) {
    playErrorBuzz();
    document.getElementById("catShopQuote").textContent =
      `"Hisss! You need ${item.price - game.coins} more coins for ${item.name}!"`;
    return;
  }

  game.coins -= item.price;
  game.ownedStarterItems[item.id] = true;
  saveGameProgress();
  playShopBuySound();
  spawnFloaters(item.emoji, 8);
  document.getElementById("catShopQuote").textContent =
    `"Nice starter pickup! ${item.ownerName} unlocked ${item.moveName} (Key Z) in battle!"`;
  addLog(`🎒 Bought Starter Gear: ${item.name} for ${item.ownerName}!`);
  renderCatShop();
  updateAllUI();
}

function buyShopOutfit(outfitId) {
  const outfit = SHOP_OUTFITS.find((o) => o.id === outfitId);
  if (!outfit || game.ownedOutfits[outfit.id]) return;

  if (game.coins < outfit.price) {
    playErrorBuzz();
    document.getElementById("catShopQuote").textContent =
      `"Hisss! You need ${outfit.price - game.coins} more coins for ${outfit.name}! Go defeat more bosses!"`;
    return;
  }

  game.coins -= outfit.price;
  game.ownedOutfits[outfit.id] = true;
  game.equippedOutfits[outfit.ownerId] = true;
  saveGameProgress();
  playShopBuySound();
  spawnFloaters("🥋", 8);
  spawnFloaters("✨", 8);
  document.getElementById("catShopQuote").textContent =
    `"Meow-velous!! ${outfit.name} is now OWNED & EQUIPPED! You can toggle it on/off anytime!"`;
  addLog(`🥋 Bought & equipped ${outfit.name}!`);
  renderCatShop();
  updateAllUI();
}

function toggleEquipOutfit(ownerId, outfitName) {
  game.equippedOutfits[ownerId] = !game.equippedOutfits[ownerId];
  saveGameProgress();
  playTagSwitchSound();
  document.getElementById("catShopQuote").textContent = game.equippedOutfits[ownerId]
    ? `"Purrr! ${outfitName} is now EQUIPPED!"`
    : `"Switched back to classic outfit! Re-equip ${outfitName} anytime!"`;
  renderCatShop();
}

function renderCatShop() {
  document.getElementById("shopWalletCoins").textContent = `💰 ${game.coins}`;
  const grid = document.getElementById("shopGrid");
  grid.innerHTML = "";

  // ❤️ LONGER HEALTH BAR UPGRADE CARD (Featured at top of Whiskers' Shop!)
  const hpLvl = game.hpUpgrades || 0;
  const hpMaxed = hpLvl >= HEALTH_BAR_UPGRADE.maxLevel;
  const hpPrice = hpMaxed ? 0 : HEALTH_BAR_UPGRADE.prices[hpLvl];
  const hpTotalBonus = hpLvl * HEALTH_BAR_UPGRADE.hpPerLevel;
  const hpBarPct = Math.round(((1 + hpLvl) / (1 + HEALTH_BAR_UPGRADE.maxLevel)) * 100);
  const hpCard = document.createElement("div");
  hpCard.className = "shop-card hp-upgrade-card" + (hpMaxed ? " owned" : "");
  hpCard.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;">
      <div style="flex:1;min-width:240px;">
        <span class="shop-owner-tag" style="background:#14532d;border-color:#2ee66b;">❤️ SQUAD-WIDE HEALTH UPGRADE • LEVEL ${hpLvl} / ${HEALTH_BAR_UPGRADE.maxLevel}</span>
        <h3>❤️ LONGER HEALTH BAR (+${HEALTH_BAR_UPGRADE.hpPerLevel} MAX HP PER LEVEL)</h3>
        <p class="shop-desc" style="margin-top:4px;">Physically lengthens your Mortal Kombat Health Bar in battle &amp; boosts Max HP for <strong>Beef AND every Squad fighter</strong>! Current Bonus: <strong style="color:#52ff88;">+${hpTotalBonus} MAX HP</strong></p>
        <div class="hp-preview-bar"><div class="hp-preview-fill" style="width:${hpBarPct}%"></div></div>
      </div>
      <button class="shop-buy-btn ${hpMaxed ? "equipped" : ""}" style="min-width:220px;" ${hpMaxed ? "disabled" : ""} onclick="buyHealthBarUpgrade()">
        ${hpMaxed ? "✅ MAX TITAN HEALTH BAR!" : game.coins >= hpPrice ? `❤️ UPGRADE LV ${hpLvl + 1} (💰 ${hpPrice})` : `🔒 NEED ${hpPrice} COINS`}
      </button>
    </div>
  `;
  grid.appendChild(hpCard);

  // 🎒 AFFORDABLE STARTER GEAR SECTION (Cheaper, Lighter-Damage Early-Game Weapons!)
  const starterDiv = document.createElement("div");
  starterDiv.className = "shop-section-divider";
  starterDiv.textContent = "🎒 AFFORDABLE STARTER GEAR (CHEAPER BONUS MOVES — KEY Z IN BATTLE!)";
  grid.appendChild(starterDiv);

  STARTER_SHOP_ITEMS.forEach((item) => {
    const owned = !!game.ownedStarterItems[item.id];
    const canAfford = game.coins >= item.price;
    const card = document.createElement("div");
    card.className = "shop-card starter-card" + (owned ? " owned" : "");
    card.innerHTML = `
      <div class="shop-card-head">
        <div class="starter-icon-box">${item.emoji}</div>
        <div>
          <span class="shop-owner-tag" style="background:#0e3d63;border-color:#4cc9f0;">Starter Gear • ${item.ownerName}</span>
          <h3>${item.name}</h3>
          <div class="shop-move-name" style="color:#90e0ef;">${item.moveName} (${item.min}–${item.max} DMG)</div>
        </div>
      </div>
      <p class="shop-desc">${item.desc}</p>
      <button class="shop-buy-btn ${owned ? "equipped" : ""}" ${owned ? "disabled" : ""} onclick="buyStarterItem('${item.id}')">
        ${owned ? "✅ OWNED & READY (KEY Z)" : canAfford ? `💰 BUY FOR ${item.price} COINS` : `🔒 NEED ${item.price} COINS`}
      </button>
    `;
    grid.appendChild(card);
  });

  const itemDiv = document.createElement("div");
  itemDiv.className = "shop-section-divider";
  itemDiv.textContent = "⚡ LEGENDARY ULTIMATE ATTACK ITEMS (STRONGEST MOVES — KEY X IN BATTLE!)";
  grid.appendChild(itemDiv);

  SHOP_ITEMS.forEach((item) => {
    const owned = !!game.ownedItems[item.id];
    const canAfford = game.coins >= item.price;
    const card = document.createElement("div");
    card.className = "shop-card" + (owned ? " owned" : "");
    card.innerHTML = `
      <div class="shop-card-head">
        <img src="${ART_PATHS[item.art]}" alt="${item.name}" />
        <div>
          <span class="shop-owner-tag">For ${item.ownerName}</span>
          <h3>${item.name}</h3>
          <div class="shop-move-name">${item.moveName}</div>
        </div>
      </div>
      <p class="shop-desc">${item.desc}</p>
      <button class="shop-buy-btn ${owned ? "equipped" : ""}" ${owned ? "disabled" : ""} onclick="buyShopItem('${item.id}')">
        ${owned ? "✅ OWNED & EQUIPPED" : canAfford ? `💰 BUY FOR ${item.price} COINS` : `🔒 NEED ${item.price} COINS`}
      </button>
    `;
    grid.appendChild(card);
  });

  // 🥋 SPECIAL FIGHTER OUTFITS SECTION!
  const outDiv = document.createElement("div");
  outDiv.className = "shop-section-divider";
  outDiv.textContent = "🥋 SPECIAL FIGHTER OUTFITS (BUY & EQUIP / UNEQUIP ANYTIME!)";
  grid.appendChild(outDiv);

  SHOP_OUTFITS.forEach((outfit) => {
    const owned = !!game.ownedOutfits[outfit.id];
    const equipped = owned && !!game.equippedOutfits[outfit.ownerId];
    const canAfford = game.coins >= outfit.price;
    const card = document.createElement("div");
    card.className = "shop-card outfit-card" + (equipped ? " equipped-outfit" : owned ? " owned" : "");
    card.innerHTML = `
      <div class="shop-card-head">
        <img class="outfit-thumb" src="${ART_PATHS[outfit.art]}" alt="${outfit.name}" />
        <div>
          <span class="shop-owner-tag" style="background:#3c1053;border-color:#c77dff;">Special Outfit • ${outfit.ownerName}</span>
          <h3>${outfit.name}</h3>
          <div class="shop-move-name" style="color:#ffd447;">${equipped ? "✨ CURRENTLY WEARING!" : owned ? "Owned in Closet" : "Custom Battle Sprite!"}</div>
        </div>
      </div>
      <p class="shop-desc">${outfit.desc}</p>
      ${
        owned
          ? `<button class="shop-buy-btn ${equipped ? "equipped" : ""}" onclick="toggleEquipOutfit('${outfit.ownerId}', '${outfit.name.replace(/'/g, "")}')">
               ${equipped ? "✅ EQUIPPED (CLICK TO REMOVE)" : "🥋 EQUIP SPECIAL OUTFIT"}
             </button>`
          : `<button class="shop-buy-btn" onclick="buyShopOutfit('${outfit.id}')">
               ${canAfford ? `💰 BUY OUTFIT FOR ${outfit.price} COINS` : `🔒 NEED ${outfit.price} COINS`}
             </button>`
      }
    `;
    grid.appendChild(card);
  });
}

function toggleSquadMode() {
  if (isBattleState()) return;
  game.squadUnlocked = !game.squadUnlocked;
  saveGameProgress();
  updateAllUI();
  if (game.squadUnlocked) {
    playVictoryFanfare();
    spawnFloaters("🦁", 8);
    document.getElementById("statusBanner").textContent =
      "🦁 SQUAD MODE ACTIVE!! Walk Beef to a poop to battle Wild Animals with continuous Tag-Team switching & <30 HP Combos!";
    addLog("👥 FAMILY SQUAD UNLOCKED! Tag-Team Wild Battles ready!");
  } else {
    document.getElementById("statusBanner").textContent =
      "⚔️ Back to Family Boss Tournament (Rounds 1 & 2)! Walk Beef to a poop pile!";
  }
}

function selectWildSet(setNum) {
  if (isBattleState()) return;
  game.activeWildSet = setNum;
  // Auto-point to the first undefeated beast in this set (or the first beast in this set)
  const firstUnbeaten = WILD_ANIMALS.findIndex((a) => a.set === setNum && (game.winsPerWild[a.id] || 0) === 0);
  const firstInSet = WILD_ANIMALS.findIndex((a) => a.set === setNum);
  game.nextWildIdx = firstUnbeaten !== -1 ? firstUnbeaten : Math.max(0, firstInSet);
  renderRosterBar();
  const meta = WILD_SETS.find((s) => s.set === setNum);
  document.getElementById("statusBanner").textContent =
    `🎯 Switched to ${meta.label}! Next Wild Boss: ${WILD_ANIMALS[game.nextWildIdx].emoji} ${WILD_ANIMALS[game.nextWildIdx].title}!`;
}

function renderRosterBar() {
  const tabsEl = document.getElementById("wildSetTabs");
  const bar = document.getElementById("rosterBar");
  bar.innerHTML = "";

  if (game.squadUnlocked) {
    tabsEl.classList.remove("hidden");
    tabsEl.innerHTML = "";
    WILD_SETS.forEach((ws) => {
      const done = getWildSetBeatenCount(ws.set);
      const isCleared = done >= 4;
      const tBtn = document.createElement("button");
      tBtn.className = "set-tab-btn" + (game.activeWildSet === ws.set ? " active" : "") + (isCleared ? " cleared" : "");
      tBtn.innerHTML = `<span>${ws.label}</span><span class="set-tab-badge">${isCleared ? "✅ 4/4" : `${done}/4`}</span>`;
      tBtn.onclick = () => selectWildSet(ws.set);
      tabsEl.appendChild(tBtn);
    });

    WILD_ANIMALS.forEach((a, idx) => {
      if (a.set !== game.activeWildSet) return;
      const wins = game.winsPerWild[a.id] || 0;
      const isNext = idx === game.nextWildIdx;
      const btn = document.createElement("button");
      btn.className = "boss-chip" + (wins > 0 ? " mastered" : "") + (isNext ? " next-up" : "");
      btn.innerHTML = `
        <img class="chip-thumb" src="${ART_PATHS[a.art]}" alt="${a.name}" />
        <div class="chip-info">
          <span class="chip-name">${a.title}</span>
          <span class="chip-tag">${isNext ? "⚡ NEXT WILD BOSS" : wins > 0 ? `✅ DEFEATED x${wins}` : `${a.roleTag} • 💰${a.coins}`}</span>
        </div>
      `;
      btn.onclick = () => {
        if (isBattleState()) return;
        game.nextWildIdx = idx;
        renderRosterBar();
        document.getElementById("statusBanner").textContent = `🎯 Next Wild Boss locked in: ${a.emoji} ${a.title}!`;
      };
      bar.appendChild(btn);
    });
  } else {
    tabsEl.classList.add("hidden");
    FAMILY_BOSSES.forEach((b, idx) => {
      const wins = game.winsPerFamily[b.id] || 0;
      const isNext = idx === game.nextFamilyIdx;
      const isR2 = wins >= 1;
      const isMastered = wins >= 2;
      const artKey = isR2 ? b.r2Art : b.art;
      const btn = document.createElement("button");
      btn.className = "boss-chip" + (isMastered ? " mastered" : isR2 ? " rematch-ready" : "") + (isNext ? " next-up" : "");
      btn.innerHTML = `
        <img class="chip-thumb" src="${ART_PATHS[artKey]}" alt="${b.name}" />
        <div class="chip-info">
          <span class="chip-name">${b.id === "ben" && isR2 ? "SWOLE BEN" : b.name}</span>
          <span class="chip-tag">${isNext ? (isR2 ? "🔥 R2 NEXT" : "⚡ NEXT UP") : isMastered ? `✅ DONE (${wins}x)` : isR2 ? "🔥 ROUND 2" : b.roleTag}</span>
        </div>
      `;
      btn.onclick = () => {
        if (isBattleState()) return;
        game.nextFamilyIdx = idx;
        renderRosterBar();
        document.getElementById("statusBanner").textContent = `🎯 Next Boss selected: ${isR2 ? b.r2Title : b.title}!`;
      };
      bar.appendChild(btn);
    });
  }
}

function updateAllUI() {
  const isWild = game.squadUnlocked;
  document.getElementById("mainTitle").textContent = isWild
    ? "⚔️ POOP KOMBAT: FAMILY SQUAD vs. WILD BEASTS!"
    : "⚔️ POOP KOMBAT: BEEF'S WILDERNESS HUNT";
  document.getElementById("mainSubtitle").textContent = isWild
    ? "Walk Beef across the wilderness → Pick your fighter → TAG-SWITCH mid-battle & trigger <30 HP Beef Team-Up Combos!"
    : "Walk Beef (WASD / Arrows) across Forest, Canyon, Swamp & Tundra to find poop & defeat all 5 bosses twice!";
  document.getElementById("levelSwitchBtn").textContent = isWild ? "🏠 Family Tournament" : "🦁 Unlock Squad Mode";
  document.getElementById("progressLabel").textContent = isWild ? "🦁 Wild Beasts Beaten" : "🔥 Bosses Beaten 2x";
  document.getElementById("progressCount").textContent = isWild
    ? `${getWildBeatenCount()} / ${WILD_ANIMALS.length}`
    : `${getR2DoneCount()} / ${FAMILY_BOSSES.length}`;
  document.getElementById("coinsCount").textContent = game.coins;
  document.getElementById("shopOpenBtn").textContent = `🐱 CAT'S SHOP (💰 ${game.coins})`;
  document.getElementById("totalBossWins").textContent = game.totalBossWins;
  document.getElementById("poopsEaten").textContent = game.poopsEaten;
  document.getElementById("stinkPercent").textContent = game.stink + "%";
  document.getElementById("stinkBar").style.width = game.stink + "%";
  document.getElementById("roundPill").textContent = isWild
    ? `🦁 SQUAD SET ${game.activeWildSet} (${getWildBeatenCount()}/${WILD_ANIMALS.length})`
    : `⚔️ TOURNAMENT (${getR2DoneCount()}/${FAMILY_BOSSES.length} 2x)`;
  renderRosterBar();
  updateControlsUI();
}

function renderTagTeamBar() {
  const bar = document.getElementById("tagTeamBar");
  const showTag = isBattleState() && game.battle.isWild && game.state !== "squad_select";
  bar.classList.toggle("hidden", !showTag);
  if (!showTag) return;

  const grid = document.getElementById("tagGrid");
  grid.innerHTML = "";
  SQUAD_ROSTER.forEach((f, idx) => {
    const fMax = getFighterMaxHp(f);
    const hp = game.battle.squadHp[f.id] ?? fMax;
    const pct = Math.max(0, Math.round((hp / fMax) * 100));
    const isActive = idx === game.battle.activeFighterIdx;
    const isKO = hp <= 0;
    const comboReady = !isKO && hp < 30 && !game.battle.comboUsed[f.id];
    const card = document.createElement("button");
    card.className = "tag-card" + (isActive ? " active-fighter" : "") + (isKO ? " ko" : "") + (comboReady ? " combo-ready" : "");
    card.disabled = isKO || isActive || game.state !== "boss_player";
    card.innerHTML = `
      <img src="${ART_PATHS[f.art]}" alt="${f.name}" />
      <span class="tag-name">${f.name}</span>
      <div class="tag-hp-track"><div class="tag-hp-fill" style="width:${pct}%;background:${hp < 30 ? "#ff4d6d" : "#2ee66b"}"></div></div>
      <span class="tag-hp-text">${isKO ? "KO" : comboReady ? "🔥 COMBO!" : `${hp}/${fMax}`}</span>
    `;
    card.onclick = () => tagSwitchFighter(idx);
    grid.appendChild(card);
  });
}

function renderMoveButtons() {
  const container = document.getElementById("bossControls");
  const fighter = getActiveFighter();
  const canAct = game.state === "boss_player";
  container.innerHTML = "";

  fighter.moves.forEach((m) => {
    const btn = document.createElement("button");
    btn.className = "action-btn";
    btn.style.background = m.bg;
    // Ben's Muscle Punch is ONLY for Swole Mode!
    const lockedByNormalBen = fighter.id === "ben" && m.id === "ben_punch" && !game.battle.benBuffMode;
    btn.disabled = !canAct || lockedByNormalBen;
    btn.innerHTML = `${m.name}<span class="btn-hint">${lockedByNormalBen ? "Switch to Swole Mode (Key B)!" : `Key ${m.key} • ${m.hint}`}</span>`;
    btn.onclick = () => executeHeroMove(m);
    container.appendChild(btn);
  });

  // 🎒 OWNED AFFORDABLE STARTER ITEM ATTACK BUTTON (Key: Z)!
  const ownedStarter = STARTER_SHOP_ITEMS.find((it) => it.ownerId === fighter.id && game.ownedStarterItems[it.id]);
  if (ownedStarter) {
    const sBtn = document.createElement("button");
    sBtn.className = "action-btn starter-move-btn";
    sBtn.disabled = !canAct;
    sBtn.innerHTML = `${ownedStarter.moveName}<span class="btn-hint">Key Z • Starter Gear (${ownedStarter.min}–${ownedStarter.max} DMG)</span>`;
    sBtn.onclick = () => executeStarterItemMove(ownedStarter);
    container.appendChild(sBtn);
  }

  // 🛒 OWNED SHOP ITEM ULTIMATE ATTACK BUTTON (Key: X)!
  const ownedShopItem = SHOP_ITEMS.find((it) => it.ownerId === fighter.id && game.ownedItems[it.id]);
  if (ownedShopItem) {
    const lockedExcalibur = fighter.id === "ben" && game.battle.benBuffMode;
    const uBtn = document.createElement("button");
    uBtn.className = "action-btn item-ultimate-btn";
    uBtn.disabled = !canAct || lockedExcalibur;
    uBtn.innerHTML = `${ownedShopItem.moveName}<span class="btn-hint">${
      lockedExcalibur ? "🔒 Switch to NORMAL Mode (Key B) to swing Excalibur!" : "Key X • SHOP ULTIMATE STRONGEST ATTACK!"
    }</span>`;
    uBtn.onclick = () => executeShopItemUltimate(ownedShopItem);
    container.appendChild(uBtn);
  }

  const curHp = game.battle.squadHp[fighter.id] ?? getFighterMaxHp(fighter);
  if (game.battle.isWild && curHp > 0 && curHp < 30 && !game.battle.comboUsed[fighter.id]) {
    const combo = TEAMUP_COMBOS[fighter.id];
    const cBtn = document.createElement("button");
    cBtn.className = "action-btn combo-super-btn";
    cBtn.disabled = !canAct;
    cBtn.innerHTML = `🔥 BEEF TEAM-UP: ${combo.name}<span class="btn-hint">Key C • UNDER 30 HP SUPER COMBO + HEAL!</span>`;
    cBtn.onclick = () => executeBeefTeamUpCombo();
    container.appendChild(cBtn);
  }
}

function renderBenModeBar() {
  const bar = document.getElementById("benModeBar");
  const fighter = getActiveFighter();
  const showBenBar = isBattleState() && game.state !== "squad_select" && game.state !== "vs_splash" && fighter.id === "ben";
  bar.classList.toggle("hidden", !showBenBar);
  if (!showBenBar) return;

  const isBuff = game.battle.benBuffMode;
  const hasSword = !!game.ownedItems["ben_excalibur"];
  document.getElementById("benModeInfo").innerHTML = isBuff
    ? `<strong>💪 CURRENT FORM: SWOLE BEN</strong> — Mega Muscle Punch READY! ${hasSword ? "Switch to Normal Mode to swing 🗡️ Excalibur!" : "(Buy Excalibur at Cat's Shop for Normal Mode!)"}`
    : `<strong>🗡️ CURRENT FORM: NORMAL BEN</strong> — ${hasSword ? "🗡️ EXCALIBUR SWORD SLASH UNLOCKED!!" : "Buy Excalibur at Cat's Shop to unlock his sword slash!"}`;

  const btn = document.getElementById("benToggleBtn");
  btn.disabled = game.state !== "boss_player";
  btn.textContent = isBuff ? "🗡️ SWITCH TO NORMAL MODE (Key: B)" : "💪 SWITCH TO SWOLE MODE (Key: B)";
}

function toggleBenBuffMode() {
  if (game.state !== "boss_player" || getActiveFighter().id !== "ben") return;
  game.battle.benBuffMode = !game.battle.benBuffMode;
  game.battle.tagFlash = 0.4;
  triggerHeroPose("heal", 0.5);
  playTagSwitchSound();
  addParticles(235, 270, game.battle.benBuffMode ? "💪" : "🗡️", 9);
  game.battle.heroQuote = game.battle.benBuffMode
    ? "SWOLE MODE ACTIVATED!! TIME FOR GIANT MUSCLES!!"
    : "NORMAL MODE!! READY TO WIELD EXCALIBUR!!";
  document.getElementById("statusBanner").textContent = game.battle.benBuffMode
    ? "💪 Ben transformed into SWOLE BEN! (Ultra Muscle Punch ready!)"
    : "🗡️ Ben switched to NORMAL MODE! (Excalibur Sword Slash ready if owned!)";
  updateControlsUI();
}

function updateControlsUI() {
  const inBattle = isBattleState();
  document.getElementById("walkControls").classList.toggle("hidden", inBattle);
  document.getElementById("bossControls").classList.toggle("hidden", !inBattle || game.state === "squad_select");
  document.getElementById("canvasShell").classList.toggle("boss-active", inBattle);
  document.getElementById("statusBanner").classList.toggle("boss-banner", inBattle);
  document.getElementById("squadSelectOverlay").classList.toggle("hidden", game.state !== "squad_select");

  if (inBattle) {
    renderMoveButtons();
    renderTagTeamBar();
    renderBenModeBar();
  } else {
    document.getElementById("tagTeamBar").classList.add("hidden");
    document.getElementById("benModeBar").classList.add("hidden");
  }
}

// ============================================================
// 🥊 ENTER BATTLE FROM WILDERNESS POOP
// ============================================================
function openSquadSelectForEnemy(enemy, isFinalBoss, extraOpts = {}) {
  game.state = "squad_select";
  game.pendingBossConfig = { enemy, isFinalBoss, extraOpts };
  document.getElementById("selectTitle").textContent = extraOpts.isAmbush
    ? `⚠️ AMBUSHED BY ${enemy.title} — CHOOSE WHO TAKES THE HIT!!`
    : isFinalBoss
    ? `👑 GRAND FINAL BOSS: ${enemy.title} — CHOOSE YOUR LEAD FIGHTER!!`
    : `VS ${enemy.title} — CHOOSE YOUR FIGHTER!`;
  document.getElementById("selectSub").textContent = extraOpts.isAmbush
    ? "Caught before reaching the poop! Stink reset to 0%, poops relocated, AND the beast gets a FREE FIRST HIT!"
    : isFinalBoss
    ? "ALL 6 SQUAD MEMBERS ARE READY!! Tag-Switch continuously, trigger <30 HP Combos & use Shop Ultimates!"
    : "Pick who leads your Squad—you can TAG-SWITCH continuously mid-battle!";
  const grid = document.getElementById("selectGrid");
  grid.innerHTML = "";
  SQUAD_ROSTER.forEach((f, idx) => {
    const card = document.createElement("button");
    card.className = "select-card";
    card.innerHTML = `<img src="${ART_PATHS[f.art]}" alt="${f.name}" /><strong>${f.name}</strong><span>${f.tag}</span>`;
    card.onclick = () => launchBattleWithFighter(idx, {
      forcedMode: isFinalBoss ? "final" : "wild",
      forcedEnemy: enemy,
      ...extraOpts,
    });
    grid.appendChild(card);
  });
  document.getElementById("statusBanner").textContent = extraOpts.isAmbush
    ? `⚠️ CAUGHT BY ${enemy.title}!! Stinky Breath 0%, poops relocated & FREE AMBUSH HIT incoming! Pick your fighter!`
    : isFinalBoss
    ? `🌟👑 BEEF CHOMPED THE GOLDEN POOP!! Pick your starting fighter to battle FINAL BOSS LEXI!!`
    : `💩 Beef chomped ${game.activePoop ? game.activePoop.name : "a Mega Poop"}!! Choose your starting Squad fighter to battle ${enemy.title}!`;
  updateControlsUI();
}

// ⚠️ WILD ANIMAL CATCH POP-UP: Ask YES (Fight Now!) or NO (Exit & Continue on Map!)
function onWildPredatorCatchBeef(pred) {
  playAnimalRoar();

  // Pause map & reset player safely back to Forest Starting Trail + relocate poops + reset stink
  game.stink = 0;
  game.player.x = 520;
  game.player.y = 340;
  game.player.vx = 0;
  game.player.vy = 0;
  keysHeld.up = keysHeld.down = keysHeld.left = keysHeld.right = false;
  game.predatorGraceTimer = 3.5;
  resetPredatorsToHome();
  spawnWildernessPoops(game.player.x, game.player.y);

  const baseWild = WILD_ANIMALS.find((a) => a.id === pred.id) || WILD_ANIMALS[0];
  game.pendingAmbushPred = { pred, baseWild };
  game.ambushModalOpen = true;

  document.getElementById("ambushPortrait").src = ART_PATHS[baseWild.art];
  document.getElementById("ambushTitle").textContent = `⚠️ CAUGHT BY ${baseWild.title}!!`;
  document.getElementById("ambushDesc").innerHTML =
    `The roaming <strong>${pred.emoji} ${pred.name}</strong> caught Beef before he reached the poop!<br/>` +
    `Stinky Breath reset to <strong>0%</strong> &amp; poops moved to new blue zones.<br/><strong>Do you want to fight ${baseWild.title} right now?</strong>`;
  document.getElementById("ambushModal").classList.remove("hidden");
  updateAllUI();
}

function confirmAmbushFight(wantsFight) {
  document.getElementById("ambushModal").classList.add("hidden");
  game.ambushModalOpen = false;
  const pending = game.pendingAmbushPred;
  game.pendingAmbushPred = null;
  if (!pending) return;

  if (!wantsFight) {
    playWhooshSound();
    game.predatorGraceTimer = 4.0;
    addLog(`🏃 Escaped ${pending.pred.name} ambush & returned to the map!`);
    document.getElementById("statusBanner").textContent =
      `🏃 ESCAPED TO MAP! Beef dashed back to the Forest Start (poops relocated to new blue zones — keep hunting!)`;
    updateAllUI();
    return;
  }

  const { pred, baseWild } = pending;
  game.activePoop = { name: "Wild Ambush (No Poop!)", stink: 0 };
  addLog(`⚠️ Accepted ambush fight vs ${pred.name}!`);
  spawnFloaters("⚠️", 8);

  if (game.squadUnlocked) {
    openSquadSelectForEnemy(baseWild, false, { isAmbush: true });
  } else {
    const soloAmbushEnemy = {
      ...baseWild,
      isAmbushSolo: true,
      title: `⚠️ AMBUSH ${baseWild.title}`,
      hp: Math.min(130, Math.round(baseWild.hp * 0.55)),
      coins: Math.round(baseWild.coins * 0.45),
    };
    launchBattleWithFighter(0, {
      forcedMode: "wild_solo",
      forcedEnemy: soloAmbushEnemy,
      isAmbush: true,
    });
  }
}

// 🎉 CONGRATULATIONS POP-UP (After Beating Final Boss Lexi — Notes New Game+ Shop Reset!)
function showCongratsModal(coinReward) {
  game.congratsModalOpen = true;
  document.getElementById("congratsDesc").innerHTML =
    `<strong>YOU DEFEATED FINAL BOSS QUEEN LEXI!!</strong><br/>` +
    `Beef &amp; the entire Family Squad conquered all of <strong>POOP KOMBAT</strong>! (Victory Trophy #${game.lexiWins} 👑)<br/>` +
    `<span style="color:#ffd447;font-size:0.93rem;">🔄 <strong>NEW GAME+ RESET:</strong> All bought Shop Items, Starter Gear, Special Outfits, Health Upgrades &amp; Coins have been reset so you can earn coins and buy everything again!</span>`;
  document.getElementById("congratsModal").classList.remove("hidden");
}

function closeCongratsModal() {
  game.congratsModalOpen = false;
  document.getElementById("congratsModal").classList.add("hidden");
}

// 🎄 MERRY CHRISTMAS MOM WELCOME POP-UP
function openChristmasModal() {
  if (!SHOW_CHRISTMAS_MOM_POPUP) return;
  game.christmasModalOpen = true;
  document.getElementById("christmasModal").classList.remove("hidden");
}

function closeChristmasModal() {
  game.christmasModalOpen = false;
  document.getElementById("christmasModal").classList.add("hidden");
  playVictoryFanfare();
  spawnFloaters("🎄", 8);
  spawnFloaters("🎁", 8);
}

function onBeefEatWildernessPoop(poop) {
  game.activePoop = poop;
  playChompSound();
  if (poop.isGolden) {
    WORLD.goldenPoop = null;
    playGoldenPoopSound();
    spawnFloaters("🌟", 12);
    game.squadUnlocked = true;
    openSquadSelectForEnemy(FINAL_BOSS_LEXI, true);
    return;
  }

  WORLD.poops = WORLD.poops.filter((p) => p !== poop);

  if (game.squadUnlocked) {
    const enemy = WILD_ANIMALS[game.nextWildIdx];
    openSquadSelectForEnemy(enemy, false);
  } else {
    launchBattleWithFighter(0);
  }
}

function launchBattleWithFighter(startFighterIdx, opts = {}) {
  const isFinalBoss = opts.forcedMode === "final" || !!(opts.forcedEnemy && opts.forcedEnemy.isFinalBoss);
  const isWildSolo = opts.forcedMode === "wild_solo";
  const isWild = isFinalBoss ? true : (isWildSolo ? false : (opts.forcedMode === "family" ? false : (opts.forcedMode === "wild" ? true : game.squadUnlocked)));
  const isBeastRender = isWild || isWildSolo;
  const enemy = opts.forcedEnemy || (isWild ? WILD_ANIMALS[game.nextWildIdx] : FAMILY_BOSSES[game.nextFamilyIdx]);
  const round = isFinalBoss ? 4 : (isWild ? 3 : (opts.forcedRound || ((game.winsPerFamily[enemy.id] || 0) >= 1 ? 2 : 1)));
  const wildBoost = (isWild && !isFinalBoss && !opts.isAmbush) ? (game.winsPerWild[enemy.id] || 0) * 35 : 0;
  const enemyMaxHp = (isFinalBoss || isWildSolo) ? enemy.hp : (isWild ? (enemy.hp + wildBoost) : (round >= 2 ? enemy.r2Hp : enemy.hp));

  const squadHp = {};
  SQUAD_ROSTER.forEach((f) => { squadHp[f.id] = getFighterMaxHp(f, isWild, round); });

  const fighter = SQUAD_ROSTER[startFighterIdx];
  game.state = "vs_splash";
  game.stateTimer = 1.85;
  game.shake = isFinalBoss ? 22 : 16;
  game.shockwaves = [];

  game.battle = {
    isWild,
    isWildSolo,
    isBeastRender,
    isFinalBoss,
    isAmbush: !!opts.isAmbush,
    ambushFirstHitPending: !!opts.isAmbush,
    enemy,
    round,
    turnCount: 0,
    activeFighterIdx: startFighterIdx,
    squadHp,
    heroDisplayHp: squadHp[fighter.id],
    enemyHp: enemyMaxHp,
    enemyMaxHp,
    enemyDisplayHp: enemyMaxHp,
    enemyWeakened: false,
    enemyPoopHat: false,
    heroQuote: opts.isAmbush
      ? `UH OH!! CAUGHT BEFORE THE POOP!! BRACE FOR AMBUSH!!`
      : isFinalBoss
      ? `ALL 6 OF US VS QUEEN LEXI!! ${fighter.name.toUpperCase()} LEADS THE CHARGE!!`
      : isWild
      ? `${fighter.name.toUpperCase()} STEPS UP!! LET'S FIGHT!!`
      : (round >= 2 ? `ROUND 2!! BRING IT ON, ${enemy.name.toUpperCase()}!!` : `THIS POOP IS MINE, ${enemy.name.toUpperCase()}!!`),
    enemyQuote: opts.isAmbush ? `GOTCHA BEFORE YOU REACHED THE POOP!! FREE SURPRISE HIT!!` : (isBeastRender ? enemy.introQuote : (round >= 2 ? enemy.r2IntroQuote : enemy.introQuote)),
    heroPose: { name: "idle", t: 0, dur: 0.7 },
    enemyPose: { name: "idle", t: 0, dur: 0.7 },
    heroDash: 0, enemyDash: 0, heroFlash: 0, enemyFlash: 0, tagFlash: 0,
    comboUsed: {}, comboAnimTimer: 0, comboBannerText: "",
    benBuffMode: true,
    itemAnim: { active: false, type: "", t: 0, dur: 1.0, hitDone: false, phase2Done: false, dmg: 0 },
    enemySquish: 0,
    heroFlyActive: false, heroFlyTimer: 0, heroFlyX: 0, heroFlyY: 0, heroSpin: 0,
    enemyFlyActive: false, enemyFlyTimer: 0, enemyFlyX: 0, enemyFlyY: 0, enemySpin: 0,
    poopDropActive: false, poopDropT: 0, poopDropped: false, poopDropDmg: 0,
    result: null, pendingEnemyTurn: false, heroStrikePending: false,
  };

  playGongIntro();
  if (isFinalBoss) setTimeout(playGoldenPoopSound, 180);
  else if (isBeastRender) setTimeout(playAnimalRoar, 220);
  const displayEnemy = isBeastRender ? enemy.title : (round >= 2 ? enemy.r2Title : enemy.title);
  document.getElementById("statusBanner").textContent = opts.isAmbush
    ? `⚠️ SURPRISE AMBUSH!! ${displayEnemy} caught you! Stink 0%, poops relocated & FREE FIRST HIT incoming!`
    : isFinalBoss
    ? `👑 GRAND FINAL BOSS!! ${fighter.name.toUpperCase()} & THE WHOLE SQUAD VS ${displayEnemy} — FIGHT!!`
    : `⚔️ ${fighter.name.toUpperCase()} VS ${displayEnemy} — ROUND ${round}... FIGHT!!`;
  updateControlsUI();
}

function tagSwitchFighter(newIdx) {
  if (!game.battle.isWild || game.state !== "boss_player") return;
  const nextF = SQUAD_ROSTER[newIdx];
  if (!nextF || (game.battle.squadHp[nextF.id] || 0) <= 0 || newIdx === game.battle.activeFighterIdx) return;

  game.battle.activeFighterIdx = newIdx;
  game.battle.heroDisplayHp = game.battle.squadHp[nextF.id];
  game.battle.tagFlash = 0.45;
  game.battle.heroDash = 40;
  triggerHeroPose("heal", 0.55);
  game.battle.heroQuote = `TAG IN!! ${nextF.name.toUpperCase()} TAKES OVER!!`;
  playTagSwitchSound();
  addParticles(225, 290, "⚡", 9);
  document.getElementById("statusBanner").textContent =
    `🔄 TAG-TEAM SWITCH!! ${nextF.name.toUpperCase()} leaps into the arena! Pick a move (Keys 1–${nextF.moves.length})!`;
  updateControlsUI();
}

function cycleTagFighter() {
  if (!game.battle.isWild || game.state !== "boss_player") return;
  for (let step = 1; step < SQUAD_ROSTER.length; step++) {
    const idx = (game.battle.activeFighterIdx + step) % SQUAD_ROSTER.length;
    if ((game.battle.squadHp[SQUAD_ROSTER[idx].id] || 0) > 0) { tagSwitchFighter(idx); return; }
  }
}

function warpToNearestPoop() {
  if (isBattleState()) return;
  if (WORLD.poops.length === 0) spawnWildernessPoops(game.player.x, game.player.y);
  let nearest = WORLD.poops[0]; let bestDist = Infinity;
  WORLD.poops.forEach((p) => {
    const d = Math.hypot(p.x - game.player.x, p.y - game.player.y);
    if (d < bestDist) { bestDist = d; nearest = p; }
  });
  if (nearest) {
    game.player.x = nearest.x; game.player.y = nearest.y;
    onBeefEatWildernessPoop(nearest);
  }
}

function brushTeeth() {
  playBrushSound();
  game.stink = 0;
  addParticles(460, 215, "✨", 10);
  addLog("🪥 Brushed Beef's teeth! Stinky Breath reset!");
  document.getElementById("statusBanner").textContent = "🪥 Minty fresh! Beef's breath smells awesome again!";
  updateAllUI();
}

// ============================================================
// 💥 HERO ATTACK CHOREOGRAPHY (REAL MOVING ARMS, LEGS & DASHES!)
// ============================================================
function healBenchedSquad() {
  if (!game.battle.isWild) return;
  const activeId = getActiveFighter().id;
  SQUAD_ROSTER.forEach((f) => {
    if (f.id !== activeId && game.battle.squadHp[f.id] > 0) {
      game.battle.squadHp[f.id] = Math.min(getFighterMaxHp(f), game.battle.squadHp[f.id] + 8);
    }
  });
}

// 🎒 AFFORDABLE STARTER SHOP ITEM ATTACKS (Key Z — Lighter-Damage Bonus Strikes!)
function executeStarterItemMove(item) {
  if (game.state !== "boss_player") return;
  const fighter = getActiveFighter();
  const enemy = game.battle.enemy;
  const dmg = item.min + Math.floor(Math.random() * (item.max - item.min + 1));

  game.state = "boss_anim";
  game.stateTimer = 0.95;
  game.battle.pendingEnemyTurn = true;
  game.battle.heroStrikePending = false;
  game.battle.heroDash = 110;
  game.battle.heroQuote = item.quote;
  triggerHeroPose(fighter.id === "beef" ? "pounce" : "punch", 0.75);
  healBenchedSquad();
  updateControlsUI();

  if (item.ownerId === "beef") playSqueakyToy();
  else playWhooshSound();

  launchProjectile(305, 255, 675, 255, item.emoji, 3.0, () => {
    addParticles(675, 250, item.emoji, 7);
    addParticles(675, 250, "💥", 5);
    damageEnemy(dmg, "OW!! NICE STARTER GEAR HIT!!");
    document.getElementById("statusBanner").textContent =
      `${item.moveName}!! ${fighter.name} bonked ${enemy.name} for ${dmg} damage!`;
  });
}

// ============================================================
// ⚡ ALL 6 LEGENDARY SHOP ITEM ULTIMATE ATTACKS!
// ============================================================
function executeShopItemUltimate(item) {
  if (game.state !== "boss_player") return;
  const fighter = getActiveFighter();
  const enemy = game.battle.enemy;
  if (fighter.id === "ben" && game.battle.benBuffMode) {
    playErrorBuzz();
    document.getElementById("statusBanner").textContent = "🔒 Switch Ben to NORMAL MODE (Key B) first to wield Excalibur!";
    return;
  }

  game.state = "boss_anim";
  game.stateTimer = 0.95;
  game.battle.pendingEnemyTurn = true;
  game.battle.heroStrikePending = false;
  healBenchedSquad();
  updateControlsUI();

  // 1. 🗡️ BEN'S EXCALIBUR SWORD SLASH (Non-Buff Mode!)
  if (item.id === "ben_excalibur") {
    const dmg = 58 + Math.floor(Math.random() * 17);
    game.battle.heroDash = 295;
    game.battle.heroQuote = "BY THE POWER OF EXCALIBUR!! HYAAAH!! 🗡️⚡";
    triggerHeroPose("punch", 0.95);
    game.battle.itemAnim = { active: true, type: "excalibur", t: 0, dur: 1.05, hitDone: false, phase2Done: false, dmg };
    playSwordSlashSound();
    document.getElementById("statusBanner").textContent = `🗡️⚡ BEN SWINGS EXCALIBUR AT ${enemy.name.toUpperCase()}!!`;
    return;
  }

  // 2. 🛌 PAPA'S PILLOW & BLANKET ENHANCED ULTRA-SNORE!
  if (item.id === "papa_pillow") {
    const dmg = 56 + Math.floor(Math.random() * 17);
    game.battle.heroQuote = "COZY BLANKET + PILLOW... ZZZZZZ-BOOM-SHOOOOOO!! 🛌💤";
    game.battle.enemyWeakened = true;
    triggerHeroPose("snore", 1.35);
    game.battle.itemAnim = { active: true, type: "pillow_snore", t: 0, dur: 1.35, hitDone: false, phase2Done: false, dmg };
    playSuperSnoreSound();
    for (let r = 0; r < 6; r++) setTimeout(() => game.shockwaves.push({ x: 255, y: 235, radius: 22, alpha: 1.0 }), r * 140);
    document.getElementById("statusBanner").textContent = `🛌💤 PAPA WRAPS IN HIS BLANKET & PILLOW FOR AN ULTRA-SNORE!!`;
    return;
  }

  // 3. 🥸 UNCLE T'S MEGA MUSTACHE WHIP!
  if (item.id === "unclet_stache") {
    const dmg = 55 + Math.floor(Math.random() * 16);
    game.battle.heroDash = 110;
    game.battle.heroQuote = "FEEL THE WRATH OF MY MEGA MUSTACHE WHIP!! 🥸⚡";
    triggerHeroPose("punch", 0.95);
    game.battle.itemAnim = { active: true, type: "mustache_whip", t: 0, dur: 0.95, hitDone: false, phase2Done: false, dmg };
    playWhipCrackSound();
    document.getElementById("statusBanner").textContent = `🥸⚡ UNCLE T WHIPS ${enemy.name.toUpperCase()} WITH HIS MEGA MUSTACHE!!`;
    return;
  }

  // 4. 💨☢️ STACY'S FART ENHANCER NUCLEAR MEGA-FART!
  if (item.id === "stacy_fart") {
    const dmg = 58 + Math.floor(Math.random() * 17);
    game.battle.heroDash = 90;
    game.battle.heroQuote = "FART ENHANCER AT 1000% POWER!! STAND BACK!! 💨☢️";
    triggerHeroPose("fart", 1.25);
    game.battle.itemAnim = { active: true, type: "enhanced_fart", t: 0, dur: 1.25, hitDone: false, phase2Done: false, dmg };
    playNuclearFartSound();
    document.getElementById("statusBanner").textContent = `💨☢️ STACY FIRES HER TURBO-ENHANCED NUCLEAR MEGA-FART!!`;
    return;
  }

  // 5. 🪽🚗 ELLA'S WINGED CAR RUN-OVER!
  if (item.id === "ella_car") {
    const dmg = 58 + Math.floor(Math.random() * 17);
    game.battle.heroQuote = "BEEP BEEP!! WINGED CAR COMING THROUGH!! 🪽🚗";
    triggerHeroPose("heal", 1.25);
    game.battle.itemAnim = { active: true, type: "winged_car", t: 0, dur: 1.35, hitDone: false, phase2Done: false, dmg };
    playCarRevSound();
    document.getElementById("statusBanner").textContent = `🪽🚗 ELLA JUMPS IN HER WINGED CAR & DRIVES RIGHT OVER ${enemy.name.toUpperCase()}!!`;
    return;
  }

  // 6. 🍖 BEEF'S POWER FOOD LAWNMOWER SKY-FLICK SMASH!
  if (item.id === "beef_food") {
    const dmg = 60 + Math.floor(Math.random() * 17);
    game.battle.heroQuote = "CHOMP!! LAWNMOWER MODE ACTIVATED!! 🍖🚜";
    triggerHeroPose("lawnmower", 1.85);
    game.battle.itemAnim = { active: true, type: "beef_lawnmower", t: 0, dur: 1.85, hitDone: false, phase2Done: false, dmg };
    playChompSound();
    document.getElementById("statusBanner").textContent = `🍖 BEEF EATS HIS POWER FOOD & CHARGES LIKE A LAWNMOWER!!`;
  }
}

function executeBeefTeamUpCombo() {
  if (game.state !== "boss_player" || !game.battle.isWild) return;
  const fighter = getActiveFighter();
  const curHp = game.battle.squadHp[fighter.id] ?? 0;
  if (curHp <= 0 || curHp >= 30 || game.battle.comboUsed[fighter.id]) return;

  const combo = TEAMUP_COMBOS[fighter.id];
  const enemy = game.battle.enemy;
  const dmg = combo.min + Math.floor(Math.random() * (combo.max - combo.min + 1));

  game.state = "boss_anim";
  game.stateTimer = 0.95;
  game.battle.pendingEnemyTurn = true;
  game.battle.heroStrikePending = false;
  game.battle.comboUsed[fighter.id] = true;
  game.battle.comboAnimTimer = 1.65;
  game.battle.comboBannerText = `🔥 ${fighter.name.toUpperCase()} + BEEF TEAM-UP COMBO!! 🔥`;
  game.battle.heroDash = 220;
  triggerHeroPose(combo.launch ? "mega_punch" : (fighter.id === "ella" ? "hair_whip" : fighter.id === "papa" ? "snore" : "punch"), 1.05);
  game.battle.heroQuote = combo.quote;
  game.battle.squadHp[fighter.id] = Math.min(getFighterMaxHp(fighter), curHp + 18);
  healBenchedSquad();
  updateControlsUI();

  playGongIntro();
  setTimeout(combo.launch ? playMegaPunchSound : playMegaFartSound, 200);
  addParticles(260, 260, "🔥", 10);

  launchProjectile(340, 265, 675, 265, combo.emoji, 2.5, () => {
    addParticles(685, 250, "💥", 12);
    addParticles(685, 250, "💩", 8);
    game.battle.enemyPoopHat = true;
    damageEnemy(dmg, `NOOOO!! THAT BEEF TEAM-UP COMBO DESTROYED ME!!`, combo.launch);
    document.getElementById("statusBanner").textContent =
      `🔥⚡ TEAM-UP COMBO!! ${fighter.name} & Beef unleashed ${combo.name} for ${dmg} MASSIVE DAMAGE (+18 HP)!`;
  });
}

function executeHeroMove(m) {
  if (game.state !== "boss_player") return;
  game.state = "boss_anim";
  game.stateTimer = 0.95;
  game.battle.pendingEnemyTurn = true;
  game.battle.heroStrikePending = false;
  const fighter = getActiveFighter();
  const enemy = game.battle.enemy;
  healBenchedSquad();
  updateControlsUI();

  // 1. Heal Move
  if (m.heal) {
    game.battle.squadHp[fighter.id] = Math.min(getFighterMaxHp(fighter), game.battle.squadHp[fighter.id] + m.heal);
    if (m.weaken) game.battle.enemyWeakened = true;
    game.battle.heroQuote = m.quote;
    triggerHeroPose("heal", 0.85);
    playGoodBoySound();
    addParticles(235, 240, m.emoji || "💖", 8);
    document.getElementById("statusBanner").textContent = `${m.name}! ${fighter.name} healed +${m.heal} HP!`;
    scheduleEnemyTurn();
    return;
  }

  // 2. 💩 BEEF'S SKY POOP DROP!
  if (m.special === "poop_drop") {
    const dmg = m.min + Math.floor(Math.random() * (m.max - m.min + 1));
    game.battle.heroQuote = m.quote;
    game.battle.poopDropActive = true;
    game.battle.poopDropT = 0;
    game.battle.poopDropped = false;
    game.battle.poopDropDmg = dmg;
    triggerHeroPose("poop_drop", 1.15);
    playBoingJump();
    document.getElementById("statusBanner").textContent = `💩🚀 BEEF LEAPS HIGH ABOVE ${enemy.name.toUpperCase()}'S HEAD!!`;
    return;
  }

  // 3. 💪 SWOLE BEN ULTRA MUSCLE LAUNCH PUNCH!
  if (m.special === "ben_punch") {
    const dmg = m.min + Math.floor(Math.random() * (m.max - m.min + 1));
    game.battle.heroDash = 310;
    game.battle.heroQuote = m.quote;
    game.battle.heroStrikePending = true;
    triggerHeroPose("mega_punch", 0.95);
    playMegaPunchSound();
    setTimeout(() => {
      game.battle.heroStrikePending = false;
      if (game.state !== "boss_anim") return;
      damageEnemy(dmg, "WHOOOOAAA!! LAUNCHED OUT OF THE ARENA!!", true);
      document.getElementById("statusBanner").textContent =
        `💪🥊 ULTRA MUSCLE PUNCH!! Swole Ben launched ${enemy.name} OUT OF THE SCREEN for ${dmg} damage!!`;
    }, 360);
    return;
  }

  // 4. 💇‍♀️ ELLA BLONDE HAIR FLICK WHIP!
  if (m.special === "hair_flick") {
    const dmg = m.min + Math.floor(Math.random() * (m.max - m.min + 1));
    game.battle.heroDash = 290;
    game.battle.heroQuote = m.quote;
    game.battle.heroStrikePending = true;
    triggerHeroPose("hair_whip", 0.85);
    playHairWhipSound();
    setTimeout(() => {
      game.battle.heroStrikePending = false;
      if (game.state !== "boss_anim") return;
      addParticles(660, 240, "💥", 10);
      damageEnemy(dmg, "OW!! BLONDE HAIR RIGHT IN MY FACE!!");
      document.getElementById("statusBanner").textContent = `💇‍♀️ SUPER HAIR FLICK!! Ella whipped ${enemy.name} for ${dmg} damage!!`;
    }, 300);
    return;
  }

  // 5. 😘💨 UNCLE T KISS + SPIN-AROUND FART COMBO!
  if (m.special === "kiss_fart") {
    const dmg = m.min + Math.floor(Math.random() * (m.max - m.min + 1));
    game.battle.heroDash = 180;
    game.battle.heroQuote = m.quote;
    game.battle.heroStrikePending = true;
    triggerHeroPose("kiss_fart", 1.15);
    playKissSound();
    launchProjectile(330, 240, 675, 250, "😘", 2.9, () => addParticles(675, 245, "💋", 9));
    setTimeout(() => {
      game.battle.heroStrikePending = false;
      if (game.state !== "boss_anim") return;
      playMegaFartSound();
      launchProjectile(350, 290, 675, 275, "💨", 2.5, () => {
        damageEnemy(dmg, "SO MANY KISSES... AND EWWW THAT FART!!");
        addParticles(675, 260, "🤢", 9);
        document.getElementById("statusBanner").textContent = `😘💨 KISS + FART COMBO!! Uncle T blasted ${enemy.name} for ${dmg} damage!!`;
      });
    }, 460);
    return;
  }

  // 6. 💨 STACY TURN-AROUND MEGA-FART!
  if (m.special === "stacy_fart") {
    const dmg = m.min + Math.floor(Math.random() * (m.max - m.min + 1));
    game.battle.heroDash = 120;
    game.battle.heroQuote = m.quote;
    triggerHeroPose("fart", 0.95);
    playMegaFartSound();
    launchProjectile(310, 290, 675, 270, "💨", 2.3, () => {
      damageEnemy(dmg, "EWWW!! TOXIC STINK BLAST!!");
      addParticles(675, 260, "💨", 10);
      document.getElementById("statusBanner").textContent = `💨 STACY MEGA-FART!! Blasted ${enemy.name} for ${dmg} damage!!`;
    });
    return;
  }

  // 7. 💤 PAPA EARTHQUAKE SONIC SNORE!
  if (m.special === "papa_snore") {
    const dmg = m.min + Math.floor(Math.random() * (m.max - m.min + 1));
    game.battle.heroQuote = m.quote;
    triggerHeroPose("snore", 1.05);
    playSnoreSound();
    for (let r = 0; r < 3; r++) setTimeout(() => game.shockwaves.push({ x: 255, y: 235, radius: 24, alpha: 1.0 }), r * 150);
    launchProjectile(275, 235, 675, 250, "🔊", 2.1, () => {
      damageEnemy(dmg, "MY EARS!! PAPA'S SNORING IS TOO LOUD!!");
      addParticles(675, 240, "💤", 9);
      document.getElementById("statusBanner").textContent = `💤🔊 EARTHQUAKE SNORE!! Papa rattled ${enemy.name}'s ears for ${dmg} damage!!`;
    });
    return;
  }

  // 8. Standard / Melee Attacks (Zero boss immunity & zero self-damage — every strike connects!)
  const bonus = m.id === "burp" ? Math.round(game.stink * 0.2) : 0;
  const dmg = m.min + Math.floor(Math.random() * (m.max - m.min + 1)) + bonus;
  const isMelee = m.anim === "punch" || m.anim === "kick" || m.anim === "pounce" || m.anim === "zoomies";
  game.battle.heroDash = isMelee ? 280 : 60;
  game.battle.heroQuote = m.quote;
  triggerHeroPose(m.anim || "punch", 0.78);
  if (m.weaken) game.battle.enemyWeakened = true;

  playWhooshSound();
  if (m.sound === "fart") playGrossFartSound();
  else if (m.sound === "chomp") playChompSound();
  else if (m.sound === "bark") playBark();
  else if (m.sound === "squeak") playSqueakyToy();
  else if (m.sound === "roar") playAnimalRoar();
  else if (m.sound === "whistle") playWhistle();

  if (isMelee) {
    game.battle.heroStrikePending = true;
    setTimeout(() => {
      game.battle.heroStrikePending = false;
      if (game.state !== "boss_anim") return;
      addParticles(655, 260, m.emoji, 8);
      addParticles(655, 260, "💥", 5);
      damageEnemy(dmg, "UGH!! SOLID HIT!!");
      document.getElementById("statusBanner").textContent =
        `${m.name}! ${fighter.name} struck ${enemy.name} for ${dmg} damage!`;
    }, 280);
  } else {
    launchProjectile(295, 265, 675, 265, m.emoji, 2.7, () => {
      addParticles(675, 260, m.emoji, 8);
      damageEnemy(dmg, "UGH!! GROSS HIT!!");
      document.getElementById("statusBanner").textContent =
        `${m.name}! ${fighter.name} hit ${enemy.name} for ${dmg} damage!${bonus >= 8 ? " (Stinky Bonus!)" : ""}`;
    });
  }
}

function damageEnemy(dmg, reactionQuote, launchOffScreen = false) {
  game.battle.enemyHp = Math.max(0, game.battle.enemyHp - dmg);
  game.battle.enemyFlash = 0.36;
  game.battle.enemyQuote = reactionQuote;
  triggerEnemyPose(game.battle.enemyHp <= 0 ? "ko" : "hit", 0.55);
  game.shake = launchOffScreen ? 24 : 12;
  playHitSound(dmg >= 32);

  if (launchOffScreen) {
    game.battle.enemyFlyActive = true;
    game.battle.enemyFlyTimer = 1.4;
    game.battle.enemyFlyX = 0; game.battle.enemyFlyY = 0; game.battle.enemySpin = 0;
    addParticles(680, 260, "💥", 12);
    return;
  }

  if (game.battle.enemyHp <= 0) finishBattle("win");
  else scheduleEnemyTurn();
}

function scheduleEnemyTurn() { game.stateTimer = 0.95; }

function applyEnemyDamageToHero(dmg, heroReact, bannerText, triggerFlyOff = false) {
  const fighter = getActiveFighter();
  game.battle.squadHp[fighter.id] = Math.max(0, game.battle.squadHp[fighter.id] - dmg);
  game.battle.heroFlash = 0.38;
  game.battle.heroQuote = heroReact;
  triggerHeroPose(game.battle.squadHp[fighter.id] <= 0 ? "ko" : "hit", 0.55);
  document.getElementById("statusBanner").textContent = bannerText;

  if (triggerFlyOff) {
    game.battle.heroFlyActive = true;
    game.battle.heroFlyTimer = 1.45;
    game.battle.heroFlyX = 0; game.battle.heroFlyY = 0; game.battle.heroSpin = 0;
    game.shake = 24;
    addParticles(245, 260, "💥", 12);
    return;
  }

  resolveAfterHeroHit();
}

function resolveAfterHeroHit() {
  const fighter = getActiveFighter();
  if (game.battle.squadHp[fighter.id] <= 0) {
    if (game.battle.isWild) {
      const nextAliveIdx = SQUAD_ROSTER.findIndex((f) => game.battle.squadHp[f.id] > 0);
      if (nextAliveIdx !== -1) {
        const sub = SQUAD_ROSTER[nextAliveIdx];
        game.battle.activeFighterIdx = nextAliveIdx;
        game.battle.heroDisplayHp = game.battle.squadHp[sub.id];
        game.battle.tagFlash = 0.5;
        triggerHeroPose("heal", 0.55);
        game.battle.heroQuote = `I GOT YOUR BACK, ${fighter.name.toUpperCase()}!!`;
        playTagSwitchSound();
        document.getElementById("statusBanner").textContent =
          `💥 ${fighter.name} was KO'd!! 🔄 ${sub.name.toUpperCase()} TAGS IN AUTOMATICALLY!!`;
        game.state = "boss_player";
        updateControlsUI();
        return;
      }
    }
    finishBattle("lose");
  } else {
    game.state = "boss_player";
    updateControlsUI();
  }
}

// ============================================================
// 👹 ENEMY TURN CHOREOGRAPHY
// ============================================================
function runEnemyTurn() {
  game.battle.pendingEnemyTurn = false;
  game.battle.turnCount += 1;
  const enemy = game.battle.enemy;
  const isR2 = !game.battle.isWild && !game.battle.isBeastRender && !game.battle.isFinalBoss && game.battle.round >= 2;
  const fighter = getActiveFighter();

  // 👑 FINAL BOSS LEXI'S 3 ICONIC SIGNATURE MOVES (Butt Check, Wet Beard Shake, & Mega Face Lick!)
  if (game.battle.isFinalBoss) {
    // Showcase all 3 signature moves on Turns 1, 2, 3, then mix all her moves!
    let choice = null;
    if (game.battle.turnCount === 1) choice = "butt_check";
    else if (game.battle.turnCount === 2) choice = "wet_beard";
    else if (game.battle.turnCount === 3) choice = "face_lick";
    else {
      const r = Math.random();
      if (r < 0.30) choice = "butt_check";
      else if (r < 0.56) choice = "wet_beard";
      else if (r < 0.80) choice = "face_lick";
    }

    if (choice === "butt_check") {
      const sig = enemy.signatureMove;
      let dmg = sig.min + Math.floor(Math.random() * (sig.max - sig.min + 1));
      if (game.battle.enemyWeakened) { dmg = Math.max(16, Math.round(dmg * 0.62)); game.battle.enemyWeakened = false; }
      game.battle.enemyDash = -325;
      game.battle.enemyQuote = sig.quote;
      triggerEnemyPose("butt_check", 1.05);
      playButtCheckSound();
      setTimeout(() => {
        if (game.state !== "boss_anim") return;
        game.shake = 24;
        for (let r = 0; r < 3; r++) setTimeout(() => game.shockwaves.push({ x: 255, y: 270, radius: 24, alpha: 1.0 }), r * 110);
        addParticles(255, 255, "💥", 14);
        addParticles(255, 255, "🐶", 6);
        applyEnemyDamageToHero(
          dmg,
          sig.heroReact,
          `💥🐶 LEXI'S MEGA BUTT CHECK!! Lexi spun around & hip-checked ${fighter.name} for ${dmg} HUGE DAMAGE!!`
        );
      }, 340);
      return;
    }

    if (choice === "wet_beard") {
      const wb = enemy.wetBeardMove;
      let dmg = wb.min + Math.floor(Math.random() * (wb.max - wb.min + 1));
      if (game.battle.enemyWeakened) { dmg = Math.max(14, Math.round(dmg * 0.62)); game.battle.enemyWeakened = false; }
      game.battle.enemyDash = -110;
      game.battle.enemyQuote = wb.quote;
      triggerEnemyPose("wet_beard", 1.1);
      playWetBeardSound();
      launchProjectile(610, 255, 255, 260, "💦", 2.7, () => {
        game.shake = 16;
        playHitSound(true);
        addParticles(255, 250, "💦", 14);
        addParticles(255, 265, "💧", 10);
        applyEnemyDamageToHero(
          dmg,
          wb.heroReact,
          `💦🐶 WET BEARD WATER SHAKE!! Lexi shook her long soaked chin beard & drenched ${fighter.name} for ${dmg} damage!!`
        );
      });
      return;
    }

    if (choice === "face_lick") {
      const fl = enemy.faceLickMove;
      let dmg = fl.min + Math.floor(Math.random() * (fl.max - fl.min + 1));
      if (game.battle.enemyWeakened) { dmg = Math.max(12, Math.round(dmg * 0.62)); game.battle.enemyWeakened = false; }
      game.battle.enemyDash = -310;
      game.battle.enemyQuote = fl.quote;
      triggerEnemyPose("face_lick", 0.95);
      playFaceLickSound();
      setTimeout(() => {
        if (game.state !== "boss_anim") return;
        game.shake = 14;
        addParticles(255, 235, "👅", 8);
        addParticles(255, 245, "💦", 10);
        applyEnemyDamageToHero(
          dmg,
          fl.heroReact,
          `👅💦 MEGA SLOBBER FACE LICK!! Lexi licked right across ${fighter.name}'s face for ${dmg} damage!!`
        );
      }, 330);
      return;
    }
  }

  // Round 2 Family Boss Signature Moves ONLY (1 out of every 3 attacks — DOUBLE DAMAGE!)
  if (isR2 && enemy.signatureMove && game.battle.turnCount % 3 === 0) {
    const sig = enemy.signatureMove;
    let dmg = sig.min + Math.floor(Math.random() * (sig.max - sig.min + 1));
    if (game.battle.enemyWeakened) { dmg = Math.max(18, Math.round(dmg * 0.6)); game.battle.enemyWeakened = false; }
    game.battle.enemyQuote = sig.quote;

    if (sig.id === "hair_flick") {
      game.battle.enemyDash = -290;
      triggerEnemyPose("hair_whip", 0.85);
      playHairWhipSound();
      setTimeout(() => {
        if (game.state !== "boss_anim") return;
        game.shake = 15; playHitSound(true); addParticles(255, 255, "💥", 10);
        applyEnemyDamageToHero(dmg, sig.beefReact, `💇‍♀️ SIGNATURE MOVE! Ella WHIPPED HER BLONDE HAIR in Beef's face for ${dmg} damage!!`);
      }, 300);
      return;
    }
    if (sig.id === "kiss_fart") {
      game.battle.enemyDash = -210;
      triggerEnemyPose("kiss_fart", 1.15);
      playKissSound();
      document.getElementById("statusBanner").textContent = "😘 Uncle T leans in smothering Beef with kisses... MWAH! MWAH!";
      launchProjectile(570, 245, 255, 260, "😘", 2.9, () => addParticles(255, 255, "💋", 9));
      setTimeout(() => {
        if (game.state !== "boss_anim") return;
        playMegaFartSound(); game.battle.enemyQuote = "AND NOW... PFFFRRRRRRRT!!";
        launchProjectile(550, 290, 255, 280, "💨", 2.5, () => {
          game.shake = 17; addParticles(255, 265, "🤢", 9);
          applyEnemyDamageToHero(dmg, sig.beefReact, `😘💨 SIGNATURE COMBO! Uncle T kissed Beef, spun around & FARTED for ${dmg} damage!!`);
        });
      }, 480);
      return;
    }
    if (sig.id === "stacy_fart") {
      game.battle.enemyDash = -140;
      triggerEnemyPose("fart", 0.95);
      playMegaFartSound();
      launchProjectile(590, 290, 255, 275, "💨", 2.4, () => {
        game.shake = 17; addParticles(255, 265, "💨", 10);
        applyEnemyDamageToHero(dmg, sig.beefReact, `💨 SIGNATURE MOVE! Stacy turned around & FARTED on Beef for ${dmg} damage!!`);
      });
      return;
    }
    if (sig.id === "papa_snore") {
      triggerEnemyPose("snore", 1.05);
      playSnoreSound();
      for (let r = 0; r < 3; r++) setTimeout(() => game.shockwaves.push({ x: 665, y: 235, radius: 24, alpha: 1.0 }), r * 150);
      launchProjectile(645, 235, 255, 260, "🔊", 2.1, () => {
        game.shake = 21; playHitSound(true); addParticles(255, 250, "💤", 9);
        applyEnemyDamageToHero(dmg, sig.beefReact, `💤🔊 SIGNATURE MOVE! Papa's giant belly inflated & he SNORED SO LOUD for ${dmg} damage!!`);
      });
      return;
    }
    if (sig.id === "ben_punch") {
      game.battle.enemyDash = -310;
      triggerEnemyPose("mega_punch", 0.95);
      playMegaPunchSound();
      setTimeout(() => {
        if (game.state !== "boss_anim") return;
        applyEnemyDamageToHero(dmg, sig.beefReact, `💪🥊 ULTRA MUSCLE PUNCH!! Swole Ben punched Beef OUT OF THE SCREEN for ${dmg} damage!!`, true);
      }, 360);
      return;
    }
    if (sig.id === "stephen_tornado") {
      game.battle.enemyDash = -295;
      triggerEnemyPose("kick", 0.9);
      playWhooshSound();
      setTimeout(() => {
        if (game.state !== "boss_anim") return;
        game.shake = 18; playHitSound(true); addParticles(255, 255, "🌪️", 10);
        applyEnemyDamageToHero(dmg, sig.beefReact, `⚡🌪️ SIGNATURE MOVE! Stephen unleashed his TURBO CURL-SPIN TORNADO KICK for ${dmg} damage!!`);
      }, 320);
      return;
    }
    if (sig.id === "grandma_cookies") {
      game.battle.enemyDash = -160;
      triggerEnemyPose("punch", 0.95);
      playWhistle();
      launchProjectile(580, 240, 255, 255, "🍪", 2.7, () => {
        game.shake = 18; playHitSound(true); addParticles(255, 255, "🍪", 12);
        applyEnemyDamageToHero(dmg, sig.beefReact, `🍪💥 SIGNATURE MOVE! Grandma blasted Beef with her SUPER COOKIE-STORM BARRAGE for ${dmg} damage!!`);
      });
      return;
    }
  }

  // Normal Attack (Full-Body Punch, Kick, Claw Slash, Pounce, or Roar!)
  const atk = enemy.attacks[Math.floor(Math.random() * enemy.attacks.length)];
  let dmg = atk.min + Math.floor(Math.random() * (atk.max - atk.min + 1)) + (isR2 ? 3 : 0);
  if (game.battle.isWildSolo) dmg = Math.max(10, Math.round(dmg * 0.6));
  if (game.battle.enemyWeakened) { dmg = Math.max(6, Math.round(dmg * 0.55)); game.battle.enemyWeakened = false; }

  const isMelee = atk.anim === "punch" || atk.anim === "kick" || atk.anim === "claw" || atk.anim === "pounce";
  game.battle.enemyDash = isMelee ? -280 : -60;
  game.battle.enemyQuote = atk.quote;
  triggerEnemyPose(atk.anim || "punch", 0.8);
  playWhooshSound();
  if (game.battle.isBeastRender) playAnimalRoar(); else playWhistle();

  if (isMelee) {
    setTimeout(() => {
      if (game.state !== "boss_anim") return;
      game.shake = 12; playHitSound(game.battle.isWild);
      addParticles(255, 265, atk.emoji, 8);
      addParticles(255, 265, "💥", 5);
      applyEnemyDamageToHero(
        dmg,
        "HOLDING STRONG!!",
        `${enemy.emoji} ${enemy.title} used ${atk.name} on ${fighter.name} for ${dmg} damage!`
      );
    }, 280);
  } else {
    launchProjectile(640, 260, 255, 265, atk.emoji, 2.5, () => {
      game.shake = 11; playHitSound(game.battle.isWild);
      addParticles(255, 260, atk.emoji, 8);
      applyEnemyDamageToHero(
        dmg,
        "HOLDING STRONG!!",
        `${enemy.emoji} ${enemy.title} used ${atk.name} on ${fighter.name} for ${dmg} damage!`
      );
    });
  }
}

function finishBattle(result) {
  const enemy = game.battle.enemy;
  const fighter = getActiveFighter();
  const wasWild = game.battle.isWild;
  const wasR2 = !wasWild && game.battle.round >= 2;

  game.state = "boss_end";
  game.battle.result = result;
  game.stateTimer = 2.9;
  game.battle.pendingEnemyTurn = false;

  if (result === "win") {
    game.totalBossWins += 1;
    game.poopsEaten += 1;
    game.stink = Math.min(100, game.stink + (game.activePoop ? game.activePoop.stink : 25));

    // 💰 Award Kombat Coins scaled by boss strength!
    const coinReward = game.battle.isFinalBoss
      ? enemy.coins
      : wasWild
      ? (enemy.coins || 180) + (game.winsPerWild[enemy.id] || 0) * 40
      : (wasR2 ? (enemy.r2Coins || 100) : (enemy.coins || 40));
    game.coins += coinReward;
    setTimeout(playCoinSound, 260);
    spawnFloaters("💰", 7);

    game.battle.enemyQuote = enemy.defeatQuote;
    triggerHeroPose("heal", 1.2);
    triggerEnemyPose("ko", 3.0);
    playVictoryFanfare();
    addParticles(240, 220, "🏆", 10);
    addParticles(460, 240, "💰", 8);

    if (game.battle.isFinalBoss) {
      game.lexiWins += 1;
      // 🔄 NEW GAME+ RESET: Reset all purchased shop items, starter gear, outfits, health upgrades & coins!
      game.ownedItems = {};
      game.ownedStarterItems = {};
      game.ownedOutfits = {};
      game.equippedOutfits = {};
      game.hpUpgrades = 0;
      game.coins = 0;
      game.battle.heroQuote = `🎉 CONGRATULATIONS!! GAME BEATEN!!`;
      playGoldenPoopSound();
      spawnFloaters("👑", 16); spawnFloaters("🌟", 14); spawnFloaters("🎉", 12);
      addLog(`👑 BEAT FINAL BOSS LEXI! Shop items reset for New Game+!`);
      document.getElementById("statusBanner").textContent =
        `🎉 CONGRATULATIONS!! YOU DEFEATED FINAL BOSS LEXI!! All bought shop items have been reset so you can earn & buy everything again!`;
      setTimeout(() => showCongratsModal(coinReward), 1600);
    } else if (game.battle.isWildSolo) {
      game.battle.heroQuote = `SURVIVED THE AMBUSH!! +${coinReward} COINS!!`;
      addLog(`🐾 Beat ${enemy.title}! (+💰${coinReward})`);
      document.getElementById("statusBanner").textContent =
        `🏆 AMBUSH SURVIVED!! Beef fought off ${enemy.title} (+💰${coinReward} coins)! Back to the Forest Start to hunt the relocated poops!`;
    } else if (wasWild) {
      const prevSet = enemy.set || 1;
      const prevSetCleared = getWildSetBeatenCount(prevSet) >= 4;
      game.winsPerWild[enemy.id] = (game.winsPerWild[enemy.id] || 0) + 1;
      game.nextWildIdx = (game.nextWildIdx + 1) % WILD_ANIMALS.length;
      game.activeWildSet = WILD_ANIMALS[game.nextWildIdx].set || 1;
      game.battle.heroQuote = `POOPALITY!! +${coinReward} COINS!!`;
      addLog(`🏆 Beat ${enemy.title}! (+💰${coinReward})`);

      const allWildCleared = getWildBeatenCount() >= WILD_ANIMALS.length;
      const justClearedSet = !prevSetCleared && getWildSetBeatenCount(prevSet) >= 4;
      if (allWildCleared && !WORLD.goldenPoop) {
        spawnGoldenPoop(game.player.x, game.player.y);
        setTimeout(playGoldenPoopSound, 450);
        spawnFloaters("🌟", 16); spawnFloaters("👑", 12);
        document.getElementById("statusBanner").textContent =
          `🌟👑 ALL 3 WILD SETS CONQUERED (12/12) +💰${coinReward}!! THE GOLDEN POOP HAS SPAWNED IN THE WILDERNESS — FIND IT TO FIGHT FINAL BOSS LEXI!!`;
        addLog("🌟 GOLDEN POOP SPAWNED! Find the Gold Zone for FINAL BOSS LEXI!");
      } else if (justClearedSet) {
        spawnFloaters("🔥", 10); spawnFloaters("🏆", 8);
        const nextSetInfo = WILD_SETS.find((s) => s.set === game.activeWildSet);
        document.getElementById("statusBanner").textContent =
          `🏆 WILD SET ${prevSet} CLEARED (+💰${coinReward})!! Advancing to ${nextSetInfo.label}!`;
        addLog(`🔥 WILD SET ${prevSet} CLEARED!!`);
      } else {
        document.getElementById("statusBanner").textContent =
          `🏆 POOPALITY!! ${fighter.name} beat ${enemy.title} & earned +💰 ${coinReward} COINS! Next: ${WILD_ANIMALS[game.nextWildIdx].emoji} ${WILD_ANIMALS[game.nextWildIdx].title}!`;
      }
    } else {
      game.winsPerFamily[enemy.id] = (game.winsPerFamily[enemy.id] || 0) + 1;
      game.nextFamilyIdx = (game.nextFamilyIdx + 1) % FAMILY_BOSSES.length;
      game.battle.heroQuote = `POOPALITY!! +${coinReward} COINS!!`;
      addLog(`🏆 Beat ${wasR2 ? "R2 " : ""}${enemy.name}! (+💰${coinReward})`);

      if (getR2DoneCount() === FAMILY_BOSSES.length && !game.squadUnlocked) {
        game.squadUnlocked = true;
        spawnFloaters("🦁", 12); spawnFloaters("👑", 10);
        document.getElementById("statusBanner").textContent =
          `👑 ALL ${FAMILY_BOSSES.length} FAMILY BOSSES BEATEN TWICE (+💰${coinReward})!! THE FAMILY SQUAD JOINS BEEF!!`;
        addLog("🦁 SQUAD MODE UNLOCKED! Ella, Uncle T, Stacy, Papa & Swole Ben joined Beef!");
      } else {
        const nextB = FAMILY_BOSSES[game.nextFamilyIdx];
        const nextR2 = (game.winsPerFamily[nextB.id] || 0) >= 1;
        document.getElementById("statusBanner").textContent = !wasR2
          ? `🏆 POOPALITY!! +💰 ${coinReward} COINS! 🔥 ${enemy.name}'s ROUND 2 unlocked! Next: ${nextR2 ? nextB.r2Title : nextB.title}`
          : `🔥 BEAT ${enemy.r2Title}! +💰 ${coinReward} COINS! (${getR2DoneCount()}/${FAMILY_BOSSES.length} bosses beaten 2x)`;
      }
    }
  } else {
    game.stink = 0;
    game.battle.enemyQuote = enemy.winQuote;
    game.battle.heroQuote = "REMATCH TIME!!";
    triggerHeroPose("ko", 3.0);
    playDefeatSound();
    addParticles(240, 240, "💥", 10);
    addLog(`💥 ${enemy.title} won that round!`);
    document.getElementById("statusBanner").textContent = `💥 ${enemy.title} WON! Find another poop for a rematch!`;
  }

  if (WORLD.poops.length < 2) spawnWildernessPoops(game.player.x, game.player.y);
  saveGameProgress();
  updateAllUI();
}

// ============================================================
// 🌲 WILDERNESS MOVEMENT UPDATE (Physically Walking Beef + Pawprints!)
// ============================================================
function updateWilderness(dt) {
  const p = game.player;
  if (p.stunTimer > 0) p.stunTimer = Math.max(0, p.stunTimer - dt);

  p.inMud = WORLD.muds.some((m) => ((p.x - m.x) / m.rx) ** 2 + ((p.y - m.y) / m.ry) ** 2 <= 1);
  p.onIce = WORLD.ices.some((ic) => ((p.x - ic.x) / ic.rx) ** 2 + ((p.y - ic.y) / ic.ry) ** 2 <= 1);

  let ix = (keysHeld.right ? 1 : 0) - (keysHeld.left ? 1 : 0);
  let iy = (keysHeld.down ? 1 : 0) - (keysHeld.up ? 1 : 0);
  const len = Math.hypot(ix, iy);
  if (len > 0) { ix /= len; iy /= len; }
  if (ix < -0.1) p.facingLeft = true;
  if (ix > 0.1) p.facingLeft = false;

  const baseSpeed = p.inMud ? 115 : p.onIce ? 285 : 235;
  if (p.stunTimer <= 0) {
    if (p.onIce) {
      p.vx += ix * 560 * dt; p.vy += iy * 560 * dt;
      p.vx *= 0.96; p.vy *= 0.96;
      const sp = Math.hypot(p.vx, p.vy);
      if (sp > baseSpeed) { p.vx = (p.vx / sp) * baseSpeed; p.vy = (p.vy / sp) * baseSpeed; }
    } else {
      p.vx = ix * baseSpeed; p.vy = iy * baseSpeed;
    }
  } else {
    p.vx *= 0.9; p.vy *= 0.9;
  }

  const nx = p.x + p.vx * dt;
  if (!isPointBlocked(nx, p.y, 20)) p.x = nx; else p.vx = 0;
  const ny = p.y + p.vy * dt;
  if (!isPointBlocked(p.x, ny, 20)) p.y = ny; else p.vy = 0;

  // Advance Beef's physical leg stride & leave pawprints behind him!
  const speed = Math.hypot(p.vx, p.vy);
  if (speed > 12) {
    p.walkCycle += dt * (speed * 0.068);
    p.stepAccum += speed * dt;
    if (p.stepAccum > 32) {
      p.stepAccum = 0;
      const inTundra = p.x >= WORLD.midX && p.y >= WORLD.midY;
      const fpColor = p.inMud ? "#2e1a0d" : inTundra ? "#7ba9c9" : "#3a2514";
      WORLD.pawprints.push({ x: p.x - (p.facingLeft ? -10 : 10), y: p.y + 14, color: fpColor, life: 1.0 });
    }
  }

  for (const br of WORLD.brambles) {
    const d = Math.hypot(p.x - br.x, p.y - br.y);
    if (d < br.r + 18 && p.stunTimer <= 0) {
      const ang = Math.atan2(p.y - br.y, p.x - br.x);
      p.vx = Math.cos(ang) * 320; p.vy = Math.sin(ang) * 320;
      p.stunTimer = 0.25;
      playHitSound(false);
      document.getElementById("statusBanner").textContent = "🌵 OUCH! Watch out for Canyon Cacti!";
    }
  }

  if (game.predatorGraceTimer > 0) game.predatorGraceTimer = Math.max(0, game.predatorGraceTimer - dt);

  // 🐾 ROAMING WILD ANIMAL PREDATORS: Patrol their biome & CHASE Beef if he gets too close!
  for (const pr of WORLD.predators) {
    const distToBeef = Math.hypot(p.x - pr.x, p.y - pr.y);
    const distFromHome = Math.hypot(pr.x - pr.homeX, pr.y - pr.homeY);

    if (!pr.chasing && game.predatorGraceTimer <= 0 && distToBeef < pr.detectR) {
      pr.chasing = true;
      playAnimalRoar();
      document.getElementById("statusBanner").textContent =
        `⚠️ RUN BEEF!! A roaming ${pr.emoji} ${pr.name} spotted you & is CHASING you!!`;
    } else if (pr.chasing && (distToBeef > pr.leashR || distFromHome > 520)) {
      pr.chasing = false;
      document.getElementById("statusBanner").textContent =
        `💨 Phew! Beef escaped the roaming ${pr.emoji} ${pr.name}! Keep hunting the blue zones!`;
    }

    const oldX = pr.x;
    if (pr.chasing) {
      const ang = Math.atan2(p.y - pr.y, p.x - pr.x);
      pr.x += Math.cos(ang) * pr.chaseSpeed * dt;
      pr.y += Math.sin(ang) * pr.chaseSpeed * dt;
    } else {
      pr.phase += dt * pr.patrolSpeed;
      const tx = pr.homeX + Math.cos(pr.phase) * pr.patrolRx;
      const ty = pr.homeY + Math.sin(pr.phase * 1.25) * pr.patrolRy;
      const ang = Math.atan2(ty - pr.y, tx - pr.x);
      const step = Math.min(Math.hypot(tx - pr.x, ty - pr.y), 72 * dt);
      pr.x += Math.cos(ang) * step;
      pr.y += Math.sin(ang) * step;
    }
    pr.x = Math.max(60, Math.min(WORLD.w - 60, pr.x));
    pr.y = Math.max(60, Math.min(WORLD.h - 60, pr.y));
    if (Math.abs(pr.x - oldX) > 0.2) pr.facingLeft = pr.x < oldX;

    // CAUGHT BY ROAMING WILD ANIMAL BEFORE REACHING THE POOP!
    if (game.predatorGraceTimer <= 0 && Math.hypot(p.x - pr.x, p.y - pr.y) < 42) {
      onWildPredatorCatchBeef(pr);
      return;
    }
  }

  if (WORLD.goldenPoop && Math.hypot(p.x - WORLD.goldenPoop.x, p.y - WORLD.goldenPoop.y) < 42) {
    onBeefEatWildernessPoop(WORLD.goldenPoop);
    return;
  }

  for (const poop of WORLD.poops) {
    if (Math.hypot(p.x - poop.x, p.y - poop.y) < 38) {
      onBeefEatWildernessPoop(poop);
      return;
    }
  }
}

// ============================================================
// 🎨 90s MORTAL KOMBAT ARENA RENDERING (WITH FULL-BODY RIGS!)
// ============================================================
function drawMKHealthBar(x, y, width, label, artKey, hp, displayHp, maxHp, isLeft) {
  const pct = Math.max(0, Math.min(1, hp / maxHp));
  const trailPct = Math.max(0, Math.min(1, displayHp / maxHp));

  ctx2d.save();
  // 90s Painted Fighter Portrait Medallion right next to the MK Health Bar!
  const pSize = 48;
  const px = isLeft ? x : x + width - pSize;
  const py = y - 14;
  ctx2d.fillStyle = "#14080c";
  ctx2d.fillRect(px - 2, py - 2, pSize + 4, pSize + 4);
  if (imgReady(artKey)) ctx2d.drawImage(IMAGES[artKey], px, py, pSize, pSize);
  ctx2d.strokeStyle = "#f5b82e"; ctx2d.lineWidth = 2.5;
  ctx2d.strokeRect(px - 1, py - 1, pSize + 2, pSize + 2);

  const bx = isLeft ? x + pSize + 8 : x;
  const bw = width - pSize - 8;

  ctx2d.font = "900 15px Impact, Arial Black, sans-serif";
  ctx2d.fillStyle = "#ffe394";
  ctx2d.textAlign = isLeft ? "left" : "right";
  ctx2d.shadowColor = "#000"; ctx2d.shadowBlur = 4;
  ctx2d.fillText(label, isLeft ? bx + 2 : bx + bw - 2, y - 4);
  ctx2d.shadowBlur = 0;

  ctx2d.fillStyle = "#14080c"; ctx2d.fillRect(bx, y + 2, bw, 22);

  ctx2d.fillStyle = "#d90429";
  if (isLeft) ctx2d.fillRect(bx + 2, y + 4, (bw - 4) * trailPct, 18);
  else ctx2d.fillRect(bx + 2 + (bw - 4) * (1 - trailPct), y + 4, (bw - 4) * trailPct, 18);

  const barGrad = ctx2d.createLinearGradient(0, y + 2, 0, y + 22);
  barGrad.addColorStop(0, pct < 0.28 ? "#ff4d6d" : "#52ff88");
  barGrad.addColorStop(1, pct < 0.28 ? "#9c0c1c" : "#15803d");
  ctx2d.fillStyle = barGrad;
  if (isLeft) ctx2d.fillRect(bx + 2, y + 4, (bw - 4) * pct, 18);
  else ctx2d.fillRect(bx + 2 + (bw - 4) * (1 - pct), y + 4, (bw - 4) * pct, 18);

  ctx2d.strokeStyle = "#f5b82e"; ctx2d.lineWidth = 2.5;
  ctx2d.strokeRect(bx, y + 2, bw, 22);

  ctx2d.font = "bold 12px Trebuchet MS, sans-serif"; ctx2d.fillStyle = "#fff"; ctx2d.textAlign = "center";
  ctx2d.fillText(`${hp} / ${maxHp}`, bx + bw / 2, y + 17);
  ctx2d.restore();
}

function drawMKPortraitSplash(artKey, name, x, y, size, borderColor, facingRight) {
  ctx2d.save();
  ctx2d.translate(x, y);
  ctx2d.shadowColor = borderColor; ctx2d.shadowBlur = 22;
  ctx2d.beginPath(); ctx2d.roundRect(-size / 2, -size / 2, size, size, 12); ctx2d.clip();
  if (imgReady(artKey)) {
    if (!facingRight) ctx2d.scale(-1, 1);
    ctx2d.drawImage(IMAGES[artKey], -size / 2, -size / 2, size, size);
  }
  ctx2d.restore();
  ctx2d.save();
  ctx2d.translate(x, y);
  ctx2d.strokeStyle = borderColor; ctx2d.lineWidth = 4;
  ctx2d.beginPath(); ctx2d.roundRect(-size / 2, -size / 2, size, size, 12); ctx2d.stroke();
  ctx2d.fillStyle = "rgba(10,6,14,0.86)";
  ctx2d.fillRect(-size / 2 + 6, size / 2 - 28, size - 12, 22);
  ctx2d.font = "900 14px Impact, Arial Black, sans-serif"; ctx2d.fillStyle = "#f5b82e"; ctx2d.textAlign = "center";
  ctx2d.fillText(name.toUpperCase(), 0, size / 2 - 12);
  ctx2d.restore();
}

function drawMKQuotes(x, y, text) {
  if (!text) return;
  ctx2d.save();
  ctx2d.font = "bold 13px Trebuchet MS, sans-serif";
  const textW = ctx2d.measureText(text).width;
  const boxW = Math.min(395, textW + 24);
  const bx = Math.max(12, Math.min(canvas.width - boxW - 12, x - boxW / 2));
  ctx2d.fillStyle = "rgba(12, 8, 18, 0.9)";
  ctx2d.strokeStyle = "#f5b82e"; ctx2d.lineWidth = 2;
  ctx2d.beginPath(); ctx2d.roundRect(bx, y - 16, boxW, 30, 8); ctx2d.fill(); ctx2d.stroke();
  ctx2d.fillStyle = "#fff2cc"; ctx2d.textAlign = "center";
  ctx2d.fillText(text, bx + boxW / 2, y + 4);
  ctx2d.restore();
}

function drawBattleArena(dt) {
  const w = canvas.width; const h = canvas.height;
  const fighter = getActiveFighter();
  const enemy = game.battle.enemy;
  const isWild = game.battle.isWild;
  const isBeastRender = !!game.battle.isBeastRender;
  const isFinalBoss = !!game.battle.isFinalBoss;
  const isR2 = !isBeastRender && game.battle.round >= 2;
  const stageKey = isFinalBoss ? "stage_mk" : (isBeastRender ? "stage_wild" : "stage_mk");
  const enemyArt = isBeastRender ? enemy.art : (isR2 ? enemy.r2Art : enemy.art);

  // 1. Gritty 90s Painted Stage Background
  if (imgReady(stageKey)) {
    ctx2d.drawImage(IMAGES[stageKey], 0, 0, w, h);
    ctx2d.fillStyle = isFinalBoss ? "rgba(28, 12, 6, 0.34)" : "rgba(10, 6, 16, 0.28)";
    ctx2d.fillRect(0, 0, w, h);
  } else {
    const grad = ctx2d.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#240a18"); grad.addColorStop(1, "#0a070f");
    ctx2d.fillStyle = grad; ctx2d.fillRect(0, 0, w, h);
  }
  if (isFinalBoss) {
    const gRim = ctx2d.createRadialGradient(w / 2, h / 2, 120, w / 2, h / 2, w * 0.62);
    gRim.addColorStop(0, "rgba(255, 212, 71, 0)");
    gRim.addColorStop(1, "rgba(245, 184, 46, 0.28)");
    ctx2d.fillStyle = gRim; ctx2d.fillRect(0, 0, w, h);
  }

  // Rising embers
  ctx2d.fillStyle = isFinalBoss ? "rgba(255, 224, 96, 0.85)" : "rgba(255, 180, 50, 0.65)";
  for (const em of game.embers) {
    em.y -= em.vy * dt; em.x += Math.sin(game.time * 2 + em.r) * 14 * dt;
    if (em.y < -10) { em.y = h + 10; em.x = Math.random() * w; }
    ctx2d.beginPath(); ctx2d.arc(em.x, em.y, em.r, 0, Math.PI * 2); ctx2d.fill();
  }

  // Dramatic 90s Mortal Kombat VS Splash Screen (with Painted Portraits!)
  if (game.state === "vs_splash") {
    ctx2d.fillStyle = "rgba(8, 4, 12, 0.78)"; ctx2d.fillRect(0, 0, w, h);
    drawMKPortraitSplash(fighter.art, fighter.name, 240, 215, 220, "#2ee66b", true);
    drawMKPortraitSplash(enemyArt, isWild ? enemy.title : (isR2 ? enemy.r2Title : enemy.title), w - 240, 215, 220, "#e61e35", false);

    ctx2d.font = "900 76px Impact, Arial Black, sans-serif"; ctx2d.textAlign = "center";
    ctx2d.fillStyle = "#f5b82e"; ctx2d.strokeStyle = "#8f0f1d"; ctx2d.lineWidth = 6;
    ctx2d.strokeText("VS", w / 2, 230); ctx2d.fillText("VS", w / 2, 230);

    ctx2d.font = "900 30px Impact, Arial Black, sans-serif"; ctx2d.fillStyle = game.battle.isAmbush ? "#ff4d6d" : isFinalBoss ? "#ffd447" : "#fff";
    ctx2d.fillText(
      game.battle.isAmbush ? "⚠️ WILD AMBUSH!! FREE FIRST HIT FOR THE BEAST!!" : isFinalBoss ? "👑 GRAND FINAL BOSS — ALL 6 SQUAD FIGHTERS!!" : isWild ? "SQUAD KOMBAT — FIGHT!!" : (isR2 ? "ROUND 2 REMATCH — FIGHT!!" : "ROUND 1 — FIGHT!!"),
      w / 2, 390
    );
    return;
  }

  // Contested Steaming Poop Trophy in center floor
  ctx2d.font = "40px sans-serif"; ctx2d.textAlign = "center";
  ctx2d.fillText("💩", w / 2, 378);

  // Sonic Snore Shockwaves
  for (const sw of game.shockwaves) {
    ctx2d.save();
    ctx2d.strokeStyle = `rgba(245, 184, 46, ${sw.alpha})`; ctx2d.lineWidth = 7;
    ctx2d.beginPath(); ctx2d.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2); ctx2d.stroke();
    ctx2d.restore();
  }

  // Compute Full-Body Hero Position (including Beef's 💩 SKY POOP DROP & 🍖 LAWNMOWER CHARGE!)
  let hx = 235 + game.battle.heroDash + game.battle.heroFlyX;
  let hy = 312 + game.battle.heroFlyY;
  let hSpin = game.battle.heroSpin;
  const ia = game.battle.itemAnim;

  if (ia && ia.active && ia.type === "beef_lawnmower") {
    const t = ia.t;
    if (t < 0.24) {
      hx = 235; hy = 312;
    } else if (t < 0.52) {
      const p = (t - 0.24) / 0.28;
      hx = 235 + (625 - 235) * p;
      hy = 312;
    } else if (t < 0.76) {
      hx = 625; hy = 312;
    } else if (t < 0.90) {
      // Leap up into mid-air to SMACK the falling enemy!
      const p = (t - 0.76) / 0.14;
      hx = 625;
      hy = 312 - Math.sin(p * Math.PI) * 145;
    } else {
      const p = (t - 0.90) / 0.10;
      hx = 625 + (235 - 625) * p;
      hy = 312;
    }
  }

  if (game.battle.poopDropActive) {
    const t = game.battle.poopDropT;
    if (t < 0.45) {
      const p = t / 0.45;
      hx = 235 + (685 - 235) * p;
      hy = 312 - Math.sin(p * Math.PI * 0.5) * 205;
    } else if (t < 0.62) {
      hx = 685; hy = 107;
    } else {
      const p = (t - 0.62) / 0.38;
      hx = 685 + (235 - 685) * p;
      hy = 107 + (312 - 107) * p - Math.sin(p * Math.PI) * 55;
      hSpin = -p * Math.PI * 2;
    }
  }

  const ex = 685 + game.battle.enemyDash + game.battle.enemyFlyX;
  const ey = 312 + game.battle.enemyFlyY;

  // 🔥 Team-Up Combo Assist: Full-body Beef leaps in right next to his teammate!
  if (game.battle.comboAnimTimer > 0 && fighter.id !== "beef") {
    drawCombatBeef(ctx2d, hx - 95, hy - 10, { name: "pounce", t: 0.5 }, false, true, game.stink, game.time, 0);
  }

  // Draw Full-Body Articulated HERO (Left! Supports Special Shop Outfits!)
  const hideHeroInCar = ia && ia.active && ia.type === "winged_car" && ia.t > 0.1 && ia.t < 0.92;
  if (!hideHeroInCar) {
    if (fighter.id === "beef") {
      drawCombatBeef(ctx2d, hx, hy, game.battle.heroPose, game.battle.heroFlash > 0, true, game.stink, game.time, hSpin);
    } else {
      const heroIsBuff = fighter.id === "ben" ? game.battle.benBuffMode : true;
      const wearingOutfit = !!(game.equippedOutfits && game.equippedOutfits[fighter.id]);
      drawCombatHuman(ctx2d, fighter.id, heroIsBuff, hx, hy, game.battle.heroPose, game.battle.heroFlash > 0, true, game.time, hSpin, wearingOutfit);
    }
  }

  // Draw Full-Body Articulated ENEMY (Right! Squishes flat briefly when Ella drives over them!)
  ctx2d.save();
  if (game.battle.enemySquish > 0) {
    ctx2d.translate(ex, ey + 70);
    ctx2d.scale(1.35, 0.38);
    ctx2d.translate(-ex, -(ey + 70));
  }
  if (isFinalBoss) {
    drawCombatLexi(ctx2d, ex, ey, game.battle.enemyPose, game.battle.enemyFlash > 0, game.time, game.battle.enemySpin);
  } else if (isBeastRender) {
    drawCombatWildAnimal(ctx2d, enemy.id, ex, ey, game.battle.enemyPose, game.battle.enemyFlash > 0, game.time, game.battle.enemySpin);
  } else {
    drawCombatHuman(ctx2d, enemy.id, isR2, ex, ey, game.battle.enemyPose, game.battle.enemyFlash > 0, false, game.time, game.battle.enemySpin, false);
  }
  ctx2d.restore();

  // ⚡ Draw Active Shop Item Ultimate Props & Visual Effects (Excalibur, Winged Car, Mustache Whip, Pillow, Nuclear Fart, Food Bowl!)
  drawItemSpecialOverlay(ctx2d, game.battle, hx, hy, ex, ey, game.time);

  // 💩 Poop Hat Splat on Enemy's Head!
  if (game.battle.enemyPoopHat && !game.battle.enemyFlyActive) {
    ctx2d.font = "38px sans-serif"; ctx2d.textAlign = "center";
    ctx2d.fillText("💩", ex, ey - 110);
  }

  // Top Mortal Kombat Health Bars + Painted Portraits (Hero bar physically grows longer with Shop HP Upgrades!)
  const heroMaxHp = getFighterMaxHp(fighter);
  const heroHp = game.battle.squadHp[fighter.id] ?? heroMaxHp;
  const heroBarWidth = 385 + (game.hpUpgrades || 0) * 8;
  const heroArtKey = fighter.id === "ben" ? (game.battle.benBuffMode ? "swole_ben" : "ben") : fighter.art;
  const heroDisplayName = fighter.id === "ben" ? (game.battle.benBuffMode ? "SWOLE BEN" : "NORMAL BEN") : fighter.name.toUpperCase();
  const hpBoostTag = game.hpUpgrades > 0 ? ` ❤️+${game.hpUpgrades * HEALTH_BAR_UPGRADE.hpPerLevel}` : "";
  const heroLabel = `${heroDisplayName}${game.battle.isWild ? " (SQUAD)" : ""}${hpBoostTag}`;
  const enemyLabel = isWild ? enemy.title : (isR2 ? enemy.r2Title : enemy.title);
  drawMKHealthBar(20, 32, heroBarWidth, heroLabel, heroArtKey, heroHp, game.battle.heroDisplayHp, heroMaxHp, true);
  drawMKHealthBar(w - 405, 32, 385, enemyLabel, enemyArt, game.battle.enemyHp, game.battle.enemyDisplayHp, game.battle.enemyMaxHp, false);

  ctx2d.font = "900 32px Impact, Arial Black, sans-serif"; ctx2d.textAlign = "center"; ctx2d.fillStyle = "#f5b82e";
  ctx2d.fillText("VS", w / 2, 54);

  drawMKQuotes(235, 114, game.battle.heroQuote);
  drawMKQuotes(685, 114, game.battle.enemyQuote);

  // Blazing Team-Up Combo Banner
  if (game.battle.comboAnimTimer > 0) {
    ctx2d.save();
    ctx2d.fillStyle = "rgba(143, 15, 29, 0.88)"; ctx2d.fillRect(0, 134, w, 52);
    ctx2d.strokeStyle = "#ffd447"; ctx2d.lineWidth = 3; ctx2d.strokeRect(0, 134, w, 52);
    ctx2d.font = "900 28px Impact, Arial Black, sans-serif"; ctx2d.textAlign = "center"; ctx2d.fillStyle = "#ffe394";
    ctx2d.fillText(game.battle.comboBannerText, w / 2, 170);
    ctx2d.restore();
  }

  // POOPALITY Victory Banner
  if (game.state === "boss_end") {
    ctx2d.save();
    ctx2d.fillStyle = "rgba(10, 4, 14, 0.72)"; ctx2d.fillRect(0, 150, w, 106);
    ctx2d.font = "900 52px Impact, Arial Black, sans-serif"; ctx2d.textAlign = "center";
    ctx2d.fillStyle = game.battle.result === "win" ? "#f5b82e" : "#e61e35";
    ctx2d.strokeStyle = "#000"; ctx2d.lineWidth = 6;
    const msg = game.battle.result === "win"
      ? (isFinalBoss ? `🎉 CONGRATULATIONS!! YOU BEAT LEXI!! 🎉` : `POOPALITY!! ${fighter.name.toUpperCase()} WINS!!`)
      : `${enemy.name.toUpperCase()} WINS!!`;
    ctx2d.strokeText(msg, w / 2, 220); ctx2d.fillText(msg, w / 2, 220);
    ctx2d.restore();
  }
}

function drawProjectilesAndParticles(dt) {
  for (let i = game.projectiles.length - 1; i >= 0; i--) {
    const pr = game.projectiles[i];
    pr.t += dt * pr.speed;
    if (pr.t >= 1) { game.projectiles.splice(i, 1); if (pr.onHit) pr.onHit(); continue; }
    const x = pr.startX + (pr.toX - pr.startX) * pr.t;
    const arc = pr.startX === pr.toX ? 0 : Math.sin(pr.t * Math.PI) * -45;
    const y = pr.startY + (pr.toY - pr.startY) * pr.t + arc;
    ctx2d.font = "44px sans-serif"; ctx2d.textAlign = "center"; ctx2d.fillText(pr.emoji, x, y);
  }

  for (let i = game.particles.length - 1; i >= 0; i--) {
    const p = game.particles[i];
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt * 0.9;
    if (p.life <= 0) { game.particles.splice(i, 1); continue; }
    ctx2d.save(); ctx2d.globalAlpha = Math.max(0, p.life);
    ctx2d.font = "30px sans-serif"; ctx2d.fillText(p.emoji, p.x, p.y);
    ctx2d.restore();
  }
}

// ============================================================
// 🔄 MAIN 60 FPS GAME LOOP
// ============================================================
let lastTime = performance.now();

function gameLoop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  game.time += dt;

  if (activeTab === "poop") {
    if (game.shake > 0) game.shake = Math.max(0, game.shake - dt * 34);

    if (game.state === "explore") {
      if (!game.shopOpen && !game.bossModalOpen && !game.ambushModalOpen && !game.congratsModalOpen && !game.christmasModalOpen) updateWilderness(dt);
      drawWildernessScene(ctx2d, canvas, game.player, game.time);
    } else {
      const b = game.battle;
      const fighter = getActiveFighter();
      const curHeroHp = b.squadHp[fighter.id] ?? fighter.maxHp;

      b.heroDisplayHp += (curHeroHp - b.heroDisplayHp) * Math.min(1, dt * 6);
      b.enemyDisplayHp += (b.enemyHp - b.enemyDisplayHp) * Math.min(1, dt * 6);

      // Advance articulated limb pose timers!
      if (b.heroPose.name !== "idle" && b.heroPose.name !== "ko") {
        b.heroPose.t += dt / b.heroPose.dur;
        if (b.heroPose.t >= 1) b.heroPose = { name: "idle", t: 0, dur: 0.7 };
      }
      if (b.enemyPose.name !== "idle" && b.enemyPose.name !== "ko") {
        b.enemyPose.t += dt / b.enemyPose.dur;
        if (b.enemyPose.t >= 1) b.enemyPose = { name: "idle", t: 0, dur: 0.7 };
      }

      // Smooth dash return
      if (b.heroDash > 0 && b.heroPose.t > 0.55) b.heroDash = Math.max(0, b.heroDash - dt * 650);
      else if (b.heroDash > 0 && b.heroPose.name === "idle") b.heroDash = Math.max(0, b.heroDash - dt * 650);
      if (b.enemyDash < 0 && b.enemyPose.t > 0.55) b.enemyDash = Math.min(0, b.enemyDash + dt * 650);
      else if (b.enemyDash < 0 && b.enemyPose.name === "idle") b.enemyDash = Math.min(0, b.enemyDash + dt * 650);

      if (b.enemyFlash > 0) b.enemyFlash = Math.max(0, b.enemyFlash - dt);
      if (b.heroFlash > 0) b.heroFlash = Math.max(0, b.heroFlash - dt);
      if (b.tagFlash > 0) b.tagFlash = Math.max(0, b.tagFlash - dt);
      if (b.comboAnimTimer > 0) b.comboAnimTimer = Math.max(0, b.comboAnimTimer - dt);
      if (b.enemySquish > 0) b.enemySquish = Math.max(0, b.enemySquish - dt);

      // ⚡ Advance All 6 Legendary Shop Item Ultimate Animations!
      if (b.itemAnim && b.itemAnim.active) {
        const ia = b.itemAnim;
        ia.t += dt / ia.dur;

        // 🍖 Beef's 4-Phase Power Food Lawnmower Sky-Flick Smash!
        if (ia.type === "beef_lawnmower") {
          if (ia.t >= 0.24 && !ia.phase2Done) {
            ia.phase2Done = true;
            playLawnmowerSound();
            addParticles(245, 315, "🌿", 8);
          }
          // Phase 3: Flick enemy SUPER HIGH up into the sky!
          if (ia.t >= 0.52 && ia.t < 0.80) {
            const p = (ia.t - 0.52) / 0.28;
            // Arcs from 0 up to -330 peak, then down to -140 right in Beef's mid-air strike zone!
            b.enemyFlyY = -Math.sin(p * Math.PI * 0.86) * 330;
            b.enemySpin = p * Math.PI * 5;
            if (!ia.flickSounded) {
              ia.flickSounded = true;
              playBoingJump();
              b.enemyQuote = "WHOAAA!! HE FLICKED ME INTO THE CLOUDS!!";
              addParticles(685, 290, "💨", 8);
            }
          }
          // Phase 4: Beef leaps up & SMACKS the enemy out of mid-air, slamming them into the ground!
          if (ia.t >= 0.80 && !ia.hitDone) {
            ia.hitDone = true;
            addParticles(685, 175, "💥", 14);
            addParticles(685, 175, "🍖", 8);
            game.shake = 24;
            damageEnemy(ia.dmg, "OUCH!! LAWNMOWER SKY-SMASHED!!");
            document.getElementById("statusBanner").textContent =
              `🍖💥 LAWNMOWER SKY-FLICK SMASH!! Beef launched ${b.enemy.name} into the sky & SMACKED them for ${ia.dmg} MASSIVE damage!!`;
          }
          if (ia.t >= 0.80 && ia.t < 0.92) {
            const p = (ia.t - 0.80) / 0.12;
            b.enemyFlyY = -140 * (1 - p);
            b.enemySpin = (1 - p) * Math.PI * 2;
          } else if (ia.t >= 0.92) {
            b.enemyFlyY = 0; b.enemySpin = 0;
          }
        } else if (ia.type === "winged_car") {
          if (ia.t >= 0.58 && !ia.hitDone) {
            ia.hitDone = true;
            b.enemySquish = 0.65;
            addParticles(685, 260, "🪽", 10);
            addParticles(685, 260, "💥", 10);
            damageEnemy(ia.dmg, "WHOA!! JUST GOT RUN OVER BY A WINGED CAR!!");
            document.getElementById("statusBanner").textContent =
              `🪽🚗 ROADKILL!! Ella drove her Winged Car right over ${b.enemy.name} for ${ia.dmg} MASSIVE damage!!`;
          }
        } else {
          // Excalibur, Pillow Snore, Mustache Whip, Enhanced Nuclear Fart!
          if (ia.t >= 0.54 && !ia.hitDone) {
            ia.hitDone = true;
            const fx = ia.type === "excalibur" ? "⚡" : ia.type === "pillow_snore" ? "💤" : ia.type === "mustache_whip" ? "💥" : "☢️";
            const msg = ia.type === "excalibur"
              ? `🗡️⚡ EXCALIBUR SLASH!! Normal Ben sliced ${b.enemy.name} for ${ia.dmg} MASSIVE damage!!`
              : ia.type === "pillow_snore"
              ? `🛌💤 ULTRA NAP SNORE!! Papa shook the universe for ${ia.dmg} damage & weakened ${b.enemy.name}!!`
              : ia.type === "mustache_whip"
              ? `🥸⚡ MEGA MUSTACHE WHIP!! Uncle T lashed ${b.enemy.name} for ${ia.dmg} MASSIVE damage!!`
              : `💨☢️ NUCLEAR ENHANCED FART!! Stacy obliterated ${b.enemy.name} for ${ia.dmg} MASSIVE damage!!`;
            const react = ia.type === "excalibur" ? "THAT SWORD IS LEGENDARY!!"
              : ia.type === "pillow_snore" ? "MY EARS!! TOO COZY, TOO LOUD!!"
              : ia.type === "mustache_whip" ? "OW!! WHIPPED BY A MUSTACHE!!"
              : "MY NOSE!! THAT FART ENHANCER IS UNSTOPPABLE!!";
            addParticles(685, 240, fx, 12);
            addParticles(685, 240, "💥", 8);
            if (ia.type === "pillow_snore") game.shake = 26;
            damageEnemy(ia.dmg, react);
            document.getElementById("statusBanner").textContent = msg;
          }
        }

        if (ia.t >= 1.0) {
          ia.active = false;
          b.enemyFlyY = 0; b.enemySpin = 0;
        }
      }

      for (let i = game.shockwaves.length - 1; i >= 0; i--) {
        game.shockwaves[i].radius += dt * 460;
        game.shockwaves[i].alpha -= dt * 1.1;
        if (game.shockwaves[i].alpha <= 0) game.shockwaves.splice(i, 1);
      }

      // 💩 Beef Sky Poop Drop Arc
      if (b.poopDropActive) {
        b.poopDropT += dt * 0.92;
        b.heroPose = { name: "poop_drop", t: b.poopDropT, dur: 1 };
        if (b.poopDropT >= 0.47 && !b.poopDropped) {
          b.poopDropped = true;
          playMegaFartSound();
          const dmg = b.poopDropDmg;
          launchProjectile(685, 130, 685, 250, "💩", 4.6, () => {
            b.enemyPoopHat = true;
            addParticles(685, 240, "💩", 9);
            addParticles(685, 240, "💨", 7);
            damageEnemy(dmg, "EWWW!! BEEF POOPED RIGHT ON MY HEAD!!");
            document.getElementById("statusBanner").textContent =
              `💩💥 SKY POOP DROP!! Beef jumped up & pooped right on ${b.enemy.name}'s head for ${dmg} HUGE damage!!`;
          });
        }
        if (b.poopDropT >= 1.0) { b.poopDropActive = false; b.poopDropT = 0; b.heroPose = { name: "idle", t: 0, dur: 0.7 }; }
      }

      // Hero Fly-Off-Screen (Swole Ben Punch)
      if (b.heroFlyActive) {
        b.heroFlyTimer -= dt;
        if (b.heroFlyTimer > 0.45) { b.heroFlyX -= dt * 780; b.heroFlyY -= dt * 240; b.heroSpin -= dt * 18; }
        else if (curHeroHp > 0) {
          b.heroFlyX += (0 - b.heroFlyX) * Math.min(1, dt * 10);
          b.heroFlyY += (0 - b.heroFlyY) * Math.min(1, dt * 10);
          b.heroSpin = 0;
        }
        if (b.heroFlyTimer <= 0) {
          b.heroFlyActive = false; b.heroFlyX = 0; b.heroFlyY = 0; b.heroSpin = 0;
          resolveAfterHeroHit();
        }
      }

      // Enemy Fly-Off-Screen (Playing as Swole Ben!)
      if (b.enemyFlyActive) {
        b.enemyFlyTimer -= dt;
        if (b.enemyFlyTimer > 0.45) { b.enemyFlyX += dt * 800; b.enemyFlyY -= dt * 240; b.enemySpin += dt * 18; }
        else if (b.enemyHp > 0) {
          b.enemyFlyX += (0 - b.enemyFlyX) * Math.min(1, dt * 10);
          b.enemyFlyY += (0 - b.enemyFlyY) * Math.min(1, dt * 10);
          b.enemySpin = 0;
        }
        if (b.enemyFlyTimer <= 0) {
          b.enemyFlyActive = false; b.enemyFlyX = 0; b.enemyFlyY = 0; b.enemySpin = 0;
          if (b.enemyHp <= 0) finishBattle("win");
          else scheduleEnemyTurn();
        }
      }

      if (game.state === "vs_splash") {
        game.stateTimer -= dt;
        if (game.stateTimer <= 0) {
          if (b.ambushFirstHitPending) {
            b.ambushFirstHitPending = false;
            game.state = "boss_anim";
            document.getElementById("statusBanner").textContent =
              `⚠️ SURPRISE AMBUSH!! ${b.enemy.title} STRIKES FIRST BEFORE YOU CAN REACT!!`;
            updateControlsUI();
            runEnemyTurn();
          } else {
            game.state = "boss_player";
            document.getElementById("statusBanner").textContent = b.isWild
              ? `⚔️ FIGHT!! Pick ${fighter.name}'s move (1–${fighter.moves.length}) OR click any Squad teammate to TAG-SWITCH!`
              : "⚔️ FIGHT!! Pick Beef's move below (Keys 1–5)!";
            updateControlsUI();
          }
        }
      } else if (game.state === "boss_anim") {
        if (b.pendingEnemyTurn && !b.heroStrikePending && game.projectiles.length === 0 && !b.poopDropActive && !b.enemyFlyActive && !(b.itemAnim && b.itemAnim.active)) {
          game.stateTimer -= dt;
          if (game.stateTimer <= 0) runEnemyTurn();
        }
      } else if (game.state === "boss_end") {
        game.stateTimer -= dt;
        if (game.stateTimer <= 0) {
          game.state = "explore";
          document.getElementById("statusBanner").textContent =
            "🌲 Back in the Wilderness! Walk Beef (WASD / Arrows) to track down the next steaming poop!";
          updateAllUI();
        }
      }

      ctx2d.save();
      if (game.shake > 0) ctx2d.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
      drawBattleArena(dt);
      drawProjectilesAndParticles(dt);
      ctx2d.restore();
    }
  }

  requestAnimationFrame(gameLoop);
}

// ============================================================
// 🎛️ SOUNDBOARD LAB
// ============================================================
const SOUNDS = [
  { id: "squeak",   key: "1", emoji: "🧸", name: "Squeaky Toy", color: "#a81022", play: playSqueakyToy },
  { id: "doorbell", key: "2", emoji: "🚪", name: "Doorbell",    color: "#c95b12", play: playDoorbell },
  { id: "treats",   key: "3", emoji: "🥓", name: "Treat Bag",   color: "#a87e14", play: playTreatBag },
  { id: "whistle",  key: "4", emoji: "😗", name: "Whistle",     color: "#3d7a1c", play: playWhistle },
  { id: "bark",     key: "5", emoji: "🐶", name: "Dog Bark",    color: "#155d8f", play: playBark },
  { id: "meow",     key: "6", emoji: "🐱", name: "Sneaky Cat",  color: "#5c2680", play: playMeow },
  { id: "siren",    key: "7", emoji: "🚨", name: "Howl Siren",  color: "#9e1c5c", play: playSiren },
  { id: "duck",     key: "8", emoji: "🦆", name: "Rubber Duck", color: "#0c6e8f", play: playDuck },
];
let scores = JSON.parse(localStorage.getItem("beefScores") || "{}");
let currentSoundId = null; let bounceTimer = null;
function saveScores() { localStorage.setItem("beefScores", JSON.stringify(scores)); }
function triggerSound(sound) {
  currentSoundId = sound.id; sound.play();
  const avatar = document.getElementById("beefAvatar"); avatar.classList.add("excited");
  clearTimeout(bounceTimer); bounceTimer = setTimeout(() => avatar.classList.remove("excited"), 900);
  document.querySelectorAll(".sound-btn").forEach((btn) => btn.classList.toggle("selected", btn.dataset.id === sound.id));
  document.getElementById("lastPlayed").innerHTML = `Last sound: <strong>${sound.emoji} ${sound.name}</strong> — Now tap how Beef reacted!`;
}
function scoreReaction(points, emoji) {
  if (!currentSoundId) return;
  scores[currentSoundId] = (scores[currentSoundId] || 0) + points; saveScores();
  renderBoard(); renderLeaderboard();
  if (points >= 25) spawnFloaters(emoji, 10); else if (points > 0) spawnFloaters(emoji, 4);
}
function resetScores() { scores = {}; saveScores(); renderBoard(); renderLeaderboard(); }
function renderBoard() {
  const grid = document.getElementById("soundGrid"); grid.innerHTML = "";
  SOUNDS.forEach((sound) => {
    const btn = document.createElement("button");
    btn.className = "sound-btn" + (sound.id === currentSoundId ? " selected" : "");
    btn.dataset.id = sound.id;
    btn.style.background = `linear-gradient(180deg, ${sound.color}, #140e1a)`;
    btn.innerHTML = `<span class="key-hint">${sound.key}</span><span class="sound-emoji">${sound.emoji}</span><span class="sound-name">${sound.name}</span><span class="sound-pts">${scores[sound.id] || 0} pts</span>`;
    btn.onclick = () => triggerSound(sound);
    grid.appendChild(btn);
  });
}
function renderLeaderboard() {
  const list = document.getElementById("leaderboard"); const totalEl = document.getElementById("totalScore");
  const ranked = [...SOUNDS].sort((a, b) => (scores[b.id] || 0) - (scores[a.id] || 0));
  totalEl.textContent = ranked.reduce((sum, s) => sum + (scores[s.id] || 0), 0);
  list.innerHTML = "";
  ranked.slice(0, 5).forEach((sound, index) => {
    const pts = scores[sound.id] || 0; const medal = index === 0 && pts > 0 ? "👑" : `#${index + 1}`;
    const li = document.createElement("li"); li.className = "leaderboard-item" + (index === 0 && pts > 0 ? " top" : "");
    li.innerHTML = `<span>${medal} ${sound.emoji} ${sound.name}</span><span>${pts} pts</span>`;
    list.appendChild(li);
  });
}
document.getElementById("volumeSlider").addEventListener("input", (e) => { document.getElementById("volumeLabel").textContent = Math.round(e.target.value * 100) + "%"; });
document.getElementById("pitchSlider").addEventListener("input", (e) => { document.getElementById("pitchLabel").textContent = parseFloat(e.target.value).toFixed(2) + "x"; });

// Keyboard Controls
window.addEventListener("keydown", (e) => {
  if (activeTab === "sound") {
    const match = SOUNDS.find((s) => s.key === e.key);
    if (match) triggerSound(match);
    return;
  }
  if (game.christmasModalOpen) {
    if (e.key === "Escape" || e.key === "Enter") closeChristmasModal();
    return;
  }
  if (game.congratsModalOpen) {
    if (e.key === "Escape" || e.key === "Enter") closeCongratsModal();
    return;
  }
  if (game.ambushModalOpen) {
    if (e.key === "Escape") confirmAmbushFight(false);
    return;
  }
  if (game.shopOpen) {
    if (e.key === "Escape") closeCatShop();
    return;
  }
  if (game.bossModalOpen) {
    if (e.key === "Escape") closeBossSelectModal();
    return;
  }
  if (game.state === "explore") {
    const k = e.key.toLowerCase();
    if (k === "w" || e.key === "ArrowUp")    { e.preventDefault(); keysHeld.up = true; }
    if (k === "s" || e.key === "ArrowDown")  { e.preventDefault(); keysHeld.down = true; }
    if (k === "a" || e.key === "ArrowLeft")  { e.preventDefault(); keysHeld.left = true; }
    if (k === "d" || e.key === "ArrowRight") { e.preventDefault(); keysHeld.right = true; }
  } else if (game.state === "boss_player") {
    if (e.key === "Tab") { e.preventDefault(); cycleTagFighter(); return; }
    if (e.key.toLowerCase() === "c") { executeBeefTeamUpCombo(); return; }
    if (e.key.toLowerCase() === "b") { toggleBenBuffMode(); return; }
    if (e.key.toLowerCase() === "z") {
      const f = getActiveFighter();
      const st = STARTER_SHOP_ITEMS.find((i) => i.ownerId === f.id && game.ownedStarterItems[i.id]);
      if (st) executeStarterItemMove(st);
      return;
    }
    if (e.key.toLowerCase() === "x") {
      const f = getActiveFighter();
      const it = SHOP_ITEMS.find((i) => i.ownerId === f.id && game.ownedItems[i.id]);
      if (it) executeShopItemUltimate(it);
      return;
    }
    const fighter = getActiveFighter();
    const move = fighter.moves.find((m) => m.key === e.key);
    if (move) {
      if (fighter.id === "ben" && move.id === "ben_punch" && !game.battle.benBuffMode) {
        playErrorBuzz();
        document.getElementById("statusBanner").textContent = "🔒 Switch Ben to SWOLE MODE (Key B) for Ultra Muscle Punch!";
        return;
      }
      executeHeroMove(move);
    }
  }
});

window.addEventListener("keyup", (e) => {
  const k = e.key.toLowerCase();
  if (k === "w" || e.key === "ArrowUp")    keysHeld.up = false;
  if (k === "s" || e.key === "ArrowDown")  keysHeld.down = false;
  if (k === "a" || e.key === "ArrowLeft")  keysHeld.left = false;
  if (k === "d" || e.key === "ArrowRight") keysHeld.right = false;
});

// 🚀 BOOT THE GAME!
loadGameProgress();
buildWildernessObstacles();
spawnWildernessPoops(game.player.x, game.player.y);
updateAllUI();
renderBoard();
renderLeaderboard();
openChristmasModal();
requestAnimationFrame(gameLoop);
