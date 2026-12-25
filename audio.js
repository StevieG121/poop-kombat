// ============================================================
// 🎵 AUDIO.JS — 90s Arcade Kombat & Soundboard Audio Engine
// ============================================================
let audioCtx = null;

function getAudioContext() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

function getVolume() {
  const el = document.getElementById("volumeSlider");
  return el ? parseFloat(el.value) : 0.6;
}

function getPitch() {
  const el = document.getElementById("pitchSlider");
  return el ? parseFloat(el.value) : 1.0;
}

function playGongIntro() {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  [110, 165, 220, 311].forEach((freq, i) => {
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.type = i % 2 === 0 ? "sawtooth" : "triangle";
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.9, now + 1.15);
    gain.gain.setValueAtTime(0.18 / (i + 1), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(now); osc.stop(now + 1.22);
  });
}

function playTagSwitchSound() {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  const osc = ctx.createOscillator(); const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(320, now);
  osc.frequency.exponentialRampToValueAtTime(1020, now + 0.16);
  gain.gain.setValueAtTime(0.26, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(now); osc.stop(now + 0.2);
}

function playWhooshSound() {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  const bufferSize = Math.floor(ctx.sampleRate * 0.16);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = "bandpass";
  filter.frequency.setValueAtTime(1400, now);
  filter.frequency.exponentialRampToValueAtTime(320, now + 0.16);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.22, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
  src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
  src.start(now);
}

function playBoingJump() {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  const osc = ctx.createOscillator(); const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(220, now);
  osc.frequency.exponentialRampToValueAtTime(880, now + 0.28);
  gain.gain.setValueAtTime(0.32, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(now); osc.stop(now + 0.31);
}

function playAnimalRoar() {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  const osc = ctx.createOscillator(); const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain(); const gain = ctx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(195, now);
  osc.frequency.exponentialRampToValueAtTime(68, now + 0.56);
  lfo.frequency.value = 24; lfoGain.gain.value = 30;
  lfo.connect(lfoGain); lfoGain.connect(osc.frequency);
  gain.gain.setValueAtTime(0.34, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(now); lfo.start(now);
  osc.stop(now + 0.6); lfo.stop(now + 0.6);
}

function playHitSound(heavy = false) {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  const osc = ctx.createOscillator(); const gain = ctx.createGain();
  osc.type = heavy ? "sawtooth" : "square";
  osc.frequency.setValueAtTime(heavy ? 170 : 270, now);
  osc.frequency.exponentialRampToValueAtTime(42, now + 0.22);
  gain.gain.setValueAtTime(0.38, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(now); osc.stop(now + 0.24);
}

function playSnoreSound() {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  const osc = ctx.createOscillator(); const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain(); const gain = ctx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(85, now);
  osc.frequency.linearRampToValueAtTime(140, now + 0.45);
  osc.frequency.linearRampToValueAtTime(65, now + 0.95);
  lfo.frequency.value = 34; lfoGain.gain.value = 35;
  lfo.connect(lfoGain); lfoGain.connect(osc.frequency);
  gain.gain.setValueAtTime(0.01, now);
  gain.gain.linearRampToValueAtTime(0.42, now + 0.25);
  gain.gain.linearRampToValueAtTime(0.45, now + 0.65);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(now); lfo.start(now);
  osc.stop(now + 1.02); lfo.stop(now + 1.02);
}

function playHairWhipSound() {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  const osc = ctx.createOscillator(); const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(950, now);
  osc.frequency.exponentialRampToValueAtTime(180, now + 0.16);
  osc.frequency.exponentialRampToValueAtTime(1600, now + 0.22);
  gain.gain.setValueAtTime(0.35, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(now); osc.stop(now + 0.29);
}

function playKissSound() {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  [0, 0.15, 0.30].forEach((offset) => {
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(600, now + offset);
    osc.frequency.exponentialRampToValueAtTime(1550, now + offset + 0.08);
    gain.gain.setValueAtTime(0.32, now + offset);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.1);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(now + offset); osc.stop(now + offset + 0.11);
  });
}

function playMegaFartSound() {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  const osc = ctx.createOscillator(); const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain(); const gain = ctx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(145, now);
  osc.frequency.exponentialRampToValueAtTime(48, now + 0.72);
  lfo.frequency.value = 24; lfoGain.gain.value = 32;
  lfo.connect(lfoGain); lfoGain.connect(osc.frequency);
  gain.gain.setValueAtTime(0.45, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.78);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(now); lfo.start(now);
  osc.stop(now + 0.8); lfo.stop(now + 0.8);
}

function playMegaPunchSound() {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  const boom = ctx.createOscillator(); const boomGain = ctx.createGain();
  boom.type = "sawtooth";
  boom.frequency.setValueAtTime(220, now);
  boom.frequency.exponentialRampToValueAtTime(30, now + 0.36);
  boomGain.gain.setValueAtTime(0.5, now);
  boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
  boom.connect(boomGain); boomGain.connect(ctx.destination);
  boom.start(now); boom.stop(now + 0.4);

  const whistle = ctx.createOscillator(); const wGain = ctx.createGain();
  whistle.type = "sine";
  whistle.frequency.setValueAtTime(1400, now + 0.12);
  whistle.frequency.exponentialRampToValueAtTime(240, now + 0.9);
  wGain.gain.setValueAtTime(0.001, now + 0.12);
  wGain.gain.linearRampToValueAtTime(0.28, now + 0.18);
  wGain.gain.exponentialRampToValueAtTime(0.001, now + 0.92);
  whistle.connect(wGain); wGain.connect(ctx.destination);
  whistle.start(now + 0.12); whistle.stop(now + 0.94);
}

function playChompSound() {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  [0, 0.14].forEach((offset) => {
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(220, now + offset);
    osc.frequency.exponentialRampToValueAtTime(75, now + offset + 0.1);
    gain.gain.setValueAtTime(0.35, now + offset);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.11);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(now + offset); osc.stop(now + offset + 0.12);
  });
}

function playGrossFartSound() {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  const osc = ctx.createOscillator(); const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain(); const gain = ctx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(125, now);
  osc.frequency.exponentialRampToValueAtTime(52, now + 0.45);
  lfo.frequency.value = 28; lfoGain.gain.value = 22;
  lfo.connect(lfoGain); lfoGain.connect(osc.frequency);
  gain.gain.setValueAtTime(0.38, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(now); lfo.start(now);
  osc.stop(now + 0.5); lfo.stop(now + 0.5);
}

function playGoodBoySound() {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now + i * 0.08);
    gain.gain.setValueAtTime(0.28, now + i * 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.25);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(now + i * 0.08); osc.stop(now + i * 0.08 + 0.26);
  });
}

function playVictoryFanfare() {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  [523.25, 659.25, 783.99, 659.25, 1046.5].forEach((freq, i) => {
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(freq, now + i * 0.11);
    gain.gain.setValueAtTime(0.2, now + i * 0.11);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.32);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(now + i * 0.11); osc.stop(now + i * 0.11 + 0.34);
  });
}

