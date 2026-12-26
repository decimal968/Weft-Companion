# Weft Companion v4.9.0

**Think of it like this:** the **Weft Slow Burn** preset is the writer and rulebook. **Weft Companion** is the behind-the-scenes assistant that helps the AI stay consistent, remember old details, keep characters alive offscreen, and catch mistakes—without clogging up your chat.

It runs inside **Lumiverse (Spindle)** and works with **Weft Slow Burn v1.4.3 (Companion)**, **v1.4.1**, and **v1.3.x**.

---

## NPC intentions (off by default)

Turn on under **Ledger → NPC intentions**. The same call also updates the activity, want and mood of recently seen characters the tracker left out. After each reply, one extra quiet-generation call records what present characters (up to 4) plan to do and what would trigger it. You can add, edit, close or delete entries. **Settings → Writer connection** picks the profile for intentions, story plans and growth.

---

## Story plans

**Ledger → Story plans → Draft 3 plans** asks the writer connection for storylines with setup beats, taking the tracker’s current arc and phase into account. Nothing reaches the narrator until you approve a plan, and then only its next beat. Mark it **Planted** or **Skip** to move on.

---

## Character growth

**Ledger → Character growth → Review growth** drafts how characters have changed. A draft needs at least two quotes that appear in the reviewed messages. Only approved notes reach the narrator, while that character is present.

---

## Relevance filtering

When the pre-reply Decision check runs, it also asks whether each open intention (up to 8) and next plan beat (up to 5) fits the scene, and holds back the ones that do not. Held items are not closed. If the check is off or fails, the normal rules apply.

---

## Scene header

The after-reply Decision check classifies each new place as outdoors, indoors or no sky. **World → Header for this place** overrides it. **Seasonal sky** in Settings (off by default) moves sunrise and sunset with the story month.

---

## Autopilot (off by default)

Turn on in **Settings**. After a reply, the Decision model checks whether the current plan beats happened (a beat that waits 15 turns is skipped). When no plan has beats left, the writer drafts and the Decision model picks up to 2 (at most every 10 turns). Growth is reviewed every 20 turns. It also accepts confident who-knows-what suggestions (dropping the rest), closes threads or timers that a LumiBooks chapter shows as finished when the Decision model agrees, and runs thread catch-up after a new time skip. Changes are listed under **Ledger → Autopilot activity** with Undo, and roll back if their reply is replaced. It needs a Decision connection and a profile other than deterministic.

---

## Gemini Decision connections

Lumiverse cannot create Google Decision connections yet, so Companion has its own. Go to **Settings → AI**, open **Add Gemini connection**, enter a name and a Gemini API key, then **Save** and **Test Connection**. It needs the `cors_proxy` permission (approved by the Lumiverse owner or an admin). Keys are kept in Lumiverse's encrypted secure enclave. These connections work only inside Weft Companion.

---

## What's new in 4.8.0 (preset v1.4.3)

- **Choice cards in chat now count.** Companion reads the `[roll:kind]` tag from your stored message, so tapping a card in chat rolls (Dice ownership **Managed** or **Assisted**). Regenerate and swipe keep the same roll, and the roll comes with the `<Dice>` card format.
- **`{{weft_director}}` works.** The macro was not being registered, so the raw text reached the model. It now holds a slot that Companion fills with this turn's notes. With the default placement, Auto Inject uses that slot too.
- **Companion Routing keeps the full rules.** v1.4.3 marks Intimate Scenes and Social Media; Companion moves their full text after history when needed. It includes them whenever it is unsure, and without Companion they stay in place.
- **OOC detection matches the preset**, including `(OOC: ...)`.

## What's new in 4.7.0

A full redesign of the interface, built around the name: a loom. Story logic, saved data and settings are unchanged.

