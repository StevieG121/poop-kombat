// ============================================================
// 📋 DATA.JS — Fighters, Bosses, Wild Beasts, & Realistic Sprites
// ============================================================

const ART_PATHS = {
  // Battle stages
  stage_mk:   "assets/stage_mk.jpg",
  stage_wild: "assets/stage_wild.jpg",
  // Realistic 4-biome wilderness map artwork
  map_forest: "assets/map_forest.jpg",
  map_canyon: "assets/map_canyon.jpg",
  map_swamp:  "assets/map_swamp.jpg",
  map_tundra: "assets/map_tundra.jpg",
  // 90s Mortal Kombat Portraits (HUD, VS Screen, Tag-Team Bar)
  beef:       "assets/beef.jpg",
  ella:       "assets/ella.jpg",
  unclet:     "assets/unclet.jpg",
  stacy:      "assets/stacy.jpg",
  papa:       "assets/papa.jpg",
  ben:        "assets/ben.jpg",
  swole_ben:  "assets/swole_ben.jpg",
  stephen:    "assets/stephen.jpg",
  grandma:    "assets/grandma.jpg",
  hyena:      "assets/hyena.jpg",
  wolf:       "assets/wolf.jpg",
  lion:       "assets/lion.jpg",
  polarbear:  "assets/polarbear.jpg",
  crocodile:  "assets/crocodile.jpg",
  gorilla:    "assets/gorilla.jpg",
  rhino:      "assets/rhino.jpg",
  elephant:   "assets/elephant.jpg",
  shark:      "assets/shark.jpg",
  cobra:      "assets/cobra.jpg",
  komodo:     "assets/komodo.jpg",
  trex:       "assets/trex.jpg",
  lexi:       "assets/lexi.jpg",
  // Shop Cat & Legendary Item Artwork
  shop_cat:          "assets/shop_cat.jpg",
  item_excalibur:    "assets/item_excalibur.jpg",
  item_pillow:       "assets/item_pillow.jpg",
  item_fartenhancer: "assets/item_fartenhancer.jpg",
  item_mustache:     "assets/item_mustache.jpg",
  item_wingcar:      "assets/item_wingcar.jpg",
  item_beeffood:     "assets/item_beeffood.jpg",
  // Transparent Full-Body Realistic 90s Mortal Kombat Sprites!
  spr_beef_idle:     "assets/sprites/beef_idle.png",
  spr_beef_atk:      "assets/sprites/beef_atk.png",
  spr_beef_walk:     "assets/sprites/beef_walk.png",
  spr_ben_idle:      "assets/sprites/ben_idle.png",
  spr_ben_atk:       "assets/sprites/ben_atk.png",
  spr_swoleben_idle: "assets/sprites/swoleben_idle.png",
  spr_swoleben_atk:  "assets/sprites/swoleben_atk.png",
  spr_ella_idle:     "assets/sprites/ella_idle.png",
  spr_ella_atk:      "assets/sprites/ella_atk.png",
  spr_unclet_idle:   "assets/sprites/unclet_idle.png",
  spr_unclet_atk:    "assets/sprites/unclet_atk.png",
  spr_stacy_idle:    "assets/sprites/stacy_idle.png",
  spr_stacy_atk:     "assets/sprites/stacy_atk.png",
  spr_papa_idle:     "assets/sprites/papa_idle.png",
  spr_papa_atk:      "assets/sprites/papa_atk.png",
  spr_stephen_idle:  "assets/sprites/stephen_idle.png",
  spr_grandma_idle:  "assets/sprites/grandma_idle.png",
  spr_hyena:         "assets/sprites/hyena.png",
  spr_wolf:          "assets/sprites/wolf.png",
  spr_lion:          "assets/sprites/lion.png",
  spr_polarbear:     "assets/sprites/polarbear.png",
  spr_crocodile:     "assets/sprites/crocodile.png",
  spr_gorilla:       "assets/sprites/gorilla.png",
  spr_rhino:         "assets/sprites/rhino.png",
  spr_elephant:      "assets/sprites/elephant.png",
  spr_shark:         "assets/sprites/shark.png",
  spr_cobra:         "assets/sprites/cobra.png",
  spr_komodo:        "assets/sprites/komodo.png",
  spr_trex:          "assets/sprites/trex.png",
  spr_lexi_idle:     "assets/sprites/lexi_idle.png",
  spr_lexi_butt:     "assets/sprites/lexi_butt.png",
  spr_wingcar:       "assets/sprites/wingcar.png",
  // 🥋 Special Shop Fighter Outfits!
  spr_outfit_beef:   "assets/sprites/outfit_beef.png",
  spr_outfit_ella:   "assets/sprites/outfit_ella.png",
  spr_outfit_unclet: "assets/sprites/outfit_unclet.png",
  spr_outfit_stacy:  "assets/sprites/outfit_stacy.png",
  spr_outfit_papa:   "assets/sprites/outfit_papa.png",
  spr_outfit_ben:    "assets/sprites/outfit_ben.png",
};

const IMAGES = {};
Object.entries(ART_PATHS).forEach(([key, src]) => {
  const img = new Image();
  img.src = src;
  IMAGES[key] = img;
});

function imgReady(key) {
  const im = IMAGES[key];
  return im && im.complete && im.naturalWidth > 0;
}