function playDefeatSound() {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  [392, 349, 311, 261].forEach((freq, i) => {
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now + i * 0.16);
    gain.gain.setValueAtTime(0.28, now + i * 0.16);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.16 + 0.3);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(now + i * 0.16); osc.stop(now + i * 0.16 + 0.32);
  });
}

function playBrushSound() {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  [880, 1174, 1568].forEach((freq, i) => {
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now + i * 0.09);
    gain.gain.setValueAtTime(0.22, now + i * 0.09);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.28);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(now + i * 0.09); osc.stop(now + i * 0.09 + 0.3);
  });
}

function playCoinSound() {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  [987.77, 1318.51, 1567.98].forEach((freq, i) => {
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now + i * 0.065);
    gain.gain.setValueAtTime(0.24, now + i * 0.065);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.065 + 0.24);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(now + i * 0.065); osc.stop(now + i * 0.065 + 0.26);
  });
}

function playShopBuySound() {
  playCoinSound();
  setTimeout(playMeow, 180);
}

function playErrorBuzz() {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  const osc = ctx.createOscillator(); const gain = ctx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(140, now);
  osc.frequency.linearRampToValueAtTime(95, now + 0.22);
  gain.gain.setValueAtTime(0.24, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(now); osc.stop(now + 0.25);
}

// 🗡️ EXCALIBUR SWORD SLASH SOUND
function playSwordSlashSound() {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  // Metallic steel ring + whoosh!
  [1280, 1920, 2560].forEach((freq, i) => {
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.65, now + 0.45);
    gain.gain.setValueAtTime(0.2 / (i + 1), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(now); osc.stop(now + 0.5);
  });
  playWhooshSound();
}

// 🥸 MEGA MUSTACHE WHIP CRACK SOUND (3 rapid snaps!)
function playWhipCrackSound() {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  [0, 0.16, 0.32].forEach((offset) => {
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(1500, now + offset);
    osc.frequency.exponentialRampToValueAtTime(160, now + offset + 0.09);
    gain.gain.setValueAtTime(0.36, now + offset);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.11);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(now + offset); osc.stop(now + offset + 0.12);
  });
}

