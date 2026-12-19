# Weft Companion (Lumiverse Spindle Extension)

Decision-driven slow-burn director, cache-safe dynamic module router, deterministic guardrails, and theme-synced live codex built for **Weft Slow Burn v1.3.0**.

## What It Includes
- **Cache-Safe Pre-Turn Director (`src/backend/preTurn.ts`)**: Runs 1 batched `spindle.decisions.evaluate()` call per turn and appends a single compact directive block at `post_history`—never mutating pre-history system blocks so your prompt cache stays intact.
  - Dynamic Module Router (`defaults/modules.json`): injects texting (`[imsg]`), social media, textual forms (`[DOCUMENT]`/`[LETTER]`), props, and intimacy specs only when the scene calls for them.
  - Hard `intimacy_gate` (`earned`), `sex_pace` turn minimums (`linger` 6+, `drawn` 10+), on-demand `Surprise Elements` roller, `dice_mode` modifier rolling (`careful +2` to `wild -3` vs DC 12), and 1-in-4 question-ending enforcer.
  - Smart OOC short-circuit and `[Skip: span | activity]` landing-clock calculation.
- **Zero-Latency Post-Turn State & Audit Engine (`src/backend/postTurn.ts`)**: Runs asynchronously after replies finish streaming.
  - Scores `bond`/`spark`/`heat` shifts clamped to `fall_speed` (`realistic` 0–+2, `slow` 0–+3, `moderate` 0–+6, `fast` 0–+10) with 3x milestone detection.
  - Tracks `story_arc`, `ending_type`, and runs semantic checks for `user_control` (godmoding), `anti_omniscience` leaks, `Relations` address slips, and `backbone` folding.
- **Zero-Cost Deterministic Polish (`src/backend/deterministic.ts`)**:
  - 24h `<scene>` clock & weekday rollover validator (`23:50 -> 00:15` auto-fix).
  - Locked per-chat `dialogue_colors` registry, XML auto-healer (`<prop>`, `<choices>`, `<scene>`, etc.), and word/paragraph/`anti_slop` telemetry.
- **Theme-Synced Drawer UI (`src/frontend/drawer.ts`)**: Four tabs (**Cast**, **Threads & Clock + One-Click `[Skip:]`**, **Codex**, **Control Deck**) synced to Weft's active `card_theme`.

## Install in Lumiverse
1. Push this directory to a GitHub repo (or install from local path/archive via Lumiverse's **Extensions** panel).
2. Because `src/backend.ts` and `src/frontend.ts` are self-contained TypeScript with zero runtime npm dependencies, Lumiverse auto-builds them with `bun build` on install (or run `bun run build` locally to pre-build `dist/`).
3. Grant the requested permissions (`decisions`, `interceptor`, `chat_mutation`, `presets`, `generation`) and configure your preferred Decision connection in Lumiverse Settings (all deterministic and UI features also work out of the box if no Decision connection is set).

## Custom Macro
You can optionally place `{{weft_state}}` in a post-history block if you want to reference the compressed active-cast and clock snapshot manually.
