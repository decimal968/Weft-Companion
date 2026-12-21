/**
 * Weft Companion v4
 * Incremental Crimson Journal shell controller.
 *
 * Keeps stable header/body/nav slots, preserves per-tab scroll position,
 * search inputs, open accordions, spoiler toggles and drafts across live
 * backend updates, and cleans up every listener on destroy().
 */

import type { BackendStatePayload } from "../backendApp";
import type { CompanionTheme, HomePreset } from "../runtime/config";
import { HOME_LAYOUT_PRESETS } from "../runtime/config";
import type { SpindleFrontendHost } from "../runtime/hostTypes";
import { formatDiceTag } from "../director/dice";
import { buildV4Styles } from "./styles";
import { themeStyleVars } from "./themes";
import {
  renderCast,
  renderCodex,
  renderHeader,
  renderHome,
  renderMore,
  renderNav,
  renderWorld,
  type CastFilter,
  type CodexSubTab,
  type NavTab,
  type UiLocalState,
} from "./views";

const STYLE_ID = "weft-companion-v4-styles";

export class WeftJournalShell {
  private readonly host: SpindleFrontendHost;
  private readonly root: HTMLElement;
  private readonly shellEl: HTMLDivElement;
  private readonly headerEl: HTMLDivElement;
  private readonly toastEl: HTMLDivElement;
  private readonly bodyEl: HTMLDivElement;
  private readonly navEl: HTMLElement;
  private state: BackendStatePayload | null = null;
  private toastTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly scrollByTab = new Map<NavTab, number>();
  private readonly ui: UiLocalState = {
    tab: "home",
    castFilter: "all",
    castSearch: "",
    codexTab: "inventory",
    codexSearch: "",
    presetSearch: "",
    revealedSpoilers: new Set(),
    openSections: new Set(["more_appearance"]),
    decisionTestMessage: null,
    decisionTestOk: null,
    timeskipSpan: "",
    timeskipActivity: "",
  };

  constructor(host: SpindleFrontendHost, root: HTMLElement) {
    this.host = host;
    this.root = root;
    this.ensureStyles();

    this.shellEl = document.createElement("div");
    this.shellEl.className = "wc-shell";
    this.shellEl.setAttribute("style", themeStyleVars("crimson"));

    this.headerEl = document.createElement("div");
    this.headerEl.className = "wc-top";

    this.toastEl = document.createElement("div");
    this.toastEl.className = "wc-toast";
    this.toastEl.hidden = true;

    this.bodyEl = document.createElement("div");
    this.bodyEl.className = "wc-body";

    this.navEl = document.createElement("nav");
    this.navEl.className = "wc-nav";
    this.navEl.setAttribute("aria-label", "Weft Companion navigation");

    this.shellEl.append(this.headerEl, this.toastEl, this.bodyEl, this.navEl);
    this.root.innerHTML = "";
    this.root.appendChild(this.shellEl);

    this.shellEl.addEventListener("click", this.handleClick);
    this.shellEl.addEventListener("change", this.handleChange);
    this.shellEl.addEventListener("input", this.handleInput);
    this.shellEl.addEventListener("toggle", this.handleToggle, true);

    this.render();
  }

  private ensureStyles(): void {
    if (typeof document === "undefined") return;
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = buildV4Styles();
    document.head.appendChild(style);
  }

  update(payload: BackendStatePayload): void {
    this.state = payload;
    this.shellEl.setAttribute("style", themeStyleVars(payload.config.theme));
    this.render();
  }

  setDecisionTest(ok: boolean, message: string): void {
    this.ui.decisionTestOk = ok;
    this.ui.decisionTestMessage = message;
    this.renderBody();
  }