// 🛌 PAPA'S ENHANCED SUPER-SNORE SOUND
function playSuperSnoreSound() {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  [0, 0.48].forEach((offset) => {
    const osc = ctx.createOscillator(); const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain(); const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(65, now + offset);
    osc.frequency.linearRampToValueAtTime(135, now + offset + 0.22);
    osc.frequency.linearRampToValueAtTime(52, now + offset + 0.46);
    lfo.frequency.value = 38; lfoGain.gain.value = 42;
    lfo.connect(lfoGain); lfoGain.connect(osc.frequency);
    gain.gain.setValueAtTime(0.45, now + offset);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.48);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(now + offset); lfo.start(now + offset);
    osc.stop(now + offset + 0.5); lfo.stop(now + offset + 0.5);
  });
}

// 💨☢️ STACY'S FART ENHANCER NUCLEAR BLAST SOUND
function playNuclearFartSound() {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  const osc = ctx.createOscillator(); const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain(); const gain = ctx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(180, now);
  osc.frequency.exponentialRampToValueAtTime(34, now + 1.05);
  lfo.frequency.value = 22; lfoGain.gain.value = 45;
  lfo.connect(lfoGain); lfoGain.connect(osc.frequency);
  gain.gain.setValueAtTime(0.5, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 1.12);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(now); lfo.start(now);
  osc.stop(now + 1.15); lfo.stop(now + 1.15);
}

// 🪽🚗 ELLA'S WINGED CAR ENGINE REV & ZOOM SOUND
function playCarRevSound() {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  const osc = ctx.createOscillator(); const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain(); const gain = ctx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(75, now);
  osc.frequency.exponentialRampToValueAtTime(260, now + 0.35);
  osc.frequency.linearRampToValueAtTime(340, now + 0.85);
  osc.frequency.exponentialRampToValueAtTime(95, now + 1.15);
  lfo.frequency.value = 44; lfoGain.gain.value = 18;
  lfo.connect(lfoGain); lfoGain.connect(osc.frequency);
  gain.gain.setValueAtTime(0.32, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 1.18);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(now); lfo.start(now);
  osc.stop(now + 1.2); lfo.stop(now + 1.2);
}

