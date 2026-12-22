# Weft Companion

**Think of it like this:** the **Weft Slow Burn** preset is the writer and rulebook. **Weft Companion** is the behind-the-scenes assistant that helps the AI stay consistent, remember old details, keep characters alive offscreen, and catch mistakes—without clogging up your chat.

It runs inside **Lumiverse (Spindle)** and works with **Weft Slow Burn v1.4.2 (Companion)**, **v1.4.1**, and **v1.3.x**.

---

## Why use it with Weft?

Long roleplays usually break in the same ways: the AI forgets a promise from 20 turns ago, rushes romance too fast, repeats the same phrases, freezes offscreen characters in place, or forgets to output its tracker block. Weft Companion handles all of that automatically in the background:

- **Remembers what matters:** Automatically pulls up the most relevant characters, relationships, lore, timers, items, quests, and old texts right before the AI replies—without repeating stuff that's already in recent messages.
- **Secret steering (Director's Queue):** Queue private one-line nudges for the next turn (or schedule one for a later turn, or keep it active for a few turns). You can also tap quick buttons like *Slow down*, *Complication*, or *Ping NPC*. If you cancel a reply, your queued note stays safe.
- **Keeps the story moving offscreen:** Watches overdue timers, slow-building plot seeds, and characters who haven't appeared in a while—and gives you one-tap options to bring them back in (a text, an arrival, or a hint) so the world doesn't revolve only around the current room.
- **Catches AI slip-ups:** Spots repeated phrasing/clichés, backward clock jumps, broken dice math, missing trackers, and characters knowing things they shouldn't. Gives you one-tap fixes (**Fix on Next Regen**), optional **Auto-Correct** on the next turn, and a **Repair** button when a reply forgets its `<World_State>` / `<Relations>` block.
- **Better pacing & slow burn:** Uses a separate small "Decision" AI model (just 1 check before the reply and 1 check after) to keep intimacy earned, nudge unspoken relationship meters, trigger grounded surprises, and switch modules on only when the scene calls for them.
- **Saves tokens with the Weft v1.4.2 preset:** When using the included [`presets/Weft-Slow-Burn-v1.4.2-companion.json`](presets/Weft-Slow-Burn-v1.4.2-companion.json), heavy modules like *Intimate Scenes* (~2,000 tokens) and *Social Media* (~1,600 tokens) only load when needed instead of every single turn, and older tracker blocks get trimmed sooner.
- **Tells you immediately if something breaks:** If your Decision model errors out, you get a real error message (API keys hidden), a red **AI err** pill, a red **!** badge on the floating button, and a banner with a **Retest** button—no silent failures.

---

## What each tab is for

The extension opens as a floating, draggable, resizable window over your chat (toggleable in **Settings → Look**):

- **Director** — Your control hub: current scene summary, **Director's Queue** for secret nudges, **Turn Deltas** (what just changed), **Cast Chemistry** snapshot, active **World Pulse** alerts, **Guardrail** warnings, and a spoiler-safe **Previously On…** recap you can copy.
- **Cast** — Full list of characters, Bond/Spark/Heat meters, moods, forms of address, and a toggle to hide/show temporary background characters.
- **World** — Timeline, active plot threads (with **Catch-Up** to refresh stale ones), ticking timers & seeds (with **Tidy** to clean clutter), and phone/social history.
- **Codex** — Saved lore, documents, RPG stats/inventory/quests, and **Tidy Duplicates** for messy lore entries.
- **Settings** — Organized into 4 sub-tabs:
  - **AI:** Pick your Decision connection & model, test it, link **World Book Memory** (read-only LumiBooks / Codex integration), choose **Auto Inject** or **Macro Mode** (`{{weft_director}}`), preview the exact block being sent (**Review Exact Block**), and view the **Recall Retrieval Log**.
  - **Preset:** Two-way live sync with your Weft preset, **Merge & Fix Conflicts**, and a **Sample Preview** to see how your preset settings affect the prompt.
  - **Look:** Themes (**Nocturne**, **Aurora**, **Dusk**, **Paper**, plus 9 more), floating button toggle, tab order, touch scrolling mode, and optional **Character Dialogue Colors** (`[spk=Name]...[/spk]` in v1.4.2).
  - **System:** **Mechanic Ownership**, backups, chat recovery, and diagnostics.

---

## Using the companion preset (v1.4.2)

You don't *have* to switch presets—Weft Companion works with **Weft Slow Burn v1.4.1** and **v1.3.x** as-is.

If you want the tightest integration, import [`presets/Weft-Slow-Burn-v1.4.2-companion.json`](presets/Weft-Slow-Burn-v1.4.2-companion.json) into Lumiverse. Nothing was removed from v1.4.1; it only adds:
- **Companion Director slot** (`{{weft_director}}`) if you prefer Macro Mode over automatic injection.
- **Companion Routing (`companion_route`)** so *Intimate Scenes* and *Social Media* are only injected when needed (saves ~3.6k tokens/turn when enabled).
- **Model Errata (`model_errata`)** optional quick tweaks for Claude, Gemini, DeepSeek, Kimi, or GLM (default: `off`).
- **Speaker Dialogue Colors (`speaker_tags`)** optional color-coded dialogue per character in chat (display-only; stripped before sending to the AI).
- **Lower tracker strip depth** (`5 → 2` for World State, `3 → 2` for Relations) to save tokens while keeping the latest example.

---

## Quick setup

1. **Install Weft Companion** in Lumiverse using the release package (`spindle.json`, `dist/`, and `defaults/`), or download the built artifact from the **Actions** tab on GitHub.
2. **Select your Weft preset** (v1.4.2 Companion, v1.4.1, or v1.3.x).
3. Open **Settings → AI**, pick your **Connection** and **Model** for the Decision director, and tap **Test Decision Connection**.
4. *(Optional)* In **Settings → Preset**, run **Merge & Fix Conflicts** to check that your preset settings line up cleanly with the extension.

> **Using LumiBooks?** Weft Companion automatically detects the active LumiBooks / chat-attached World Book for the current chat in **Settings → AI → World Book Memory** (read-only)—so you don't have to scroll through all your lorebooks. It feeds relevant history to the Decision AI and skips duplicate recall without modifying your book or double-injecting prose. Keep LumiBooks Codex **off** for the default **Full** recall mode, or switch Weft Companion to **State only** if you keep Codex on.

---

## Who controls what? (Mechanic Ownership)

Found under **Settings → System → Mechanic Ownership**. These 3 switches decide whether **Weft's preset** or **Weft Companion** handles a job so they don't step on each other:

- **Relations (Bond/Spark/Heat):** Let Companion gently nudge unspoken relationship meters after a turn (respects your locks and `fall_speed`).
- **Choice Dice:** Let Companion roll verified dice when you tap a choice instead of Weft guessing rolls in prose.
- **Surprise Beats:** Let Companion inject grounded surprise cues instead of Weft's built-in surprise toggle.

---

## For developers

```bash
bun install
bun run check   # typecheck + all v4 tests
bun run build   # builds dist/backend.js and dist/frontend.js
```

Package `spindle.json`, `dist/`, and `defaults/` to install in Lumiverse.
