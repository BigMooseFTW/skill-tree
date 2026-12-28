// Browser checks at iPhone width. Run: node tests/check.js (needs Playwright)
const { chromium } = require("playwright"), fs = require("fs");
// Served over http: Chromium can lose localStorage across a quick reload of a file:// page
const srv = require("http").createServer((q, a) => { if (!/^\/skill-tree\/(icon.png)?$/.test(q.url)) { a.statusCode = 404; return a.end(); } a.setHeader("content-type", /png/.test(q.url) ? "image/png" : "text/html"); if (/png/.test(q.url)) return a.end(fs.readFileSync(require("path").resolve(__dirname, "../icon.png"))); a.end(fs.readFileSync(require("path").resolve(__dirname, "../index.html"))); });
let bad = 0; const ok = (n, c) => { console.log(c ? "PASS" : "FAIL", n); if (!c) bad++; };
(async () => {
  await new Promise(go => srv.listen(0, go)); const U = `http://localhost:${srv.address().port}/skill-tree/`;
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 375, height: 740 }, hasTouch: true }), p = await c.newPage(), errs = [];
  const away = []; c.on("request", r => { if (!r.url().startsWith(U) && !/^(blob|data):/.test(r.url())) away.push(r.url()); });
  p.on("pageerror", e => errs.push(e.message));
  p.setDefaultTimeout(5000);
  const st = () => p.evaluate(() => JSON.parse(localStorage.getItem("skilltree.save")));
  const set = x => p.evaluate(x => localStorage.setItem("skilltree.save", x), x);
  const T = () => p.textContent("#test"), act = async a => { await p.click(`#test [data-act="${a}"]`); await p.waitForTimeout(60); };
  const enter = async n => { await p.fill("#tcount", String(n)); await act("done"); }, close = async () => { await p.click("#close"); await p.waitForTimeout(60); };
  const fits = () => p.evaluate(() => document.documentElement.scrollWidth <= 375);
  await p.goto(U);

  // data
  ok("every move has a figure, ladder, valid gear, swaps and a place on the tree", await p.evaluate(() => Object.entries(DATA.moves).every(([k, m]) => FIGURES[k] && WEB[m.muscle].at[k] && (m.also || []).every(x => DATA.muscles[x]) && DATA.ladders[m.target] && DATA.targets[m.target] && m.cues.length && m.gear.every(g => DATA.gear[g]) && (m.swap || []).every(x => DATA.moves[x]) && (!m.from || DATA.moves[m.from]))));
  ok("30 workout moves in 5 tracks of 5", await p.evaluate(() => { const B = Object.values(DATA.branches); return B.length === 5 && B.every(b => b.levels.length === 5) && B.flatMap(b => b.levels.flat()).length === 30; }));
  ok("no two moves share a spot", await p.evaluate(() => Object.values(WEB).every(w => { const a = Object.values(w.at); return a.every((x, i) => a.every((y, j) => i === j || Math.hypot(x[0] - y[0], x[1] - y[1]) > 90)); })));
  ok("rank examples", await p.evaluate(() => { const f = (o, t) => rankName(rankOf("push-floor", { one: o, three: t })); return f(1, 0) === "Bronze I" && f(10, 0) === "Bronze III" && f(25, 0) === "Silver III" && f(0, 10) === "Silver III" && f(0, 0) === "Unranked"; }));
  ok("ladders ascend; every target is Silver III", await p.evaluate(() => Object.values(DATA.ladders).every(L => ["one", "three"].every(w => { const a = L[w].filter(x => x !== null); return L[w].length === 15 && a.every((x, i) => !i || x > a[i - 1]); })) && Object.keys(DATA.moves).every(m => { const t = DATA.targets[DATA.moves[m].target]; return rankName(rankOf(m, { one: 0, three: t.reps || t.secs })) === "Silver III"; })));
  ok("swaps always fit the gear, in every combination", await p.evaluate(() => { const g = Object.keys(DATA.gear); let good = true; for (let i = 0; i < 2 ** g.length; i++) { g.forEach((k, j) => state.gear[k] = !!(i >> j & 1)); for (const m in DATA.moves) { const d = doable(m); if (d && missing(DATA.moves[d]).length || !missing(DATA.moves[m]).length && d !== m) good = false; } } g.forEach(k => state.gear[k] = DATA.gear[k].on); return good; }));

  ok("requirements: valid moves, side skills only, no loops", await p.evaluate(() => { const M = DATA.moves, loop = (id, seen) => seen.includes(id) || Object.keys(M[id].needs || {}).some(x => loop(x, [...seen, id])); return Object.keys(M).every(id => !M[id].needs || !WHERE[id].level && Object.entries(M[id].needs).every(([x, n]) => M[x] && Number.isInteger(n) && n > 0) && !loop(id, [])); }));

  ok("every locked move can eventually be reached", await p.evaluate(() => { const done = new Set(); let grew = true; while (grew) { grew = false; for (const id in DATA.moves) if (!done.has(id) && Object.keys(DATA.moves[id].needs || {}).every(x => done.has(x))) { done.add(id); grew = true; } } return done.size === Object.keys(DATA.moves).length; }));

  ok("rarity covers every move and never gets more common", await p.evaluate(() => Object.keys(DATA.moves).every(m => RARITY[m] && RARITY[m].length === 15 && RARITY[m].every((n, i, a) => n > 0 && n <= 100 && (!i || n <= a[i - 1]))) && Object.keys(RARITY).length === Object.keys(DATA.moves).length));
  ok("rarity wording", await p.evaluate(() => rarity("push-floor", 3) === "78% can do this" && rarity("push-floor", 10) === "Top 12%" && rarity("push-floor", 13) === "Top 2.5%" && rarity("push-floor", 15) === "1 in 200" && Object.keys(DATA.moves).every(m => RARITY[m].every((n, i) => !/NaN|undefined|1 in 1\d\d\d\d\d\d/.test(rarity(m, i + 1))))));

  // saves
  await set(JSON.stringify({ v: 1, since: "2026-12-28T13:05:00.000Z", opens: 4, gear: { trx: false, bar: true, wall: true, floor: true }, branches: { push: { level: 3, hits: 0 } } }));
  await p.reload(); let s = await st();
  ok("step 1 save upgrades and keeps its data", s.v === 2 && s.opens === 5 && s.gear.trx === false && s.branches.push.level === 3);
  ok("new gear switches arrive on older saves: step and open bar on, the rest off", s.gear.step && s.gear.openbar && !s.gear.dips && !s.gear.anchor && !s.gear.pole);
  await set("{oops"); await p.reload(); ok("damaged save is kept aside", await p.evaluate(() => localStorage.getItem("skilltree.save.damaged") === "{oops" && !document.getElementById("warn").hidden));
  await set('{"v":99}'); await p.reload(); ok("newer save is untouched", await p.evaluate(() => localStorage.getItem("skilltree.save") === '{"v":99}'));
  await set('{"v":2,"gear":null,"bests":{"nope":{"one":3},"plank":{"one":-4}},"branches":{"push":{"level":77}},"test":{"id":"zz","level":2}}'); await p.reload(); s = await st();
  ok("odd values are repaired", s.branches.push.level === 3 && !s.bests.nope && s.bests.plank.one === 0 && s.test === null);
  await p.evaluate(() => localStorage.clear()); await p.reload();

  // tree and sheet
  ok("tree fits 375px", await fits());
  ok("tap targets at least 44px", await p.evaluate(() => [...document.querySelectorAll("#tree button")].every(x => { const r = x.getBoundingClientRect(); return r.width >= 44 && r.height >= 44; })));
  await p.click('[data-open="push-floor"]'); await p.fill("#count", "10"); await p.click("#logit");
  ok("rank up shown", (await p.textContent("#rankup")).includes("Bronze III")); ok("rank up shows how rare it is", (await p.textContent("#rankup")).includes("78% can do this") && (await p.textContent("#rankup")).includes("Silver I, 68% can do this")); await p.click("#onward"); ok("sheet shows it too", (await p.textContent("#sheet .target")).includes("78% can do this"));
  await p.fill("#count", "4"); await p.click("#logit"); ok("lower result keeps best", (await st()).bests["push-floor"].one === 10);
  await p.fill("#count", "2.5"); await p.click("#logit"); ok("bad number refused", (await p.textContent("#logmsg")).includes("whole number"));
  await p.fill("#count", "10"); await p.click('[data-sets="3"]'); await p.click("#logit"); ok("3x10 gives Silver III", (await p.textContent("#rankName")) === "Silver III"); await p.click("#onward");
  ok("sheet fits 375px", await p.evaluate(() => { const e = document.querySelector("#sheet .scrolls"); return e.scrollWidth <= e.clientWidth; }));
  ok("rank doesn't change level", (await st()).branches.push.level === 3);
  await p.click("#up"); ok("Harder goes to level 4", (await p.textContent("#sheetName")) === "Feet-up push-up"); ok("lock explained", (await p.textContent("#sheet")).includes("Hit the target on Floor push-up in 2 separate sessions")); await p.click("#down"); await close();
  // locks: the L-sit pull-up
  const best = o => p.evaluate(o => { for (const k in o) state.bests[k] = { one: o[k], three: 0 }; save(); drawTree(); }, o), lp = '#tree [data-open="l-pull"]';
  await best({ "pull-up": 5 }); await p.click(lp);
  ok("5 pull-ups don't unlock the L-sit pull-up", (await p.textContent("#sheet")).includes("Locked: 0 of 5") && await p.locator("#logit").count() === 0); await close();
  await best({ "pull-up": 30 }); await p.click(lp); ok("30 pull-ups alone don't either", (await p.textContent("#sheet")).includes("Locked: 1 of 5"));
  await p.click('.req [data-open="l-sit"]'); ok("a requirement opens its own move", (await p.textContent("#sheetName")) === "Floor L-sit"); await close();
  await best({ "leg-raise": 10, "bent-hang": 15, "scap-pull": 10, "l-one": 5, "l-tuck": 20 }); await p.click('#tree [data-open="l-sit"]'); await p.fill("#count", "14"); await p.click("#logit"); ok("14 seconds isn't enough", !(await p.textContent("#rankup")).includes("L-sit pull-up")); await p.click("#onward");
  await p.fill("#count", "15"); await p.click("#logit"); ok("the last requirement unlocks it", (await p.textContent("#rankup")).includes("L-sit pull-up")); await p.click("#onward"); await close();
  await p.click(lp); ok("now it can be logged", await p.isVisible("#logit")); await close(); await p.evaluate(() => { state.bests = {}; save(); drawTree(); });
  await best({ "push-floor": 20, "pike": 8, "plank": 60 }); await p.evaluate(() => { state.bests["push-floor"].three = 10; save(); drawTree(); });
  await p.click('[data-open="wall-hs"]'); ok("side skill explained", (await p.textContent("#sheet")).includes("side skill")); await p.click('[data-add="1"]'); ok("holds step by 5", await p.inputValue("#count") === "15"); await close();
  await p.reload(); ok("rank survives a reload", (await p.getAttribute('[data-open="push-floor"]', "aria-label")).includes("Silver III"));
  await p.click('[data-open="push-floor"]'); await p.click("#wipe"); ok("clear asks first", !!(await st()).bests["push-floor"]); await p.click("#wipe"); ok("clear works", !(await st()).bests["push-floor"]); await close();

  // placement
  await p.click("#tree .big[data-test]"); ok("starts at level 3", (await T()).includes("Pull test, level 3")); await enter(7); ok("7 reps misses", (await T()).includes("level 2"));
  await p.reload(); ok("test can be resumed", (await p.textContent("#tree")).includes("Resume")); await p.click("#tree .big[data-test]"); await enter(8);
  ok("8 passes; nothing applied until confirmed", (await T()).includes("Pull: level 2") && (await st()).branches.pull.level === null); await act("use"); ok("Pull is level 2", (await st()).branches.pull.level === 2);
  await p.click("[data-tab=workout]"); await p.click("#workout [data-test=legs]"); await enter(8); ok("offers the next level", (await T()).includes("try level 4")); await act("up"); await act("miss"); ok("miss at 4 places at 3", (await T()).includes("Legs: level 3")); await act("use");
  await p.click("[data-tab=workout]"); await p.click("#workout [data-test=core]"); await act("clock"); await p.waitForTimeout(2300); await act("clock"); ok("hold timer counts", ["2", "3"].includes(await p.inputValue("#tcount"))); await act("miss"); await act("miss"); await act("miss"); ok("lowest is level 1", (await T()).includes("Core: level 1")); await act("use");
  await p.click("[data-tab=workout]"); await p.click("#workout [data-test=arms]"); await enter(9); ok("both moves are tested", (await T()).includes("One-leg calf raise")); await enter(8); await act("up"); await enter(30); await enter(8); await act("up"); ok("chin-up mark is 5", (await T()).includes("Pass: 5 clean reps")); await enter(5); await enter(30); await act("use");
  ok("full-body preview has all 5 tracks at your levels", await p.evaluate(() => document.querySelectorAll("#workout .track").length === 5 && ["Floor push-up", "TRX row, leaning back", "Split squat", "Dead bug", "Chin-up", "Towel hang"].every(n => document.getElementById("workout").textContent.includes(n)))); ok("workout fits 375px", await fits());
  await p.click("[data-tab=tree]"); ok("all placed", (await st()).branches.arms.level === 5 && await p.locator("#tree .big[data-test]").count() === 0);

  // gear
  await p.click("[data-tab=moves]"); ok("moves list is complete and fits", await p.evaluate(() => document.querySelectorAll("#moves .rows button").length === Object.keys(DATA.moves).length) && await fits());
  await p.click("[data-tab=gear]"); await p.click("[data-gear=trx]"); const g = await p.textContent("#swaps"); ok("swaps and skips are listed", g.includes("Swapped for Shoulder-blade pull-up") && g.includes("Skipped")); ok("gear fits 375px", await fits());
  await p.click("[data-tab=workout]"); ok("workout shows the swap", (await p.textContent("#workout")).includes("Stands in for TRX row, leaning back")); await p.click("[data-tab=tree]"); await p.click('[data-open="row-lean"]'); await p.click("#sheet .note [data-open]"); ok("stand-in opens", (await p.textContent("#sheetName")) === "Shoulder-blade pull-up"); await close();
  await p.click("[data-tab=workout]"); await p.click("#workout [data-test=pull]");
  ok("test blocked without the gear", (await T()).includes("switched off")); 
  // workout logging
  await p.evaluate(() => { localStorage.clear(); }); await p.reload();
  await p.evaluate(() => { Object.assign(state.branches, { push: { level: 3, hits: 0 }, pull: { level: 2, hits: 0 }, legs: { level: 3, hits: 0 }, core: { level: 2, hits: 0 }, arms: { level: 1, hits: 0 } });
    state.sessions = [{ start: "2026-12-25T15:00:00.000Z", end: "2026-12-25T15:35:00.000Z", items: [{ track: "push", level: 3, for: "push-floor", id: "push-floor", sets: [9, 8, 7], left: 3 }] }]; save(); });
  const W = () => p.textContent("#workout"), L = async a => { await p.locator(`#workout [data-live="${a}"]`).last().click(); await p.waitForTimeout(40); }, H = () => p.textContent("#workout h1");
  const log = async n => { if (await p.locator('[data-live="go"]').count()) await L("go"); if (n) await p.fill("#setn", String(n)); await L("log"); if (await p.isVisible("#onward")) await p.click("#onward"); await p.waitForTimeout(40); };
  await p.click("[data-tab=workout]"); ok("plan shows last time", (await W()).includes("Last time: 9, 8, 7 reps")); ok("plan fits 375px", await fits());
  await p.click('[data-rest="15"]'); ok("rest length is adjustable", (await st()).rest === 75);
  await L("start"); ok("workout starts with 6 moves of 3 sets", await p.locator(".steps button").count() === 6 && await p.locator(".sets button").count() === 3);
  ok("last session shown and prefilled", (await W()).includes("9, 8, 7") && await p.inputValue("#setn") === "9"); ok("live screen fits 375px", await fits());
  ok("log button is big and on screen", await p.evaluate(() => { const r = document.querySelector('[data-live="log"]').getBoundingClientRect(); return r.height >= 64 && r.width > 200 && r.bottom < innerHeight; }));
  ok("workout tap targets at least 44px", await p.evaluate(() => [...document.querySelectorAll("#workout button")].every(x => { const r = x.getBoundingClientRect(); return r.width >= 44 && r.height >= 44; })));
  await p.fill("#setn", "0"); await L("log"); ok("zero refused", (await p.textContent("#setmsg")).includes("whole number"));
  await log(100); s = await st(); ok("set saved and rest starts at 75", s.day.items[0].sets[0] === 100 && ["1:15", "1:14"].includes(await p.textContent("#left")) && (await p.textContent("nav")).includes("Rest 1:1"));
  await p.click('[data-set="0"]'); await log(10); s = await st(); ok("fixing a typo fixes the rank and keeps the rest", s.bests["push-floor"].one === 10 && s.day.items[0].sets.length === 1 && s.day.rest > 0);
  await L("more"); ok("+15 works", /^1:(2|30)/.test(await p.textContent("#left"))); await p.reload(); ok("reload mid-workout keeps sets and rest", await p.isVisible("#workout") && /^1:(2|30)/.test(await p.textContent("#left")));
  await p.evaluate(() => { state.day.rest = Date.now() + 300; }); await p.waitForSelector('[data-live="log"]'); ok("rest ends by itself", (await st()).day.rest === 0);
  await log(10); await log(10); ok("3x10 gives Silver III; next move comes up", (await st()).bests["push-floor"].three === 10 && (await H()).startsWith("TRX row"));
  // pain
  await log(8); await L("go"); await L("hurt"); ok("pain stops the move and offers an easier one", (await W()).includes("Stopped for today") && (await W()).includes("Easier option: TRX row, standing tall") && await p.locator('[data-live="log"]').count() === 0); ok("pain screen fits", await fits());
  await L("unhurt"); ok("pain can be undone", await p.isVisible('[data-live="log"]')); await L("hurt"); await L("swap"); ok("easier move takes the remaining 2 sets", (await H()) === "TRX row, standing tall" && await p.locator(".sets button").count() === 2);
  await p.click("[data-tab=tree]"); await p.click('#tree [data-open="row-lean"]'); ok("sheet won't log a hurt move", await p.locator("#logit").count() === 0 && (await p.textContent("#sheet")).includes("comes back tomorrow")); await close(); await p.click("[data-tab=workout]");
  await log(12); await log(12); ok("legs next", (await H()) === "Split squat"); await L("go");
  await p.click("[data-tab=gear]"); await p.click("[data-gear=floor]"); await p.click("[data-tab=workout]"); ok("gear change keeps logged work and stays put", (await st()).day.items[2].sets.length === 2 && (await st()).day.items.length === 7); await p.click("[data-tab=gear]"); await p.click("[data-gear=floor]"); await p.click("[data-tab=workout]");
  // hold timer
  await p.evaluate(() => { state.day.at = state.day.items.findIndex(x => x.track === "core"); cur = null; drawWorkout(); }); await L("hold"); ok("hold counts you in", (await p.textContent("#holdsay")) === "Get ready"); await p.evaluate(() => { holdT0 = Date.now() - 31000; }); await p.waitForTimeout(400); ok("hold says when target is hit", (await p.textContent("#holdsay")) === "Target hit"); await L("stophold"); ok("hold time fills in", ["31", "32"].includes(await p.inputValue("#setn"))); await log();
  await p.click('.steps button:last-child'); await L("go"); await L("next"); await p.click('.steps button:last-child'); await p.click('#workout .pair [data-live="finish"]'); ok("finishing early asks first", !!(await st()).day && (await W()).includes("Tap again")); await L("finish"); s = await st();
  ok("session is saved", !s.day && s.sessions.length === 2 && s.sessions[1].items[0].sets.join() === "10,10,10" && s.sessions[1].items[1].hurt === true && (await W()).includes("Workout saved: 7 sets")); ok("one session at target counts once", s.branches.push.level === 3 && (await W()).includes("Push: target hit. 1 of 2")); ok("a stand-in doesn't count", (await W()).includes("Pull: a stand-in was used"));
  ok("next plan avoids the hurt move today", (await W()).includes("Stands in for TRX row, leaning back, which hurt today")); await p.evaluate(() => { state.hurt["row-lean"] = "2026-1-1"; drawWorkout(); }); ok("and brings it back another day", !(await W()).includes("hurt today"));
  await L("start"); await log(5); await p.evaluate(() => { state.day.last -= 13 * 36e5; save(); }); await p.reload(); ok("old workout asks before carrying on", (await H()) === "Unfinished workout"); await L("resume"); ok("and can carry on", (await H()) === "Floor push-up"); await L("finish"); await L("finish");
  await p.evaluate(() => { localStorage.setItem("skilltree.save", JSON.stringify({ v: 2, rest: 9999, sessions: ["x", { start: "no" }], day: { start: "2026-12-28T00:00:00Z", items: [{ track: "zz" }] }, hurt: 5 })); }); await p.reload(); s = await st(); ok("odd workout data is repaired", s.rest === 60 && !s.sessions.length && s.day === null);
  // levels
  const day = (d, track, level, sets, o = {}) => ({ start: `2026-12-${d}T15:00:00.000Z`, end: `2026-12-${d}T15:30:00.000Z`, items: Object.entries(sets).map(([m, x]) => ({ track, level, for: m, id: o.id || m, sets: x, left: 3 })) });
  const seed = (id, level, sessions) => p.evaluate(([id, level, sessions]) => { localStorage.clear(); lastRaw = null; for (const k in state.branches) state.branches[k] = { level: null, since: "2026-12-01T00:00:00.000Z", stay: "" }; state.branches[id].level = level; state.sessions = sessions; state.day = null; state.hurt = {}; state.bests = {}; state.gear.trx = state.gear.floor = true; save(); showTab("workout"); }, [id, level, sessions]);
  const hits = id => p.evaluate(id => hitsOf(id), id), play3 = async (...sets) => { await L("start"); for (const n of sets) await log(n); await L("finish"); if (await p.locator('[data-sure]').count()) await L("finish"); await p.waitForTimeout(60); };
  await seed("push", 3, [day(20, "push", 3, { "push-floor": [10, 10, 10] })]); ok("saved sessions already count", await hits("push") === 1);
  await play3(10, 10, 9); ok("one short set doesn't count", (await st()).branches.push.level === 3 && (await W()).includes("Push: not at target yet. Still 1 of 2"));
  await play3(10, 12, 10); ok("second session at target opens the next level", (await st()).branches.push.level === 4 && (await p.textContent("#rankup")).includes("Push level 4")); ok("level-up screen fits", await p.evaluate(() => { const e = $("rankup"); return e.scrollWidth <= e.clientWidth; })); await p.click("#onward");
  ok("count restarts at the new level", await hits("push") === 0 && (await W()).includes("Push is now level 4") && (await W()).includes("Feet-up push-up"));
  await p.click("[data-tab=tree]"); await p.click('#tree [data-open="push-floor"]'); await p.click("[data-back]"); ok("going back asks first", (await st()).branches.push.level === 4); await p.click("[data-back]"); ok("going back works, with a fresh count", (await st()).branches.push.level === 3 && await hits("push") === 0); await close(); await p.click("[data-tab=workout]");
  await seed("arms", 1, [day(20, "arms", 1, { "curl-tall": [10, 10, 10], "calf-two": [10, 10, 9] }), day(21, "arms", 1, { "curl-tall": [10, 10, 9], "calf-two": [12, 12, 12] })]); ok("two-move levels need both in one session", await hits("arms") === 0);
  await seed("push", 3, [day(20, "push", 3, { "push-floor": [10, 10] }), day(21, "push", 3, { "push-floor": [15, 15, 15] }, { id: "push-wall" }), day(22, "push", 2, { "push-raised": [15, 15, 15] })]); ok("2 sets, stand-ins and other levels don't count", await hits("push") === 0);
  await seed("push", 5, [day(20, "push", 5, { "push-trx": [10, 10, 10] })]); await play3(10, 10, 10); ok("top level stays put", (await st()).branches.push.level === 5 && (await W()).includes("top level")); if (await p.isVisible("#onward")) await p.click("#onward");
  await seed("pull", 5, [day(20, "pull", 5, { "pull-up": [2, 1, 1] }), day(21, "pull", 5, { "pull-up": [2, 2, 1] })]); ok("step back is offered, not done", (await W()).includes("tough 2 sessions running") && (await st()).branches.pull.level === 5); await p.click("[data-stay]"); ok("staying clears the offer", !(await W()).includes("tough 2"));
  await seed("pull", 5, [day(20, "pull", 5, { "pull-up": [2, 1, 1] }), day(21, "pull", 5, { "pull-up": [2, 2, 1] })]); await p.click("#workout [data-back]"); ok("stepping back works", (await st()).branches.pull.level === 4 && (await W()).includes("Slow pull-up lowering"));
  // body weight, load, Muay Thai
  await p.click("[data-tab=body]"); ok("body fits 375px", await fits()); await p.fill("#lb", "20"); await p.click("[data-body=weigh]"); ok("odd weight refused", (await p.textContent("#lbmsg")).includes("50 to 700"));
  await p.fill("#lb", "200.5"); await p.click('#body [data-add="-1"]'); ok("weight steps by a pound", await p.inputValue("#lb") === "199.5"); await p.fill("#lb", "200"); await p.click("[data-body=weigh]"); await p.fill("#lb", "199"); await p.click("[data-body=weigh]"); ok("one weigh-in a day", (await st()).weights.length === 1 && (await st()).weights[0].lb === 199);
  await p.evaluate(() => { state.weights.unshift({ on: "2026-12-01T12:00:00.000Z", lb: 202.5 }); save(); drawBody(); }); ok("shows the change", (await p.textContent("#body")).includes("Down 3.5 lb"));
  await p.click("[data-tab=tree]"); await p.click('#tree [data-open="push-floor"]'); ok("load is shown as an estimate", (await p.textContent("#sheet")).includes("Estimated load: about 127 lb a rep")); await p.click('[data-share="1"]'); ok("percentage can be changed", (await p.textContent("#lbs")) === "129 lb" && (await st()).load["push-floor"] === 65); await p.click('[data-share="-1"]'); ok("and set back", !(await st()).load["push-floor"]); await close();
  await seed("legs", 3, [day(20, "legs", 3, { "split-squat": [10, 10, 10] })]); await p.evaluate(() => { state.branches.push.level = 3; state.fights = []; save(); }); await p.click("[data-tab=body]");
  await p.fill("#when", "2099-01-01T10:00"); await p.click("[data-body=fight]"); ok("future time refused", (await p.textContent("#whenmsg")).includes("future") && !(await st()).fights.length); await p.click("[data-tab=body]"); await p.click("[data-body=fight]"); ok("Muay Thai logged", (await st()).fights.length === 1);
  await p.click("[data-tab=workout]"); ok("plan drops a set and says why", (await W()).includes("Legs and Core are 2 sets today") && (await W()).includes("2 x 10 reps each side") && (await W()).includes("3 x 10 reps")); ok("Muay Thai plan fits", await fits());
  await L("start"); ok("push still has 3 sets", await p.locator(".sets button").count() === 3); await log(10); await log(10); await log(10); ok("legs has 2 sets", (await H()) === "Split squat" && await p.locator(".sets button").count() === 2); await log(10); await log(10); await L("finish"); await p.waitForTimeout(60);
  ok("2 sets don't open a level", (await st()).branches.legs.level === 3 && (await W()).includes("one set less after Muay Thai") && await hits("legs") === 1); ok("workout load is estimated", /About [\d,]+ lb moved/.test(await W()));
  await L("start"); await log(10); await log(10); await log(10); await L("go"); await L("third"); await log(10); await log(10); await log(10); await L("finish"); await p.waitForTimeout(60); ok("the third set makes it count", (await st()).branches.legs.level === 4); await p.click("#onward");
  await p.evaluate(() => { state.fights = [new Date(Date.now() - 25 * 36e5).toISOString()]; save(); drawWorkout(); }); ok("after 24 hours it's back to 3 sets", !(await W()).includes("2 sets today"));
  await p.click("[data-tab=body]"); await p.click("[data-body=unfight]"); await p.click("[data-body=unfight]"); ok("a mistaken entry can be deleted", !(await st()).fights.length); await p.click("[data-tab=workout]");
  // history and badges
  const badges = () => p.evaluate(() => { earn(); return Object.keys(state.badges); });
  ok("badges have a rule and a drawing", await p.evaluate(() => Object.entries(DATA.badges).every(([k, b]) => BADGE_RULES[k] && FIGURES[b.move]) && Object.keys(BADGE_RULES).length === Object.keys(DATA.badges).length));
  await seed("push", 3, []); await p.evaluate(() => { state.badges = {}; state.fights = []; state.weights = []; save(); }); ok("no badges at the start", (await badges()).length === 0);
  await p.click("[data-tab=tree]"); await p.click('#tree [data-open="push-floor"]'); await p.fill("#count", "1"); await p.click("#logit"); await p.waitForTimeout(80); ok("first floor push-up earns its badge, on screen", (await st()).badges["first-push"] && await p.isVisible("#toast") && (await p.textContent("#toast")).includes("First floor push-up")); await p.click("#onward"); await close();
  const wk = (d, m) => ({ start: `2026-${m}-${d}T15:00:00.000Z`, end: `2026-${m}-${d}T15:30:00.000Z`, items: [{ track: "push", level: 3, for: "push-floor", id: "push-floor", sets: [9, 9, 9], left: 3 }] });
  await seed("push", 3, [["02", "11"], ["04", "11"], ["09", "11"], ["11", "11"], ["16", "11"], ["18", "11"], ["24", "11"]].map(x => wk(...x))); ok("3 full weeks isn't 4", !(await badges()).includes("month")); await p.evaluate(x => { state.sessions.push(x); }, wk("26", "11")); ok("2 a week for 4 weeks earns it", (await badges()).includes("month")); await p.evaluate(() => save());
  await p.click("[data-tab=workout]"); await p.click('[data-hist="1"]'); ok("history lists every workout, newest first", await p.locator(".past").count() === 8 && (await p.textContent(".past >> nth=0")).includes("Nov 26")); ok("history fits 375px", await fits());
  await p.click(".past summary >> nth=0"); ok("a workout opens to its sets", await p.isVisible(".past >> nth=0 >> text=9, 9, 9 reps")); await p.click(".past [data-drop] >> nth=0"); ok("deleting asks first", (await st()).sessions.length === 8); await p.click(".past [data-drop] >> nth=0"); s = await st(); ok("deleting removes only that one, badges stay", s.sessions.length === 7 && !s.sessions.some(x => x.start.includes("11-26")) && s.badges.month);
  await p.click('[data-hist="0"]'); ok("back to today", await p.isVisible('[data-live="start"]'));
  // backup
  await seed("push", 3, [day(20, "push", 3, { "push-floor": [10, 10, 10] })]); await p.evaluate(() => { state.bests = { "push-floor": { one: 10, three: 10 } }; state.weights = [{ on: "2026-12-01T12:00:00.000Z", lb: 200 }]; state.since = "2026-12-01T00:00:00.000Z"; state.backup = ""; save(); drawWorkout(); }); ok("backup reminder after 2 weeks", (await W()).includes("Time for a backup"));
  await p.click("[data-gotobackup]"); const before = await st(), [dl] = await Promise.all([p.waitForEvent("download"), p.click("[data-back2=file]")]), file = fs.readFileSync(await dl.path(), "utf8"); await p.waitForTimeout(60);
  ok("backup file holds everything", /^skill-tree-\d{4}-\d\d-\d\d\.json$/.test(dl.suggestedFilename()) && JSON.stringify(JSON.parse(file).data.sessions) === JSON.stringify(before.sessions)); ok("gear and backup fit 375px", await fits());
  const R = JSON.parse(file).readable; ok("backup reads clearly on its own", R.workouts[0].moves[0].move === "Floor push-up" && R.workouts[0].moves[0].sets.join() === "10,10,10" && R.workouts[0].moves[0].unit === "reps" && R.ranks[0].rank === "Silver III" && R.weighIns[0].lb === 200 && R.levels[0].sessionsAtTarget === 1 && Array.isArray(R.muayThai));
  await p.evaluate(() => { navigator.canShare = () => true; navigator.share = async d => { window.__f = d.files[0].name; }; }); await p.click("[data-back2=file]"); await p.waitForTimeout(60); ok("phones get the share sheet", /^skill-tree-.*json$/.test(await p.evaluate(() => window.__f))); await p.evaluate(() => { delete navigator.canShare; delete navigator.share; });
  await p.click("[data-tab=workout]"); ok("reminder goes away", !(await W()).includes("Time for a backup")); await p.evaluate(() => { state.sessions = []; state.bests = {}; state.weights = []; state.branches.push.level = 1; save(); }); await p.click("[data-tab=gear]"); const G = () => p.textContent("#gear"), bring = async t => { await p.fill("#paste", t); await p.click("[data-back2=paste]"); await p.waitForTimeout(40); };
  for (const [n, t] of [["cut-off text", file.slice(0, 90)], ["another app's file", '{"foo":1}'], ["empty data", '{"app":"skill-tree","data":{"v":2}}'], ["a newer version", '{"app":"skill-tree","data":{"v":9,"gear":{},"branches":{}}}'], ["damaged sessions", '{"app":"skill-tree","data":{"v":2,"gear":{},"branches":{},"sessions":[5]}}']]) { await bring(t); ok("refuses " + n, (await G()).includes("Nothing was changed") && (await st()).branches.push.level === 1); }
  await p.setInputFiles("#pickfile", { name: "b.json", mimeType: "application/json", buffer: Buffer.from(file) }); await p.waitForSelector("[data-back2=replace]"); ok("restore shows both sides and waits", (await G()).includes("1 workout, 1 ranked moves and 1 weigh-in") && (await G()).includes("0 workouts") && (await st()).sessions.length === 0);
  await p.click("[data-back2=cancel]"); ok("cancel changes nothing", (await st()).sessions.length === 0); await bring(file); await p.click("[data-back2=replace]"); await p.waitForTimeout(40); s = await st(); ok("restore brings it all back", s.sessions.length === 1 && s.bests["push-floor"].three === 10 && s.weights.length === 1 && s.branches.push.level === 3 && (await G()).includes("Restored"));
  await p.evaluate(() => { Storage.prototype.setItem = () => { throw new Error("full"); }; }); await p.click("[data-tab=tree]"); await p.click('#tree [data-open="plank"]'); await p.click("#logit"); ok("a failed save is shouted, even inside a panel", await p.evaluate(() => [...document.querySelectorAll("dialog[open] > .warn")].some(x => x.textContent.includes("Not saved")) || !!document.querySelector("#sheet > .warn"))); await p.reload();
  // two tabs
  const p2 = await c.newPage(); await p2.goto(U); await p2.evaluate(() => { state.rest = 120; save(); }); await p.evaluate(() => { state.rest = 45; save(); }); await p.waitForTimeout(100); ok("a second tab's data isn't overwritten", (await st()).rest === 120 && await p.evaluate(() => state.rest) === 120 && await p.isVisible("#warn")); await p2.close();
  const q = await c.newPage(); q.on("pageerror", e => errs.push(e.message)); await q.addInitScript(() => Object.defineProperty(window, "localStorage", { get() { throw new Error("no"); } })); await q.goto(U);
  ok("works with storage blocked, and says so", await q.isVisible("#warn") && await q.locator(".node").count() > 70);
  const fr = await c.newPage(); await fr.goto(U); await fr.setContent(`<iframe src="${U}" width=375 height=700></iframe>`); await fr.waitForTimeout(500); ok("test page inside another site says so", (await fr.frames()[1].textContent("#warn")).includes("Test page"));
  ok("nothing is ever sent or loaded from anywhere else " + away, !away.length);
  ok("no script errors " + errs, !errs.length);
  await b.close(); srv.close(); process.exit(bad ? 1 : 0);
})();