// 🏆 THE 5 FAMILY BOSSES (All in Martial Arts Clothing! Round 1 & Round 2!)
const FAMILY_BOSSES = [
  {
    id: "ella", name: "Ella", title: "COUSIN ELLA", r2Title: "SUPER HAIR-WHIP ELLA",
    art: "ella", r2Art: "ella", emoji: "💇‍♀️", roleTag: "Boss #1",
    hp: 75, r2Hp: 115, coins: 35, r2Coins: 80, accent: "#e61e5a",
    introQuote: "BEEF!! DROP THAT POOP RIGHT NOW!!",
    r2IntroQuote: "ROUND 2!! FEAR MY BLONDE HAIR FLICK!!",
    defeatQuote: "OKAY FINE!! YOU'RE TOO GROSS! I GIVE UP!!",
    winQuote: "GOTCHA!! BUBBLE BATH TIME, BEEF!!",
    signatureMove: {
      id: "hair_flick", name: "SUPER HAIR FLICK WHIP", emoji: "💇‍♀️", anim: "hair_whip", min: 48, max: 64,
      quote: "HI-YAH!! HAIR FLICK RIGHT IN YOUR FACE!!",
      beefReact: "OW!! BLONDE HAIR IN MY EYES & NOSE!!",
    },
    attacks: [
      { name: "Bubble Bath Kick", emoji: "🫧", anim: "kick", min: 12, max: 18, quote: "BATH TIME, BEEF!!" },
      { name: "Spinning Shout", emoji: "📢", anim: "punch", min: 14, max: 20, quote: "BEEEEF!! DROP IT!!" },
      { name: "Broom Shoo Swipe", emoji: "🧹", anim: "punch", min: 12, max: 18, quote: "SHOO! BACK AWAY!" },
    ],
  },
  {
    id: "unclet", name: "Uncle T", title: "UNCLE T", r2Title: "KISS-N-FART UNCLE T",
    art: "unclet", r2Art: "unclet", emoji: "😘", roleTag: "Boss #2",
    hp: 85, r2Hp: 125, coins: 45, r2Coins: 95, accent: "#00b4d8",
    introQuote: "WHOA BEEF! Not on Uncle T's watch!!",
    r2IntroQuote: "ROUND 2!! KISSES FIRST... THEN A MEGA FART!!",
    defeatQuote: "ALRIGHT DUDE, YOU WIN! WHAT A BEAST!",
    winQuote: "BOOM! Uncle T saves the day!",
    signatureMove: {
      id: "kiss_fart", name: "KISS-STORM + FART COMBO", emoji: "😘", anim: "kiss_fart", min: 52, max: 68,
      quote: "MWAH! MWAH! MWAH! ...AND PFFFRRRRT!!",
      beefReact: "SO MANY KISSES—WAIT, EWWW THAT FART!!",
    },
    attacks: [
      { name: "Turbo Tennis Pitch", emoji: "🎾", anim: "punch", min: 13, max: 20, quote: "FETCH THIS INSTEAD!!" },
      { name: "Garden Hose Kick", emoji: "🚿", anim: "kick", min: 13, max: 19, quote: "SPRITZ!! DROP THAT POOP!" },
      { name: "Laser Pointer Jab", emoji: "🔴", anim: "punch", min: 14, max: 21, quote: "Ooh look! Shiny red dot!" },
    ],
  },
  {
    id: "stacy", name: "Stacy", title: "BOSS STACY", r2Title: "MEGA-FART STACY",
    art: "stacy", r2Art: "stacy", emoji: "🧴", roleTag: "Boss #3",
    hp: 95, r2Hp: 135, coins: 55, r2Coins: 110, accent: "#c77dff",
    introQuote: "OH NO YOU DON'T, BEEF!! SO GROSS!!",
    r2IntroQuote: "ROUND 2!! FIGHT STINK WITH STINK!!",
    defeatQuote: "EWWW!! I NEED A GALLON OF HAND SANITIZER!!",
    winQuote: "DOUBLE SHAMPOO BATH FOR YOU, BEEF!!",
    signatureMove: {
      id: "stacy_fart", name: "TOXIC STACY MEGA-FART", emoji: "💨", anim: "fart", min: 54, max: 72,
      quote: "EXCUSE ME!! STACY MEGA-FART BLAST!!",
      beefReact: "WHOA!! EVEN MY POOP BREATH CAN'T BEAT THAT!!",
    },
    attacks: [
      { name: "Hand Sanitizer Palm", emoji: "🧴", anim: "punch", min: 14, max: 21, quote: "GERMS!! SO MANY GERMS!!" },
      { name: "Paper Towel High Kick", emoji: "🧻", anim: "kick", min: 14, max: 20, quote: "HOLD STILL! WIPE YOUR FACE!" },
      { name: "Cheese Tax Strike", emoji: "🧀", anim: "punch", min: 15, max: 22, quote: "Drop it for cheese!" },
    ],
  },
  {
    id: "papa", name: "Papa", title: "GRANDMASTER PAPA", r2Title: "THUNDER-SNORE PAPA",
    art: "papa", r2Art: "papa", emoji: "👴", roleTag: "Boss #4",
    hp: 105, r2Hp: 145, coins: 65, r2Coins: 125, accent: "#52b788",
    introQuote: "NOW HOLD ON THERE, BEEF!!",
    r2IntroQuote: "ROUND 2!! TIME FOR MY EARTHQUAKE SNORE!!",
    defeatQuote: "WELL I'LL BE! THAT DOG REALLY WANTED THAT POOP!",
    winQuote: "HA! Papa still got it! Wash up, pal!",
    signatureMove: {
      id: "papa_snore", name: "EARTHQUAKE SONIC SNORE", emoji: "💤", anim: "snore", min: 56, max: 74,
      quote: "ZZZZZZ-HRRRK-SHOOOOOO!!",
      beefReact: "MY EARS!! PAPA'S SNORING IS SHAKING THE EARTH!!",
    },
    attacks: [
      { name: "Giant Bone Swing", emoji: "🦴", anim: "punch", min: 15, max: 22, quote: "Trade ya for a REAL bone!" },
      { name: "Belly Bump Stomp", emoji: "💥", anim: "kick", min: 15, max: 21, quote: "WATCH THE BELLY, BEEF!!" },
      { name: "Deep 'BAD DOG' Roar", emoji: "🎙️", anim: "snore", min: 16, max: 23, quote: "BEEEEEF! YOU KNOW BETTER!" },
    ],
  },
  {
    id: "stephen", name: "Stephen", title: "BOSS STEPHEN", r2Title: "TURBO-CURL STEPHEN",
    art: "stephen", r2Art: "stephen", emoji: "⚡", roleTag: "Boss #5",
    hp: 108, r2Hp: 152, coins: 70, r2Coins: 135, accent: "#3a86ff",
    introQuote: "YO BEEF!! HANDS OFF THAT POOP, BRO!!",
    r2IntroQuote: "ROUND 2!! FEAR MY TURBO BACKFLIP KARATE KICK!!",
    defeatQuote: "WHOA!! BEEF'S GOT SERIOUS MOVES! RESPECT!!",
    winQuote: "TOO CLEAN!! STEPHEN TAKES THE W!!",
    signatureMove: {
      id: "stephen_tornado", name: "⚡ TURBO CURL-SPIN TORNADO KICK", emoji: "🌪️", anim: "kick", min: 56, max: 76,
      quote: "SPINNING TORNADO KICK!! WATCH THE HAIR!! ⚡",
      beefReact: "WHOA!! DIZZY FROM STEPHEN'S TORNADO KICK!!",
    },
    attacks: [
      { name: "Silver Chain Whip", emoji: "⛓️", anim: "punch", min: 15, max: 22, quote: "CHECK OUT THE DRIP, BEEF!!" },
      { name: "Backflip High Kick", emoji: "🦶", anim: "kick", min: 16, max: 23, quote: "HI-YAH!! FLYING KICK!!" },
      { name: "Curly Hair Flex Jab", emoji: "✨", anim: "punch", min: 15, max: 22, quote: "CAN'T MESS UP THESE CURLS!!" },
    ],
  },
  {
    id: "grandma", name: "Grandma", title: "GRANDMASTER GRANDMA", r2Title: "SUPER-COOKIE GRANDMA",
    art: "grandma", r2Art: "grandma", emoji: "🍪", roleTag: "Boss #6",
    hp: 112, r2Hp: 160, coins: 75, r2Coins: 145, accent: "#ff758f",
    introQuote: "OH BEEF!! NO POOP BEFORE DINNER, SWEETHEART!!",
    r2IntroQuote: "ROUND 2!! GRANDMA'S SECRET MARTIAL ARTS RECIPE!!",
    defeatQuote: "OH MY GOODNESS!! WHAT A STRONG LITTLE PUPPY!!",
    winQuote: "NOW COME WASH YOUR PAWS FOR COOKIES, BEEF!!",
    signatureMove: {
      id: "grandma_cookies", name: "🍪 SUPER GRANDMA COOKIE-STORM!!", emoji: "🍪", anim: "punch", min: 58, max: 78,
      quote: "FRESH OUT OF THE OVEN!! HUNDRED-COOKIE BARRAGE!! 🍪💥",
      beefReact: "SO MANY HOT COOKIES!! DELICIOUS BUT OW!!",
    },
    attacks: [
      { name: "Baking Sheet Palm", emoji: "🥧", anim: "punch", min: 16, max: 23, quote: "DROP THAT RIGHT NOW!!" },
      { name: "Flying Slipper Kick", emoji: "🩴", anim: "kick", min: 16, max: 23, quote: "GRANDMA NEVER MISSES!!" },
      { name: "Super Bear-Hug Squeeze", emoji: "💖", anim: "punch", min: 15, max: 22, quote: "CMERE FOR A BIG GRANDMA HUG!!" },
    ],
  },
  {
    id: "ben", name: "Ben", title: "FINAL BOSS BEN", r2Title: "SWOLE MEGA-MUSCLE BEN",
    art: "ben", r2Art: "swole_ben", emoji: "💪", roleTag: "Boss #7 • FINAL!",
    hp: 115, r2Hp: 170, coins: 85, r2Coins: 160, accent: "#f5b82e",
    introQuote: "IT'S ME, BEN!! I MADE THIS GAME, BEEF!!",
    r2IntroQuote: "ROUND 2!! I GOT SUPER HUGE MUSCLES NOW!!",
    defeatQuote: "NO WAY!! BEEF BEAT THE CREATOR OF THE GAME!!",
    winQuote: "GG BEEF!! NOBODY BEATS SWOLE BEN!!",
    signatureMove: {
      id: "ben_punch", name: "ULTRA MUSCLE LAUNCH PUNCH", emoji: "🥊", anim: "mega_punch", min: 60, max: 80,
      quote: "SUPER MUSCLE PUNCH!! FLY OUT OF THE SCREEN!!",
      beefReact: "WHOOOOOAAAA!! I'M FLYING OUT OF THE SCREEN!!",
    },
    attacks: [
      { name: "Coder Uppercut", emoji: "💻", anim: "punch", min: 16, max: 24, quote: "Deleting that poop from the code!!" },
      { name: "HYPER Squeaker Kick", emoji: "🧸", anim: "kick", min: 15, max: 23, quote: "100 SQUEAKERS AT ONCE!!" },
      { name: "Pizza Spin Strike", emoji: "🍕", anim: "punch", min: 16, max: 24, quote: "DROP IT FOR PIZZA CRUST!!" },
    ],
  },
];

