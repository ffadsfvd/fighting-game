# VOLTHALLA — Clash of the Nine Storms

[![Competition](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
[![Rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/ffadsfvd/fighting-game/rank.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)
[![Reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/ffadsfvd/fighting-game/reward.svg)](https://make.fun/c/best-two-player-fighting-game-20261129-1200)

An original two-player electric fighting game that runs in desktop Chrome from static files, with
no build step and no network request. Two storm-fighters trade blows on one keyboard, or one of you
takes on a readable CPU. Hand-drawn 2D canvas, sound synthesised in code.

## Run it

```
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome.

## Play

- **Player 1**: `WASD` move/jump/crouch · `F` light · `G` heavy · `H` special · `R` block (tap to parry) · `T` throw · `V` super
- **Player 2**: arrow keys move/jump/crouch · `J` light · `K` heavy · `L` special · right `Shift` block · `U` throw · `M` super
- **Meter**: 50% buys an EX special (special + block), 100% a super, 50% a burst escape (throw + block while reeling)
- **The read**: strike beats throw, throw beats block, block beats strike; a parry on the right frame beats all
- **Walls**: knock a reeling foe into a wall and the dome's tesla pylon shocks them (WALL SHOCK!) for extra damage and a bounce.
- **Spacing**: every move has its own reach, startup, recovery and on-block frames. Whiff a slow move and
  the other player can punish its recovery (WHIFF PUNISH!); block a heavy and the screen shows how unsafe it was (BLOCKED -12).

Esc pauses a fight. Best of three rounds with a timer, K.O. and time-out, a winner screen with round results and match
stats, and rematch.

## What the screen shows

- A **move panel** for each player: the move just thrown, its kind (poke, anti-air, launcher, lunge,
  sweep, throw), REACH in metres, DAMAGE, STARTUP and RECOVERY frames, ON BLOCK advantage, and how it
  ended (HIT, COUNTER, BLOCKED, PARRIED, WHIFF, PUNISH). The numbers come from the move data the fight uses;
  reach is measured from the hitbox itself.
- A **frame meter** along the bottom: one cell per frame for each player, coloured for startup, active,
  recovery, hit-stun and block-stun, with the frame count in each segment and a flag where a punish,
  counter-hit or parry landed.
- **READS** under each health bar count the whiff punishes, counter-hits and parries landed this match, and a
  caption under the callout tells the last one from the real frames (`ANVIL's Wrecking Swing missed - JOLT's
  Jab landed 21f into its 24f recovery`).
- Damage numbers at each hit, a HIT-STOP tag with the freeze frames on heavy hits, and HP numbers in the bars.
- A **reach arc** and a floor bar in the scene for the move being thrown, with the distance at its tip,
  over floor markings every metre.
- The **storm dome**: rain on the dome glass, lightning, the nine clan banners and a crowd kept dark so
  the fighters read first. The camera zooms in as the fighters close.

## The cast

| Fighter | Title | Kit | Reach |
| --- | --- | --- | --- |
| **JOLT** | The Thunder Courier | storm gauntlets, cape and crested helmet | balanced, 1.1–1.5 m |
| **SURGE** | The Back-Alley Spark | volt knuckles, scarf, spiked hair | shortest and fastest, 0.7–1.1 m |
| **ANVIL** | The Foundry Wrecker | chained forge hammer, steel plate, goggles | longest and slowest, 1.7–2.1 m |
| **HEX** | The Arc Hermit | two-metre crystal staff, hood, robe | long staff pokes and the only projectile |

## Code

Every system has its own folder under `game/src`: `fighters/` (one file per fighter), `moves/`,
`combat/` (hitboxes, block-and-parry, damage, combo counter, move tracker, frame meter, reads, hit-stop, projectiles),
`rounds/`, `ai/`, `hud/`, `render/` (poses, costumes, weapons, faces, reach marker), `stages/`,
`audio/` and `ui/`. No file is longer than about 250 lines.

## About

Built for the make.fun bounty [best two-player fighting game](https://make.fun/c/best-two-player-fighting-game-20261129-1200).
Original idea, art, sound and names. Referral code: `240jd5pp`.
