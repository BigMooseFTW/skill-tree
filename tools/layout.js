// Works out the LAYOUT table in index.html: where each move sits on its muscle's
// 3-column web, with as few crossed links as it can find.
// Run after adding moves: node tools/layout.js chest back (needs Playwright; only the muscles named are redone).
// Numbered moves run top to bottom in every path the app can build. Gentle moves are placed by hand. Moves missing
// from the table still show up; the page finds them a free spot by itself.
const fs = require("fs"), path = require("path"), { chromium } = require("playwright"), FILE = path.resolve(__dirname, "../index.html");
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const X = [63, 187, 312], ROW = 140, pos = ([r, c]) => [X[c] + (c === 1 ? ((r * 7) % 3 - 1) * 16 : 0), 150 + r * ROW + [0, 20, -4][(c + r) % 3]];
const side = (a, b, p) => Math.sign((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]));
const cross = (a, b, c, d) => side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
const near = (a, b, p) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(a[0] + t * dx - p[0], a[1] + t * dy - p[1]); };
function solve({ nodes, before, base }) { // nodes: [{ id, from, d }], before: [[a, b]] a must sit above b, base: first row
  const ix = Object.fromEntries(nodes.map((n, i) => [n.id, i])), par = nodes.map(n => ix[n.from] ?? -1), n = nodes.length, hub = [187, 34], order = before.map(([a, b]) => [ix[a], ix[b]]);
  const cost = at => {
    const P = at.map(pos), E = par.map((p, i) => [p < 0 ? hub : P[p], P[i], p, i]); let k = Math.max(...at.map(a => a[0])) * 3;
    for (const [a, c] of order) if (at[a][0] >= at[c][0]) k += 200 + 20 * (at[a][0] - at[c][0]);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (nodes[i].d < nodes[j].d && at[i][0] > at[j][0]) k += 3 * (nodes[j].d - nodes[i].d) * (at[i][0] - at[j][0] > 1 ? 2 : .5);
    E.forEach(([a, b, p, i], x) => {
      const dr = at[i][0] - (p < 0 ? -1 : at[p][0]);
      k += dr === 1 ? 0 : dr === 0 ? 3 : dr > 1 ? (dr - 1) ** 2 * 4 : 25 - dr * 12;
      if (p >= 0) k += Math.abs(at[i][1] - at[p][1]) * .6;
      for (let y = 0; y < x; y++) if (E[y][2] !== p && cross(a, b, E[y][0], E[y][1])) k += 14;
      for (let j = 0; j < n; j++) if (j !== i && j !== p && near(a, b, P[j]) < 40) k += 16;
    });
    return k;
  };
  let best = null, bestK = Infinity;
  for (let run = 0; run < 5; run++) {
    // start in depth order, three to a row
    const depth = i => par[i] < 0 ? 0 : 1 + depth(par[i]), inDepth = nodes.map((_, i) => i).sort((a, b) => depth(a) - depth(b) || rnd() - .5), rows = Math.ceil(n / 3) + 4;
    let at = []; inDepth.forEach((i, k) => at[i] = [Math.floor(k / 3), k % 3]);
    let k = cost(at); const steps = 20000 + n * 1200;
    for (let s = 0; s < steps; s++) {
      const T = 14 * (1 - s / steps) ** 2 + .05, i = Math.floor(rnd() * n);
      let cell; if (rnd() < .5 && par[i] >= 0) cell = [at[par[i]][0] + (rnd() < .8 ? 1 : 0), Math.floor(rnd() * 3)]; else cell = [Math.max(0, Math.min(rows - 1, at[i][0] + Math.floor(rnd() * 5) - 2)), Math.floor(rnd() * 3)];
      const j = at.findIndex(a => a[0] === cell[0] && a[1] === cell[1]); if (j === i) continue;
      const old = at[i]; at[i] = cell; if (j >= 0) at[j] = old;
      const k2 = cost(at); if (k2 <= k || rnd() < Math.exp((k - k2) / T)) k = k2; else { at[i] = old; if (j >= 0) at[j] = cell; }
      if (k < bestK) { bestK = k; best = at.map(a => [...a]); }
    }
  }
  const used = [...new Set(best.map(a => a[0]))].sort((a, b) => a - b); best = best.map(([r, c]) => [used.indexOf(r) + base, c]);
  for (let i = 0, bad; i < 99 && (bad = order.find(([a, c]) => best[a][0] >= best[c][0]) || par.map((p, k) => [p, k]).find(([p, k]) => p >= 0 && best[p][0] > best[k][0])); i++) { // still out of order: give the later move a row of its own just below
    const [a, c] = bad, r = best[a][0]; best = best.map(([y, x], k) => k === c ? [r + 1, x] : [y > r ? y + 1 : y, x]);
  }
  return [Object.fromEntries(nodes.map((m, i) => [m.id, best[i]])), bestK];
}
const { Worker, isMainThread, parentPort, workerData } = require("worker_threads");
if (!isMainThread) parentPort.postMessage(solve(workerData)); // one region per thread
else (async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto("file://" + FILE);
  const webs = await p.evaluate(only => {
    const S = Object.keys(DATA.about.sore), G = ["trx", "bar", "step", "wall", "floor"], out = only.map(k => ({ k, nodes: WEB[k].ids.filter(m => !DATA.moves[m].gentle || LAYOUT[m] && LAYOUT[m][0] >= Math.min(...WEB[k].ids.filter(x => !DATA.moves[x].gentle && LAYOUT[x]).map(x => LAYOUT[x][0]))).map(id => ({ id, from: WHERE[id].from, d: diffOf[id] })), before: {} }));
    for (const o of out) o.base = Math.min(...o.nodes.filter(x => !DATA.moves[x.id].gentle).map(x => LAYOUT[x.id] ? LAYOUT[x.id][0] : 9));
    for (const level of ["", "new", "some"]) for (let i = 0; i < 16; i++) for (let j = 0; j < 32; j++) {
      state.about = { asked: true, level, sore: S.filter((_, k) => i >> k & 1), lacks: G.filter((_, k) => j >> k & 1) }; for (const g of G) state.gear[g] = !state.about.lacks.includes(g); for (const g of ["dips", "anchor", "pole"]) state.gear[g] = j % 2 === 0; setPaths(); const paths = climbs();
      for (const o of out) { const has = new Set(o.nodes.map(x => x.id)), main = paths[o.k].filter(m => has.has(m)); main.forEach((a, i) => main.slice(i + 1).forEach(c => o.before[a + " " + c] = 1)); }
    }
    return out.map(o => ({ ...o, before: Object.keys(o.before).map(x => x.split(" ")) }));
  }, process.argv.slice(2)); await b.close();
  const done = await Promise.all(webs.map(w => new Promise((ok, no) => new Worker(__filename, { workerData: w }).on("message", ok).on("error", no))));
  let s = fs.readFileSync(FILE, "utf8");
  webs.forEach((w, i) => { const [at, c] = done[i]; console.log(w.k, w.nodes.length, "cost", c.toFixed(1), "out of order:", w.before.filter(([a, b]) => at[a][0] >= at[b][0]).join(" / ") || "none");
    s = s.replace(/\/\*LAYOUT\*\/const LAYOUT = \{[\s\S]*?\n\};/, L => { for (const id in at) L = L.includes(`"${id}": [`) ? L.replace(new RegExp(`"${id}": \\[[\\d,]+\\]`), `"${id}": [${at[id]}]`) : L.replace(/\n\};$/, `, "${id}": [${at[id]}]\n};`); return L; }); });
  fs.writeFileSync(FILE, s);
})();