// 🦁 WILD ANIMAL BOSS SETS (3 Progressive Sets — 12 Fierce Beasts Total!)
const WILD_SETS = [
  { set: 1, label: "🦁 SET 1: SAVANNA & ICE",    subtitle: "Hyena, Alpha Wolf, King Lion & Titan Polar Bear" },
  { set: 2, label: "🦍 SET 2: JUNGLE TITANS",    subtitle: "Giant Crocodile, Silverback Gorilla, Armored Rhino & War Elephant" },
  { set: 3, label: "🦖 SET 3: APEX LEGENDS",     subtitle: "Great White Shark, King Cobra, Komodo Dragon & Apex T-Rex" },
];

const WILD_ANIMALS = [
  // === WILD SET 1 ===
  {
    id: "hyena", set: 1, name: "Hyena", title: "LAUGHING HYENA", art: "hyena", emoji: "🐾", roleTag: "Set 1 • #1",
    hp: 185, coins: 175, accent: "#fb8b24",
    introQuote: "HEE-HEE-HAHAHA!! THAT POOP IS MINE!!",
    defeatQuote: "NOOO!! YOUR SQUAD IS TOO STRONG!!",
    winQuote: "HAHAHAHA!! HYENA RULES THE WILDERNESS!!",
    attacks: [
      { name: "Maniac Cackle", emoji: "😂", anim: "roar", min: 18, max: 26, quote: "HEE-HEE-HEE!! MY LAUGH HURTS!!" },
      { name: "Bone-Crusher Lunge", emoji: "🦷", anim: "pounce", min: 20, max: 30, quote: "CHOMP!! CRUNCH!!" },
      { name: "Savanna Claw Kick", emoji: "🌪️", anim: "claw", min: 18, max: 25, quote: "EAT SAVANNA DUST!!" },
    ],
  },
  {
    id: "wolf", set: 1, name: "Wolf", title: "ALPHA TIMBER WOLF", art: "wolf", emoji: "🐺", roleTag: "Set 1 • #2",
    hp: 220, coins: 210, accent: "#4cc9f0",
    introQuote: "AWOOOOOOO!! ENTER THE WOLF PACK!!",
    defeatQuote: "GRRR... YOUR FAMILY PACK BEAT THE ALPHA!!",
    winQuote: "AWOOOO!! THE ALPHA WOLF REIGNS!!",
    attacks: [
      { name: "Full Moon Howl", emoji: "🌕", anim: "roar", min: 20, max: 29, quote: "AWOOOOOOOOO!!" },
      { name: "Frost Fang Pounce", emoji: "❄️", anim: "pounce", min: 22, max: 32, quote: "CHILLY WOLF FANGS!!" },
      { name: "Alpha Claw Dash", emoji: "💨", anim: "claw", min: 20, max: 28, quote: "TOO FAST FOR YOUR SQUAD!!" },
    ],
  },
  {
    id: "lion", set: 1, name: "Lion", title: "KING LION", art: "lion", emoji: "🦁", roleTag: "Set 1 • #3",
    hp: 260, coins: 260, accent: "#f5b82e",
    introQuote: "ROOOOOAAAAR!! BOW TO THE KING!!",
    defeatQuote: "IMPOSSIBLE!! DEFEATED BY BEEF'S SQUAD?!",
    winQuote: "ROAR!! NOBODY BEATS KING LION!!",
    attacks: [
      { name: "Sonic Lion Roar", emoji: "🔊", anim: "roar", min: 24, max: 34, quote: "ROOOOOOAAAAARRR!!" },
      { name: "Golden Claw Slash", emoji: "🐾", anim: "claw", min: 23, max: 33, quote: "FEEL THE KING'S CLAWS!!" },
      { name: "Jungle Leap Pounce", emoji: "💥", anim: "pounce", min: 25, max: 35, quote: "MEGA LION POUNCE!!" },
    ],
  },
  {
    id: "polarbear", set: 1, name: "Polar Bear", title: "TITAN POLAR BEAR", art: "polarbear", emoji: "🐻‍❄️", roleTag: "Set 1 Boss!",
    hp: 305, coins: 340, accent: "#90e0ef",
    introQuote: "GRRROOOAAAR!! TIME TO FREEZE!!",
    defeatQuote: "BRRR!! YOUR TAG-TEAM MELTED MY ICE CROWN!!",
    winQuote: "ICE COLD VICTORY!! POLAR BEAR WINS!!",
    attacks: [
      { name: "Arctic Blizzard Roar", emoji: "🥶", anim: "roar", min: 26, max: 36, quote: "FREEZE SOLID!!" },
      { name: "Glacier Belly Slam", emoji: "🧊", anim: "pounce", min: 28, max: 40, quote: "WATCH OUT BELOW!! CRASH!!" },
      { name: "Giant Polar Paw Swipe", emoji: "💥", anim: "claw", min: 25, max: 35, quote: "MEGA ICE PAW SLAM!!" },
    ],
  },
  // === WILD SET 2: JUNGLE & ARMORED TITANS ===
  {
    id: "crocodile", set: 2, name: "Crocodile", title: "GIANT CROCODILE", art: "crocodile", emoji: "🐊", roleTag: "Set 2 • #1",
    hp: 335, coins: 360, accent: "#52b788",
    introQuote: "SNAP!! WELCOME TO MY SWAMP, SQUAD!!",
    defeatQuote: "GGGRRR... MY ARMORED SCALES CRACKED!!",
    winQuote: "CHOMP!! SWAMP KING CLAIMS THE POOP!!",
    attacks: [
      { name: "Swamp Death Roll", emoji: "🌀", anim: "pounce", min: 28, max: 38, quote: "SPINNING DEATH ROLL!!" },
      { name: "Razor Jaw Snap", emoji: "🦷", anim: "claw", min: 29, max: 41, quote: "CRUNCH!! MEGA BITE!!" },
      { name: "Iron Tail Whip", emoji: "💥", anim: "claw", min: 27, max: 37, quote: "WHACK!! TAIL SLAM!!" },
    ],
  },
  {
    id: "gorilla", set: 2, name: "Gorilla", title: "SILVERBACK GORILLA", art: "gorilla", emoji: "🦍", roleTag: "Set 2 • #2",
    hp: 370, coins: 400, accent: "#adb5bd",
    introQuote: "OOH-OOH-AAAAH!! FEEL MY SILVERBACK MIGHT!!",
    defeatQuote: "WHOA!! EVEN MY CHEST POUND COULDN'T STOP YOU!!",
    winQuote: "KING OF THE JUNGLE STANDS UNDEFEATED!!",
    attacks: [
      { name: "Chest-Pound Quake", emoji: "🌋", anim: "roar", min: 30, max: 42, quote: "BOOM-BOOM-BOOM!! EARTHQUAKE!!" },
      { name: "Double Knuckle Smash", emoji: "✊", anim: "pounce", min: 32, max: 44, quote: "GORILLA SMASH!!" },
      { name: "Jungle Boulder Toss", emoji: "🪨", anim: "claw", min: 29, max: 40, quote: "CATCH THIS BOULDER!!" },
    ],
  },
  {
    id: "rhino", set: 2, name: "Rhino", title: "ARMORED RHINO", art: "rhino", emoji: "🦏", roleTag: "Set 2 • #3",
    hp: 405, coins: 440, accent: "#e76f51",
    introQuote: "SNORT!! OUT OF THE WAY — RHINO EXPRESS!!",
    defeatQuote: "WHOA!! MY HORN GOT BENT!!",
    winQuote: "NOTHING STOPS THE ARMORED RHINO!!",
    attacks: [
      { name: "Horn Charge Ram", emoji: "💥", anim: "pounce", min: 33, max: 46, quote: "CHOO-CHOO!! FULL SPEED CHARGE!!" },
      { name: "Seismic Hoof Stomp", emoji: "🌍", anim: "roar", min: 30, max: 42, quote: "STOMP!! FEEL THE TREMOR!!" },
      { name: "Armored Shoulder Bash", emoji: "🛡️", anim: "claw", min: 31, max: 43, quote: "CLANG!! SOLID ARMOR!!" },
    ],
  },
  {
    id: "elephant", set: 2, name: "Elephant", title: "WAR ELEPHANT", art: "elephant", emoji: "🐘", roleTag: "Set 2 Boss!",
    hp: 450, coins: 500, accent: "#ffd166",
    introQuote: "PRRRRROOOAAAR!! BOW TO THE COLOSSAL TITAN!!",
    defeatQuote: "TIMBERRRR!! YOUR SQUAD TOPPLED THE GIANT!!",
    winQuote: "TRUMPET OF VICTORY!! NOBODY MOVES THE WAR ELEPHANT!!",
    attacks: [
      { name: "Ivory Tusk Uppercut", emoji: "⚡", anim: "claw", min: 35, max: 48, quote: "LAUNCHED BY GIANT TUSKS!!" },
      { name: "Trunk Cyclone Whip", emoji: "🌪️", anim: "pounce", min: 33, max: 45, quote: "WHOOSH!! TRUNK SMACK!!" },
      { name: "Colossal Trumpet Blast", emoji: "🔊", anim: "roar", min: 34, max: 47, quote: "PRRRRRROOOOOOAAAR!!" },
    ],
  },
  // === WILD SET 3: APEX LEGENDS ===
  {
    id: "shark", set: 3, name: "Shark", title: "GREAT WHITE SHARK", art: "shark", emoji: "🦈", roleTag: "Set 3 • #1",
    hp: 490, coins: 550, accent: "#00b4d8",
    introQuote: "DUN-DUN... DUN-DUN... FEEDING FRENZY TIME!!",
    defeatQuote: "GLUB GLUB!! BACK TO THE DEEP OCEAN FOR ME!!",
    winQuote: "CHOMP!! THE GREAT WHITE OWNS THESE WATERS!!",
    attacks: [
      { name: "Jaws Tidal Chomp", emoji: "🦷", anim: "pounce", min: 37, max: 50, quote: "CHOMP!! 300 RAZOR TEETH!!" },
      { name: "Tsunami Fin Slash", emoji: "🌊", anim: "claw", min: 35, max: 48, quote: "CRASH!! TIDAL WAVE SLASH!!" },
      { name: "Ocean Breach Slam", emoji: "💦", anim: "roar", min: 36, max: 49, quote: "SPLASH!! BREACHING FROM BELOW!!" },
    ],
  },
  {
    id: "cobra", set: 3, name: "King Cobra", title: "KING COBRA", art: "cobra", emoji: "🐍", roleTag: "Set 3 • #2",
    hp: 530, coins: 600, accent: "#9ef01a",
    introQuote: "HSSSSSSS!! FEAR THE VENOM KING!!",
    defeatQuote: "HSSS... MY FANGS COULDN'T BEAT YOUR TEAM!!",
    winQuote: "HSSSS!! BOW TO THE KING COBRA!!",
    attacks: [
      { name: "Venom Fang Strike", emoji: "🐍", anim: "pounce", min: 38, max: 52, quote: "STRIKE!! LIGHTNING FANGS!!" },
      { name: "Acid Venom Spit", emoji: "🧪", anim: "roar", min: 36, max: 50, quote: "PTUI!! TOXIC VENOM BLAST!!" },
      { name: "Hypnotic Hood Whip", emoji: "🌀", anim: "claw", min: 37, max: 49, quote: "DON'T LOOK INTO MY EYES!!" },
    ],
  },
  {
    id: "komodo", set: 3, name: "Komodo Dragon", title: "KOMODO DRAGON", art: "komodo", emoji: "🦎", roleTag: "Set 3 • #3",
    hp: 575, coins: 660, accent: "#f77f00",
    introQuote: "HSSSH!! A REAL-LIFE DRAGON ENTERS THE ARENA!!",
    defeatQuote: "GAAAH!! EVEN DRAGON SCALES CAN'T STOP BEEF'S SQUAD!!",
    winQuote: "THE KOMODO DRAGON CLAIMS THE THRONE!!",
    attacks: [
      { name: "Dragon Venom Crunch", emoji: "🔥", anim: "pounce", min: 40, max: 54, quote: "CHOMP!! DRAGON JAWS!!" },
      { name: "Spiked Tail Whip", emoji: "💥", anim: "claw", min: 38, max: 52, quote: "CRACK!! HEAVY TAIL SWEEP!!" },
      { name: "Volcanic Stench Breath", emoji: "🌋", anim: "roar", min: 39, max: 53, quote: "HSSSH!! SCORCHING BREATH!!" },
    ],
  },
  {
    id: "trex", set: 3, name: "T-Rex", title: "APEX T-REX", art: "trex", emoji: "🦖", roleTag: "SET 3 APEX BOSS!",
    hp: 640, coins: 800, accent: "#e61e35",
    introQuote: "SKREEEEOOOOAAARRR!! KING OF THE DINOSAURS!!",
    defeatQuote: "NOOOO!! EXTINCT AGAIN — BEATEN BY BEEF'S FAMILY SQUAD!!",
    winQuote: "ROOOOAAAR!! THE T-REX RULES EARTH FOREVER!!",
    attacks: [
      { name: "Meteor Jaw Crunch", emoji: "☄️", anim: "pounce", min: 44, max: 58, quote: "CRUNCH!! PREHISTORIC BITE!!" },
      { name: "Earth-Shattering Roar", emoji: "🌋", anim: "roar", min: 42, max: 56, quote: "SKREEEEEOOOOOAAARRR!!" },
      { name: "Jurassic Tail Smash", emoji: "💥", anim: "claw", min: 41, max: 55, quote: "BOOM!! T-REX TAIL SWEEP!!" },
    ],
  },
];

