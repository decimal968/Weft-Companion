/** Cast tab extras: promise threads, fraying threads and the finished cloth. */
import type { BackendStatePayload } from "../backendApp";
import { esc } from "./loom";
import { ICONS } from "./icons";

const QUIET_TURNS = 8;
const COLORS: Record<string, string> = { bond: "#d9a441", spark: "#d65a7a", heat: "#c4452d" };

export function renderFraying(state: BackendStatePayload, turn: number, open = false): string {
  const quiet = state.rawCast.characters
    .filter(c => c.presence !== "present" && c.lastPresentTurn !== null && turn - c.lastPresentTurn >= QUIET_TURNS)
    .filter(c => (c.meters.bond?.value ?? 0) > 0 || c.pinned)
    .slice(0, 4);
  if (!quiet.length) return "";
  return `<details class="wc-fold" data-section="fraying"${open ? " open" : ""}><summary><span>Fraying threads (${quiet.length})</span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body">${quiet
    .map(
      c => `<div class="wc-row-between">
        <span style="border-bottom:2px dashed currentColor;opacity:.75">${esc(c.name)} · ${turn - c.lastPresentTurn!} turns away</span>
        <button class="wc-btn ghost xs" data-action="tug_thread" data-name="${esc(c.name)}" type="button">Tug thread</button>
      </div>`,
    )
    .join("")}</div></details>`;
}

export function renderPromises(state: BackendStatePayload, open: boolean, addOpen = false): string {
  const list = state.promises ?? [];
  const rows = list
    .map(
      p => `<div class="wc-ledger-row col">
        <div class="wc-ledger-title"${p.done ? ` style="text-decoration:line-through;opacity:.6"` : ""}>${esc(p.who)}: ${esc(p.text)}</div>
        <div class="wc-row">
          ${p.done ? "" : `<button class="wc-btn xs" data-action="promise_nudge" data-id="${esc(p.id)}" type="button">Bring it up</button>`}
          <button class="wc-btn ghost xs" data-action="promise_toggle" data-id="${esc(p.id)}" type="button">${p.done ? "Reopen" : "Kept"}</button>
          <button class="wc-btn ghost xs" data-action="promise_remove" data-id="${esc(p.id)}" type="button">Remove</button>
        </div>
      </div>`,
    )
    .join("");
  return `<details class="wc-fold" data-section="promises"${open ? " open" : ""}>
    <summary><span>Promise threads (${list.filter(p => !p.done).length})</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
    <div class="wc-fold-body">
      <details class="wc-fold" data-section="promise_new"${addOpen ? " open" : ""}><summary><span>+ Add a promise</span><span class="wc-chev">${ICONS.chevDown}</span></summary><div class="wc-fold-body"><select class="wc-select" id="wc-promise-who" aria-label="Who promised">${state.rawCast.characters.map(c => `<option>${esc(c.name)}</option>`).join("")}</select>
      <div class="wc-nowrap">
        <input class="wc-input" id="wc-promise-text" maxlength="160" placeholder="Promised to…" aria-label="Promise" />
        <button class="wc-btn sm" data-action="promise_add" type="button">Add</button>
      </div></div></details>
      ${rows ? `<div class="wc-ledger">${rows}</div>` : `<div class="wc-mute">No promises yet. New ones from the tracker are added here, and you can add your own.</div>`}
    </div>
  </details>`;
}

