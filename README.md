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

- **Player 1** — `WASD` move/jump/crouch · `F` light · `G` heavy · `H` special · `R` block (tap to parry) · `T` throw · `V` super
- **Player 2** — arrow keys move/jump/crouch · `J` light · `K` heavy · `L` special · right `Shift` block · `U` throw · `M` super
- **Meter** — 50% buys an EX special (special + block), 100% a super, 50% a burst escape (throw + block while reeling)
- **The read** — strike beats throw, throw beats block, block beats strike; parry on the right frame beats all

Best of three rounds with a timer, KO and time-out, a winner screen with match stats, and rematch.

The fighters are cartoon characters drawn in code from a pose skeleton (idle, walk, jump, crouch,
attacks, throw, guard with a shield flash, hit, K.O., victory) with faces that react to the fight. The
camera zooms in as the fighters close, over a four-layer parallax arena with a cheering crowd.

## The cast

- **JOLT** — balanced storm-knight, even reach and speed
- **SURGE** — fast short-reach rushdown, fragile if read
- **ANVIL** — heavy grappler, longest reach, brutal command throw
- **HEX** — arc-mage zoner, the only projectile in the cast

## About

Built for the make.fun bounty [best two-player fighting game](https://make.fun/c/best-two-player-fighting-game-20261129-1200).
Original idea, art, sound and names. Referral code: `240jd5pp`.
