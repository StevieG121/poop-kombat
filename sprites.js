// ============================================================
// 🥋 SPRITES.JS — Realistic 90s Mortal Kombat Transparent Sprite Engine!
// Renders REAL cut-out full-body sprites with dynamic fighting physics,
// attack-pose frame swaps, motion afterimages, squash/stretch, & spins!
// ============================================================

// Helper: draw a transparent full-body realistic sprite anchored at its FEET (x, groundY)
function drawAnchoredSprite(ctx, imgKey, x, groundY, targetH, flipX, scaleX, scaleY, rot, alpha, flashWhite) {
  if (!imgReady(imgKey)) return false;
  const img = IMAGES[imgKey];
  const aspect = img.naturalWidth / img.naturalHeight;
  const drawH = targetH;
  const drawW = drawH * aspect;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, groundY);
  if (rot !== 0) ctx.rotate(rot);
  ctx.scale((flipX ? -1 : 1) * scaleX, scaleY);

  if (flashWhite) {
    ctx.filter = "brightness(2.4) contrast(1.2)";
  }
  ctx.drawImage(img, -drawW / 2, -drawH, drawW, drawH);
  ctx.filter = "none";
  ctx.restore();
  return true;
}

// ============================================================
// 🐶 REALISTIC FULL-BODY WALKING BEEF IN THE WILDERNESS
// (Natural real Beef — NO clothes, NO headband!)
// ============================================================
function drawWildernessBeef(ctx, x, y, walkCycle, dirX, dirY, isMoving, inMud, onIce, time) {
  const facingLeft = dirX < -0.15;
  // Alternate between idle/stand and mid-stride walking sprite as Beef steps!
  const stepPhase = Math.sin(walkCycle);
  const useWalkFrame = isMoving && stepPhase > 0;
  const bob = isMoving ? Math.abs(Math.sin(walkCycle)) * -6 : Math.sin(time * 4) * 1.2;
  const tilt = isMoving ? Math.sin(walkCycle) * 0.065 : 0;
  const stretchX = isMoving ? 1 + Math.abs(stepPhase) * 0.06 : 1;
  const stretchY = isMoving ? 1 - Math.abs(stepPhase) * 0.04 : 1;

  // Soft realistic ground shadow
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.48)";
  ctx.beginPath();
  ctx.ellipse(x, y + 18, 34, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  if (inMud && isMoving) {
    ctx.strokeStyle = "rgba(110, 74, 42, 0.78)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(x, y + 18, 28 + Math.sin(time * 14) * 5, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (onIce) {
    ctx.strokeStyle = "rgba(215, 245, 255, 0.75)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y + 18, 30, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  const hasKingBeef = typeof game !== "undefined" && game.equippedOutfits && game.equippedOutfits.beef && imgReady("spr_outfit_beef");
  const key = hasKingBeef
    ? "spr_outfit_beef"
    : (useWalkFrame && imgReady("spr_beef_walk") ? "spr_beef_walk" : "spr_beef_idle");
  const drawn = drawAnchoredSprite(ctx, key, x, y + 20 + bob, 76, facingLeft, stretchX, stretchY, tilt, 1.0, false);

  // Fallback portrait token if sprite hasn't loaded yet
  if (!drawn && imgReady("beef")) {
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(IMAGES.beef, x - 26, y - 26, 52, 52);
    ctx.restore();
  }
}

// ============================================================
// 🥊 SHARED 90s MORTAL KOMBAT REALISTIC SPRITE ANIMATOR
// Computes dynamic martial-arts squash/stretch, lean, flip,
// afterimages, & Idle-vs-Attack frame switching!
// ============================================================
function computeCombatTransform(pose, time, isBeast = false) {
  const name = pose.name || "idle";
  const t = pose.t || 0;
  const breath = Math.sin(time * 6.0);

  let dx = 0, dy = 0, rot = 0;
  let sx = 1 + breath * 0.018;
  let sy = 1 - breath * 0.022;
  let useAttackSprite = false;
  let spinBackwards = false;
  let afterimages = 0;

  if (name === "idle") {
    // Classic 90s MK rhythmic guard bounce!
    dy = Math.abs(Math.sin(time * 5.2)) * -4;
  } else if (name === "punch" || name === "kick" || name === "pounce" || name === "claw") {
    if (t < 0.24) {
      // Wind-up crouch!
      const p = t / 0.24;
      dx = -16 * p; sy = 1 - 0.1 * p; sx = 1 + 0.08 * p; rot = -0.1 * p;
    } else if (t < 0.78) {
      // Explosive strike frame!
      useAttackSprite = true;
      afterimages = 2;
      const p = Math.sin(((t - 0.24) / 0.54) * Math.PI);
      dx = 26 * p; dy = (name === "pounce" ? -34 : -10) * p;
      sx = 1 + 0.1 * p; sy = 1 - 0.04 * p; rot = 0.08 * p;
    }
  } else if (name === "mega_punch") {
    // 💪 SWOLE BEN WIND-UP & GIANT HAYMAKER!
    if (t < 0.36) {
      const p = t / 0.36;
      dx = -28 * p; dy = 8 * p; sx = 1 + 0.14 * p; sy = 1 - 0.12 * p; rot = -0.16 * p;
    } else if (t < 0.85) {
      useAttackSprite = true;
      afterimages = 3;
      const p = Math.min(1, (t - 0.36) / 0.16);
      dx = 44 * p; dy = -14 * p; sx = 1.15; sy = 1.05; rot = 0.12 * p;
    }
  } else if (name === "hair_whip") {
    if (t < 0.26) {
      const p = t / 0.26; rot = -0.18 * p; dx = -14 * p;
    } else if (t < 0.82) {
      useAttackSprite = true; afterimages = 2;
      const p = Math.sin(((t - 0.26) / 0.56) * Math.PI);
      dx = 30 * p; rot = 0.14 * p; sx = 1 + 0.12 * p;
    }
  } else if (name === "kiss_fart") {
    if (t < 0.42) {
      const p = Math.sin((t / 0.42) * Math.PI);
      dx = 26 * p; rot = 0.16 * p;
    } else if (t < 0.92) {
      spinBackwards = true; // SPINS 180° AROUND TO FART!
      useAttackSprite = true;
      dy = 10; rot = 0.18; sx = 1.08; sy = 0.92;
    }
  } else if (name === "fart") {
    if (t > 0.12 && t < 0.88) {
      spinBackwards = true;
      useAttackSprite = true;
      dy = 12; rot = 0.18; sx = 1.08; sy = 0.92;
    }
  } else if (name === "snore" || name === "roar" || name === "burp") {
    useAttackSprite = t > 0.18 && t < 0.86;
    const p = Math.sin(t * Math.PI);
    sx = 1 + (name === "snore" ? 0.18 : 0.1) * p;
    sy = 1 + 0.08 * p;
    rot = (name === "snore" ? -0.14 : -0.06) * p;
  } else if (name === "zoomies") {
    useAttackSprite = true;
    afterimages = 3;
    dy = Math.abs(Math.sin(t * Math.PI * 8)) * -20;
    sx = 1.14; sy = 0.92;
  } else if (name === "lawnmower") {
    useAttackSprite = t > 0.72;
    afterimages = t > 0.24 && t < 0.75 ? 3 : 0;
    rot = t > 0.24 && t < 0.52 ? 0.24 : (t >= 0.52 && t < 0.72 ? -0.35 : 0);
    dy = t > 0.24 && t < 0.52 ? 12 : 0;
    sx = t > 0.24 && t < 0.52 ? 1.14 : 1.0;
    sy = t > 0.24 && t < 0.52 ? 0.88 : 1.0;
  } else if (name === "butt_check") {
    // 💥 LEXI'S MEGA BUTT CHECK — whips rear-first and hip-checks straight through the target!
    const s = Math.sin(Math.min(1, t * 1.12) * Math.PI);
    useAttackSprite = true;
    dx = s * 130;
    dy = -Math.sin(t * Math.PI) * 32;
    rot = s * 0.22;
    sx = 1 + s * 0.22;
    sy = 1 - s * 0.08;
    afterimages = 3;
  } else if (name === "wet_beard") {
    // 💦 LEXI'S WET BEARD SHAKE — violently shakes her long soaked chin hair side-to-side spraying water!
    const shake = Math.sin(t * 54);
    dx = 24 + shake * 16;
    dy = -Math.abs(shake) * 8;
    rot = shake * 0.16;
    sx = 1 + Math.abs(shake) * 0.12;
    sy = 1 - Math.abs(shake) * 0.06;
    afterimages = 2;
  } else if (name === "face_lick") {
    // 👅 LEXI'S MEGA FACE LICK — lunges right up to the opponent's face and gives a giant wet slurp!
    const p = Math.sin(t * Math.PI);
    dx = p * 110;
    dy = -p * 26;
    rot = -p * 0.15;
    sx = 1 + p * 0.14;
    sy = 1 - p * 0.06;
    afterimages = 2;
  } else if (name === "poop_drop") {
    useAttackSprite = t > 0.15 && t < 0.72;
    rot = t < 0.45 ? -0.22 : (t < 0.62 ? 0.15 : 0);
  } else if (name === "heal") {
    const p = Math.sin(t * Math.PI);
    dy = -12 * p; sy = 1 + 0.08 * p;
  } else if (name === "hit") {
    const p = Math.sin(t * Math.PI);
    dx = -20 * p; dy = -8 * p; rot = -0.22 * p; sx = 0.94; sy = 1.04;
  } else if (name === "ko") {
    dy = 14; rot = -1.35; sy = 0.92;
  }

  return { dx, dy, rot, sx, sy, useAttackSprite, spinBackwards, afterimages };
}

// 🐶 FULL-BODY REALISTIC NATURAL BEEF IN BATTLE (Or 👑 Royal King Beef Outfit!)
function drawCombatBeef(ctx, x, y, pose, hurtFlash, facingRight, stink, time, spinAngle = 0) {
  const groundY = y + 66;
  const tr = computeCombatTransform(pose, time, true);
  const flipX = !facingRight;
  const dir = facingRight ? 1 : -1;

  // Ground shadow
  if (spinAngle === 0 && pose.name !== "poop_drop") {
    ctx.fillStyle = "rgba(0,0,0,0.58)";
    ctx.beginPath(); ctx.ellipse(x + tr.dx * dir, groundY, 72, 16, 0, 0, Math.PI * 2); ctx.fill();
  }

  const hasKingOutfit = typeof game !== "undefined" && game.equippedOutfits && game.equippedOutfits.beef && imgReady("spr_outfit_beef");
  const key = hasKingOutfit
    ? "spr_outfit_beef"
    : (tr.useAttackSprite && imgReady("spr_beef_atk") ? "spr_beef_atk" : "spr_beef_idle");

  // 90s MK Motion Afterimages during fast lunges/zoomies!
  for (let a = tr.afterimages; a >= 1; a--) {
    drawAnchoredSprite(
      ctx, key,
      x + (tr.dx - a * 26) * dir, groundY + tr.dy,
      165, flipX, tr.sx, tr.sy, spinAngle || tr.rot * dir, 0.22 / a, false
    );
  }

  drawAnchoredSprite(
    ctx, key,
    x + tr.dx * dir, groundY + tr.dy,
    165, flipX, tr.sx, tr.sy, spinAngle || tr.rot * dir, 1.0, hurtFlash
  );

  // Stinky green breath clouds!
  if (stink >= 25 && pose.name !== "ko") {
    ctx.fillStyle = `rgba(158, 240, 26, ${Math.min(0.65, stink / 120)})`;
    for (let p = 0; p < 3; p++) {
      const px = x + dir * (58 + ((time * 42 + p * 18) % 44));
      const py = groundY - 92 + Math.sin(time * 5 + p) * 7;
      ctx.beginPath(); ctx.arc(px, py, 6 + p * 2, 0, Math.PI * 2); ctx.fill();
    }
  }
}

// 🥋 FULL-BODY REALISTIC MARTIAL ARTS FAMILY FIGHTERS (Supports Special Shop Outfits!)
function drawCombatHuman(ctx, id, isR2, x, y, pose, hurtFlash, facingRight, time, spinAngle = 0, useSpecialOutfit = false) {
  const groundY = y + 70;
  const isSwole = id === "ben" && isR2;
  const tr = computeCombatTransform(pose, time, false);
  const dir = facingRight ? 1 : -1;
  const flipX = (!facingRight) !== tr.spinBackwards;

  // Ground shadow
  if (spinAngle === 0) {
    ctx.fillStyle = "rgba(0,0,0,0.58)";
    ctx.beginPath();
    ctx.ellipse(x + tr.dx * dir, groundY, isSwole ? 74 : 58, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Golden lightning energy glow for SWOLE BEN!
  if (isSwole && pose.name !== "ko") {
    ctx.save();
    ctx.fillStyle = "rgba(245, 184, 46, 0.22)";
    ctx.beginPath();
    ctx.ellipse(x + tr.dx * dir, groundY - 108, 86 + Math.sin(time * 12) * 8, 115, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const outfitKey = `spr_outfit_${id}`;
  const baseId = isSwole ? "swoleben" : id;
  const idleKey = `spr_${baseId}_idle`;
  const atkKey = `spr_${baseId}_atk`;
  const key = (useSpecialOutfit && imgReady(outfitKey))
    ? outfitKey
    : (tr.useAttackSprite
        ? (imgReady(atkKey) ? atkKey : idleKey)
        : (imgReady(idleKey) ? idleKey : atkKey));
  const targetH = isSwole ? 236 : (id === "ben" ? 196 : 218);

  // 90s Arcade Motion Blur Afterimages!
  for (let a = tr.afterimages; a >= 1; a--) {
    drawAnchoredSprite(
      ctx, key,
      x + (tr.dx - a * 26) * dir, groundY + tr.dy,
      targetH, flipX, tr.sx, tr.sy, spinAngle || tr.rot * dir, 0.24 / a, false
    );
  }

  drawAnchoredSprite(
    ctx, key,
    x + tr.dx * dir, groundY + tr.dy,
    targetH, flipX, tr.sx, tr.sy, spinAngle || tr.rot * dir, 1.0, hurtFlash
  );
}

// 🦁 FULL-BODY REALISTIC 90s WILD ANIMAL BOSSES (All 12 Beasts Across 3 Sets!)
function drawCombatWildAnimal(ctx, id, x, y, pose, hurtFlash, time, spinAngle = 0) {
  const groundY = y + 70;
  const tr = computeCombatTransform(pose, time, true);
  // Wild beast sprites are generated facing LEFT!
  const dir = -1;

  const shadowRx = (id === "elephant" || id === "trex" || id === "rhino" || id === "crocodile") ? 105
    : (id === "polarbear" || id === "shark" || id === "komodo") ? 92 : 78;

  if (spinAngle === 0) {
    ctx.fillStyle = "rgba(0,0,0,0.6)";
    ctx.beginPath();
    ctx.ellipse(x + tr.dx * dir, groundY, shadowRx, 17, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const key = `spr_${id}`;
  const sizeMap = {
    hyena: 192, wolf: 196, lion: 215, polarbear: 248,
    crocodile: 168, gorilla: 236, rhino: 218, elephant: 258,
    shark: 210, cobra: 232, komodo: 175, trex: 268,
  };
  const targetH = sizeMap[id] || 205;
  // Great White Shark rides a dramatic floating ocean-wave crest!
  const hoverY = id === "shark" ? (-18 + Math.sin(time * 4.5) * 9) : 0;

  for (let a = tr.afterimages; a >= 1; a--) {
    drawAnchoredSprite(
      ctx, key,
      x + (tr.dx - a * 28) * dir, groundY + tr.dy + hoverY,
      targetH, false, tr.sx, tr.sy, spinAngle || tr.rot * dir, 0.24 / a, false
    );
  }

  drawAnchoredSprite(
    ctx, key,
    x + tr.dx * dir, groundY + tr.dy + hoverY,
    targetH, false, tr.sx, tr.sy, spinAngle || tr.rot * dir, 1.0, hurtFlash
  );

  // Foaming ocean wave splash right beneath the Great White Shark!
  if (id === "shark" && spinAngle === 0) {
    ctx.save();
    const wx = x + tr.dx * dir;
    const wy = groundY - 4;
    const wg = ctx.createLinearGradient(wx, wy - 28, wx, wy + 12);
    wg.addColorStop(0, "rgba(144, 224, 239, 0.78)");
    wg.addColorStop(1, "rgba(0, 119, 182, 0.85)");
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.moveTo(wx - 115, wy + 6);
    for (let i = -3; i <= 3; i++) {
      const cx = wx + i * 34;
      const cy = wy - 14 - Math.sin(time * 7 + i * 1.4) * 8;
      ctx.quadraticCurveTo(cx - 12, cy - 12, cx + 18, wy - 2);
    }
    ctx.lineTo(wx + 115, wy + 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

// 👑 GRAND FINAL BOSS: LEXI THE DOG (Photo-accurate natural fluffy dog + 💥 BUTT CHECK sprite!)
function drawCombatLexi(ctx, x, y, pose, hurtFlash, time, spinAngle = 0) {
  const groundY = y + 70;
  const tr = computeCombatTransform(pose, time, true);
  const dir = -1;

  // Golden Final-Boss Aura Ring on the floor under Lexi!
  if (spinAngle === 0) {
    ctx.save();
    const aura = ctx.createRadialGradient(x + tr.dx * dir, groundY, 18, x + tr.dx * dir, groundY, 118);
    aura.addColorStop(0, "rgba(255, 212, 71, 0.45)");
    aura.addColorStop(1, "rgba(255, 212, 71, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.ellipse(x + tr.dx * dir, groundY, 118, 28, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "rgba(0,0,0,0.62)";
    ctx.beginPath();
    ctx.ellipse(x + tr.dx * dir, groundY, 96, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const isButtCheck = pose && pose.name === "butt_check";
  const key = (isButtCheck && imgReady("spr_lexi_butt")) ? "spr_lexi_butt" : "spr_lexi_idle";
  const targetH = 236;

  // Motion blur afterimages during Lexi's Butt Check & attacks!
  for (let a = tr.afterimages; a >= 1; a--) {
    drawAnchoredSprite(
      ctx, key,
      x + (tr.dx - a * 30) * dir, groundY + tr.dy,
      targetH, false, tr.sx, tr.sy, spinAngle || tr.rot * dir, 0.28 / a, false
    );
  }

  drawAnchoredSprite(
    ctx, key,
    x + tr.dx * dir, groundY + tr.dy,
    targetH, false, tr.sx, tr.sy, spinAngle || tr.rot * dir, 1.0, hurtFlash
  );

  // Golden kinetic impact boom burst right off Lexi's fluffy hip during BUTT CHECK!!
  if (isButtCheck && pose.t > 0.22 && pose.t < 0.78) {
    ctx.save();
    const bx = x + tr.dx * dir - 92;
    const by = groundY - 95;
    ctx.strokeStyle = "#ffd447"; ctx.lineWidth = 6;
    ctx.shadowColor = "#ff4d6d"; ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.arc(bx, by, 34 + Math.sin(time * 32) * 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = "900 22px Impact, sans-serif"; ctx.fillStyle = "#fff"; ctx.textAlign = "center";
    ctx.fillText("BUTT CHECK!!", bx, by - 44);
    ctx.restore();
  }

  // 💦 SPRAYING WATER DROPLETS flying off Lexi's long wet chin beard during WET BEARD SHAKE!
  if (pose && pose.name === "wet_beard" && pose.t > 0.08 && pose.t < 0.92) {
    ctx.save();
    const chinX = x + tr.dx * dir - 75;
    const chinY = groundY - 125;
    for (let i = 0; i < 14; i++) {
      const prog = (pose.t * 1.45 + i * 0.09) % 1;
      const spreadY = (i - 7) * 15 + Math.sin(time * 28 + i) * 12;
      const dxDrop = chinX - prog * 420;
      const dyDrop = chinY + spreadY * prog + prog * prog * 65;
      ctx.fillStyle = i % 2 === 0 ? "rgba(144, 224, 239, 0.92)" : "rgba(220, 250, 255, 0.95)";
      ctx.beginPath();
      ctx.ellipse(dxDrop, dyDrop, 9, 4.5, -0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.font = "900 21px Impact, sans-serif"; ctx.fillStyle = "#90e0ef"; ctx.strokeStyle = "#032539"; ctx.lineWidth = 4; ctx.textAlign = "center";
    ctx.strokeText("💦 WET BEARD SHAKE!!", chinX - 40, chinY - 72);
    ctx.fillText("💦 WET BEARD SHAKE!!", chinX - 40, chinY - 72);
    ctx.restore();
  }

  // 👅 GIANT WET SLOBBERY TONGUE SWIPE during LEXI'S MEGA FACE LICK!
  if (pose && pose.name === "face_lick" && pose.t > 0.18 && pose.t < 0.85) {
    ctx.save();
    const snoutX = x + tr.dx * dir - 105;
    const snoutY = groundY - 132;
    const lickWave = Math.sin(pose.t * Math.PI * 3) * 18;
    ctx.fillStyle = "#ff6b9d"; ctx.strokeStyle = "#a81048"; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(snoutX + 18, snoutY);
    ctx.quadraticCurveTo(snoutX - 38, snoutY - 26 + lickWave, snoutX - 72, snoutY - 8 + lickWave);
    ctx.quadraticCurveTo(snoutX - 42, snoutY + 24 + lickWave, snoutX + 18, snoutY + 14);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    ctx.font = "900 21px Impact, sans-serif"; ctx.fillStyle = "#ffb3cc"; ctx.strokeStyle = "#3b0518"; ctx.lineWidth = 4; ctx.textAlign = "center";
    ctx.strokeText("👅 SLUUUURP!!", snoutX - 30, snoutY - 58);
    ctx.fillText("👅 SLUUUURP!!", snoutX - 30, snoutY - 58);
    ctx.restore();
  }
}

// ============================================================
// ⚡ CUSTOM VISUAL OVERLAYS FOR ALL 6 LEGENDARY SHOP ITEM ATTACKS!
// ============================================================
function drawItemSpecialOverlay(ctx, b, hx, hy, ex, ey, time) {
  const anim = b.itemAnim;
  if (!anim || !anim.active) return;
  const t = anim.t;

  // 1. 🗡️ BEN'S EXCALIBUR SWORD SWING (Only in Normal / Non-Buff Mode!)
  if (anim.type === "excalibur") {
    ctx.save();
    // Draw gleaming Excalibur blade held in Ben's hand & swinging in a huge 180° slash!
    const swingAngle = -1.7 + Math.min(1, t / 0.65) * 3.1;
    ctx.translate(hx + 35, hy - 25);
    ctx.rotate(swingAngle);

    // Glowing blade aura
    ctx.shadowColor = "#4cc9f0"; ctx.shadowBlur = 22;
    // Handle & Golden Crossguard
    ctx.fillStyle = "#5c3b07"; ctx.fillRect(-16, -5, 18, 10);
    ctx.fillStyle = "#ffd447"; ctx.fillRect(0, -24, 10, 48);
    // Gleaming Excalibur Steel Blade!
    const bg = ctx.createLinearGradient(10, -10, 145, 10);
    bg.addColorStop(0, "#e0fbfc"); bg.addColorStop(0.5, "#ffffff"); bg.addColorStop(1, "#4cc9f0");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(10, -9); ctx.lineTo(132, -5); ctx.lineTo(154, 0); ctx.lineTo(132, 5); ctx.lineTo(10, 9);
    ctx.closePath(); ctx.fill();
    ctx.restore();

    // Giant electric-blue & gold crescent slash wave slicing across the enemy!
    if (t > 0.28 && t < 0.85) {
      const p = (t - 0.28) / 0.57;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - p * 0.85);
      ctx.strokeStyle = "#4cc9f0"; ctx.lineWidth = 18 * (1 - p * 0.5);
      ctx.shadowColor = "#ffd447"; ctx.shadowBlur = 25;
      ctx.beginPath();
      ctx.arc(ex - 40, ey - 10, 75 + p * 60, -1.1, 1.1);
      ctx.stroke();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 6;
      ctx.stroke();
      ctx.restore();
    }
  }

  // 2. 🛌 PAPA'S PILLOW & BLANKET ENHANCED ULTRA-SNORE!
  if (anim.type === "pillow_snore") {
    ctx.save();
    // Floating plush golden pillow behind Papa's head!
    ctx.fillStyle = "#fff8eb"; ctx.strokeStyle = "#f5b82e"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.roundRect(hx - 82, hy - 120, 74, 48, 18); ctx.fill(); ctx.stroke();
    // Plush royal-plaid cozy blanket wrapped over Papa!
    ctx.fillStyle = "rgba(130, 18, 42, 0.86)"; ctx.strokeStyle = "#f5b82e"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(hx - 62, hy - 35, 124, 96, 16); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(46, 204, 113, 0.55)"; ctx.lineWidth = 4;
    for (let lx = hx - 46; lx < hx + 55; lx += 22) { ctx.beginPath(); ctx.moveTo(lx, hy - 35); ctx.lineTo(lx, hy + 60); ctx.stroke(); }
    for (let ly = hy - 15; ly < hy + 55; ly += 22) { ctx.beginPath(); ctx.moveTo(hx - 60, ly); ctx.lineTo(hx + 60, ly); ctx.stroke(); }
    ctx.restore();
  }

  // 3. 🥸 UNCLE T'S MEGA MUSTACHE WHIP!
  if (anim.type === "mustache_whip") {
    const reach = Math.sin(Math.min(1, t / 0.78) * Math.PI);
    const startX = hx + 28; const startY = hy - 78;
    const tipX = startX + (ex - startX + 20) * reach;
    const tipY = startY + (ey - 20 - startY) * reach;

    ctx.save();
    ctx.shadowColor = "#ffd447"; ctx.shadowBlur = 18;
    ctx.strokeStyle = "#2b1910"; ctx.lineWidth = 18; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    const midX = (startX + tipX) / 2;
    const midY = (startY + tipY) / 2 + Math.sin(time * 36) * 48;
    ctx.quadraticCurveTo(midX, midY, tipX, tipY);
    ctx.stroke();

    // Golden lightning crackling along the Mega Mustache whip!
    ctx.strokeStyle = "#ffd447"; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.quadraticCurveTo(midX, midY - 12, tipX, tipY);
    ctx.stroke();
    ctx.restore();
  }

  // 4. 💨☢️ STACY'S FART ENHANCER NUCLEAR BLAST!
  if (anim.type === "enhanced_fart") {
    const grow = Math.min(1, t / 0.65);
    const beamEndX = hx + 30 + (ex - hx) * grow;
    ctx.save();
    const grad = ctx.createLinearGradient(hx, hy, beamEndX, ey);
    grad.addColorStop(0, "rgba(158, 240, 26, 0.92)");
    grad.addColorStop(0.5, "rgba(112, 224, 0, 0.78)");
    grad.addColorStop(1, "rgba(157, 78, 221, 0.65)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(hx + 10, hy - 10);
    ctx.lineTo(beamEndX, ey - 85 * grow);
    ctx.lineTo(beamEndX, ey + 65 * grow);
    ctx.lineTo(hx + 10, hy + 25);
    ctx.closePath();
    ctx.fill();

    // Swirling toxic bubbles inside the enhanced fart blast!
    for (let i = 0; i < 9; i++) {
      const bx = hx + 35 + ((beamEndX - hx - 35) * ((i / 9 + time * 1.4) % 1));
      const by = hy + Math.sin(time * 12 + i * 2) * (35 * grow);
      ctx.fillStyle = i % 2 === 0 ? "rgba(210, 255, 80, 0.75)" : "rgba(199, 125, 255, 0.65)";
      ctx.beginPath(); ctx.arc(bx, by, 12 + (i % 3) * 7, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // 5. 🪽🚗 ELLA'S WINGED CAR RUN-OVER!
  if (anim.type === "winged_car") {
    const carX = -140 + t * 1220;
    // Car bumps UP right as it drives over the enemy at ex!
    const distToEnemy = Math.abs(carX - ex);
    const bumpY = distToEnemy < 130 ? -Math.cos((distToEnemy / 130) * (Math.PI / 2)) * 42 : 0;
    const tilt = distToEnemy < 130 ? ((carX < ex) ? -0.16 : 0.14) : 0;

    // Ground shadow under car
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.beginPath(); ctx.ellipse(carX, ey + 72, 115, 18, 0, 0, Math.PI * 2); ctx.fill();

    if (imgReady("spr_wingcar")) {
      drawAnchoredSprite(ctx, "spr_wingcar", carX, ey + 74 + bumpY, 178, false, 1.05, 1.0, tilt, 1.0, false);
    } else {
      ctx.font = "92px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("🚗", carX, ey + 40 + bumpY);
    }
  }

  // 6. 🍖 BEEF'S POWER FOOD LAWNMOWER SKY-FLICK SMASH!
  if (anim.type === "beef_lawnmower") {
    if (t < 0.25) {
      // Steaming Power Food Bowl right in front of Beef!
      ctx.save();
      ctx.font = "46px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("🍖", hx + 82, hy + 52);
      ctx.strokeStyle = "#ffd447"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(hx, hy - 10, 70 + Math.sin(time * 24) * 8, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    } else if (t < 0.56) {
      // Lawnmower golden charge sparks & grass blades spraying behind Beef!
      ctx.save();
      ctx.strokeStyle = "#ffd447"; ctx.lineWidth = 5;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(hx - 40 - i * 24, hy + 25 - i * 12);
        ctx.lineTo(hx - 90 - i * 28, hy + 25 - i * 12);
        ctx.stroke();
      }
      ctx.restore();
    }
  }
}