// 🍖 BEEF'S LAWNMOWER ROAR SOUND
function playLawnmowerSound() {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  const osc = ctx.createOscillator(); const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain(); const gain = ctx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(95, now);
  osc.frequency.linearRampToValueAtTime(165, now + 0.55);
  lfo.frequency.value = 48; lfoGain.gain.value = 26;
  lfo.connect(lfoGain); lfoGain.connect(osc.frequency);
  gain.gain.setValueAtTime(0.36, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
  osc.connect(gain); gain.connect(ctx.destination);
  osc.start(now); lfo.start(now);
  osc.stop(now + 0.62); lfo.stop(now + 0.62);
}

// Soundboard SFX
function playSqueakyToy() {
  const ctx = getAudioContext(); const vol = getVolume(); const pitch = getPitch(); const now = ctx.currentTime;
  [0, 0.22].forEach((offset) => {
    const osc = ctx.createOscillator(); const gain = ctx.createGain(); const filter = ctx.createBiquadFilter();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(1500 * pitch, now + offset);
    osc.frequency.exponentialRampToValueAtTime(3000 * pitch, now + offset + 0.06);
    osc.frequency.exponentialRampToValueAtTime(1250 * pitch, now + offset + 0.16);
    filter.type = "bandpass"; filter.frequency.value = 2300 * pitch; filter.Q.value = 3;
    gain.gain.setValueAtTime(0.001, now + offset);
    gain.gain.linearRampToValueAtTime(vol * 0.85, now + offset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.17);
    osc.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
    osc.start(now + offset); osc.stop(now + offset + 0.18);
  });
}

function playDoorbell() {
  const ctx = getAudioContext(); const vol = getVolume(); const pitch = getPitch(); const now = ctx.currentTime;
  [{ freq: 659.25, start: 0, duration: 0.7 }, { freq: 523.25, start: 0.42, duration: 1.1 }].forEach((n) => {
    [1, 2, 3].forEach((harmonic, idx) => {
      const osc = ctx.createOscillator(); const gain = ctx.createGain();
      osc.type = "sine"; osc.frequency.setValueAtTime(n.freq * harmonic * pitch, now + n.start);
      gain.gain.setValueAtTime((vol * 0.55) / (idx + 1), now + n.start);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.start + n.duration);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now + n.start); osc.stop(now + n.start + n.duration);
    });
  });
}

function playTreatBag() {
  const ctx = getAudioContext(); const vol = getVolume(); const pitch = getPitch(); const now = ctx.currentTime;
  const bufferSize = ctx.sampleRate * 0.85; const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() > 0.84 ? (Math.random() * 2 - 1) : (Math.random() * 0.25 - 0.125);
  const noise = ctx.createBufferSource(); noise.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = "bandpass"; filter.frequency.value = 4200 * pitch; filter.Q.value = 1.2;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.01, now); gain.gain.linearRampToValueAtTime(vol * 0.9, now + 0.08);
  gain.gain.linearRampToValueAtTime(vol * 0.35, now + 0.28); gain.gain.linearRampToValueAtTime(vol * 0.95, now + 0.45);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
  noise.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
  noise.start(now); noise.stop(now + 0.86);
}

function playWhistle() {
  const ctx = getAudioContext(); const vol = getVolume(); const pitch = getPitch(); const now = ctx.currentTime;
  const osc = ctx.createOscillator(); const gain = ctx.createGain(); osc.type = "sine";
  osc.frequency.setValueAtTime(1150 * pitch, now); osc.frequency.exponentialRampToValueAtTime(1950 * pitch, now + 0.16);
  osc.frequency.setValueAtTime(1350 * pitch, now + 0.24); osc.frequency.exponentialRampToValueAtTime(2250 * pitch, now + 0.48);
  gain.gain.setValueAtTime(0.001, now); gain.gain.linearRampToValueAtTime(vol * 0.65, now + 0.03);
  gain.gain.setValueAtTime(0.05, now + 0.20); gain.gain.linearRampToValueAtTime(vol * 0.7, now + 0.26);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.54);
  osc.connect(gain); gain.connect(ctx.destination); osc.start(now); osc.stop(now + 0.55);
}

