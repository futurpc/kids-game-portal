# Kids' Game Portal

A small collection of browser games for young kids. Every game uses big tap targets and pictures, with optional spoken instructions, so kids don't need to read. No accounts, no ads, no tracking. Progress is saved in the browser's local storage.

Open `index.html` (or serve the folder from any static host). The portal links to each game.

## Games

| Game | Ages | What it is |
|------|------|------------|
| [Build-a-Vehicle](games/build-a-vehicle/) | 3–6 | Animal customers order a vehicle. Build it piece by piece, then drive it to them. No reading needed. |
| [Math Monsters](games/math-monsters/) | 3–6 | Count, add and play dice games to feed and dress up Munchy the pet monster. Every number is spoken. |
| [Munchy's Maze](games/munchy-maze/) | 4–7 | Guide Munchy through hedge mazes eating cookies. Eat the right answer bubble to turn into Super Munchy and chase the bees. |
| [Rocket Pinball](games/rocket-pinball/) | 4–8 | A space pinball table: each mission flies the rocket to the next planet. Fun for grown-ups too. |
| [Wheelie Race](games/wheelie-race/) | 4–8 | Behind-the-car road racing with an on-screen steering wheel and a big GO pedal. Optional two-player mode over PeerJS. |
| [Munchy Jump](games/munchy-jump/) | 4–7 | Munchy runs and jumps across side-scrolling worlds to reach the cookie jar, eating cookies and bopping grumpy blobs. |
| [Memory Pairs](games/memory-pairs/) | 3–6 | Flip cards to find matching pictures. Twelve levels that grow from 4 to 20 cards. No timer and no losing. |
| [Key Pops](games/key-pops/) | 4–7 | Letter balloons float up; press the matching key on a real keyboard to pop them. |
| [Chess Pals](games/chess-pals/) | 4–8 | Chess with friendly pieces and a hint light bulb. Play a grown-up on one screen, the Robo computer, or a friend on a second screen. |
| [Checkers Pals](games/checkers-pals/) | 4–8 | Checkers with the same hint bulb and the same ways to play as Chess Pals. |
| [Domino Pals](games/domino-pals/) | 4–8 | Dominoes where every number has its own colour, so tiles can be matched by colour or by counting dots. |
| [Little Grill Masters](games/grill-masters/) | 4–8 | A backyard barbecue: animal customers order food and Chef Rocco the raccoon shows how each cut cooks. |

The age ranges are rough guides. Younger kids may need a grown-up nearby for the faster games.

## Tech

Plain HTML, CSS and JavaScript, one file per game. No build step. Speech uses the browser's Web Speech API and is off by default; set `localStorage.portalVoice = 'on'` in the browser console to turn it on. The two-screen games use [PeerJS](https://peerjs.com/) (MIT), bundled in `games/wheelie-race/`. The player name defaults to "Buddy".
