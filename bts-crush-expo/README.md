# BTS Crush · Encore

A portrait match-3 fan game for mobile and web. This project is unofficial and has no affiliation with BTS, BIGHIT MUSIC or HYBE. The artwork comes from the existing repository. Confirm asset rights before distribution.

<img src="docs/home.jpg" width="30%" alt="Home screen"> <img src="docs/board.jpg" width="30%" alt="Practice Room puzzle"> <img src="docs/map.jpg" width="30%" alt="Tour map">

## Play locally

Use Node 24 and npm in `bts-crush-expo`.

```sh
npm ci
npm run web
```

For a mobile development server run `npm start`. Use a development build with the installed native modules. A web host must serve `index.html` as the fallback for Expo Router paths.

Swipe or tap two neighbors. Invalid swaps reverse for free. The bulb shows a legal swap and pause opens the rules. Clear every goal within the move limit. A win on the last move still counts.

| Match | Reward | Swap to activate |
| --- | --- | --- |
| Four in a row or column | Stage Line | Sweep the perpendicular line |
| Five in a line | Spotlight | Clear the member you swap with |
| T, L or plus | Concert Burst | Clear nearby portraits |
| Six or more in a line | Supernova | Sweep both axes |

Swap two specials for a wider blast. A Spotlight paired with another special clears the entire board. Cascades raise the score multiplier up to 5×. On light stages, clear the portraits occupying the gold squares.

Seven chapters span 35 stages. Finish a run to save collection progress. Clear 12 portraits of a member to unlock their card and make five specials with that member to earn a gold frame. Continue starts the highest unlocked level. A board in progress is held in memory only.

## Project guide

- Expo Router loads `src/app`. The original Unity project remains at the repository root.
- `src/encore/engine.ts` uses numeric member IDs. Each turn returns a sequence of snapshots for swaps, effects and gravity. Its random source can be seeded for tests.
- `src/encore/tour.ts` defines goals, chapters, rosters, stage marks and event windows. No events are scheduled.
- `src/constants/btsAssets.ts` maps IDs to existing images, crop coordinates, frames, motion timings and sound assets. Keep IDs stable across releases.
- `src/encore/MusicManager.ts` plays original synthesized cues and music. Add licensed reactions to the empty voices map. Web audio starts after user interaction.
- `src/encore/profile.tsx` uses the existing AsyncStorage save key for stars, settings, achievements and usage.
- The former App.tsx, screens, game code and feature matrix describe the earlier prototype. Its README and three incomplete level fragments are preserved in `drafts`. They do not drive the current campaign.

## Verification

```sh
npm test
npm run typecheck
npm run lint -- --max-warnings 0
npx expo export -p web
npx expo export -p android
```

The tests simulate legal moves across every stage. TypeScript checks the full TS project. The lint script covers the active app, shared modules and tests. The old renderer and prototype screens still have separate lint issues. Android export produces a JavaScript bundle. Check installation, safe areas, sound and haptics on a physical device before release.
