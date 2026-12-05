# Kids' Game Portal

A small collection of browser games for young kids. Every game uses big tap targets and spoken instructions, so kids don't need to read. No accounts, no ads, no tracking. Progress is saved in the browser's local storage.

Open `index.html` (or serve the folder from any static host). The portal links to each game.

## Games

| Game | Ages | What it is |
|------|------|------------|
| [Build-a-Vehicle](games/build-a-vehicle/) | 3–6 | Animal customers order a vehicle. Build it piece by piece, then drive it to them. No reading needed. |
| [Math Monsters](games/math-monsters/) | 3–6 | Count, add and play dice games to feed and dress up Munchy the pet monster. Every number is spoken. |
| [Munchy's Maze](games/munchy-maze/) | 4–7 | Guide Munchy through hedge mazes eating cookies. Eat the right answer bubble to turn into Super Munchy and chase the bees. |
| [Rocket Pinball](games/rocket-pinball/) | 4–8 | A space pinball table: each mission flies the rocket to the next planet. Fun for grown-ups too. |
| [Wheelie Race](games/wheelie-race/) | 4–8 | Behind-the-car road racing with an on-screen steering wheel and a big GO pedal. Optional two-player mode over PeerJS. |

The age ranges are rough guides. Younger kids may need a grown-up nearby for the faster games.

## Tech

Plain HTML, CSS and JavaScript, one file per game. No build step. Speech uses the browser's Web Speech API. Wheelie Race bundles [PeerJS](https://peerjs.com/) (MIT) for multiplayer.