  showToast(level: "ok" | "error" | "info", text: string): void {
    this.toastEl.className = `wc-toast ${level === "ok" ? "ok" : level === "error" ? "error" : ""}`;
    this.toastEl.textContent = text;
    this.toastEl.hidden = false;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toastEl.hidden = true;
    }, 3600);
  }

  exportBackupJson(json: string): void {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(json).then(
        () => this.showToast("ok", "Backup JSON copied to clipboard."),
        () => this.showToast("info", "Backup generated (clipboard blocked)."),
      );
    } else {
      this.showToast("info", "Backup ready in console log.");
      console.log("[Weft Backup]", json);
    }
  }

  destroy(): void {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.shellEl.removeEventListener("click", this.handleClick);
    this.shellEl.removeEventListener("change", this.handleChange);
    this.shellEl.removeEventListener("input", this.handleInput);
    this.shellEl.removeEventListener("toggle", this.handleToggle, true);
    this.shellEl.remove();
  }

  private render(): void {
    this.headerEl.innerHTML = renderHeader(this.state);
    this.navEl.innerHTML = renderNav(this.ui.tab, this.state);
    this.renderBody();
  }

  private renderBody(): void {
    const prevScroll = this.bodyEl.scrollTop;
    const activeEl = document.activeElement as HTMLElement | null;
    const activeBind = activeEl?.dataset?.bind ?? null;
    const selStart = activeEl instanceof HTMLInputElement || activeEl instanceof HTMLTextAreaElement ? activeEl.selectionStart : null;

    if (!this.state) {
      this.bodyEl.innerHTML = `<div class="wc-card wc-empty"><strong>Loading Weft Companion…</strong><div class="wc-subtle">Connecting to Lumiverse backend.</div></div>`;
      return;
    }

    switch (this.ui.tab) {
      case "home":
        this.bodyEl.innerHTML = renderHome(this.state, this.ui);
        break;
      case "cast":
        this.bodyEl.innerHTML = renderCast(this.state, this.ui);
        break;
      case "world":
        this.bodyEl.innerHTML = renderWorld(this.state, this.ui);
        break;
      case "codex":
        this.bodyEl.innerHTML = renderCodex(this.state, this.ui);
        break;
      case "more":
        this.bodyEl.innerHTML = renderMore(this.state, this.ui);
        break;
    }

    this.bodyEl.scrollTop = this.scrollByTab.get(this.ui.tab) ?? prevScroll;
    if (activeBind) {
      const restored = this.bodyEl.querySelector(`[data-bind="${activeBind}"]`) as HTMLInputElement | null;
      if (restored) {
        restored.focus();
        if (selStart !== null && restored.setSelectionRange) {
          try {
            restored.setSelectionRange(selStart, selStart);
          } catch {
            // ignore non-selectable inputs
          }
        }
      }
    }
  }

  private switchTab(tab: NavTab): void {
    if (this.ui.tab === tab) return;
    this.scrollByTab.set(this.ui.tab, this.bodyEl.scrollTop);
    this.ui.tab = tab;
    this.navEl.innerHTML = renderNav(tab, this.state);
    this.renderBody();
  }

  private send(payload: Record<string, unknown>): void {
    this.host.sendToBackend({
      ...payload,
      chatId: this.state?.chatId && this.state.chatId !== "__preview__" ? this.state.chatId : undefined,
    });
  }

  private composeText(text: string, autoSendAllowed: boolean): void {
    const composer = this.host.composer;
    if (!composer) {
      this.showToast("info", "Composer API unavailable — text copied.");
      navigator.clipboard?.writeText(text).catch(() => undefined);
      return;
    }
    const mode = this.state?.config.composerSendMode ?? "insert";
    const current = composer.getState?.().text ?? "";
    if (mode === "preview" || (current.trim().length > 0 && mode === "send")) {
      composer.insertText?.(current.trim() ? `\n${text}` : text, { at: "end" });
      this.showToast("info", "Inserted into composer for review (draft protected).");
      return;
    }
    composer.setText?.(text);
    if (mode === "send" && autoSendAllowed && composer.send) {
      composer.send().catch(() => {
        this.showToast("info", "Ready in composer — tap Send.");
      });
    } else {
      composer.focus?.();
      this.showToast("ok", "Ready in composer.");
    }
  }

  private readonly handleClick = (event: Event): void => {
    const target = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-nav],[data-action]");
    if (!target) return;

    const nav = target.dataset.nav as NavTab | undefined;
    if (nav) {
      this.switchTab(nav);
      return;
    }

    const action = target.dataset.action;
    if (!action || !this.state) return;

    switch (action) {
      case "go_tab":
        this.switchTab((target.dataset.tab as NavTab) ?? "home");
        return;

      case "cast_filter":
        this.ui.castFilter = (target.dataset.filter as CastFilter) ?? "all";
        this.renderBody();
        return;

      case "codex_tab":
        this.ui.codexTab = (target.dataset.sub as CodexSubTab) ?? "inventory";
        this.renderBody();
        return;

      case "toggle_spoiler": {
        const id = target.dataset.id;
        if (!id) return;
        if (this.ui.revealedSpoilers.has(id)) this.ui.revealedSpoilers.delete(id);
        else this.ui.revealedSpoilers.add(id);
        this.renderBody();
        return;
      }

      case "tap_choice": {
        const id = target.dataset.id;
        const choice = this.state.publicView.latestActions.find(a => a.id === id);
        if (!choice) return;
        const isDice = choice.source === "story" && choice.supportsChoiceDice && choice.kind && choice.modifier !== null;
        if (isDice && choice.kind && choice.modifier !== null) {
          this.send({
            type: "register_choice_tap",
            actionId: choice.id,
            text: choice.text,
            kind: choice.kind,
            modifier: choice.modifier,
          });
          this.composeText(`${choice.text} ${formatDiceTag(choice.kind)}`, true);
        } else {
          this.composeText(choice.text, true);
        }
        return;
      }

      case "insert_timeskip": {
        const span = this.ui.timeskipSpan.trim() || "1 hour";
        const act = this.ui.timeskipActivity.trim();
        this.composeText(act ? `[Skip: ${span} | ${act}]` : `[Skip: ${span}]`, false);
        return;
      }

      case "add_character": {
        const nameEl = this.bodyEl.querySelector<HTMLInputElement>("#wc-add-npc-name");
        const roleEl = this.bodyEl.querySelector<HTMLInputElement>("#wc-add-npc-role");
        const name = nameEl?.value.trim() ?? "";
        if (!name) return;
        this.send({ type: "add_character", name, patch: roleEl?.value.trim() ? { roles: [roleEl.value.trim()] } : {} });
        return;
      }

      case "toggle_pin":
        this.send({ type: "edit_character", id: target.dataset.id, patch: { pinned: target.dataset.pinned !== "1" } });
        return;

      case "toggle_char_lock": {
        const field = target.dataset.field;
        if (!field) return;
        this.send({ type: "edit_character", id: target.dataset.id, patch: { locks: { [field]: target.dataset.locked !== "1" } } });
        return;
      }

      case "nudge_meter": {
        const id = target.dataset.id;
        const meter = target.dataset.meter as "bond" | "spark" | "heat" | undefined;
        const delta = Number(target.dataset.delta ?? "0");
        const npc = this.state.rawCast.characters.find(c => c.id === id);
        if (!npc || !meter) return;
        const next = Math.max(0, Math.min(100, (npc.meters[meter]?.value ?? 0) + delta));
        this.send({ type: "edit_character", id, patch: { meters: { [meter]: next } } });
        return;
      }

      case "add_thread": {
        const input = this.bodyEl.querySelector<HTMLInputElement>("#wc-add-thread-text");
        const text = input?.value.trim() ?? "";
        if (!text) return;
        this.send({ type: "add_thread", text });
        return;
      }

      case "set_thread_status":
        this.send({ type: "set_thread_status", id: target.dataset.id, status: target.dataset.status });
        return;

      case "add_timer": {
        const label = this.bodyEl.querySelector<HTMLInputElement>("#wc-add-timer-label")?.value.trim() ?? "";
        const rawTurns = this.bodyEl.querySelector<HTMLInputElement>("#wc-add-timer-turns")?.value.trim() ?? "";
        if (!label) return;
        const remainingTurns = rawTurns !== "" && Number.isFinite(Number(rawTurns)) ? Number(rawTurns) : null;
        this.send({ type: "add_timer", label, remainingTurns });
        return;
      }

      case "set_timer_status":
        this.send({ type: "set_timer_status", id: target.dataset.id, status: target.dataset.status });
        return;

      case "dismiss_flag":
        this.send({ type: "dismiss_flag", id: target.dataset.id });
        return;

      case "set_theme": {
        const theme = target.dataset.theme as CompanionTheme;
        this.send({ type: "update_config", config: { ...this.state.config, theme } });
        return;
      }

      case "set_home_preset": {
        const preset = (target.dataset.preset as HomePreset) ?? "adaptive";
        this.send({
          type: "update_config",
          config: { ...this.state.config, homeLayout: { ...HOME_LAYOUT_PRESETS[preset] } },
        });
        return;
      }

      case "toggle_surprise_source": {
        const key = target.dataset.key as keyof typeof this.state.config.surpriseSources;
        if (!key) return;
        this.send({
          type: "update_config",
          config: {
            ...this.state.config,
            surpriseSources: {
              ...this.state.config.surpriseSources,
              [key]: !this.state.config.surpriseSources[key],
            },
          },
        });
        return;
      }

      case "toggle_module": {
        const id = target.dataset.id;
        const modules = this.state.modules.map(m => (m.id === id ? { ...m, enabled: !m.enabled } : m));
        this.send({ type: "save_modules", modules });
        return;
      }

      case "set_preset_var":
        this.send({
          type: "set_preset_vars",
          changes: [{ blockId: target.dataset.block, name: target.dataset.name, value: Number(target.dataset.value) }],
        });
        return;

      case "merge_conflicts":
        this.send({ type: "merge_conflicts" });
        return;

      case "restore_backup":
        this.send({ type: "restore_backup", backupId: target.dataset.id });
        return;

      case "test_decision":
        this.ui.decisionTestMessage = "Testing…";
        this.ui.decisionTestOk = null;
        this.renderBody();
        this.send({ type: "test_decision" });
        return;

      case "recover_chat":
        this.send({ type: "recover_chat", mode: target.dataset.mode ?? "full" });
        return;

      case "migrate_v3":
        this.send({ type: "migrate_v3" });
        return;

      case "export_backup":
        this.send({ type: "export_backup" });
        return;

      case "copy_diagnostics": {
        const report = [
          `Weft Companion v${this.state.version}`,
          `Turn: ${this.state.publicView.turn}`,
          `Preset: ${this.state.preset.isWeft ? (this.state.preset.hasNpcLives ? "Weft v1.4.1" : "Weft") : this.state.preset.presetId ? "non-weft" : "none"}`,
          `Decisions API: ${this.state.capabilities.decisions ? "present" : "missing"}`,
          `Profile: ${this.state.config.decisionProfile}`,
          `Events: ${this.state.diagnostics.recent.slice(-12).map(e => `${e.area}:${e.state}:${e.code}`).join(", ")}`,
        ].join("\n");
        navigator.clipboard?.writeText(report).then(
          () => this.showToast("ok", "Privacy-safe diagnostic report copied."),
          () => this.showToast("info", "Diagnostics printed to console."),
        );
        return;
      }
    }
  };

  private readonly handleChange = (event: Event): void => {
    const el = event.target as HTMLElement | null;
    if (!el || !this.state) return;
    const action = el.dataset.action;
    if (!action) return;

    if (action === "set_world_arc" && el instanceof HTMLSelectElement) {
      this.send({ type: "edit_world", patch: { arc: el.value, locks: { arc: true } } });
    } else if (action === "set_world_phase" && el instanceof HTMLSelectElement) {
      this.send({ type: "edit_world", patch: { phase: el.value, locks: { phase: true } } });
    } else if (action === "set_composer_mode" && el instanceof HTMLSelectElement) {
      this.send({ type: "update_config", config: { ...this.state.config, composerSendMode: el.value } });
    } else if (action === "set_decision_profile" && el instanceof HTMLSelectElement) {
      this.send({ type: "update_config", config: { ...this.state.config, decisionProfile: el.value } });
    } else if (action === "set_ownership" && el instanceof HTMLSelectElement) {
      const key = el.dataset.key;
      if (!key) return;
      this.send({
        type: "update_config",
        config: { ...this.state.config, ownership: { ...this.state.config.ownership, [key]: el.value } },
      });
    } else if (action === "set_preset_var_select" && el instanceof HTMLSelectElement) {
      this.send({ type: "set_preset_vars", changes: [{ blockId: el.dataset.block, name: el.dataset.name, value: el.value }] });
    } else if (action === "set_preset_var_number" && el instanceof HTMLInputElement) {
      const num = Number(el.value);
      if (Number.isFinite(num)) {
        this.send({ type: "set_preset_vars", changes: [{ blockId: el.dataset.block, name: el.dataset.name, value: num }] });
      }
    } else if (action === "set_preset_var_text" && (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) {
      this.send({ type: "set_preset_vars", changes: [{ blockId: el.dataset.block, name: el.dataset.name, value: el.value }] });
    }
  };

  private readonly handleInput = (event: Event): void => {
    const el = event.target as HTMLInputElement | null;
    const bind = el?.dataset?.bind;
    if (!bind || !el) return;
    if (bind === "castSearch") {
      this.ui.castSearch = el.value;
      this.renderBody();
    } else if (bind === "codexSearch") {
      this.ui.codexSearch = el.value;
      this.renderBody();
    } else if (bind === "presetSearch") {
      this.ui.presetSearch = el.value;
      this.renderBody();
    } else if (bind === "timeskipSpan") {
      this.ui.timeskipSpan = el.value;
    } else if (bind === "timeskipActivity") {
      this.ui.timeskipActivity = el.value;
    }
  };

  private readonly handleToggle = (event: Event): void => {
    const details = event.target as HTMLDetailsElement | null;
    const key = details?.dataset?.section;
    if (!details || !key) return;
    if (details.open) this.ui.openSections.add(key);
    else this.ui.openSections.delete(key);
  };
}