/** Each character is a row; each meter is a thread running through its recorded values. */
export function buildClothSvg(history: BackendStatePayload["meterHistory"]): string | null {
  const entries = history ?? [];
  const names = [...new Set(entries.map(e => e.characterName))].slice(0, 8);
  if (!names.length) return null;
  const turns = entries.map(e => e.turn);
  const first = Math.min(...turns);
  const span = Math.max(1, Math.max(...turns) - first);
  const x = (turn: number) => 10 + ((turn - first) / span) * 340;
  const rows = names.map((name, row) => {
    const top = row * 90;
    const threads = Object.entries(COLORS).map(([meter, color]) => {
      const points = entries.filter(e => e.characterName === name && e.meter === meter).sort((a, b) => a.turn - b.turn);
      if (!points.length) return "";
      const path = [
        `${x(points[0].turn)},${top + 80 - (points[0].before ?? points[0].after) * 0.6}`,
        ...points.map(p => `${x(p.turn)},${top + 80 - p.after * 0.6}`),
        `350,${top + 80 - points[points.length - 1].after * 0.6}`,
      ].join(" ");
      return `<polyline points="${path}" fill="none" stroke="${color}" stroke-width="3" stroke-linejoin="round"/>`;
    });
    const weft = Array.from({ length: 18 }, (_, i) => `<path d="M${10 + i * 20} ${top + 18}v64" stroke="#fff" stroke-opacity=".07"/>`).join("");
    return `${weft}<text x="10" y="${top + 14}" fill="#f3e9d8" font-size="12" font-family="serif">${esc(name)}</text>${threads.join("")}`;
  });
  const height = names.length * 90 + 20;
  const legend = Object.entries(COLORS)
    .map(([m, c], i) => `<text x="${10 + i * 60}" y="${height - 6}" fill="${c}" font-size="11">${m}</text>`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 ${height}" width="100%"><rect width="360" height="${height}" rx="8" fill="#1f1a2e"/>${rows.join("")}${legend}</svg>`;
}

export function renderCloth(state: BackendStatePayload, open: boolean): string {
  const svg = buildClothSvg(state.meterHistory);
  if (!svg) return "";
  return `<details class="wc-fold" data-section="cloth"${open ? " open" : ""}>
    <summary><span>The finished cloth</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
    <div class="wc-fold-body">${svg}<button class="wc-btn sm" data-action="cloth_save" type="button">Save image</button></div>
  </details>`;
}

export function renderRollback(state: BackendStatePayload): string {
  const r = state.rollback;
  if (!r) return "";
  return `<div class="wc-tile warn-tile">
    <div class="wc-label">Story rebuilt after an edit, swipe or delete</div>
    <ul>${r.map(l => `<li>${esc(l)}</li>`).join("")}</ul>
    <div class="wc-row">
      <button class="wc-btn xs primary" data-action="rollback_keep" type="button">Keep</button>
      <button class="wc-btn ghost xs" data-action="rollback_undo" type="button">Undo</button>
    </div>
  </div>`;
}

export function renderFork(state: BackendStatePayload): string {
  const saves = state.backups.filter(b => b.kind === "chat" && b.reason.startsWith("Bookmark:"));
  if (!saves.length) return "";
  const options = saves.map(b => `<option value="${esc(b.id)}">${esc(b.reason.replace(/^Bookmark:\s*/i, ""))}</option>`).join("");
  const result = state.forkDiff;
  return `<div class="wc-stack">
    <div class="wc-label">Forked loom</div>
    <select class="wc-select" id="wc-fork-a" aria-label="Compare from">${options}</select>
    <select class="wc-select" id="wc-fork-b" aria-label="Compare to"><option value="now">Now</option>${options}</select>
    <button class="wc-btn sm" data-action="fork_compare" type="button">Compare</button>
    ${result ? `<div class="wc-mute">${esc(result.title)}</div><ul>${result.lines.map(l => `<li>${esc(l)}</li>`).join("") || "<li>No differences.</li>"}</ul>` : ""}
  </div>`;
}

/** Scraps written by absent characters. Hidden until peeked, and never fed back into the story prompt. */
export function renderPages(state: BackendStatePayload, ui: { openSections: Set<string>; revealedSpoilers: Set<string> }): string {
  const away = state.rawCast.characters.filter(c => c.presence !== "present");
  const pages = state.pages ?? [];
  if (!away.length && !pages.length) return "";
  const rows = pages
    .map(p => {
      const shown = ui.revealedSpoilers.has(p.id);
      return `<div class="wc-ledger-row col">
        <div class="wc-ledger-title">${esc(p.who)} · ${p.kind === "text" ? "unsent text" : "diary scrap"} · turn ${esc(p.turn)}</div>
        ${shown ? `<div class="wc-story" style="white-space:pre-wrap">${esc(p.text)}</div>` : ""}
        <div class="wc-row">
          <button class="wc-btn xs" data-action="know_reveal" data-id="${esc(p.id)}" type="button">${shown ? "Hide" : "Peek"}</button>
          <button class="wc-btn ghost xs" data-action="page_remove" data-id="${esc(p.id)}" type="button">Remove</button>
        </div>
      </div>`;
    })
    .join("");
  return `<details class="wc-fold" data-section="pages"${ui.openSections.has("pages") ? " open" : ""}>
    <summary><span>Offscreen pages (${pages.length})</span><span class="wc-chev">${ICONS.chevDown}</span></summary>
    <div class="wc-fold-body">
      ${
        away.length
          ? `<select class="wc-select" id="wc-page-who" aria-label="Character">${away.map(c => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("")}</select>
      <div class="wc-row">
        <button class="wc-btn sm" data-action="page_write" data-kind="diary" type="button">Diary scrap</button>
        <button class="wc-btn sm" data-action="page_write" data-kind="text" type="button">Unsent text</button>
      </div>`
          : ""
      }
      <div class="wc-ledger">${rows}</div>
    </div>
  </details>`;
}