// 👑 GRAND FINAL BOSS: LEXI THE DOG (Unlocked by the 🌟 Golden Poop — All 6 Squad Fighters!)
const FINAL_BOSS_LEXI = {
  id: "lexi",
  isFinalBoss: true,
  name: "Lexi",
  title: "👑 FINAL BOSS: QUEEN LEXI",
  art: "lexi",
  emoji: "🐶",
  roleTag: "GRAND FINAL BOSS!",
  hp: 780,
  coins: 1500,
  accent: "#ffd447",
  introQuote: "WOOF!! YOU FOUND THE GOLDEN POOP?! GET READY FOR MY BUTT CHECK!!",
  defeatQuote: "WHOA!! BEEF & THE WHOLE FAMILY SQUAD REALLY ARE THE POOP KOMBAT CHAMPIONS!!",
  winQuote: "BOOM!! NOBODY SURVIVES QUEEN LEXI'S MEGA BUTT CHECK!!",
  signatureMove: {
    id: "butt_check",
    name: "💥 LEXI'S MEGA BUTT CHECK!!",
    emoji: "💥",
    anim: "butt_check",
    min: 46,
    max: 62,
    quote: "INCOMING!! HIP-CHECK SLAM — MEGA BUTT CHECK!! 💥🐶",
    heroReact: "WHOAAA!! JUST GOT SLAMMED BY LEXI'S GIANT FLUFFY BUTT!!",
  },
  wetBeardMove: {
    id: "wet_beard",
    name: "💦 WET BEARD WATER SHAKE!!",
    emoji: "💦",
    anim: "wet_beard",
    min: 40,
    max: 54,
    quote: "*SHAKES LONG WET CHIN BEARD!!* SPLASH!! GET SOAKED!! 💦🐶",
    heroReact: "EWWW!! LEXI'S SOGGY BEARD SPRAYED WATER ALL OVER ME!!",
  },
  faceLickMove: {
    id: "face_lick",
    name: "👅 MEGA SLOBBER FACE LICK!!",
    emoji: "👅",
    anim: "face_lick",
    min: 36,
    max: 48,
    quote: "SLUUUURP!! GIANT WET DOGGY FACE LICK!! 👅💦",
    heroReact: "ACK!! SO SLOBBERY!! LEXI LICKED MY WHOLE FACE!!",
  },
  attacks: [
    { name: "Fluffy Paw Slam", emoji: "🐾", anim: "pounce", min: 38, max: 50, quote: "POW!! GIANT FLUFFY PAWS!!" },
    { name: "Shaggy Fur Cyclone", emoji: "🌪️", anim: "claw", min: 36, max: 48, quote: "SPINNING FLUFF TORNADO!!" },
    { name: "Queen Lexi Bark Quake", emoji: "🔊", anim: "roar", min: 40, max: 52, quote: "WOOOOOOF!! SHAKE THE ARENA!!" },
  ],
};