function playBark() {
  const ctx = getAudioContext(); const vol = getVolume(); const pitch = getPitch(); const now = ctx.currentTime;
  [0, 0.26].forEach((offset) => {
    const osc = ctx.createOscillator(); const filter = ctx.createBiquadFilter(); const gain = ctx.createGain();
    osc.type = "sawtooth"; osc.frequency.setValueAtTime(340 * pitch, now + offset);
    osc.frequency.exponentialRampToValueAtTime(150 * pitch, now + offset + 0.14);
    filter.type = "bandpass"; filter.frequency.setValueAtTime(900 * pitch, now + offset);
    filter.frequency.exponentialRampToValueAtTime(420 * pitch, now + offset + 0.14); filter.Q.value = 2.5;
    gain.gain.setValueAtTime(0.001, now + offset); gain.gain.linearRampToValueAtTime(vol * 0.9, now + offset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.16);
    osc.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
    osc.start(now + offset); osc.stop(now + offset + 0.17);
  });
}

function playMeow() {
  const ctx = getAudioContext(); const vol = getVolume(); const pitch = getPitch(); const now = ctx.currentTime;
  const osc = ctx.createOscillator(); const filter = ctx.createBiquadFilter(); const gain = ctx.createGain();
  osc.type = "triangle"; osc.frequency.setValueAtTime(520 * pitch, now);
  osc.frequency.exponentialRampToValueAtTime(980 * pitch, now + 0.22); osc.frequency.exponentialRampToValueAtTime(430 * pitch, now + 0.62);
  filter.type = "bandpass"; filter.frequency.setValueAtTime(1400 * pitch, now); filter.Q.value = 3;
  gain.gain.setValueAtTime(0.001, now); gain.gain.linearRampToValueAtTime(vol * 0.85, now + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
  osc.connect(filter); filter.connect(gain); gain.connect(ctx.destination); osc.start(now); osc.stop(now + 0.66);
}

function playSiren() {
  const ctx = getAudioContext(); const vol = getVolume(); const pitch = getPitch(); const now = ctx.currentTime;
  const osc = ctx.createOscillator(); const gain = ctx.createGain(); osc.type = "sine";
  osc.frequency.setValueAtTime(580 * pitch, now); osc.frequency.linearRampToValueAtTime(1180 * pitch, now + 0.45);
  osc.frequency.linearRampToValueAtTime(580 * pitch, now + 0.9); osc.frequency.linearRampToValueAtTime(1180 * pitch, now + 1.3);
  gain.gain.setValueAtTime(0.001, now); gain.gain.linearRampToValueAtTime(vol * 0.55, now + 0.08);
  gain.gain.setValueAtTime(vol * 0.55, now + 1.15); gain.gain.exponentialRampToValueAtTime(0.001, now + 1.38);
  osc.connect(gain); gain.connect(ctx.destination); osc.start(now); osc.stop(now + 1.4);
}

function playDuck() {
  const ctx = getAudioContext(); const vol = getVolume(); const pitch = getPitch(); const now = ctx.currentTime;
  [0, 0.24].forEach((offset) => {
    const osc = ctx.createOscillator(); const filter = ctx.createBiquadFilter(); const gain = ctx.createGain();
    osc.type = "sawtooth"; osc.frequency.setValueAtTime(420 * pitch, now + offset);
    osc.frequency.exponentialRampToValueAtTime(270 * pitch, now + offset + 0.16);
    filter.type = "bandpass"; filter.frequency.setValueAtTime(1250 * pitch, now + offset);
    filter.frequency.exponentialRampToValueAtTime(750 * pitch, now + offset + 0.16); filter.Q.value = 4.5;
    gain.gain.setValueAtTime(0.001, now + offset); gain.gain.linearRampToValueAtTime(vol * 0.85, now + offset + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.18);
    osc.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
    osc.start(now + offset); osc.stop(now + offset + 0.19);
  });
}

// 💥 LEXI'S MEGA BUTT CHECK SOUND (Spin whoosh + massive hockey hip-check THUD + spring boing!)
function playButtCheckSound() {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  playWhooshSound();
  // Heavy hip-check boom!
  const boom = ctx.createOscillator(); const bGain = ctx.createGain();
  boom.type = "triangle";
  boom.frequency.setValueAtTime(195, now + 0.16);
  boom.frequency.exponentialRampToValueAtTime(34, now + 0.56);
  bGain.gain.setValueAtTime(0.001, now + 0.16);
  bGain.gain.linearRampToValueAtTime(0.6, now + 0.19);
  bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
  boom.connect(bGain); bGain.connect(ctx.destination);
  boom.start(now + 0.16); boom.stop(now + 0.6);

  // Bouncy hip-bump boing!
  const boing = ctx.createOscillator(); const g2 = ctx.createGain();
  boing.type = "sine";
  boing.frequency.setValueAtTime(140, now + 0.22);
  boing.frequency.exponentialRampToValueAtTime(420, now + 0.36);
  boing.frequency.exponentialRampToValueAtTime(180, now + 0.55);
  g2.gain.setValueAtTime(0.32, now + 0.22);
  g2.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
  boing.connect(g2); g2.connect(ctx.destination);
  boing.start(now + 0.22); boing.stop(now + 0.6);
}

// 🌟 LEGENDARY GOLDEN POOP SPAWN & CHOMP CHIME!
function playGoldenPoopSound() {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((freq, i) => {
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now + i * 0.08);
    gain.gain.setValueAtTime(0.24, now + i * 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.45);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(now + i * 0.08); osc.stop(now + i * 0.08 + 0.48);
  });
}

