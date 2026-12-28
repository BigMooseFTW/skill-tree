# Skill Tree

A personal calisthenics tracker in one file, `index.html`. No frameworks, build step, accounts or backend.

**Built so far (step 1):** the moves data, saving, the tree, a Bronze to Diamond rank ladder for every move, an animated how-to for all 30 moves, and the gear list.
**Next:** gear swaps and the placement test.

- Edit moves, targets, rank ladders and gear in the `DATA` object at the top of the script. The drawings are in `FIGURES`, keyed by the same move ids.
- Ranks and levels are separate. A rank comes from your best result on one move: a single set, or the same number in all 3 sets. A level opens after hitting the target in 2 separate sessions.
- Data is saved in the browser's localStorage under `skilltree.save`, with a version number. It stays on that device, in that browser.