- **Scene cloth:** the current scene is a woven banner dyed by the story's time of day, with rain, snow, mist, cloud or stars taken from the weather. The story arc is one thread with five knots (tap a knot to move the arc).
- **Woven meters:** Bond, Spark, Heat, HP and friends are threads being woven. Each character has a swatch in the same colour as their dialogue.
- **Less clutter:** the Director tab's look-back panels are one tabbed logbook (Changes, Recall, Previously On…, Save Points). World is split into Loose ends, History and Set the scene. Cast meter controls are now one row per meter with −, value, + and lock.
- **New themes:** 13 dye lots (Neel, Sindoor, Morpankh, Rani, Mehendi, Jamun, Firoza, Geru, Megh, Kajal, Haldi, Khadi, Chikan). Your saved theme carries over to its new dye.
- **New type and icons:** Anton and Cardo (bundled, SIL Open Font License), a sewn-button launcher and new tab icons.
- **Lighter on phones:** no blur effects, no tiny 8px text. The only looping animation is rain or snow, and it respects reduced motion.
- **Fixes:** the floating window no longer resets your tab order when you switch tabs; half-typed notes and fields survive background updates; look-back panels no longer snap shut on every update.

## What's new in 4.6.0

- **Auto-detected LumiBooks World Book Memory (read-only):** Automatically picks the active LumiBooks / chat-attached World Book for the *current* chat (with a collapsed, searchable **Browse all books** override), paginates past 200 entries, shows a **Last matched entries** preview, feeds relevant history into pre-turn & post-turn Decision AI, deduplicates recall, parses **LumiBooks Codex** cards into **Codex → Lore** (with spoiler-gated secret fields), powers **Previously On…** with the latest non-spoiler chapter summary, and flags timers/threads that look resolved on the **World** tab.
- **Optional native Memory Cortex hook:** Opt-in read-only integration with Lumiverse's `spindle.memories.cortex` vector/entity graph under **Settings → AI → Memory Cortex (Native)**.
- **Smart Decision 1-retry:** Automatically retries transient failures (`429`, `5xx`, network drops, and post-turn timeouts) once—never retrying auth errors or user cancels.
- **Quality Guardrails & Length Warnings switches:** Mute all prose checks or just reply-length alerts right under **Settings → AI**.
- **Reset to Defaults:** 2-tap **Reset Settings** under **Settings → System** with automatic `full` backup restore and optional **Keep AI connection & model**.
- **In-app Guide tab:** Plain-English walkthrough right inside **Settings → Guide**.
- **Arc & Scene fixes:** Substring matching aligned with Weft's tracker CSS, clear `Arc ·` / `Scene ·` labels, visible lock/unlock pills instead of silent locks, proper `userId` forwarding across chat recovery/swipes, and stale turn metadata cleanup on rebuild.

---

## Why use it with Weft?

Long roleplays usually break in the same ways: the AI forgets a promise from 20 turns ago, rushes romance too fast, repeats the same phrases, freezes offscreen characters in place, or forgets to output its tracker block. Weft Companion handles all of that automatically in the background:

- **Remembers what matters:** Automatically pulls up the most relevant characters, relationships, lore, timers, items, quests, and old texts right before the AI replies—without repeating stuff that's already in recent messages or linked World Books.
- **Secret steering (Director's Queue):** Queue private one-line nudges for the next turn (or schedule one for a later turn, or keep it active for a few turns). You can also tap quick buttons like *Slow down*, *Complication*, or *Ping NPC*. If you cancel a reply, your queued note stays safe.
- **Keeps the story moving offscreen:** Watches overdue timers, slow-building plot seeds, and characters who haven't appeared in a while—and gives you one-tap options to bring them back in (a text, an arrival, or a hint) so the world doesn't revolve only around the current room.
- **Catches AI slip-ups:** Spots repeated phrasing/clichés, backward clock jumps, broken dice math, missing trackers, and characters knowing things they shouldn't. Gives you one-tap fixes (**Fix on Next Regen**), optional **Auto-Correct** on the next turn, and a **Repair** button when a reply forgets its `<World_State>` / `<Relations>` block.
- **Better pacing & slow burn:** Uses a separate small "Decision" AI model (just 1 check before the reply and 1 check after, with smart transient 1-retry) to keep intimacy earned, nudge unspoken relationship meters, trigger grounded surprises, and switch modules on only when the scene calls for them.
- **Saves tokens with the Weft v1.4.3 preset:** When using the included [`presets/Weft-Slow-Burn-v1.4.3-companion.json`](presets/Weft-Slow-Burn-v1.4.3-companion.json), heavy modules like *Intimate Scenes* (~2,000 tokens) and *Social Media* (~1,600 tokens) only load when needed instead of every single turn, and older tracker blocks get trimmed sooner.
- **Tells you immediately if something breaks:** If your Decision model errors out, you get a real error message (API keys hidden), a red **AI err** pill, a red **!** badge on the floating button, and a banner with a **Retest** button—no silent failures.

---

## What each tab is for

The extension opens as a floating, draggable, resizable window over your chat (toggleable in **Settings → Look**):

- **Director** — Your control hub: the scene cloth (clock, place, weather, arc), **Guardrail** warnings, **Director's Queue** for secret nudges, who is in the room, ticking timers, and the logbook (turn changes, recall, a spoiler-safe **Previously On…** recap, save points).
- **Cast** — Full list of characters with Bond/Spark/Heat meters. Open one for details, private notes, meter adjustment and locks.
- **World** — **Loose ends** (**Looks Resolved in LumiBooks** hints, World Pulse, plot threads, timers & seeds), **History** (relationship chronicle and timeline), and **Set the scene** (phase, clock, place, weather, timeskip).
- **Codex** — Saved lore (plus read-only **From LumiBooks Codex** with spoiler-gated secrets), documents, RPG stats/inventory/quests, and **Tidy Duplicates** for messy lore entries.
- **Settings** — Organized into 5 sub-tabs:
  - **AI:** Pick your Decision connection & model, test it, toggle **Quality Guardrails** / **Length Warnings**, manage auto-detected **World Book Memory** (LumiBooks / Codex), opt into native **Memory Cortex**, choose **Auto Inject** or **Macro Mode** (`{{weft_director}}`), preview the exact block (**Review Exact Block**), and view the **Recall Retrieval Log**.
  - **Preset:** Two-way live sync with your Weft preset, **Merge & Fix Conflicts**, and a **Sample Preview** to see how your preset settings affect the prompt.
  - **Look:** 13 dye-lot themes, floating button toggle, tab order, touch scrolling mode, and optional **Character Dialogue Colors** (`[spk=Name]...[/spk]` in v1.4.2).
  - **System:** **Mechanic Ownership**, backups (including `full` backup restore), **Reset Settings**, chat recovery, and diagnostics.
  - **Guide:** Plain-English beginner walkthrough inside the extension.

---

## Using the companion preset (v1.4.3)

You don't *have* to switch presets—Weft Companion works with **Weft Slow Burn v1.4.1** and **v1.3.x** as-is.

If you want the tightest integration, import [`presets/Weft-Slow-Burn-v1.4.3-companion.json`](presets/Weft-Slow-Burn-v1.4.3-companion.json) into Lumiverse. Nothing was removed from v1.4.1; it only adds:
- **Companion Director slot** (`{{weft_director}}`) if you prefer Macro Mode over automatic injection.
- **Companion Routing (`companion_route`)** so *Intimate Scenes* and *Social Media* are only injected when needed (saves about 2k tokens on turns that need neither, depending on your settings).
- **Model Errata (`model_errata`)** optional quick tweaks for Claude, Gemini, DeepSeek, Kimi, or GLM (default: `off`).
- **Speaker Dialogue Colors (`speaker_tags`)** optional color-coded dialogue per character in chat (display-only; stripped before sending to the AI).
- **Lower tracker strip depth** (`5 → 2` for World State, `3 → 2` for Relations) to save tokens while keeping the latest example.

---

## Quick setup

1. **Install Weft Companion** in Lumiverse using the release package (`spindle.json`, `dist/`, and `defaults/`), or download the built artifact from the **Actions** tab on GitHub.
2. **Select your Weft preset** (v1.4.3 Companion, v1.4.1, or v1.3.x).
3. Open **Settings → AI**, pick your **Connection** and **Model** for the Decision director, and tap **Test Decision Connection**.
4. *(Optional)* In **Settings → Preset**, run **Merge & Fix Conflicts** to check that your preset settings line up cleanly with the extension.

> **Using LumiBooks?** Weft Companion automatically detects the active LumiBooks / chat-attached World Book for the current chat in **Settings → AI → World Book Memory** (read-only)—no scrolling through all your lorebooks. It feeds relevant history to the Decision AI and skips duplicate recall without modifying your book or double-injecting prose. Keep LumiBooks Codex **off** for the default **Full** recall mode, or switch Weft Companion to **State only** if you keep Codex on.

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
bun run check   # typecheck + all 21 v4 test suites
bun run build   # builds dist/backend.js and dist/frontend.js
```

Package `spindle.json`, `dist/`, and `defaults/` to install in Lumiverse.
