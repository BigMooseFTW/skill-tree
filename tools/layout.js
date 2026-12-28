// Works out the LAYOUT table in index.html: where each move sits on its muscle's
// 3-column web, with as few crossed links as it can find.
// Run after adding moves: node tools/layout.js (needs Playwright). Moves missing
// from the table still show up; the page finds them a free spot by itself.
const fs = require("fs"), path = require("path"), { chromium } = require("playwright"), FILE = path.resolve(__dirname, "../index.html");
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const X = [63, 187, 312], ROW = 140, pos = ([r, c]) => [X[c] + (c === 1 ? ((r * 7) % 3 - 1) * 16 : 0), 150 + r * ROW + [0, 20, -4][(c + r) % 3]];
const side = (a, b, p) => Math.sign((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]));
const cross = (a, b, c, d) => side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
const near = (a, b, p) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(a[0] + t * dx - p[0], a[1] + t * dy - p[1]); };
function solve(nodes) { // nodes: [{ id, from, level, track }]
  const ix = Object.fromEntries(nodes.map((n, i) => [n.id, i])), par = nodes.map(n => n.from ? ix[n.from] : -1), n = nodes.length, hub = [187, 34];
  const cost = at => {
    const P = at.map(pos), E = par.map((p, i) => [p < 0 ? hub : P[p], P[i], p, i]); let k = Math.max(...at.map(a => a[0])) * 3;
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
    const depth = i => par[i] < 0 ? 0 : 1 + depth(par[i]), order = nodes.map((_, i) => i).sort((a, b) => depth(a) - depth(b) || rnd() - .5), rows = Math.ceil(n / 3) + 4;
    let at = []; order.forEach((i, k) => at[i] = [Math.floor(k / 3), k % 3]);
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
  const used = [...new Set(best.map(a => a[0]))].sort((a, b) => a - b); best = best.map(([r, c]) => [used.indexOf(r), c]);
  return [Object.fromEntries(nodes.map((m, i) => [m.id, best[i]])), bestK];
}
const { Worker, isMainThread, parentPort, workerData } = require("worker_threads");
if (!isMainThread) parentPort.postMessage(solve(workerData)); // one region per thread
else (async () => {
  const b = await chromium.launch(), p = await b.newPage(); await p.goto("file://" + FILE);
  const webs = await p.evaluate(() => Object.entries(WEB).map(([k, w]) => [k, w.ids.map(id => ({ id, from: WHERE[id].from }))])); await b.close();
  let out = "/*LAYOUT*/const LAYOUT = { // made by tools/layout.js: move: [row, column]\n";
  const done = await Promise.all(webs.map(([, nodes]) => new Promise((ok, no) => new Worker(__filename, { workerData: nodes }).on("message", ok).on("error", no))));
  for (const [i, [k, nodes]] of webs.entries()) { const [at, c] = done[i]; console.log(k, nodes.length, "cost", c.toFixed(1)); out += "  " + Object.entries(at).map(([id, a]) => `"${id}": [${a}]`).join(", ") + ",\n"; }
  let s = fs.readFileSync(FILE, "utf8"); s = s.replace(/\/\*LAYOUT\*\/const LAYOUT = \{[\s\S]*?\};/, out.replace(/,\n$/, "\n") + "};"); fs.writeFileSync(FILE, s);
})();