// 👥 THE 6-MEMBER PLAYABLE SQUAD (Natural Beef + Martial Arts Family!)
const SQUAD_ROSTER = [
  {
    id: "beef", name: "Beef", art: "beef", tag: "Sky Poop Drop!", maxHp: 140,
    moves: [
      { id: "burp",      key: "1", name: "💨 STINKY BURP",  hint: "Stinky Breath Bonus!",      anim: "burp",      bg: "linear-gradient(180deg,#3d8b27,#1c4512)", min: 24, max: 34, emoji: "💨", sound: "fart",  quote: "BUUUURP!!" },
      { id: "lick",      key: "2", name: "👅 SLOBBER LICK", hint: "Weakens enemy's next hit!", anim: "pounce",    bg: "linear-gradient(180deg,#b5177a,#59093b)", min: 19, max: 27, emoji: "👅", sound: "chomp", weaken: true, quote: "SLURP!! POOP KISSES!!" },
      { id: "zoomies",   key: "3", name: "⚡ MEGA ZOOMIES", hint: "TURBO SLAM! Always hits!",   anim: "zoomies",   bg: "linear-gradient(180deg,#d96b0c,#7a2606)", min: 34, max: 46, emoji: "⚡", sound: "bark",  quote: "NYOOOOM!! TURBO ZOOMIES!!" },
      { id: "eyes",      key: "4", name: "🥺 PUPPY EYES",   hint: "Heal +36 HP!",              anim: "heal",      bg: "linear-gradient(180deg,#1d6fa5,#0d3857)", heal: 36, weaken: true, emoji: "💖", sound: "good", quote: "Pwease don't hit me?!" },
      { id: "poop_drop", key: "5", name: "💩 SKY POOP DROP",hint: "JUMP & POOP ON THEIR HEAD!",anim: "poop_drop", bg: "linear-gradient(180deg,#8c5222,#42220b)", min: 38, max: 50, emoji: "💩", special: "poop_drop", quote: "BOMBS AWAY!! POOP FROM THE SKY!!" },
    ],
  },
  {
    id: "ella", name: "Ella", art: "ella", tag: "Blonde Hair Whip!", maxHp: 135,
    moves: [
      { id: "bubbles",    key: "1", name: "🫧 BUBBLE KICK",  hint: "Spinning soapy kick!",      anim: "kick",      bg: "linear-gradient(180deg,#247ba0,#113e52)", min: 22, max: 31, emoji: "🫧", sound: "whistle", quote: "BUBBLE BATH KICK!!" },
      { id: "broom",      key: "2", name: "🧹 BROOM STRIKE", hint: "Weakens enemy's next hit!", anim: "punch",     bg: "linear-gradient(180deg,#8a1564,#470833)", min: 20, max: 28, emoji: "🧹", sound: "hit", weaken: true, quote: "SHOO!! GET BACK!!" },
      { id: "snack",      key: "3", name: "🍓 SNACK HEAL",   hint: "Heal +38 HP!",              anim: "heal",      bg: "linear-gradient(180deg,#1c8566,#0c4232)", heal: 38, emoji: "💖", sound: "good", quote: "Power-up snack!" },
      { id: "hair_flick", key: "4", name: "💇‍♀️ HAIR FLICK WHIP", hint: "SIGNATURE SUPER MOVE!", anim: "hair_whip", bg: "linear-gradient(180deg,#c9184a,#6b0824)", min: 38, max: 50, emoji: "💇‍♀️", special: "hair_flick", quote: "HI-YAH!! BLONDE HAIR FLICK IN YOUR FACE!!" },
    ],
  },
  {
    id: "unclet", name: "Uncle T", art: "unclet", tag: "Kiss + Fart!", maxHp: 145,
    moves: [
      { id: "tennis",    key: "1", name: "🎾 TURBO PITCH",  hint: "Fastball arm throw!",       anim: "punch",     bg: "linear-gradient(180deg,#4c8c1c,#24470a)", min: 24, max: 33, emoji: "🎾", sound: "hit", quote: "TURBO TENNIS FASTBALL!!" },
      { id: "hose",      key: "2", name: "🚿 HOSE KICK",    hint: "Weakens enemy's next hit!", anim: "kick",      bg: "linear-gradient(180deg,#0077b6,#023e8a)", min: 21, max: 29, emoji: "🚿", sound: "whistle", weaken: true, quote: "SPRITZ!! CHILL OUT!!" },
      { id: "shades",    key: "3", name: "😎 COOL SHADES",  hint: "Heal +38 HP!",              anim: "heal",      bg: "linear-gradient(180deg,#c97312,#693805)", heal: 38, emoji: "😎", sound: "good", quote: "Uncle T stays cool! +HP!" },
      { id: "kiss_fart", key: "4", name: "😘💨 KISS + FART", hint: "SIGNATURE COMBO MOVE!",    anim: "kiss_fart", bg: "linear-gradient(180deg,#7b2cbf,#2d6a4f)", min: 40, max: 52, emoji: "😘", special: "kiss_fart", quote: "MWAH! MWAH! ...AND PFFFRRRRT!!" },
    ],
  },
  {
    id: "stacy", name: "Stacy", art: "stacy", tag: "Mega-Fart!", maxHp: 145,
    moves: [
      { id: "sanitizer",  key: "1", name: "🧴 SANITIZER JAB", hint: "Germ-blasting palm strike!", anim: "punch", bg: "linear-gradient(180deg,#7b2cbf,#3c096c)", min: 25, max: 34, emoji: "🧴", sound: "whistle", quote: "BEGONE GERMS!!" },
      { id: "towel",      key: "2", name: "🧻 HIGH KICK",     hint: "Weakens enemy's next hit!",  anim: "kick",  bg: "linear-gradient(180deg,#b5174c,#590924)", min: 21, max: 29, emoji: "🧻", sound: "hit", weaken: true, quote: "WRAPPED UP TIGHT!!" },
      { id: "cheese",     key: "3", name: "🧀 CHEESE HEAL",   hint: "Heal +40 HP!",               anim: "heal",  bg: "linear-gradient(180deg,#c98a12,#694606)", heal: 40, emoji: "🧀", sound: "good", quote: "Cheese power heal!" },
      { id: "stacy_fart", key: "4", name: "💨 STACY MEGA-FART", hint: "SIGNATURE STINK BLAST!",   anim: "fart",  bg: "linear-gradient(180deg,#4ea819,#1e4707)", min: 42, max: 54, emoji: "💨", special: "stacy_fart", quote: "EXCUSE ME!! STACY MEGA-FART!!" },
    ],
  },
  {
    id: "papa", name: "Papa", art: "papa", tag: "Sonic Snore!", maxHp: 155,
    moves: [
      { id: "bone",       key: "1", name: "🦴 GIANT BONE",   hint: "Heavy overhead swing!",     anim: "punch", bg: "linear-gradient(180deg,#9c5a1d,#4d2a0b)", min: 26, max: 35, emoji: "🦴", sound: "hit", quote: "BONK! GIANT SOUP BONE!!" },
      { id: "voice",      key: "2", name: "💥 BELLY STOMP",  hint: "Weakens enemy's next hit!", anim: "kick",  bg: "linear-gradient(180deg,#2d6a4f,#133325)", min: 22, max: 31, emoji: "💥", sound: "roar", weaken: true, quote: "FEEL PAPA'S MIGHTY BELLY!!" },
      { id: "nap",        key: "3", name: "🍪 POCKET TREAT", hint: "Heal +40 HP!",              anim: "heal",  bg: "linear-gradient(180deg,#247ba0,#113e52)", heal: 40, emoji: "🍪", sound: "good", quote: "Papa always carries snacks!" },
      { id: "papa_snore", key: "4", name: "💤 SONIC SNORE",  hint: "SIGNATURE EAR-SHAKER!",     anim: "snore", bg: "linear-gradient(180deg,#b85d0b,#5e1010)", min: 43, max: 56, emoji: "💤", special: "papa_snore", quote: "ZZZZZZ-HRRRK-SHOOOOOO!!" },
    ],
  },
  {
    id: "ben", name: "Swole Ben", art: "swole_ben", tag: "Launch Punch!", maxHp: 165,
    moves: [
      { id: "glitch",    key: "1", name: "💻 CODER UPPERCUT", hint: "Hacks the beast's HP!",    anim: "punch",      bg: "linear-gradient(180deg,#1d5fd6,#0d2e6e)", min: 27, max: 37, emoji: "💻", sound: "hit", quote: "DELETING YOUR HP FROM THE CODE!!" },
      { id: "squeak",    key: "2", name: "🧸 SQUEAK KICK",    hint: "Weakens enemy's next hit!",anim: "kick",       bg: "linear-gradient(180deg,#c9342a,#66140f)", min: 23, max: 32, emoji: "🧸", sound: "squeak", weaken: true, quote: "100 SQUEAKERS AT ONCE!!" },
      { id: "pizza",     key: "3", name: "🍕 PIZZA FLEX",     hint: "Heal +42 HP!",             anim: "heal",       bg: "linear-gradient(180deg,#1b8a5a,#0b422a)", heal: 42, emoji: "🍕", sound: "good", quote: "Pizza muscle power-up!!" },
      { id: "ben_punch", key: "4", name: "🥊 MUSCLE PUNCH",   hint: "LAUNCHES ENEMY OFF SCREEN!",anim: "mega_punch",bg: "linear-gradient(180deg,#c98a12,#9c0c1c)", min: 46, max: 60, emoji: "🥊", special: "ben_punch", quote: "SUPER MUSCLE PUNCH!! FLY OUT OF THE SCREEN!!" },
    ],
  },
];

