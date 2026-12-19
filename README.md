# Weft Companion (Lumiverse Spindle Extension) v3.2.0

Decision-driven slow-burn director, cache-safe module router, deterministic guardrails and a theme-synced live codex for **Weft Slow Burn**.

## What it does
- **Pre-turn director** (`src/backend/preTurn.ts`): one batched `decisions.evaluate()` call per turn (15 s timeout, falls back to deterministic-only), one compact directive block appended at post-history so the cached prompt prefix is never touched.
  - Module router (`defaults/modules.json`): texting, social, textual forms, props, intimacy register, only when the scene calls for it.
  - Earned intimacy gate, `sex_pace` turn minimums, surprise roller, one-at-a-time world timers, 1-in-4 question-ending enforcer, `[Skip:]` landing clock.
  - **Dice on tapped choices only** (`dice_mode = choices`): the drawer's CYOA buttons add `[roll:kind]`; the backend rolls 1d20 + kind modifier vs fixed DC 12, injects the outcome, and strips the tag from every message. Typed replies never roll. No LLM call.
- **Post-turn engine** (`postTurn.ts`): scrapes tags, validates the clock, scores bond/spark/heat clamped by `fall_speed`, applied to the character the exchange was about. Audits godmode / omniscience / address slips / backbone folds. Swipes and regenerates of the same message are undone before re-processing.
- **Deterministic polish** (`deterministic.ts`): clock + weekday validator, XML healer, anti-slop levels, length telemetry, ending detection.
- **Drawer UI** (`src/frontend/drawer.ts`): HUD, Cast, World, Codex, Sync/Director/Modules; keeps your typing, focus and scroll when state updates arrive.

## Install
1. Install from this folder / archive / GitHub in Lumiverse's Extensions panel. `dist/` is prebuilt; to rebuild: `bun run build`.
2. Grant permissions (`decisions`, `interceptor`, `chat_mutation`, `presets`, `generation`) and pick a Decision connection (Director tab, or Lumiverse settings). Everything deterministic works without one.
3. `bun run check` runs typecheck + tests.

Optional macro: `{{weft_state}}` returns the compact cast/clock snapshot.

## Changelog
### 3.2.0
- UI overhaul: five bottom tabs (Now, Cast, World, Codex, Setup) instead of drill-down tiles; flat and lightweight (no blur or animation).
- Decision model setup is now the first card in **Setup**, with a status pill and a **Test connection** button (reports latency/model or the actual error). A warning card appears on **Now** if the Decision model isn't working.
- Settings use segmented controls (tap the value you want) instead of tap-to-cycle tiles; advanced sections are collapsible.

### 3.1.1
- Fixed a blank drawer when the host reports no chat id at startup: the drawer now always requests state, shows "Connecting…" immediately, and keeps looking for the chat id.

### 3.1.0
**Fixed**
- `npm test` crashed on import resolution; tests now run under Bun. `tsc` error in preset sync fixed. `package.json` / `spindle.json` versions aligned; unused, uninstallable devDependency removed.
- CYOA `[roll:kind]` tag was never read by the backend, and dice were rolled by an LLM guess on any message, including ones you typed. Now deterministic and tap-only (see above). Roll and modifier are no longer shown on the drawer's choice buttons.
- The "Fix / Merge" button switched off the preset's `tracker_mode` and `relations`, the very tags the cast is built from. Removed (with Restore Backup). The companion already defers to preset dice/surprise/tracker on its own; the Preset tab now just lists what it is deferring on.
- "Reset" wrote the extension's built-in guesses into your preset. It now only restores values you saved with "Save Default".
- Tiles could push Weft variables into a non-Weft preset; blocked. A failed preset write no longer silently snaps the tile back.
- Bond/spark/heat shifts were applied to everyone in the scene; now to the focus character only.
- Swipe / regenerate / continue re-applied meters and bumped the turn count each time.
- Resolved threads reappeared whenever the model re-mentioned them; ids could collide after deletions.
- Dated in-world letters could move the scene clock; the clock is now read only from `<scene>` / `<World_State>`. Weekday mismatches are checked for any date delta, not only same-month.
- Telemetry counted `<item>`, `<lore>`, `<think>` etc. as prose words; `anti_slop` standard vs strict now differ; `interrupt_rate` rare/often now matter.
- A hung Decision model could stall generation; now times out. Quiet / impersonate generations no longer count as turns.
- Drawer lost focus on every keystroke in Codex search, and wiped typed text and scroll position whenever state updated.
- Corrupt/partial config or state files, and junk from the frontend, are normalized instead of crashing handlers. State size is capped.

**Added**
- `[Skip:]` understands "an hour", "half an hour", "1 day 3 hours", "next afternoon", "overnight", "next Friday".
- Question-ending enforcer works without a Decision model.
- One-time warning in the log if the host's `GENERATION_ENDED` payload has no message text (state tracking would be idle).

### 3.0.0
Initial Gemini build.
