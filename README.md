[![Verdant Hollow on make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/yxy-hxb/verdant-hollow/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/yxy-hxb/verdant-hollow/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

# Verdant Hollow

An original 2D gardening game for the make.fun bounty "Make the best
gardening game". You are the keeper of a pocket garden tucked in a hollow
between old hills. Plant seeds in six-by-four beds, water them with the
can in your hand, and harvest ripe crops before the season turns — each
season pays double for a different crop, so the choice is always whether
to plant now or wait for the season's favourite. Soil moisture carries
between days, rain falls some nights, and every crop grows on its own
schedule, from two-day Sunpetals to the week-long Starflower.

## How to play

- **1 / 2 / 3** — switch tools: watering can, trowel, basket
- **Click a bed** — water it, plant the chosen seed, or harvest a ripe crop
- **Click a seed row** — pick that seed; **click its price** — buy one more
- **Tab** — cycle seeds · **Space** — end the day and watch the garden grow
- **M** — mute the WebAudio sounds

## Screenshots

Deterministic scenes, reproducible from `shots.json`:

- `1-play.jpg` — Summer, beds at several growth stages, can in hand
- `2-start.jpg` — Spring day 1, a fresh garden
- `3-harvest.jpg` — Autumn, ripe crops and a full harvest basket

## Run it

```sh
node serve.ts   # then open http://localhost:8080
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