// ❤️ LONGER HEALTH BAR SHOP UPGRADE (Boosts Max HP + Visually Lengthens Your Health Bar!)
const HEALTH_BAR_UPGRADE = {
  maxLevel: 5,
  hpPerLevel: 40,
  prices: [300, 500, 750, 1050, 1450],
};

// 🎒 AFFORDABLE STARTER SHOP ITEMS (Cheaper, Lighter-Damage Early-Game Bonus Moves — Key Z!)
const STARTER_SHOP_ITEMS = [
  {
    id: "starter_beef_bone",
    ownerId: "beef",
    ownerName: "Beef",
    emoji: "🦴",
    name: "Beef's Squeaky Bone",
    price: 55,
    min: 25, max: 34,
    moveName: "🦴 SQUEAKY BONE BONK",
    quote: "SQUEAK-BONK!! CATCH MY FAVORITE BONE!! 🦴",
    desc: "An affordable starter toy! Beef chucks his squeaky rubber bone for a solid bonus bonk (lighter damage than Power Food).",
  },
  {
    id: "starter_ella_brush",
    ownerId: "ella",
    ownerName: "Ella",
    emoji: "🎀",
    name: "Ella's Glitter Hairbrush",
    price: 70,
    min: 26, max: 35,
    moveName: "🎀 GLITTER BRUSH SMACK",
    quote: "SPARKLE WHACK!! RIGHT WITH THE HAIRBRUSH!! 🎀",
    desc: "Budget starter gear for Ella! Swings a sparkling hairbrush for reliable early-game damage.",
  },
  {
    id: "starter_unclet_racket",
    ownerId: "unclet",
    ownerName: "Uncle T",
    emoji: "🎾",
    name: "Uncle T's Tennis Racket",
    price: 75,
    min: 27, max: 36,
    moveName: "🎾 ACE SERVE SMASH",
    quote: "GAME, SET, MATCH!! ACE SERVE!! 🎾",
    desc: "Affordable sports gear! Uncle T blasts a fast tennis ace across the arena (lighter than Mega Mustache).",
  },
  {
    id: "starter_stacy_roll",
    ownerId: "stacy",
    ownerName: "Stacy",
    emoji: "🧻",
    name: "Stacy's Double-Ply Roll",
    price: 85,
    min: 28, max: 37,
    moveName: "🧻 DOUBLE-PLY TOSS",
    quote: "SPECIAL DELIVERY!! DOUBLE-PLY BONK!! 🧻",
    desc: "Cheap & handy! Stacy hurls a spinning mega-roll for steady extra damage before buying the Fart Enhancer.",
  },
  {
    id: "starter_papa_slipper",
    ownerId: "papa",
    ownerName: "Papa",
    emoji: "👞",
    name: "Papa's Lucky Slipper",
    price: 95,
    min: 29, max: 38,
    moveName: "👞 FLYING SLIPPER BONK",
    quote: "WATCH OUT!! BOOMERANG HOUSE SLIPPER!! 👞",
    desc: "Classic budget gear! Papa flings his cozy house slipper straight at the opponent's head.",
  },
  {
    id: "starter_ben_wood",
    ownerId: "ben",
    ownerName: "Ben",
    emoji: "🪵",
    name: "Ben's Wooden Practice Sword",
    price: 105,
    min: 30, max: 39,
    moveName: "🪵 WOODEN SWORD BONK",
    quote: "TRAINING SLASH!! SAVING UP FOR EXCALIBUR!! 🪵",
    desc: "An affordable wooden practice sword Ben can swing in BOTH Swole & Normal mode while saving for Excalibur!",
  },
];