// 💦 LEXI'S WET BEARD SHAKE SOUND (Rapid head-shake flutter + splashing water spray!)
function playWetBeardSound() {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  // Water spray burst noise modulated by fast head-shake LFO!
  const bufLen = Math.floor(ctx.sampleRate * 0.72);
  const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufLen; i++) {
    const flutter = 0.55 + 0.45 * Math.sin((i / ctx.sampleRate) * Math.PI * 2 * 18);
    data[i] = (Math.random() * 2 - 1) * flutter;
  }
  const src = ctx.createBufferSource(); src.buffer = buf;
  const filter = ctx.createBiquadFilter(); filter.type = "bandpass";
  filter.frequency.setValueAtTime(1600, now);
  filter.frequency.exponentialRampToValueAtTime(3400, now + 0.55);
  filter.Q.value = 1.6;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.01, now);
  gain.gain.linearRampToValueAtTime(0.45, now + 0.08);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
  src.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
  src.start(now); src.stop(now + 0.73);

  // Rapid splash plops!
  [0.12, 0.24, 0.36, 0.48].forEach((off, idx) => {
    const osc = ctx.createOscillator(); const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(380 + idx * 90, now + off);
    osc.frequency.exponentialRampToValueAtTime(920 + idx * 110, now + off + 0.09);
    g.gain.setValueAtTime(0.22, now + off);
    g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.11);
    osc.connect(g); g.connect(ctx.destination);
    osc.start(now + off); osc.stop(now + off + 0.12);
  });
}

// 👅 LEXI'S MEGA SLOBBER FACE LICK SOUND (Wet upward slurp!)
function playFaceLickSound() {
  const ctx = getAudioContext(); const now = ctx.currentTime;
  [0, 0.22].forEach((off) => {
    const osc = ctx.createOscillator(); const filter = ctx.createBiquadFilter(); const g = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(170, now + off);
    osc.frequency.exponentialRampToValueAtTime(580, now + off + 0.16);
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(420, now + off);
    filter.frequency.exponentialRampToValueAtTime(1450, now + off + 0.16);
    filter.Q.value = 4.2;
    g.gain.setValueAtTime(0.01, now + off);
    g.gain.linearRampToValueAtTime(0.35, now + off + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.19);
    osc.connect(filter); filter.connect(g); g.connect(ctx.destination);
    osc.start(now + off); osc.stop(now + off + 0.2);
  });
}
