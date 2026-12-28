# Skill Tree

A personal calisthenics tracker in one file, `index.html`. No frameworks, build step, accounts or backend.

**Built so far (steps 1 and 2):** the moves data, saving, the tree, a Bronze to Diamond rank ladder for every move, animated how-tos, gear swaps, and the placement test.
**Next:** today's workout, with set logging and a rest timer.

- Edit moves, targets, rank ladders and gear in the `DATA` object at the top of the script. The drawings are in `FIGURES`, keyed by the same move ids.
- Ranks and levels are separate. A rank comes from your best result on one move: a single set, or the same number in all 3 sets. A level opens after hitting the target in 2 separate sessions.
- Data is saved in the browser's localStorage under `skilltree.save`, with a version number. It stays on that device, in that browser.