// 🐱 WHISKERS THE CAT'S KOMBAT SHOP ITEMS (6 Legendary Character Upgrades — Triple Price Challenge!)
const SHOP_ITEMS = [
  {
    id: "beef_food",
    ownerId: "beef",
    ownerName: "Beef",
    name: "Beef's Power Food",
    art: "item_beeffood",
    price: 210,
    moveName: "🍖 LAWNMOWER SKY-FLICK SMASH",
    desc: "Beef chomps his power food, drops his head like a lawnmower, flicks his opponent super high into the air, and SMACKS them!",
  },
  {
    id: "ella_car",
    ownerId: "ella",
    ownerName: "Ella",
    name: "Car with Wings",
    art: "item_wingcar",
    price: 330,
    moveName: "🪽🚗 WINGED CAR RUN-OVER",
    desc: "Ella hops into her crimson winged sports car and drives straight over her opponent!",
  },
  {
    id: "unclet_stache",
    ownerId: "unclet",
    ownerName: "Uncle T",
    name: "Mega Mustache",
    art: "item_mustache",
    price: 390,
    moveName: "🥸 MEGA MUSTACHE WHIP",
    desc: "Uncle T unleashes his crackling Mega Mustache to whip the enemy across the arena!",
  },
  {
    id: "stacy_fart",
    ownerId: "stacy",
    ownerName: "Stacy",
    name: "Fart Enhancer",
    art: "item_fartenhancer",
    price: 450,
    moveName: "💨☢️ ULTRA-ENHANCED MEGA FART",
    desc: "Turbo-charges Stacy's Mega Farts with neon stink canisters for colossal damage!",
  },
  {
    id: "papa_pillow",
    ownerId: "papa",
    ownerName: "Papa",
    name: "Pillow & Blanket",
    art: "item_pillow",
    price: 510,
    moveName: "🛌💤 COZY NAP SUPER-SNORE",
    desc: "Papa wraps up in his plush blanket & pillow to unleash an earth-shattering enhanced snore!",
  },
  {
    id: "ben_excalibur",
    ownerId: "ben",
    ownerName: "Ben",
    name: "Excalibur in the Stone",
    art: "item_excalibur",
    price: 630,
    moveName: "🗡️ EXCALIBUR SWORD SLASH",
    desc: "Legendary blade Ben can swing in Normal (Non-Buff) Mode using his new Swole/Normal toggle!",
  },
];

