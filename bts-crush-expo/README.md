# BTS Crush · Encore

Take a break at Wisteria Lake. Play through 35 match-three puzzles across seven chapters, or settle into Free play with all seven members and no move limit. Tap the whale at the lake for a quiet message.

This unofficial fan game has no affiliation with BTS, BIGHIT MUSIC or HYBE. It uses the repository’s member portraits and concert artwork alongside new illustrations and original instrumental loops. Confirm rights to the name, artwork and likenesses before public distribution.

<img src="docs/home.jpg" width="30%" alt="Home screen"> <img src="docs/board.jpg" width="30%" alt="Practice Room puzzle"> <img src="docs/map.jpg" width="30%" alt="Tour map">

<img src="docs/album.jpg" width="30%" alt="Member collection"> <img src="docs/win.jpg" width="30%" alt="First postcard reward"> <img src="docs/newcard.jpg" width="30%" alt="Selecting a new home scene">

## Play locally

From the repository root, use Node 24 and npm.

```sh
git switch feat/encore
cd bts-crush-expo
npm ci
npm run web
```

For a mobile development server run `npm start`. Use a development build with the installed native modules. A web host must serve `index.html` as the fallback for Expo Router paths.

## Playing a puzzle

Swipe or tap two neighbors. Invalid swaps reverse for free. Tap the bulb for a move that takes your goals into account. Pause opens the rules. Clear every goal within the move limit. A win on the last move still counts.

| Match | Reward | Swap to activate |
| --- | --- | --- |
| Four in a row or column | Stage Line | Sweep the perpendicular line |
| Five in a line | Spotlight | Clear the member you swap with |
| T, L or plus | Concert Burst | Clear nearby portraits |
| Six or more in a line | Supernova | Sweep both axes |

Swap two specials for a wider blast. A Spotlight paired with another special clears the entire board. Cascades raise the score multiplier up to 5×. On light stages, clear the portraits occupying the gold squares.

On stages that ask for a special pair, the game offers two adjacent specials after eight moves if you still need a pair. Swap them to count toward the pair goal. The gift itself earns no creation credit.

## Take a break

- Each unfinished stage and the Free play board save separately on this device after a turn settles. Continue returns to the last saved tour puzzle or the highest level reached. Open the level map to pick a different stage.
- Undo reverses the last swap once per tour attempt before the result screen. In Free play you can undo each new swap once.
- Finish a tour attempt to bank collection progress. Clear 12 portraits of a member to unlock their card. Make five specials with that member to earn a gold frame. Free play leaves the tour and album unchanged.
- Clear levels 1, 5, 10, 15, 20, 25 and 30 to earn postcards. Open Album → Postcards to choose one of eight home scenes.
- Settings lets you adjust music and effects separately, disable haptics or reduce motion.

## Project guide

- Expo Router loads `src/app`. The original Unity project remains at the repository root.
- `src/encore/engine.ts` uses numeric member IDs. Each turn returns a sequence of snapshots for swaps, effects and gravity. Its random source can be seeded for tests.
- `src/encore/tour.ts` defines goals, chapters, rosters, stage marks and event windows. No events are scheduled.
- `src/encore/places.ts` maps home scenes to postcard rewards and chapter palettes.
- `src/constants/btsAssets.ts` maps IDs to existing images, crop coordinates, frames, motion timings and sound assets. Keep IDs stable across releases.
- `src/encore/MusicManager.ts` plays original synthesized cues and music. Add licensed reactions to the empty voices map. Web audio starts after user interaction.
- `src/encore/profile.tsx` uses the existing AsyncStorage save key for stars, settings, achievements and usage.
- The former App.tsx, screens, game code and feature matrix describe the earlier prototype. Its README and three incomplete level fragments are preserved in `drafts`. They do not drive the current campaign.

## Verification

```sh
npm test
node tests/balance.mjs
npm run typecheck
npm run lint -- --max-warnings 0
npx expo export -p web
npx expo export -p android
npx expo export -p ios
```

The balance script runs 40 seeded attempts per stage using the in-game hints. Each row gives the level, goals, win percentage and average moves taken. This is a regression check. Measure player difficulty separately through playtesting.

The tests simulate legal moves across every stage. TypeScript checks the full TS project. The lint script covers the active app, shared modules and tests. The old renderer and prototype screens still have separate lint issues. Native exports validate JavaScript and assets. Before release, configure signing and the iOS bundle identifier, then test installed builds on Android and iOS. Check safe areas, touch input, restore after force quit, audio interruptions and haptics.
