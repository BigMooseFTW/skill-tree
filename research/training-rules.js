/* =====================================================================
   TRAINING RULES FOR SKILL TREE. Written 2026-12-28.
   Keyed by move id, like DATA.moves. Numbers are reps, or seconds for holds.
   "why" tags: a source code from "sources" below, or "est" = Claude's own
   judgement. Most exact numbers are est. Sources back the general shape.

   Words used here
     track    push, pull, legs, core, arms (DATA.branches)
     anchor   the main move of a track at the user's current level
     adjacent a same-area move of similar difficulty, used for variety
     block    4 training weeks: 3 building weeks, then max week
     fast     explosive pace. Bests are kept apart from normal bests.
   ===================================================================== */
const TRAINING = {

  /* 1. PROGRESSION ----------------------------------------------------
     open  the old target hit in 2 sessions. The next move unlocks to try
           and rank, but the workout stays on the anchor and builds.
     exit  the number below in all 3 sets, in 2 separate sessions. The app
           then moves the user on by itself. Not a choice.
     cap   training weeks on one anchor. At the cap:
             open reached  > move on anyway, even without the exit.
             not reached   > run "stall", then restart the cap once.
     Exits count only on sets of the real move (no stand-ins, no bands)
     at standard or slow pace. One of the 2 sessions must use the pacer.
     A level with two moves moves on when both have met their exits, or at
     the cap. A move that is done early switches to its adjacent moves.
     Never move down automatically: keep that as a suggestion.            */
  progress: {
    sessions: 2, why: "est; adding reps works about as well as adding load: REPS",
    byTarget: { // side skills, and any main move not listed in byMove
      reps:   { exit: 12, cap: 6 }, volume: { exit: 25, cap: 4 }, hold:  { exit: 45, cap: 5 }, grip: { exit: 45, cap: 6 },
      heavy:  { exit: 8,  cap: 8 }, skill:  { exit: 20, cap: 8 }, lever: { exit: 10, cap: 10 }, feat: { exit: 5, cap: 10 }
    },
    byMove: { // the 30 main moves. top: true means there is no next level, so ranks and goals take over
      "push-wall": { exit: 10, cap: 3 }, "push-raised": { exit: 12, cap: 4 }, "push-floor": { exit: 15, cap: 8 }, "push-feetup": { exit: 12, cap: 6 }, "push-trx": { exit: 15, cap: 8, top: true },
      "row-tall": { exit: 10, cap: 3 }, "row-lean": { exit: 12, cap: 4 }, "row-low": { exit: 15, cap: 8 }, "pull-lower": { exit: 6, cap: 6 }, "pull-up": { exit: 8, cap: 12, top: true },
      "wall-sit": { exit: 45, cap: 3 }, "squat-trx": { exit: 15, cap: 4 }, "split-squat": { exit: 12, cap: 6 }, "split-trx": { exit: 12, cap: 8 }, "one-leg": { exit: 12, cap: 8, top: true },
      "dead-bug": { exit: 10, cap: 3 }, "plank": { exit: 45, cap: 4 }, "side-plank": { exit: 40, cap: 5 }, "knee-raise": { exit: 12, cap: 6 }, "leg-raise": { exit: 12, cap: 8, top: true },
      "curl-tall": { exit: 12, cap: 4 }, "calf-two": { exit: 15, cap: 3 }, "triceps": { exit: 12, cap: 6 }, "calf-slow": { exit: 15, cap: 4 }, "curl-lean": { exit: 12, cap: 6 }, "calf-one": { exit: 15, cap: 6 },
      "dead-hang": { exit: 40, cap: 6 }, "calf-one-slow": { exit: 15, cap: 8 }, "chin-up": { exit: 8, cap: 12, top: true }, "towel-hang": { exit: 40, cap: 10, top: true }
    },
    movingOn: { // first 2 weeks on a new anchor
      weeks: 2, rule: "If set 1 of the new move is under half its target, do sets 1 and 2 on the new move and set 3 on the old one. A mixed session doesn't count toward an exit." },
    addReps: "Aim for 1 more rep (or 5 more seconds) than last time on at least one set. Leave 1 to 3 good reps in reserve, except in max week.",
    stall: { // no anchor set beat its last-3-session best in 3 anchor sessions in a row
      sessions: 3,
      steps: ["Suggest an adjacent move as the anchor for 2 weeks, or easing this move for 1 week (see ease). Let the user choose, with keep going as a third option.", "After that, return to the move and compare with the old best.", "If it still hasn't moved after a second stall, suggest the easier move and let the user choose."] },
    goalHold: "If the anchor is part of the monthly goal, use the goal recipe's own numbers instead of the exit when they are higher. The cap still applies, plus 4 weeks."
  },

  /* 2. ROTATION AND EASING OFF ----------------------------------------
     Count sessions per track, not calendar days.                         */
  rotation: {
    pattern: ["anchor", "adjacent", "anchor"], // repeats. 2 of every 3 sessions stay on the anchor
    patternGoal: ["anchor", "anchor", "anchor"], // the track that holds the goal: variety comes from the goal's own support work
    keepAdjacent: "Keep the same adjacent move for the whole block, so it can improve too. Pick a new one next block.",
    pick: ["Leave out: locked, wrong gear, hurt today, more than 1 step harder than the anchor by diff.",
           "First choice: a move that feeds an unmet lock of the monthly goal.",
           "Then: the one done least recently, then the lowest rank. Break ties at random."],
    counts: "Adjacent sessions raise their own ranks. They never count toward or against the anchor's exit, stall or cap.",
    why: "Fixed and varied moves grew muscle and strength about equally, and variety raised motivation: VARY1, VARY2. The 2-in-3 split is est.",
    adjacent: {
      "push-wall": ["push-close", "push-knee"], "push-raised": ["push-knee", "trx-press", "push-close-raised"], "push-floor": ["push-slow", "push-stagger", "push-wide", "push-narrow", "trx-press"],
      "push-feetup": ["push-trxfeet", "push-slow", "push-narrow", "pike", "trx-fly"], "push-trx": ["push-trxfeet", "trx-fly", "push-feetup", "push-narrow", "pike-feetup"],
      "row-tall": ["prone-pull", "scap-pull"], "row-lean": ["face-pull", "scap-pull", "y-raise"], "row-low": ["row-wide", "pull-trx", "face-pull"], "pull-lower": ["row-feetup", "pull-trx", "top-hold", "pull-jump"], "pull-up": ["row-feetup", "row-archer", "top-hold", "chin-up", "pull-lower"],
      "wall-sit": ["squat-body", "squat-box"], "squat-trx": ["squat-body", "lunge", "glute-bridge"], "split-squat": ["lunge", "step-up", "squat-slow", "hinge-trx", "one-bridge"], "split-trx": ["step-up", "sissy-trx", "squat-side", "ham-curl", "shrimp-easy"], "one-leg": ["shrimp-easy", "one-leg-box", "split-trx", "ham-curl", "sissy-trx"],
      "dead-bug": ["bird-dog", "plank-knee", "reverse-crunch"], "plank": ["shoulder-tap", "leg-lift", "climber"], "side-plank": ["side-dip", "trx-anti", "hollow"], "knee-raise": ["hollow", "trx-tuck", "knee-twist", "hollow-rock"], "leg-raise": ["trx-tuck", "v-up", "hang-l", "l-one", "body-saw"],
      "curl-tall": ["curl-hammer"], "calf-two": ["calf-lean", "calf-step-two", "shin-raise"], "triceps": ["tri-tall", "push-close-raised", "tri-knee"], "calf-slow": ["calf-step-two", "calf-lower", "bent-calf", "shin-raise"], "curl-lean": ["curl-hammer", "curl-slow", "curl-hold", "curl-reverse"], "calf-one": ["calf-lower", "step-calf", "calf-hold", "shin-one"],
      "dead-hang": ["hang-assist", "towel-wring", "curl-reverse"], "calf-one-slow": ["step-calf", "calf-pause", "calf-hold", "bent-calf"], "chin-up": ["chin-lower", "bent-hang", "curl-low", "pull-up"], "towel-hang": ["towel-mix", "finger-hang", "hang-switch", "wrist-push"]
    },
    ease: { // one move, one week. Only ever a suggestion the user accepts, never automatic
      sets: 2, share: 0.6, weeks: 1,
      rule: "2 sets at about 60% of the usual reps or seconds, same move, no fast work on it. Afterwards start at 90% of the old best. Bests and ranks never drop. Say on screen that the easy week is planned.",
      suggestOnly: true, gapWeeks: 4, gapRule: "After an easy week, or after the user says no, don't suggest easing that move again for 4 training weeks.",
      triggers: ["A stall.", "Sets fell more than 20% in 2 anchor sessions in a row.", "The move had a pain tap on 2 different days in 2 weeks. Suggest easing once a session is pain-free."],
      why: "Lifters ease off about every 5 to 6 weeks for about a week, mostly by cutting sets and reps and keeping the same moves: EASE1, EASE2. The triggers and 60% are est." },
    planned: { everyWeeks: 8, first: 9, // the only easy week the app schedules. Chosen setting, 2026-12-28: about every other month
      rule: "Count training weeks. Weeks 9, 17, 25 and so on are easy for all tracks: 2 sets each at 60%. Each one is week 1 of a block, right after a max week, so that block is easy, build, build, max. Show it ahead of time and let the user skip it.",
      reset: "If the user took 7 or more days off, count that as the easy week and start the 8 weeks again.", why: "EASE1 found every 5 to 6 weeks is typical. 8 is the user's choice." }
  },

  /* 3. MONTHLY GOAL ----------------------------------------------------
     goal = { move, sets, amount, pace }. Any move, main or side skill.   */
  goals: {
    setup: ["Read the user's best single set and best matching sets for the goal move.",
            "If the goal move is locked, this month's work is its locks: take the 2 with the lowest best / needed.",
            "If the goal has a recipe, also check its base. Anything short of base is trained before the goal move itself.",
            "Work out a milestone for the month (below). If it falls short of the goal, say plainly that the goal should take more than one month and show the milestone."],
    milestone: { gain: 1.25, least: { reps: 2, volume: 4, heavy: 1, feat: 1, hold: 5, grip: 5, skill: 3, lever: 1 }, rule: "Milestone = the smaller of the goal and best x gain, but at least best + least.", why: "est" },
    slot: { sets: 3, // goal work per session, on top of the goal track's anchor
      place: "After fast work, before everything else. If the goal move is the anchor, the slot adds 2 sets to it instead of 3 new ones.",
      mode: "add", // chosen setting: goal work is extra, nothing else is cut
      time: { normal: 40, longest: 55, rule: "Estimate the session in minutes. If goal work would take it past 55, drop sets from the adjacent moves first, never from the goal or an anchor." },
      recovery: { // while dieting, extra work has to earn its place
        weekly: 20, rule: "No more than 20 sets a week on the goal's track, counting anchor, adjacent, fast and goal sets. Drop goal support sets first when over.",
        backOff: "If sets on the goal track fell more than 20% in 2 sessions in a row, or 2 or more tracks have stalled, suggest running the next week with trim on, and do it only if the user agrees: take 1 set each from 3 other moves. Then go back to add. Say why on screen.",
        trim: { sets: 3, rule: "Rotate which moves lose a set. Never the same one twice in a row. A trimmed move can't reach an exit that day." },
        off: "No goal sets in an easy week.", why: "est" },
      why: "Fewer sets kept muscle as well as more in one trial of lean men dieting: CUT1. A wider review couldn't settle it: CUT2" },
    week: { // what the slot trains on each of the 3 sessions. With 2 sessions a week, keep going in this order
      strength: { sets: 3, share: 0.75, rest: 120, pace: "slow", use: "controlled" },
      speed:    { sets: 4, reps: 3, rest: 120, pace: "fast", use: "fast", fallback: "If the move has no fast entry, or its fast needs aren't met, do the strength slot at standard pace." },
      volume:   { sets: 4, share: 0.5, rest: 60, pace: "standard", use: "support" }
    }, // share is of the best single set
    bigSets: "For goals with many sets, such as 5 x 20: week 1 do the 5 sets at 50% of best, week 2 at 60%, week 3 at 70%. Add reps before cutting rest.",
    track: "Progress shown = sets x amount done at the right pace / sets x amount in the goal, best session so far. For a locked goal show each lock's best / needed.",
    end: { hit: "Celebrate, then ask for a new goal.", missed: "Show how far it moved. Offer: keep it next month (default), or switch.", after: "After 3 months on one goal, suggest a month on something else." },
    generic: "No recipe: controlled = the goal move, or its from move if locked. fast = the closest move up the from chain with a fast entry. support = its needs, lowest first, then its first adjacent move.",
    recipes: { // base: { move: [sets, amount] } to own before the goal move takes over the strength slot
      "l-pull":    { base: { "pull-up": [3, 8], "l-sit": [3, 10], "leg-raise": [3, 10] }, controlled: ["pull-up", "top-hold"], fast: ["pull-up"], support: ["l-tuck", "l-one", "hang-l", "scap-pull"] },
      "pull-up":   { base: { "pull-lower": [3, 5], "dead-hang": [1, 30] }, controlled: ["pull-lower", "pull-up"], fast: ["row-low", "pull-up"], support: ["scap-pull", "top-hold", "row-feetup"] },
      "chin-up":   { base: { "chin-lower": [3, 5], "dead-hang": [1, 30] }, controlled: ["chin-lower", "chin-up"], fast: ["row-low", "chin-up"], support: ["bent-hang", "curl-low"] },
      "push-floor":{ base: { "push-raised": [3, 12] }, controlled: ["push-floor"], fast: ["push-raised"], support: ["push-raised", "push-knee", "plank"] },
      "push-trx":  { base: { "push-floor": [3, 15], "plank": [3, 45] }, controlled: ["push-trx", "push-slow"], fast: ["push-floor"], support: ["trx-press", "push-feetup", "trx-plank"] },
      "push-clap": { base: { "push-slow": [3, 10], "push-floor": [3, 15] }, controlled: ["push-slow"], fast: ["push-raised", "push-floor", "push-clap"], support: ["push-narrow", "scap-push"] },
      "one-arm-push": { base: { "push-floor": [3, 20], "side-plank": [3, 40] }, controlled: ["push-archer", "one-arm-raised"], fast: ["push-floor"], support: ["push-narrow", "trx-one-press", "side-plank"] },
      "muscle-up": { base: { "pull-up": [3, 8], "bar-dip": [3, 5] }, controlled: ["muscle-lower", "pull-high"], fast: ["pull-up", "pull-high"], support: ["bar-dip", "row-feetup"] },
      "pull-high": { base: { "pull-up": [3, 6] }, controlled: ["pull-up", "top-hold"], fast: ["pull-up"], support: ["row-feetup", "row-archer"] },
      "tuck-lever":{ base: { "pull-up": [3, 6], "hollow": [3, 30] }, controlled: ["tuck-lever", "scap-pull"], fast: ["row-low"], support: ["hollow", "leg-raise", "row-low"] },
      "front-lever":{ base: { "adv-lever": [3, 10], "pull-up": [3, 8] }, controlled: ["one-leg-lever", "straddle-lever", "lever-row"], fast: ["pull-up"], support: ["leg-raise", "hollow"] },
      "human-flag":{ base: { "pull-up": [3, 8], "side-plank": [3, 45], "pike": [3, 8] }, controlled: ["flag-tuck", "side-star"], fast: ["pull-up"], support: ["pike", "dead-hang", "leg-raise"] },
      "wall-hs":   { base: { "push-floor": [3, 12], "plank": [3, 45] }, controlled: ["pike", "wall-walk"], fast: ["push-floor"], support: ["wall-slide", "scap-push", "hollow"] },
      "free-hs":   { base: { "wall-hs": [3, 20] }, controlled: ["wall-hs", "free-hs"], fast: [], support: ["hollow", "hs-tap", "pike"] },
      "hspu":      { base: { "pike": [3, 8], "wall-hs": [3, 20] }, controlled: ["hspu-lower", "pike-feetup"], fast: ["push-floor"], support: ["pike", "tri-press", "wall-hs"] },
      "tuck-planche": { base: { "push-floor": [3, 15], "lean-hold": [3, 15] }, controlled: ["lean-hold", "frog"], fast: ["push-floor"], support: ["lean-push", "scap-push", "hollow"] },
      "l-sit":     { base: { "knee-raise": [3, 10] }, controlled: ["l-tuck", "l-one"], fast: [], support: ["leg-lift", "hang-l", "scap-push"] },
      "toes-bar":  { base: { "leg-raise": [3, 8], "dead-hang": [1, 30] }, controlled: ["leg-raise"], fast: [], support: ["hang-l", "v-up", "scap-pull"] },
      "dragon-flag": { base: { "hollow": [3, 40], "leg-lift": [3, 12] }, controlled: ["dragon-tuck"], fast: [], support: ["hollow-rock", "body-saw"] },
      "pistol":    { base: { "one-leg": [3, 10], "split-squat": [3, 12] }, controlled: ["one-leg", "one-leg-box"], fast: ["split-squat"], support: ["step-up", "l-tuck", "calf-one"] },
      "nordic":    { base: { "ham-curl": [3, 12] }, controlled: ["ham-slide", "nordic-lower"], fast: ["glute-bridge"], support: ["ham-one", "hinge"] },
      "step-calf": { base: { "calf-one": [3, 12] }, controlled: ["calf-one-slow", "calf-one"], fast: ["calf-one"], support: ["calf-hold", "shin-one"] },
      "towel-pull":{ base: { "pull-up": [3, 6], "towel-hang": [3, 20] }, controlled: ["pull-up", "towel-hang"], fast: ["pull-up"], support: ["finger-hang", "curl-reverse"] }
    },
    why: "Practise the move itself often and stop short of failure: MAR1, MAR2. Recipes, bases and shares are est."
  },

  /* 4. PACE AND INTENT -------------------------------------------------- */
  pace: {
    kinds: { // seconds: down, pause, up. up 0 = as fast as possible
      slow:     { down: 3, pause: 1, up: 1, say: "Slow down, strong up" },
      standard: { down: 2, pause: 0, up: 1, say: "Smooth and even" },
      fast:     { down: 1, pause: 0, up: 0, say: "Controlled down, explode up" }
    },
    why: "Slow lowering with a faster lift looks best for growth: TEMPO. Lifting slowly on purpose gave slightly less strength overall: SLOW. Full intent gave about twice the bench gain of half speed in one small study: FAST. The exact counts are est.",
    own: "calf-slow, calf-one-slow, push-slow, squat-slow, curl-slow, pull-lower, chin-lower, hspu-lower, dip-lower, muscle-lower, nordic-lower and chin-one-lower already have a count in their cues. Pace them by that count and don't offer other paces.",
    noPace: "No pace choice for holds, or for moves with kind jump below.",
    pacer: { // for someone who rushes
      default: "On for slow, and for standard on exit attempts. The user can switch it on for any set.",
      how: "Beep and move a large bar: down, pause, up. The app counts the reps and the user taps Stop. Use sound and screen, since iPhone browsers don't vibrate.",
      check: { tooFast: 0.75, rule: "Time every rep set from Start to Done. If it took under 75% of reps x (down + pause + up), ask: 'That was quick. Log it as fast?' Yes files it under fast bests. No keeps it as normal work, but it can't count toward an exit." } },
    bests: "Keep bests per pace: slow and standard share the normal best and ranks. fast has its own best and gives no ranks.",
    fastRules: {
      sets: 4, reps: [3, 5], rest: [90, 120], order: "First, straight after the warm-up.",
      stop: "End the set when a rep is clearly slower than the first. Never go to failure.",
      gap: 48, gapRule: "At least 48 hours before fast work on the same area again.",
      weekly: 2, perSession: 1,
      heavy: "Over 220 lb: no drops from a height, and no more than 40 landings a session. Uses the latest body weight.",
      skip: ["Legs or calves within 24 hours of Muay Thai.", "Easy week.", "Max week, for the area being tested."],
      why: "48 to 72 hours between sessions, long rests, and caution with hard jumps over 220 lb: PLYO. The 40-landing limit and set numbers are est." },
    fast: { // kind speed = hands or feet stay down. jump = they leave the ground. needs = normal bests first
      "push-raised": { kind: "speed", needs: { "push-raised": 10 } }, "push-floor": { kind: "speed", needs: { "push-floor": 12 } }, "push-feetup": { kind: "speed", needs: { "push-feetup": 12 } }, "push-narrow": { kind: "speed", needs: { "push-narrow": 12 } },
      "push-clap": { kind: "jump", needs: { "push-floor": 20, "push-slow": 10 }, needsFast: { "push-raised": 8, "push-floor": 5 } },
      "trx-press": { kind: "speed", needs: { "trx-press": 12 } },
      "row-lean": { kind: "speed", needs: { "row-lean": 10 } }, "row-low": { kind: "speed", needs: { "row-low": 10 } }, "row-feetup": { kind: "speed", needs: { "row-feetup": 10 } },
      "pull-up": { kind: "speed", needs: { "pull-up": 6 } }, "chin-up": { kind: "speed", needs: { "chin-up": 6 } }, "pull-high": { kind: "speed", needs: { "pull-up": 8 }, needsFast: { "pull-up": 3 } }, "dip": { kind: "speed", needs: { "dip": 8 } }, "bar-dip": { kind: "speed", needs: { "bar-dip": 8 } },
      "squat-body": { kind: "speed", needs: { "squat-body": 20 } }, "squat-trx": { kind: "speed", needs: { "squat-trx": 10 } }, "split-squat": { kind: "speed", needs: { "split-squat": 12 } }, "step-up": { kind: "speed", needs: { "step-up": 12 } },
      "jump-squat": { kind: "jump", needs: { "squat-body": 20 }, needsFast: { "squat-body": 5 } }, "lunge-jump": { kind: "jump", needs: { "lunge": 15, "jump-squat": 10 }, needsFast: { "split-squat": 5 } },
      "glute-bridge": { kind: "speed", needs: { "glute-bridge": 20 } }, "one-bridge": { kind: "speed", needs: { "one-bridge": 12 } },
      "calf-two": { kind: "speed", needs: { "calf-two": 15 } }, "calf-one": { kind: "speed", needs: { "calf-one": 12 } }, "pogo": { kind: "jump", needs: { "calf-two": 20 }, needsFast: { "calf-two": 10 } }, "pogo-one": { kind: "jump", needs: { "pogo": 30, "calf-one": 15 }, needsFast: { "calf-one": 5 } }
    },
    tooRisky: "Don't offer fast on anything not listed: TRX push-ups (unstable), hanging leg work (turns into a swing), wrist and finger moves, lowering moves, and one-leg squats.",
    tree: "Locks to update from the needs and needsFast above: push-clap, pull-high, jump-squat, lunge-jump, pogo, pogo-one. Also give muscle-up needsFast { 'pull-up': 5 }. This is the only place pace opens or closes a node."
  },

  /* A normal week. Every day is full body. ------------------------------ */
  week: {
    days: [
      { name: "Strength", fast: 0, note: "Slow pace on the anchors. Goal slot: strength." },
      { name: "Speed",    fast: 1, note: "One fast move first, 4 sets, taken from the goal's track or the area not done last week. Its 4 sets replace that track's 3 anchor sets, or are the goal slot itself. Everything else at standard pace." },
      { name: "Volume",   fast: 0, note: "Standard pace, shorter rest. Best day to chase an exit. Goal slot: volume." }
    ],
    twoSessions: "Keep the order going across weeks: Strength, Speed, then Volume next week.",
    missed: "A training week counts only with 2 or more sessions. Otherwise repeat it. Don't stack missed days.",
    block: ["build", "build", "build", "max"], why: "est"
  },

  /* 5. MAX WEEK. Once per block. ---------------------------------------- */
  max: {
    days: [ // the user's own plan: every day is still full body
      { test: ["push", "pull"], light: ["legs", "core", "arms"] },
      { test: ["legs", "biceps or triceps"], light: ["push", "pull", "core", "calves"] },
      { test: ["core", "calves", "grip if it's in the plan"], light: ["push", "pull", "legs", "biceps or triceps"] }
    ],
    pick: "Test the goal move if it belongs to that area, otherwise the anchor. One test per area. Swap biceps and triceps each month.",
    warmup: ["One easy set of the gentler move.", "5 reps (or 10 seconds) of the test move.", "Rest 2 minutes."],
    test: "One all-out set at standard pace with the pacer on. Stop at the first rep that breaks form or falls behind the pacer. Holds and skills get 2 tries, best one counts.",
    restBetween: 180,
    goalTest: "If the goal is several sets, such as 3 x 10, do the full goal instead of a single all-out set.",
    light: { sets: 2, share: 0.5, rule: "Same moves, moving well, nothing hard." },
    never: ["Don't test lowering moves, jumps or fast sets.", "Don't test a move that had a pain tap in the last 7 days."],
    fight: "If a Muay Thai class falls within 24 hours before a legs or calves test, swap that day with another one.",
    twoSessions: "Do days 1 and 2, then day 3 as the first session of the next block.",
    next: [ // what the result decides, per track
      "All-out set at 1.5 x the exit or more: counts as one exit session.",
      "Better than last month: keep the anchor and carry on.",
      "Same or worse than last month: suggest an adjacent anchor for 2 weeks. Never ease automatically.",
      "Suggest next month's goal: the missed goal first, then the area with the lowest rank among biceps, triceps, forearms and calves, then the closest locked skill."
    ],
    why: "No more than one max test a month: MAR2. Everything else is est, built on the user's own layout."
  },

  /* 6. BANDS. gear.band starts off. ----------- */
  bands: {
    gear: { band: { name: "Resistance bands", on: false } },
    decision: "Two uses. On a move that already exists a band is an accessory: a tag on the set, not a new node. A move that can't be done without a band is its own tree skill.",
    accessory: {
      log: "Tag the set assist or resist, plus band colour. Keep separate bests. No ranks, no exits, no locks from tagged sets.",
      assist: ["pull-up", "chin-up", "dip", "bar-dip", "l-pull", "pistol", "nordic-lower", "muscle-up", "tuck-lever", "front-lever"],
      assistRule: "Extra reps after the real sets, not in place of them. For a first pull-up, slow lowering comes first: the Marine guide advises against relying on bands.",
      resist: ["push-floor", "push-feetup", "push-narrow", "squat-body", "split-squat", "glute-bridge", "one-bridge", "calf-two", "calf-one"],
      resistRule: "Offer it once the move's exit is met and the user wants to stay on it. Aim for 3 x 8 to 12.",
      why: "Band push-ups gave about the same strength as bench press at matched effort: BAND1. Bands for a first pull-up: MAR1" },
    skills: { // same fields as DATA.moves. They need figures only once the user has bands
      "band-apart":   { name: "Band pull-apart", muscle: "back", also: ["shoulders"], from: "prone-pull", target: "reps", gear: ["band"], diff: 1, cues: ["Hold the band in front with straight arms.", "Pull it apart until it touches your chest.", "Return slowly."], pose: "Standing, arms straight ahead > arms out to the sides" },
      "band-lateral": { name: "Band side raise", muscle: "shoulders", also: [], from: "scap-push", target: "reps", gear: ["band"], diff: 2, cues: ["Stand on the band.", "Raise your arms out to shoulder height.", "Lower for 3 seconds."], pose: "Standing on band, arms down > arms out at shoulder height" },
      "band-press":   { name: "Band overhead press", muscle: "shoulders", also: ["triceps"], from: "band-lateral", target: "reps", gear: ["band"], diff: 3, cues: ["Stand on the band, hands at your shoulders.", "Press straight up.", "Keep your ribs down."], pose: "Standing on band, hands at shoulders > arms overhead" },
      "band-curl":    { name: "Band curl", muscle: "biceps", also: ["forearms"], from: "curl-tall", target: "reps", gear: ["band"], diff: 2, cues: ["Stand on the band, elbows by your ribs.", "Curl without swinging.", "Lower for 3 seconds."], pose: "Standing on band, arms down > hands at shoulders" },
      "band-push-down": { name: "Band push-down", muscle: "triceps", also: [], from: "tri-tall", target: "reps", gear: ["band", "bar"], diff: 2, cues: ["Loop the band over the bar.", "Keep your elbows by your ribs.", "Press down until your arms are straight."], pose: "Standing, elbows bent, hands at chest > arms straight down" },
      "band-overhead": { name: "Band overhead extension", muscle: "triceps", also: ["shoulders"], from: "band-push-down", target: "reps", gear: ["band"], diff: 3, cues: ["Stand on the band, hands behind your head.", "Straighten your arms overhead.", "Keep your elbows pointing forward."], pose: "Standing, hands behind head > arms straight overhead" },
      "band-wrist":   { name: "Band wrist curl", muscle: "forearms", also: [], from: "towel-wring", target: "volume", gear: ["band"], diff: 1, cues: ["Rest your forearm on your thigh, palm up.", "Curl your knuckles toward you.", "Lower slowly."], pose: "Seated, forearm on thigh, wrist down > wrist curled up" },
      "band-hinge":   { name: "Band good morning", muscle: "hams", also: ["back"], from: "hinge-two", target: "reps", gear: ["band"], diff: 2, cues: ["Band under your feet and over your upper back.", "Push your hips back, back flat.", "Stand tall and squeeze."], pose: "Standing > hips back, torso near level" },
      "band-walk":    { name: "Band side walk", muscle: "hams", also: ["quads"], from: "side-leg", target: "volume", side: true, gear: ["band"], diff: 2, cues: ["Band around your legs above your knees.", "Sit into a quarter squat.", "Step sideways without letting your knees cave in."], pose: "Front view: quarter squat, feet close > one foot stepped out wide" },
      "band-calf":    { name: "Seated band calf press", muscle: "calves", also: [], from: "calf-two", target: "volume", gear: ["band", "floor"], diff: 1, cues: ["Sit with your legs straight, band around the balls of your feet.", "Point your toes against the band.", "Return slowly."], pose: "Seated, legs straight, toes up > toes pointed" }
    }
  },

  sources: {
    REPS: "Adding reps vs adding load, 8 weeks, 43 trained adults, https://pmc.ncbi.nlm.nih.gov/articles/PMC9528903",
    VARY1: "Fixed vs changing exercises, 8 weeks, 21 trained men, https://pmc.ncbi.nlm.nih.gov/articles/PMC6934277",
    VARY2: "Constant vs varied exercises, 10 weeks, 70 young women (abstract only), https://ro.ecu.edu.au/ecuworks2022-2026/4912",
    EASE1: "Survey of 246 strength and physique athletes, https://pmc.ncbi.nlm.nih.gov/articles/PMC10948666",
    EASE2: "Coaches' consensus on easing off, https://pmc.ncbi.nlm.nih.gov/articles/PMC10511399/",
    CUT1: "Moderate vs higher volume while dieting, 38 lean trained men, 7 weeks, https://www.strongerbyscience.com/research-spotlight-volume-muscle-dieting/",
    CUT2: "Review of 15 dieting studies, https://pmc.ncbi.nlm.nih.gov/articles/PMC9012799",
    TEMPO: "Review of lifting tempo, https://pmc.ncbi.nlm.nih.gov/articles/PMC8310485",
    SLOW: "24 studies of deliberately slow lifting. The effect was small, and not clear in men alone, https://pubmed.ncbi.nlm.nih.gov/37494124/",
    FAST: "Full-speed vs half-speed intent on bench press, 6 weeks, 20 people, https://pubmed.ncbi.nlm.nih.gov/24734902/",
    PLYO: "College lecture notes on jump training, https://web.cortland.edu/buckenmeyerp/plyometrics.htm",
    MAR1: "Marine Corps pull-up guide, https://www.marines.mil/Portals/1/Docs/PullupTrainingGuide.pdf",
    MAR2: "Marine Corps 0 to 20 pull-ups, https://www.marines.mil/Portals/1/Docs/SecretToPullupsHowToGoFrom0To20.pdf",
    BAND1: "Band push-ups vs bench press, 5 weeks, 30 trained students, https://pubmed.ncbi.nlm.nih.gov/24983847/"
  }
};