// 🥋 SPECIAL FIGHTER OUTFITS IN WHISKERS' CAT SHOP (Buy & Equip Anytime!)
const SHOP_OUTFITS = [
  {
    id: "outfit_beef",
    ownerId: "beef",
    ownerName: "Beef",
    name: "👑 Royal King Beef",
    art: "spr_outfit_beef",
    price: 360,
    desc: "Dresses Beef in a gleaming golden King's Crown & crimson velvet royal cape — worn in BOTH battle AND the wilderness!",
  },
  {
    id: "outfit_ella",
    ownerId: "ella",
    ownerName: "Ella",
    name: "⚡ Cyber-Ninja Ella",
    art: "spr_outfit_ella",
    price: 450,
    desc: "Equips Ella in sleek neon-cyan & black 90s Mortal Kombat cyber-ninja warrior armor with glowing gauntlets!",
  },
  {
    id: "outfit_unclet",
    ownerId: "unclet",
    ownerName: "Uncle T",
    name: "🕶️ Golden Sensei Uncle T",
    art: "spr_outfit_unclet",
    price: 480,
    desc: "Suits Uncle T up in a black-and-gold Grandmaster Karate Sensei robe with mirrored aviator sunglasses!",
  },
  {
    id: "outfit_stacy",
    ownerId: "stacy",
    ownerName: "Stacy",
    name: "🐉 Purple Dragon Gi Stacy",
    art: "spr_outfit_stacy",
    price: 510,
    desc: "Dresses Stacy in a royal purple & gold embroidered Dragon Martial Arts Gi with shining golden bracers!",
  },
  {
    id: "outfit_papa",
    ownerId: "papa",
    ownerName: "Papa",
    name: "🏆 Champion Grandmaster Papa",
    art: "spr_outfit_papa",
    price: 540,
    desc: "Wraps Papa in a flashy crimson-and-gold Championship Robe with a giant World Champion belt around his belly!",
  },
  {
    id: "outfit_ben",
    ownerId: "ben",
    ownerName: "Ben",
    name: "🛡️ Golden Knight Armor Ben",
    art: "spr_outfit_ben",
    price: 600,
    desc: "Equips Ben in shining Golden Medieval Knight Plate Armor & crimson cape — the ultimate match for Excalibur!",
  },
];

// 🔥 UNDER-30 HP BEEF TEAM-UP COMBO ATTACKS (Squad Mode!)
const TEAMUP_COMBOS = {
  beef:   { name: "👑 FULL SQUAD STAMPEDE",        emoji: "🔥", min: 68, max: 82, launch: false, quote: "BEEF + THE WHOLE FAMILY: ALL-OUT SQUAD STAMPEDE!!" },
  ella:   { name: "💇‍♀️💩 HAIR-WHIP POOP TORNADO",   emoji: "🌪️", min: 68, max: 82, launch: false, quote: "ELLA + BEEF COMBO: BLONDE HAIR-WHIP SKY POOP TORNADO!!" },
  unclet: { name: "😘💨 TWIN KISS-FART CANNON",    emoji: "💨", min: 70, max: 84, launch: false, quote: "UNCLE T + BEEF COMBO: DOUBLE MEGA-FART KISS BLAST!!" },
  stacy:  { name: "💨🧴 TOXIC POOP-SANITIZER NUKE", emoji: "☢️", min: 70, max: 84, launch: false, quote: "STACY + BEEF COMBO: TOXIC POOP-SANITIZER MEGA NUKE!!" },
  papa:   { name: "💤💩 EARTHQUAKE SNORE SLAM",    emoji: "💥", min: 72, max: 86, launch: false, quote: "PAPA + BEEF COMBO: THUNDER BELLY-SNORE POOP SLAM!!" },
  ben:    { name: "🥊💩 SWOLE BEEF ROCKET PUNCH",  emoji: "🚀", min: 74, max: 90, launch: true,  quote: "SWOLE BEN + BEEF COMBO: FASTBALL BEEF ROCKET LAUNCHER!!" },
};
