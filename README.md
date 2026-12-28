# Skill Tree

A personal calisthenics tracker in one file, `index.html`. No frameworks, build step, accounts or backend.

**What it does:** a skill tree of 235 moves grouped by main muscle, with animated how-tos, a Bronze to Diamond rank ladder for every move, gear swaps, the placement test, and the full-body workout with set logging, a rest timer, last session's numbers, a pain button, levels that move up, body weight with a graph, tape measurements, body fat and FFMI, history, badges, and backup and restore.

- Edit moves, targets, rank ladders and gear in the `DATA` object at the top of the script. The drawings are in `FIGURES`, keyed by the same move ids.
- Moves are grouped twice: `muscles` for the tree, `branches` for the five tracks that make up each full-body workout.
- Complex side skills stay locked until every entry in their `needs` is met. Entries can come from any muscle.
- Ranks and levels are separate. A rank comes from your best result on one move: a single set, or the same number in all 3 sets. The next move opens after hitting the target in 2 separate sessions. You then build the current move to its `exits` number in 2 sessions before moving up, or move up after its cap in training weeks.
- The count toward the next level is worked out from saved workouts. Only the real move with all 3 sets counts, never a stand-in. Stepping back is only ever a suggestion.
- Open the app from a web address. Opened straight from a file, Chrome sometimes lost saved data on a quick reload (seen in testing).
- Every third session a track swaps its main move for a similar one (`adjacent`, `rotate`). A monthly goal adds sets toward one move, or toward what a locked move needs.
- `pace`, `days` and `fast` set the tempo counts, the Strength, Speed and Volume days, and what you need before a move can be done explosively. Explosive sets have their own best and no rank.
- `max`, `easy` and `band` set the monthly max week, the planned easy week, the stuck-move suggestions and the extra band sets.
- `medals` are the badges that rank up (with their five tiers) and the monthly ones; `badges` are one-time milestones. A lock lists only the closest prerequisite on each path.
- `cover` says which harder moves cover an easier one in a lock, so nobody has to go back and log it.
- `about` holds the first-open questions, the moves left out for each trouble spot, and what a beginner starts with. `paths` holds the workout path for people with a trouble spot, missing gear or a fresh start; `setPaths()` builds it. Everyone else follows `branches`. Saves without an `about` field are never asked.
- `whole` in the save is the "Show the whole tree" switch. Off (the default for new people), `reveal()` shows moves up to your level plus the next step.
- `gentle: true` marks rehab-style moves (`repHold` is seconds per rep). Only people with a trouble spot or just starting see them. `paths.sore`, `loosen`, `balance`, `pain` and `safety` go with them. Their figures and rows sit on top of the older tree rows, so the tree is unchanged when they're hidden.
- `split` builds the full workout for someone who already trains: two moves for push, pull, legs and core plus two small muscles taking turns, with goal work on top. Second moves carry `two: true` and never count toward a track's level; their place on a line (`split.lines`, `climbs`) is worked out from saved workouts. `size` (short, normal, long) and `pair` (back and forth between opposite moves) are the person's choices. Everyone else starts on the short plan.
- `climbs` numbers the path for each smaller muscle, and `paths.more` carries the main paths past level 5.
- `warmup` picks the short warm-up before a normal workout. Nothing in it is saved as a result.
- `max.warm`, `max.climb` and `max.tempo` set the warm-up steps before a max test, the step-by-step climb for skills, and the optional tempo maxes.
- `miss` sets what happens when a set falls short, `noFail` lists moves that are never taken to failure, and `showcase` picks the unlocks a move shows first.
- `recipes` say what to train for 23 goals. The training numbers come from `research/training-rules.js`, which marks what is sourced and what is a guess.
- Data is saved in the browser's localStorage under `skilltree.save`, with a version number. It stays on that device, in that browser.
- The Body tab keeps `weights`, `measures` (inches, one entry a day) and `profile` (sex, height, goal weight). Every entry has a date you can change. `BODY` in the script sets the measuring boxes. Body fat is the Navy tape formula, using that day's weigh-in or else the 7-day average.
- Settings > Backup, import reads three kinds of file: a spreadsheet with tabs named Daily Log and Measurements (headings in `BODY.sheet`), `{"app":"skill-tree-weights","weighIns":[{"date":"2026-01-31","lb":150}]}`, or a full backup. It adds what is missing by date, skips what matches and asks about differences. Never commit such a file.
- A slow set is the normal move with the Slow pace. `merged` lists slow moves that used to be separate; old saves and backups turn into slow sets when they load. `needsSlow` is a lock that asks for slow reps.
- Each muscle on the tree folds. `tree` in the save lists the ones left open.
- The app compares itself with its own address when it opens or comes back, and offers "Update now" if the page there is different. No version number to bump.
- Each move graphs its own dated results: workout sets plus `marks`, which are results logged outside a workout. Body > Strength shows a move next to body weight over the same days.
- To add a move: give it an entry in `DATA.moves` and a drawing in `FIGURES` and a number in `DATA.diff`. The tree places it by itself: `layWeb()` puts the numbered path down the middle and side skills beside it, easiest at the top.
- `RARITY` holds the Top X% for each rank. Most of it is extrapolated; `research/rarity.js` lists the sources. Redo it if a rank ladder changes.
- `research/moves-library.js` is the researched source for the side skills, with where each number came from.
- The page loads nothing from other sites and sends nothing anywhere. Logs leave the phone only when you make a backup. `readable` in that file is for people and other tools; `data` is what gets restored.
- Checks: `node tests/check.js` (needs Playwright).
