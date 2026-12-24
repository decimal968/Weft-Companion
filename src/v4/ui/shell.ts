/**
 * Weft Companion v4.7 — Loom shell
 *
 * Key mobile fixes:
 * - Dynamically measures drawer top offset against visualViewport / innerHeight
 *   so the panel fills flush to the bottom of the screen on every phone/desktop.
 * - Surgical partial DOM updates for search inputs (Cast / Codex / Preset vars)
 *   so mobile keyboards never close and cursor/scroll position never jumps.
 * - Zero heavy reflows, zero listener leaks, full cleanup on destroy().
 */

import { buildClothSvg } from "./extras";
import type { BackendStatePayload } from "../backendApp";
import type { CompanionTheme, FloatingTabId, HomeCardId, HomePreset } from "../runtime/config";
import { FLOATING_TAB_IDS, HOME_LAYOUT_PRESETS } from "../runtime/config";
import type { SpindleFrontendHost } from "../runtime/hostTypes";
import { formatDiceTag } from "../director/dice";
import type { DirectorPromptPreview } from "../director/interceptor";
import { buildFontFaces } from "./fonts";
import { buildV4Styles } from "./styles";
import { themeStyleVars } from "./themes";
import {
  headerIsQuiet,
  renderCast,
  renderCastList,
  renderCodex,
  renderCodexList,
  renderHeader,
  renderHome,
  renderMore,
  renderNav,
  renderPresetVarList,
  renderWorld,
  renderWorldBookList,
  type CastFilter,
  type CodexSubTab,
  type HomeView,
  type NavTab,
  renderThreads,
  type SettingsSubTab,
  type UiLocalState,
  type WorldView,
} from "./views";

const STYLE_ID = "weft-companion-v4-styles";

/** Inputs the person composes in; a background state update must not wipe them. */
const DRAFT_INPUT_IDS = [
  "wc-secret-text", "wc-promise-text", "wc-promise-who", "wc-page-who", "wc-fork-a", "wc-fork-b",
  "wc-director-note-input",
  "wc-director-when-input",
  "wc-director-ttl-input",
  "wc-bookmark-label",
  "wc-add-thread-text",
  "wc-add-timer-label",
  "wc-add-timer-turns",
  "wc-add-npc-name",
  "wc-add-npc-role",
  "wc-import-backup-json",
] as const;

export class WeftJournalShell {
  private readonly host: SpindleFrontendHost;
  private mountRoot: HTMLElement;
  private mode: "drawer" | "floating" = "drawer";
  private readonly shellEl: HTMLDivElement;
  private readonly headerEl: HTMLDivElement;
  private readonly toastEl: HTMLDivElement;
  private readonly bodyEl: HTMLDivElement;
  private readonly navEl: HTMLElement;
  private state: BackendStatePayload | null = null;
  private toastTimer: ReturnType<typeof setTimeout> | null = null;
  private deleteResetTimer: ReturnType<typeof setTimeout> | null = null;
  private resetConfirmTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly busyTimers = new Map<string, ReturnType<typeof setTimeout>>();
  private measureRaf: number | null = null;
  private searchRaf: number | null = null;
  private readonly scrollByTab = new Map<NavTab, number>();
  private resizeObserver: ResizeObserver | null = null;
  private settleTimers: ReturnType<typeof setTimeout>[] = [];
  private readonly ui: UiLocalState = {
    tab: "home",
    castFilter: "all",
    castSearch: "",
    codexTab: "inventory",
    codexSearch: "",
    settingsTab: "ai",
    presetSearch: "",
    worldBookSearch: "",
    revealedSpoilers: new Set(),
    openSections: new Set(["guide_setup"]),
    decisionTestMessage: null,
    decisionTestOk: null,
    promptPreview: null,
    samplePreviewText: null,
    samplePreviewError: null,
    showProvisional: false,
    timeskipSpan: "",
    timeskipActivity: "",
    pendingDeleteId: null,
    dismissedResolvedIds: new Set(),
    dismissedDuplicateIds: new Set(),
    confirmResetSettings: false,
    resetKeepConnection: true,
    busyActions: new Set(),
  };

  constructor(host: SpindleFrontendHost, root: HTMLElement) {
    this.host = host;
    this.mountRoot = root;
    this.ensureStyles();

    this.shellEl = document.createElement("div");
    this.shellEl.className = "wc-shell";
    this.shellEl.setAttribute("style", themeStyleVars("nocturne"));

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
    this.mountRoot.style.display = "flex";
    this.mountRoot.style.flexDirection = "column";
    this.mountRoot.style.width = "100%";
    this.mountRoot.style.height = "100%";
    this.mountRoot.style.minHeight = "0";
    this.mountRoot.style.padding = "0";
    this.mountRoot.style.margin = "0";
    this.mountRoot.innerHTML = "";
    this.mountRoot.appendChild(this.shellEl);

    this.shellEl.addEventListener("click", this.handleClick);
    this.shellEl.addEventListener("change", this.handleChange);
    this.shellEl.addEventListener("input", this.handleInput);
    this.shellEl.addEventListener("toggle", this.handleToggle, true);

    if (typeof window !== "undefined") {
      window.addEventListener("resize", this.scheduleMeasure, { passive: true });
      window.visualViewport?.addEventListener("resize", this.scheduleMeasure, { passive: true });
      window.visualViewport?.addEventListener("scroll", this.scheduleMeasure, { passive: true });
      if (typeof ResizeObserver !== "undefined") {
        this.resizeObserver = new ResizeObserver(() => this.scheduleMeasure());
        this.resizeObserver.observe(this.mountRoot);
        if (this.mountRoot.parentElement) this.resizeObserver.observe(this.mountRoot.parentElement);
      }
      for (const delay of [80, 280, 600]) {
        this.settleTimers.push(setTimeout(() => this.scheduleMeasure(), delay));
      }
    }

    this.render();
    this.scheduleMeasure();
  }

  private ensureStyles(): void {
    if (typeof document === "undefined") return;
    const existing = document.getElementById(STYLE_ID);
    if (existing) {
      existing.textContent = `${buildFontFaces()}\n${buildV4Styles()}`;
      return;
    }
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `${buildFontFaces()}\n${buildV4Styles()}`;
    document.head.appendChild(style);
  }

  private readUiScale(): number {
    if (typeof window === "undefined") return 1;
    const raw = window.getComputedStyle(document.documentElement).getPropertyValue("--lumiverse-ui-scale");
    const parsed = Number.parseFloat(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
  }

  /**
   * Measures exact layout-space height inside Lumiverse's zoomed body so the
   * panel fills flush to the bottom of .panelContent at every UI scale (50–150%).
   */
  public dockInto(target: HTMLElement, mode: "drawer" | "floating"): void {
    this.mode = mode;
    this.mountRoot = target;
    this.shellEl.classList.toggle("wc-floating-mode", mode === "floating");
    this.navEl.innerHTML = renderNav(this.ui.tab, this.state, mode);
    target.appendChild(this.shellEl);
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver.observe(target);
      if (target.parentElement) this.resizeObserver.observe(target.parentElement);
    }
    this.scheduleMeasure();
  }

  public resetScroll(): void {
    this.scrollByTab.delete(this.ui.tab);
    this.bodyEl.scrollTop = 0;
  }

  private getActiveElement(): Element | null {
    const root = this.shellEl.getRootNode?.();
    if (root && "activeElement" in root) {
      const shadowActive = (root as ShadowRoot | Document).activeElement;
      if (shadowActive) return shadowActive;
    }
    return typeof document !== "undefined" ? document.activeElement : null;
  }

  public readonly scheduleMeasure = (): void => {
    if (typeof window === "undefined") return;
    if (this.measureRaf !== null) return;
    this.measureRaf = window.requestAnimationFrame(() => {
      this.measureRaf = null;
      if (this.mode === "floating") {
        const containerH = Math.floor(this.mountRoot.clientHeight || 0);
        if (containerH >= 200) {
          this.shellEl.style.setProperty("--wc-shell-h", `${containerH}px`);
        }
        return;
      }
      const rect = this.shellEl.getBoundingClientRect();
      if (rect.top < 0 && rect.height === 0) return;
      const uiScale = this.readUiScale();
      const activeTag = this.getActiveElement()?.tagName ?? "";
      const isEditing = activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT";
      const ih = window.innerHeight || 0;
      const vvh = window.visualViewport?.height ?? ih;
      const vpTop = isEditing ? (window.visualViewport?.offsetTop ?? 0) : 0;
      // Non-editing Android WebViews can briefly under-report visualViewport.height
      const vpHeight = isEditing ? vvh : Math.max(ih, vvh);
      // getBoundingClientRect() and viewport heights are rendered px; divide by UI scale for layout px.
      const vpLayoutH = Math.max(320, Math.floor((vpTop + vpHeight - Math.max(0, rect.top)) / uiScale));

      let available = vpLayoutH;
      const parent = this.mountRoot.parentElement;
      let padTop = 0;
      let padBot = 0;
      let pOv = "?";
      if (parent) {
        const parentStyle = window.getComputedStyle(parent);
        pOv = parentStyle.overflowY;
        padTop = Number.parseFloat(parentStyle.paddingTop) || 0;
        padBot = Number.parseFloat(parentStyle.paddingBottom) || 0;
        const innerParentH = Math.floor(parent.clientHeight - padTop - padBot);
        const constrainsHeight = pOv === "auto" || pOv === "scroll" || pOv === "hidden" || pOv === "clip";
        if (constrainsHeight && innerParentH >= 320) {
          // clientHeight and computed padding are already layout px (immune to CSS zoom differences).
          available = isEditing ? Math.min(innerParentH, vpLayoutH) : innerParentH;
        }
      }

      this.shellEl.style.setProperty("--wc-shell-h", `${available}px`);
      const diagEl = this.bodyEl.querySelector<HTMLElement>("[data-layout-diag]");
      if (diagEl) {
        diagEl.textContent = `Layout: shell=${Math.round(this.shellEl.getBoundingClientRect().height)} lay=${available} top=${Math.round(rect.top)} ih=${ih} vv=${Math.round(vvh)} ph=${parent?.clientHeight ?? 0} pad=${Math.round(padTop)}/${Math.round(padBot)} s=${uiScale.toFixed(2)} pov=${pOv}`;
      }
    });
  };

  private markBusy(actionKey: string): boolean {
    if (this.ui.busyActions.has(actionKey)) return false;
    this.ui.busyActions.add(actionKey);
    const prev = this.busyTimers.get(actionKey);
    if (prev) clearTimeout(prev);
    this.busyTimers.set(
      actionKey,
      setTimeout(() => {
        this.busyTimers.delete(actionKey);
        if (this.ui.busyActions.delete(actionKey)) {
          this.renderBody();
        }
      }, 10_000),
    );
    this.renderBody();
    return true;
  }

  private clearAllBusy(): void {
    if (this.busyTimers.size === 0 && this.ui.busyActions.size === 0) return;
    for (const timer of this.busyTimers.values()) clearTimeout(timer);
    this.busyTimers.clear();
    this.ui.busyActions.clear();
  }

  private pickedTheme: { theme: CompanionTheme; until: number } | null = null;

  update(incoming: BackendStatePayload): void {
    // Late replies to earlier taps must not flip the theme back
    const picked = this.pickedTheme && Date.now() < this.pickedTheme.until ? this.pickedTheme.theme : null;
    const payload = picked ? { ...incoming, config: { ...incoming.config, theme: picked } } : incoming;
    this.state = payload;
    this.clearAllBusy();
    const themeStyle = themeStyleVars(payload.config.theme);
    const currentH = this.shellEl.style.getPropertyValue("--wc-shell-h");
    this.shellEl.setAttribute("style", themeStyle);
    if (currentH) this.shellEl.style.setProperty("--wc-shell-h", currentH);
    this.render();
    this.scheduleMeasure();
  }

  setDecisionTest(ok: boolean, message: string): void {
    this.ui.busyActions.delete("test_decision");
    const timer = this.busyTimers.get("test_decision");
    if (timer) {
      clearTimeout(timer);
      this.busyTimers.delete("test_decision");
    }
    this.ui.decisionTestOk = ok;
    this.ui.decisionTestMessage = message;
    this.renderBody();
  }

  setPromptPreview(preview: DirectorPromptPreview): void {
    this.ui.busyActions.delete("preview_prompt");
    const timer = this.busyTimers.get("preview_prompt");
    if (timer) {
      clearTimeout(timer);
      this.busyTimers.delete("preview_prompt");
    }
    this.ui.promptPreview = preview;
    this.ui.openSections.add("more_prompt_delivery");
    this.renderBody();
  }

  setSamplePreview(ok: boolean, text: string, error: string | null): void {
    this.ui.busyActions.delete("generate_sample_preview");
    const timer = this.busyTimers.get("generate_sample_preview");
    if (timer) {
      clearTimeout(timer);
      this.busyTimers.delete("generate_sample_preview");
    }
    this.ui.samplePreviewText = ok ? text : null;
    this.ui.samplePreviewError = ok ? null : (error ?? "Could not generate sample.");
    this.renderBody();
  }

  showToast(level: "ok" | "error" | "info", text: string): void {
    if (this.ui.busyActions.size > 0) {
      this.clearAllBusy();
      this.renderBody();
    }
    this.toastEl.className = `wc-toast ${level === "ok" ? "ok" : level === "error" ? "error" : ""}`;
    this.toastEl.textContent = text;
    this.toastEl.hidden = false;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toastEl.hidden = true;
    }, 3400);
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
    if (this.deleteResetTimer) clearTimeout(this.deleteResetTimer);
    if (this.resetConfirmTimer) clearTimeout(this.resetConfirmTimer);
    for (const timer of this.busyTimers.values()) clearTimeout(timer);
    this.busyTimers.clear();
    for (const timer of this.settleTimers) clearTimeout(timer);
    this.settleTimers = [];
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    if (this.measureRaf !== null && typeof window !== "undefined") {
      window.cancelAnimationFrame(this.measureRaf);
    }
    if (this.searchRaf !== null && typeof window !== "undefined") {
      window.cancelAnimationFrame(this.searchRaf);
    }
    if (typeof window !== "undefined") {
      window.removeEventListener("resize", this.scheduleMeasure);
      window.visualViewport?.removeEventListener("resize", this.scheduleMeasure);
      window.visualViewport?.removeEventListener("scroll", this.scheduleMeasure);
    }
    this.shellEl.removeEventListener("click", this.handleClick);
    this.shellEl.removeEventListener("change", this.handleChange);
    this.shellEl.removeEventListener("input", this.handleInput);
    this.shellEl.removeEventListener("toggle", this.handleToggle, true);
    this.shellEl.remove();
  }

  private render(): void {
    this.headerEl.className = `wc-top${headerIsQuiet(this.state) ? " quiet" : ""}`;
    this.headerEl.innerHTML = renderHeader(this.state);
    this.navEl.innerHTML = renderNav(this.ui.tab, this.state, this.mode);
    this.renderBody();
  }

  private redrawInPlace(): void {
    const top = this.bodyEl.scrollTop;
    this.renderBody();
    this.bodyEl.scrollTop = top;
    const short = top - this.bodyEl.scrollTop;
    if (short <= 0) return;
    const spacer = document.createElement("div");
    spacer.style.height = `${short}px`;
    this.bodyEl.appendChild(spacer);
    this.bodyEl.scrollTop = top;
  }

  private renderBody(): void {
    const prevScroll = this.bodyEl.scrollTop;
    const activeEl = this.getActiveElement() as HTMLElement | null;
    const activeBind = activeEl?.dataset?.bind ?? null;
    const selStart =
      activeEl instanceof HTMLInputElement || activeEl instanceof HTMLTextAreaElement
        ? activeEl.selectionStart
        : null;
    const activeId = activeEl?.id ?? "";
    const drafts = DRAFT_INPUT_IDS.map((id): readonly [string, string] => {
      const el = this.bodyEl.querySelector<HTMLInputElement>(`#${id}`);
      return [id, el?.value ?? ""] as const;
    })
      .concat(
        Array.from(this.bodyEl.querySelectorAll?.<HTMLInputElement>("input[data-draft], textarea[data-draft]") ?? [], el => [el.id, el.value] as const),
      )
      .filter(([, value]) => value !== "");

    if (!this.state) {
      this.bodyEl.innerHTML = `<div class="wc-tile wc-empty"><div class="wc-story">Threading the loom…</div><div class="wc-mute">Connecting to the Lumiverse backend.</div></div>`;
      return;
    }

    switch (this.ui.tab) {
      case "home":
        this.bodyEl.innerHTML = renderHome(this.state, this.ui);
        break;
      case "cast":
        this.bodyEl.innerHTML = renderCast(this.state, this.ui);
        break;
      case "threads":
        this.bodyEl.innerHTML = renderThreads(this.state, this.ui);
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

    for (const [id, value] of drafts) {
      const el = this.bodyEl.querySelector<HTMLInputElement>(`#${id}`);
      if (el) el.value = value;
    }
    this.bodyEl.scrollTop = this.scrollByTab.get(this.ui.tab) ?? prevScroll;
    this.scrollByTab.delete(this.ui.tab);
    if (!activeBind && activeId) {
      this.bodyEl.querySelector<HTMLElement>(`#${CSS.escape(activeId)}`)?.focus();
    }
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

  private updateListOnly(kind: "cast" | "codex" | "preset" | "worldBook"): void {
    if (!this.state) return;
    const container = this.bodyEl.querySelector<HTMLElement>(`[data-list="${kind}"]`);
    if (!container) return;
    if (kind === "cast") {
      container.innerHTML = renderCastList(this.state, this.ui);
    } else if (kind === "codex") {
      container.innerHTML = renderCodexList(this.state, this.ui);
    } else if (kind === "worldBook") {
      container.innerHTML = renderWorldBookList(this.state, this.ui);
    } else {
      container.innerHTML = renderPresetVarList(this.state, this.ui);
    }
  }

  private switchTab(tab: NavTab): void {
    if (this.ui.tab === tab) return;
    this.scrollByTab.set(this.ui.tab, this.bodyEl.scrollTop);
    this.ui.tab = tab;
    this.bodyEl.scrollTop = 0;
    this.navEl.innerHTML = renderNav(tab, this.state, this.mode);
    this.renderBody();
    this.scheduleMeasure();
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

      case "go_section": {
        const tab = (target.dataset.tab as NavTab) ?? "more";
        const sec = target.dataset.section;
        if (tab === "more" && sec) {
          if (sec === "more_bridge") this.ui.settingsTab = "preset";
          else if (sec === "more_appearance") this.ui.settingsTab = "look";
          else if (sec === "more_guide" || sec.startsWith("guide_")) this.ui.settingsTab = "guide";
          else if (sec === "more_maintenance" || sec === "more_ownership" || sec === "more_modules") {
            this.ui.settingsTab = "system";
          } else {
            this.ui.settingsTab = "ai";
            if (sec === "more_world_books" || sec === "more_cortex" || sec === "more_recall_log") {
              this.ui.openSections.add("more_memory");
            } else if (sec === "more_prompt_delivery" || sec === "more_dec_log") {
              this.ui.openSections.add("more_advanced");
            }
          }
        }
        if (sec) this.ui.openSections.add(sec);
        this.switchTab(tab);
        if (sec) {
          this.bodyEl.querySelector<HTMLElement>(`[data-section="${sec}"]`)?.scrollIntoView({ block: "start" });
        }
        return;
      }

      case "settings_tab":
        this.ui.settingsTab = (target.dataset.sub as SettingsSubTab) ?? "ai";
        this.bodyEl.scrollTop = 0;
        this.renderBody();
        return;

      case "set_decision_profile_btn":
        if (!target.dataset.value) return;
        this.send({ type: "update_config", config: { ...this.state.config, decisionProfile: target.dataset.value } });
        return;

      case "set_recall_mode_btn":
        if (!target.dataset.value) return;
        this.send({ type: "update_config", config: { ...this.state.config, memoryRecallMode: target.dataset.value } });
        return;

      case "set_prompt_delivery_mode": {
        const mode = target.dataset.value === "macros" ? "macros" : "injection";
        this.send({
          type: "update_config",
          config: {
            ...this.state.config,
            promptDelivery: { ...this.state.config.promptDelivery, delivery: mode },
          },
        });
        return;
      }

      case "set_prompt_role": {
        const role = target.dataset.value === "user" || target.dataset.value === "assistant" ? target.dataset.value : "system";
        this.send({
          type: "update_config",
          config: {
            ...this.state.config,
            promptDelivery: {
              ...this.state.config.promptDelivery,
              placement: { ...this.state.config.promptDelivery.placement, role },
            },
          },
        });
        return;
      }

      case "set_touch_scroll_mode": {
        const val = target.dataset.value;
        const mode = val === "native" || val === "guarded" ? val : "auto";
        this.send({
          type: "update_config",
          config: { ...this.state.config, touchScrollMode: mode },
        });
        return;
      }

      case "dismiss_resolved_suggestion": {
        const id = target.dataset.id;
        if (!id) return;
        if (!this.ui.dismissedResolvedIds) this.ui.dismissedResolvedIds = new Set();
        this.ui.dismissedResolvedIds.add(id);
        this.renderBody();
        return;
      }

      case "dismiss_duplicate_hint": {
        const id = target.dataset.id;
        if (!id) return;
        if (!this.ui.dismissedDuplicateIds) this.ui.dismissedDuplicateIds = new Set();
        this.ui.dismissedDuplicateIds.add(id);
        this.renderBody();
        return;
      }

      case "merge_duplicate_hint": {
        const sourceId = target.dataset.source;
        const targetId = target.dataset.target;
        if (!sourceId || !targetId) return;
        this.send({ type: "merge_character", sourceId, targetId });
        return;
      }

      case "save_bookmark": {
        const input = this.bodyEl.querySelector<HTMLInputElement>("#wc-bookmark-label");
        const label = input?.value.trim() ?? "";
        this.send({ type: "save_bookmark", label });
        if (input) input.value = "";
        return;
      }

      case "refresh_world_books":
        if (!this.markBusy("refresh_world_books")) return;
        this.send({ type: "refresh_world_books" });
        return;

      case "set_world_book_mode": {
        const mode = target.dataset.value === "manual" ? "manual" : "auto";
        this.send({ type: "set_world_book_mode", mode });
        return;
      }

      case "remove_world_book": {
        const bookId = target.dataset.id;
        if (!bookId) return;
        this.send({ type: "toggle_world_book", bookId });
        return;
      }

      case "toggle_world_book_opt": {
        const key = target.dataset.key;
        if (key !== "feedPreTurn" && key !== "feedPostTurn" && key !== "dedupeRecall") return;
        const cur = this.state.config.worldBookContext;
        this.send({
          type: "update_config",
          config: {
            ...this.state.config,
            worldBookContext: { ...cur, [key]: !cur[key] },
          },
        });
        return;
      }

      case "copy_director_macro": {
        const macro = "{{weft_director}}";
        if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
          void navigator.clipboard.writeText(macro).then(
            () => this.showToast("ok", `Copied ${macro}`),
            () => this.showToast("info", `Macro: ${macro}`),
          );
        } else {
          this.showToast("info", `Macro: ${macro}`);
        }
        return;
      }

      case "preview_prompt":
        if (!this.markBusy("preview_prompt")) return;
        this.send({ type: "preview_prompt", chatId: this.state.chatId });
        return;

      case "repair_turn":
        if (!this.markBusy("repair_turn")) return;
        this.send({ type: "repair_turn", chatId: this.state.chatId });
        return;

      case "catchup_threads":
        if (!this.markBusy("catchup_threads")) return;
        this.send({ type: "catchup_threads", chatId: this.state.chatId });
        return;

      case "tidy_memory": {
        const scope = target.dataset.scope === "seeds" ? "seeds" : "lore";
        if (!this.markBusy("tidy_memory")) return;
        this.send({ type: "tidy_memory", chatId: this.state.chatId, scope });
        return;
      }

      case "generate_sample_preview":
        if (!this.markBusy("generate_sample_preview")) return;
        this.ui.samplePreviewError = null;
        this.send({ type: "generate_sample_preview", chatId: this.state.chatId });
        return;

      case "toggle_show_provisional":
        this.ui.showProvisional = !this.ui.showProvisional;
        this.renderBody();
        return;

      case "move_float_tab": {
        const tabId = target.dataset.tab as FloatingTabId | undefined;
        const dir = Number(target.dataset.dir);
        if (!tabId || (dir !== -1 && dir !== 1)) return;
        const cur = [...(this.state.config.floatingTabs ?? FLOATING_TAB_IDS)];
        const idx = cur.indexOf(tabId);
        const swap = idx + dir;
        if (idx < 0 || swap < 0 || swap >= cur.length) return;
        [cur[idx], cur[swap]] = [cur[swap], cur[idx]];
        this.send({ type: "update_config", config: { ...this.state.config, floatingTabs: cur } });
        return;
      }

      case "set_composer_mode_btn":
        if (!target.dataset.value) return;
        this.send({ type: "update_config", config: { ...this.state.config, composerSendMode: target.dataset.value } });
        return;

      case "refresh_state":
        this.showToast("info", "Syncing preset & state…");
        this.send({ type: "get_state" });
        return;

      case "cast_filter":
        this.ui.castFilter = (target.dataset.filter as CastFilter) ?? "all";
        this.renderBody();
        return;

      case "home_view":
        this.ui.homeView = target.dataset.sub as HomeView;
        this.redrawInPlace();
        return;

      case "board_view":
        this.ui.boardView = target.dataset.sub;
        this.redrawInPlace();
        return;

      case "world_view":
        this.ui.worldView = target.dataset.sub as WorldView;
        this.redrawInPlace();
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
        this.updateListOnly(id.startsWith("wb_codex_") ? "codex" : "cast");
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

      case "preset_timeskip": {
        const span = target.dataset.span ?? "1 hour";
        this.ui.timeskipSpan = span;
        const input = this.bodyEl.querySelector<HTMLInputElement>('[data-bind="timeskipSpan"]');
        if (input) input.value = span;
        return;
      }

      case "insert_timeskip": {
        const span = this.ui.timeskipSpan.trim() || "1 hour";
        const act = this.ui.timeskipActivity.trim();
        this.composeText(act ? `[Skip: ${span} | ${act}]` : `[Skip: ${span}]`, false);
        return;
      }

      case "set_world_arc_btn":
        this.send({ type: "edit_world", patch: { arc: target.dataset.arc, locks: { arc: false } } });
        return;

      case "set_world_phase_btn":
        this.send({ type: "edit_world", patch: { phase: target.dataset.phase, locks: { phase: false } } });
        return;

      case "unlock_world_lock": {
        const key = target.dataset.key;
        if (key !== "arc" && key !== "phase") return;
        this.send({ type: "edit_world", patch: { locks: { [key]: false } } });
        this.showToast("ok", `${key === "arc" ? "Arc" : "Scene phase"} unlocked — will sync from next reply.`);
        return;
      }

      case "save_world_scene": {
        const clockEl = this.bodyEl.querySelector<HTMLInputElement>("#wc-edit-clock");
        const placeEl = this.bodyEl.querySelector<HTMLInputElement>("#wc-edit-place");
        const weatherEl = this.bodyEl.querySelector<HTMLInputElement>("#wc-edit-weather");
        const clock = clockEl?.value.trim() ?? "";
        const place = placeEl?.value.trim() ?? "";
        const weather = weatherEl?.value.trim() ?? "";
        const patch: Record<string, unknown> = {};
        const locks: Record<string, boolean> = {};
        if (clock) {
          patch.clock = clock;
          locks.clock = true;
        }
        if (place) {
          patch.place = place;
          locks.place = true;
        }
        patch.weather = weather;
        locks.weather = Boolean(weather);
        patch.locks = locks;
        this.send({ type: "edit_world", patch });
        return;
      }

      case "add_character": {
        const nameEl = this.bodyEl.querySelector<HTMLInputElement>("#wc-add-npc-name");
        const roleEl = this.bodyEl.querySelector<HTMLInputElement>("#wc-add-npc-role");
        const name = nameEl?.value.trim() ?? "";
        if (!name) return;
        this.send({ type: "add_character", name, patch: roleEl?.value.trim() ? { roles: [roleEl.value.trim()] } : {} });
        if (nameEl) nameEl.value = "";
        if (roleEl) roleEl.value = "";
        return;
      }

      case "toggle_char_presence": {
        const current = target.dataset.presence;
        const next = current === "present" ? "offscreen" : "present";
        this.send({ type: "edit_character", id: target.dataset.id, patch: { presence: next, locks: { presence: false } } });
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

      case "merge_character": {
        const sourceId = target.dataset.id;
        if (!sourceId) return;
        const select = this.bodyEl.querySelector<HTMLSelectElement>(`#wc-merge-target-${sourceId}`);
        const targetId = select?.value ?? "";
        if (!targetId) {
          this.showToast("info", "Pick a character to merge into first.");
          return;
        }
        this.send({ type: "merge_character", sourceId, targetId });
        return;
      }

      case "delete_character": {
        const id = target.dataset.id;
        if (!id) return;
        if (this.ui.pendingDeleteId !== id) {
          this.ui.pendingDeleteId = id;
          if (this.deleteResetTimer) clearTimeout(this.deleteResetTimer);
          this.deleteResetTimer = setTimeout(() => {
            if (this.ui.pendingDeleteId === id) {
              this.ui.pendingDeleteId = null;
              this.updateListOnly("cast");
            }
          }, 4000);
          this.updateListOnly("cast");
          return;
        }
        this.ui.pendingDeleteId = null;
        if (this.deleteResetTimer) {
          clearTimeout(this.deleteResetTimer);
          this.deleteResetTimer = null;
        }
        this.send({ type: "delete_character", id });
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
        if (input) input.value = "";
        return;
      }

      case "set_thread_status":
        this.send({ type: "set_thread_status", id: target.dataset.id, status: target.dataset.status });
        return;

      case "add_timer": {
        const labelEl = this.bodyEl.querySelector<HTMLInputElement>("#wc-add-timer-label");
        const turnsEl = this.bodyEl.querySelector<HTMLInputElement>("#wc-add-timer-turns");
        const label = labelEl?.value.trim() ?? "";
        const rawTurns = turnsEl?.value.trim() ?? "";
        if (!label) return;
        const remainingTurns = rawTurns !== "" && Number.isFinite(Number(rawTurns)) ? Number(rawTurns) : null;
        this.send({ type: "add_timer", label, remainingTurns });
        if (labelEl) labelEl.value = "";
        if (turnsEl) turnsEl.value = "";
        return;
      }

      case "set_timer_status":
        this.send({ type: "set_timer_status", id: target.dataset.id, status: target.dataset.status });
        return;

      case "dismiss_flag":
        this.send({ type: "dismiss_flag", id: target.dataset.id, ids: target.dataset.ids?.split(",") });
        return;

      case "dismiss_last_error":
        this.send({ type: "dismiss_last_error", chatId: this.state.chatId });
        return;

      case "queue_audit_fix":
        if (!target.dataset.id) return;
        this.send({ type: "queue_audit_fix", flagId: target.dataset.id });
        return;

      case "queue_director_note": {
        const input = this.bodyEl.querySelector<HTMLInputElement>("#wc-director-note-input");
        const whenEl = this.bodyEl.querySelector<HTMLInputElement>("#wc-director-when-input");
        const ttlEl = this.bodyEl.querySelector<HTMLInputElement>("#wc-director-ttl-input");
        const text = input?.value.trim() ?? "";
        if (!text) {
          this.showToast("error", "Enter a nudge for the next turn.");
          return;
        }
        const whenVal = whenEl?.value.trim() ? Number(whenEl.value.trim()) : undefined;
        const ttlVal = ttlEl?.value.trim() ? Number(ttlEl.value.trim()) : undefined;
        this.send({
          type: "queue_director_note",
          text,
          kind: "custom",
          ...(Number.isFinite(whenVal) && (whenVal as number) > 0 ? { whenTurn: Math.floor(whenVal as number) } : {}),
          ...(Number.isFinite(ttlVal) && (ttlVal as number) >= 0 ? { ttl: Math.floor(ttlVal as number) } : {}),
        });
        if (input) input.value = "";
        if (whenEl) whenEl.value = "";
        if (ttlEl) ttlEl.value = "";
        return;
      }

      case "quick_director_note": {
        const text = target.dataset.text?.trim() ?? "";
        const kind = target.dataset.kind ?? "custom";
        if (!text) return;
        this.send({ type: "queue_director_note", text, kind });
        return;
      }

      case "know_reveal": {
        const id = target.dataset.id;
        if (!id) return;
        if (!this.ui.revealedSpoilers.delete(id)) this.ui.revealedSpoilers.add(id);
        this.renderBody();
        return;
      }

      case "rollback_keep":
      case "rollback_undo":
        this.send({ type: action });
        return;

      case "fork_compare": {
        const pick = (id: string) => this.bodyEl.querySelector<HTMLSelectElement>(id)?.value;
        this.send({ type: "fork_compare", a: pick("#wc-fork-a"), b: pick("#wc-fork-b") });
        return;
      }

      case "page_write":
        this.send({
          type: "page_write",
          characterId: this.bodyEl.querySelector<HTMLSelectElement>("#wc-page-who")?.value,
          kind: target.dataset.kind,
        });
        return;

      case "page_remove":
        this.send({ type: "page_remove", id: target.dataset.id });
        return;

      case "tug_thread":
        this.send({
          type: "queue_director_note",
          text: `${target.dataset.name} has been absent a while. Bring them back naturally: a message, a visit or a mention with weight.`,
        });
        return;

      case "promise_nudge": {
        const p = this.state.promises?.find(x => x.id === target.dataset.id);
        if (p) this.send({ type: "queue_director_note", text: `Let ${p.who}'s promise surface this turn: ${p.text}` });
        return;
      }

      case "promise_add": {
        const who = this.bodyEl.querySelector<HTMLSelectElement>("#wc-promise-who")?.value ?? "";
        const input = this.bodyEl.querySelector<HTMLInputElement>("#wc-promise-text");
        const text = input?.value.trim() ?? "";
        if (!who || !text) return;
        this.send({ type: "edit_promise", op: "add", who, text });
        if (input) input.value = "";
        return;
      }

      case "promise_toggle":
      case "promise_remove":
        this.send({ type: "edit_promise", op: action.slice(8), id: target.dataset.id });
        return;

      case "cloth_save": {
        const svg = buildClothSvg(this.state.meterHistory);
        if (!svg) return;
        const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = "weft-cloth.svg";
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        return;
      }

      case "arc_write":
        this.send({ type: "write_plans" });
        return;

      case "arc_approve":
      case "arc_planted":
      case "arc_skipped":
      case "arc_back":
      case "arc_save":
      case "arc_remove": {
        const id = target.dataset.id;
        const field = (name: string) => this.bodyEl.querySelector<HTMLInputElement>(`[id="wc-arc-${name}-${id}"]`)?.value;
        this.send({ type: "edit_plan", op: action.slice(4), id, title: field("title"), beats: field("beats") });
        return;
      }

      case "auto_undo":
        this.send({ type: "undo_auto", id: target.dataset.id });
        return;

      case "grow_write":
        this.send({ type: "write_growth" });
        return;

      case "grow_approve":
      case "grow_save":
      case "grow_remove": {
        const id = target.dataset.id;
        const note = this.bodyEl.querySelector<HTMLTextAreaElement>(`[id="wc-grow-note-${id}"]`)?.value;
        this.send({ type: "edit_growth", op: action.slice(5), id, note });
        return;
      }

      case "int_refresh_conns":
        this.send({ type: "refresh_writer_connections" });
        return;

      case "int_add":
      case "int_save":
      case "int_toggle":
      case "int_remove": {
        const id = target.dataset.id;
        const suffix = id ? `-${id}` : "";
        const field = (name: string) => this.bodyEl.querySelector<HTMLInputElement>(`[id="wc-int-${name}${suffix}"]`);
        const who = field("who")?.value.trim();
        const plan = field("plan")?.value.trim();
        const trigger = field("trigger")?.value.trim();
        if (action === "int_add" && (!who || !plan)) return;
        this.send({ type: "edit_intention", op: action.slice(4), id, who, plan, trigger });
        if (action === "int_add") for (const n of ["who", "plan", "trigger"]) { const el = field(n); if (el) el.value = ""; }
        return;
      }

      case "know_add": {
        const input = this.bodyEl.querySelector<HTMLInputElement>("#wc-secret-text");
        const text = input?.value.trim() ?? "";
        if (!text) return;
        this.send({ type: "edit_knowledge", op: "add", text });
        if (input) input.value = "";
        return;
      }

      case "know_cycle":
      case "know_import":
      case "know_remove":
      case "know_accept":
      case "know_dismiss":
        this.send({ type: "edit_knowledge", op: action.slice(5), id: target.dataset.id, characterId: target.dataset.character });
        return;

      case "remove_director_note":
        if (!target.dataset.id) return;
        this.send({ type: "remove_director_note", id: target.dataset.id });
        return;

      case "clear_director_queue":
        this.send({ type: "clear_director_queue" });
        return;

      case "copy_recap": {
        const recapText = this.state.previouslyOn?.plainText ?? "";
        if (!recapText) {
          this.showToast("info", "No story recap available yet.");
          return;
        }
        if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
          navigator.clipboard.writeText(recapText).then(
            () => this.showToast("ok", "Recap copied to clipboard."),
            () => this.showToast("info", "Clipboard blocked — recap logged to console."),
          );
        } else {
          console.log("[Weft Recap]\n" + recapText);
          this.showToast("info", "Recap printed to console.");
        }
        return;
      }

      case "set_theme": {
        const theme = target.dataset.theme as CompanionTheme;
        const config = { ...this.state.config, theme };
        // Paint now; the backend round trip only has to persist it
        this.pickedTheme = { theme, until: Date.now() + 10_000 };
        this.update({ ...this.state, config });
        this.send({ type: "update_config", config });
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

      case "toggle_home_card": {
        const cardId = target.dataset.card as HomeCardId | undefined;
        if (!cardId) return;
        const cur = new Set(this.state.config.homeLayout.hidden);
        if (cur.has(cardId)) cur.delete(cardId);
        else cur.add(cardId);
        this.send({
          type: "update_config",
          config: {
            ...this.state.config,
            homeLayout: { ...this.state.config.homeLayout, hidden: [...cur] },
          },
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

      case "apply_preset_fix": {
        const blockId = target.dataset.block;
        const name = target.dataset.name;
        const rawVal = target.dataset.value ?? "";
        const value = target.dataset.kind === "number" ? Number(rawVal) : rawVal;
        if (!blockId || !name) return;
        if (!this.markBusy("apply_preset_fix")) return;
        this.send({ type: "apply_preset_fix", change: { blockId, name, value } });
        return;
      }

      case "merge_conflicts":
        if (!this.markBusy("merge_conflicts")) return;
        this.send({ type: "merge_conflicts" });
        return;

      case "restore_backup":
        this.send({ type: "restore_backup", backupId: target.dataset.id });
        return;

      case "test_decision":
        if (!this.markBusy("test_decision")) return;
        this.ui.decisionTestMessage = "Testing connection…";
        this.ui.decisionTestOk = null;
        this.renderBody();
        this.send({ type: "test_decision" });
        return;

      case "save_gemini_connection": {
        const key = target.dataset.key ?? "new";
        const input = (name: string) => this.bodyEl.querySelector<HTMLInputElement>(`#wc-gemini-${key}-${name}`);
        const value = (name: string) => input(name)?.value.trim() ?? "";
        // Check before clearing, so a rejected form keeps what was typed.
        const url = value("apiUrl");
        if (!value("name") || (key === "new" && !value("apiKey"))) {
          this.showToast("error", "A name and API key are required.");
          return;
        }
        if (url && !/^https?:\/\//i.test(url)) {
          this.showToast("error", "API URL must start with http:// or https://");
          return;
        }
        this.send({
          type: "save_gemini_connection",
          connection: {
            id: key === "new" ? undefined : `gemini:${key}`,
            name: value("name"),
            apiKey: value("apiKey"),
            model: value("model"),
            apiUrl: url,
          },
        });
        for (const name of ["name", "apiKey", "model", "apiUrl"]) {
          const el = input(name);
          if (el) el.value = "";
        }
        this.ui.openSections.delete(`gemini_${key}`);
        return;
      }

      case "delete_gemini_connection":
        if (target.dataset.armed !== "1") {
          target.dataset.armed = "1";
          target.textContent = "Tap again to delete";
          return;
        }
        this.send({ type: "delete_gemini_connection", id: `gemini:${target.dataset.key}` });
        return;

      case "refresh_decision_connections":
        if (!this.markBusy("refresh_decision_connections")) return;
        this.send({ type: "refresh_decision_connections" });
        return;

      case "refresh_decision_models":
        if (!this.markBusy("refresh_decision_models")) return;
        this.send({
          type: "refresh_decision_models",
          connectionId: this.state.config.decisionConnectionId || undefined,
        });
        return;

      case "save_decision_conn_id": {
        const input = this.bodyEl.querySelector<HTMLInputElement>("#wc-decision-conn-input");
        const nextId = input?.value.trim() ?? "";
        this.send({
          type: "update_config",
          config: { ...this.state.config, decisionConnectionId: nextId, decisionModel: "" },
        });
        this.showToast("ok", nextId ? "Decision connection ID saved." : "Using Lumiverse default connection.");
        return;
      }

      case "save_decision_model_id": {
        const input = this.bodyEl.querySelector<HTMLInputElement>("#wc-decision-model-input");
        const nextModel = input?.value.trim() ?? "";
        this.send({
          type: "update_config",
          config: { ...this.state.config, decisionModel: nextModel },
        });
        this.showToast("ok", nextModel ? `Decision model set to ${nextModel}.` : "Using connection default model.");
        return;
      }

      case "clear_decision_model_id":
        this.send({
          type: "update_config",
          config: { ...this.state.config, decisionModel: "" },
        });
        this.showToast("ok", "Reset to connection default model.");
        return;

      case "recover_chat":
        if (!this.markBusy("recover_chat")) return;
        this.send({ type: "recover_chat", mode: target.dataset.mode ?? "full" });
        return;

      case "migrate_v3":
        if (!this.markBusy("migrate_v3")) return;
        this.send({ type: "migrate_v3" });
        return;

      case "export_backup":
        this.send({ type: "export_backup" });
        return;

      case "reset_settings": {
        if (!this.ui.confirmResetSettings) {
          this.ui.confirmResetSettings = true;
          if (this.resetConfirmTimer) clearTimeout(this.resetConfirmTimer);
          this.resetConfirmTimer = setTimeout(() => {
            if (this.ui.confirmResetSettings) {
              this.ui.confirmResetSettings = false;
              this.renderBody();
            }
          }, 4000);
          this.renderBody();
          return;
        }
        this.ui.confirmResetSettings = false;
        if (this.resetConfirmTimer) {
          clearTimeout(this.resetConfirmTimer);
          this.resetConfirmTimer = null;
        }
        if (!this.markBusy("reset_settings")) return;
        this.send({
          type: "reset_settings",
          keepConnection: this.ui.resetKeepConnection !== false,
        });
        return;
      }

      case "import_backup": {
        const box = this.bodyEl.querySelector<HTMLTextAreaElement>("#wc-import-backup-json");
        const json = box?.value.trim() ?? "";
        if (!json) {
          this.showToast("error", "Paste backup JSON first.");
          return;
        }
        if (!this.markBusy("import_backup")) return;
        this.send({ type: "import_backup", json });
        return;
      }

      case "copy_diagnostics": {
        const sr = this.shellEl.getBoundingClientRect();
        const pr = this.mountRoot.parentElement;
        const pStyle = pr && typeof window !== "undefined" ? window.getComputedStyle(pr) : null;
        const padTop = pStyle ? Math.round(Number.parseFloat(pStyle.paddingTop) || 0) : 0;
        const padBot = pStyle ? Math.round(Number.parseFloat(pStyle.paddingBottom) || 0) : 0;
        const uiScale = this.readUiScale();
        const layoutLine = typeof window !== "undefined"
          ? `Layout: shell=${Math.round(sr.height)} top=${Math.round(sr.top)} ih=${window.innerHeight} vv=${Math.round(window.visualViewport?.height ?? 0)} ph=${pr?.clientHeight ?? 0} pad=${padTop}/${padBot} s=${uiScale.toFixed(2)} pov=${pStyle?.overflowY ?? "?"}`
          : "Layout: n/a";
        const report = [
          `Weft Companion v${this.state.version}`,
          `Turn: ${this.state.publicView.turn}`,
          `Chat bound: ${this.state.chatId !== "__preview__" ? "yes" : "no"}`,
          `Preset: ${this.state.preset.isWeft ? (this.state.preset.hasNpcLives ? "Weft v1.4.1" : "Weft") : this.state.preset.presetId ? "non-weft" : `none (${this.state.preset.error ?? "unlinked"})`}`,
          `Decisions API: ${this.state.capabilities.decisions ? "present" : "missing"}`,
          `Decision connections: ${this.state.decisionCatalog?.connections.length ?? 0} (supported=${this.state.decisionCatalog?.supported ? "yes" : "no"})`,
          `Decision selection: conn=${this.state.config.decisionConnectionId ? "custom" : "default"}, model=${this.state.config.decisionModel || "default"}`,
          `Profile: ${this.state.config.decisionProfile}`,
          layoutLine,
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

    if (action === "set_composer_mode" && el instanceof HTMLSelectElement) {
      this.send({ type: "update_config", config: { ...this.state.config, composerSendMode: el.value } });
    } else if (action === "set_decision_profile" && el instanceof HTMLSelectElement) {
      this.send({ type: "update_config", config: { ...this.state.config, decisionProfile: el.value } });
    } else if (action === "set_decision_connection" && el instanceof HTMLSelectElement) {
      this.send({
        type: "update_config",
        config: { ...this.state.config, decisionConnectionId: el.value.trim(), decisionModel: "" },
      });
    } else if (action === "set_decision_model" && el instanceof HTMLSelectElement) {
      this.send({
        type: "update_config",
        config: { ...this.state.config, decisionModel: el.value.trim() },
      });
    } else if (action === "set_recall_mode" && el instanceof HTMLSelectElement) {
      this.send({
        type: "update_config",
        config: { ...this.state.config, memoryRecallMode: el.value },
      });
    } else if (action === "toggle_recall_secrets" && el instanceof HTMLInputElement) {
      this.send({
        type: "update_config",
        config: { ...this.state.config, memoryRecallIncludeSecrets: el.checked },
      });
    } else if (action === "toggle_floating_btn" && el instanceof HTMLInputElement) {
      this.send({
        type: "update_config",
        config: { ...this.state.config, floatingButton: el.checked },
      });
    } else if (action === "toggle_dialogue_colors" && el instanceof HTMLInputElement) {
      this.send({
        type: "update_config",
        config: { ...this.state.config, dialogueColors: el.checked },
      });
    } else if (action === "toggle_reset_keep_conn" && el instanceof HTMLInputElement) {
      this.ui.resetKeepConnection = el.checked;
    } else if (action === "toggle_cortex_enabled" && el instanceof HTMLInputElement) {
      const cur = this.state.config.cortexMemory ?? { enabled: false, topK: 6, maxChars: 600 };
      this.send({
        type: "update_config",
        config: {
          ...this.state.config,
          cortexMemory: { ...cur, enabled: el.checked },
        },
      });
    } else if (action === "toggle_world_book_enabled" && el instanceof HTMLInputElement) {
      const cur = this.state.config.worldBookContext;
      this.send({
        type: "update_config",
        config: {
          ...this.state.config,
          worldBookContext: { ...cur, enabled: el.checked },
        },
      });
    } else if (action === "toggle_world_book" && el instanceof HTMLInputElement) {
      const bookId = el.dataset.id;
      if (!bookId) return;
      this.send({ type: "toggle_world_book", bookId });
    } else if (action === "toggle_float_tab" && el instanceof HTMLInputElement) {
      const tabId = el.dataset.tab as FloatingTabId | undefined;
      if (!tabId) return;
      const cur = new Set<FloatingTabId>(this.state.config.floatingTabs ?? FLOATING_TAB_IDS);
      if (el.checked) cur.add(tabId);
      else if (cur.size > 1) cur.delete(tabId);
      else {
        el.checked = true;
        this.showToast("info", "Keep at least one tab visible.");
        return;
      }
      const activeTabs = this.state.config.floatingTabs ?? FLOATING_TAB_IDS;
      const next = [
        ...activeTabs.filter(id => cur.has(id)),
        ...FLOATING_TAB_IDS.filter(id => cur.has(id) && !activeTabs.includes(id)),
      ];
      this.send({ type: "update_config", config: { ...this.state.config, floatingTabs: next } });
    } else if (action === "set_prompt_position" && el instanceof HTMLSelectElement) {
      const pos =
        el.value === "pre_history" || el.value === "prompt_end" || el.value === "in_history"
          ? el.value
          : "post_history";
      this.send({
        type: "update_config",
        config: {
          ...this.state.config,
          promptDelivery: {
            ...this.state.config.promptDelivery,
            placement: { ...this.state.config.promptDelivery.placement, position: pos },
          },
        },
      });
    } else if (action === "set_prompt_depth" && el instanceof HTMLInputElement) {
      const num = Math.max(0, Math.min(100, Math.floor(Number(el.value) || 0)));
      this.send({
        type: "update_config",
        config: {
          ...this.state.config,
          promptDelivery: {
            ...this.state.config.promptDelivery,
            placement: { ...this.state.config.promptDelivery.placement, depth: num },
          },
        },
      });
    } else if (action === "set_place_setting" && el instanceof HTMLSelectElement) {
      this.send({ type: "set_place_setting", value: el.value });
    } else if (action === "set_intention_connection" && el instanceof HTMLSelectElement) {
      this.send({ type: "update_config", config: { ...this.state.config, intentionConnectionId: el.value } });
    } else if (action === "toggle_feature" && el instanceof HTMLInputElement) {
      const key = el.dataset.key;
      if (!key) return;
      this.send({
        type: "update_config",
        config: {
          ...this.state.config,
          features: { ...this.state.config.features, [key]: el.checked },
        },
      });
    } else if (action === "set_ownership" && el instanceof HTMLSelectElement) {
      const key = el.dataset.key;
      if (!key) return;
      this.send({
        type: "update_config",
        config: { ...this.state.config, ownership: { ...this.state.config.ownership, [key]: el.value } },
      });
    } else if (action === "toggle_module" && el instanceof HTMLInputElement) {
      const id = el.dataset.id;
      const modules = this.state.modules.map(m => (m.id === id ? { ...m, enabled: el.checked } : m));
      this.send({ type: "save_modules", modules });
    } else if (action === "edit_module_content" && el instanceof HTMLTextAreaElement) {
      const id = el.dataset.id;
      const modules = this.state.modules.map(m => (m.id === id ? { ...m, content: el.value } : m));
      this.send({ type: "save_modules", modules });
    } else if (action === "set_preset_var_switch" && el instanceof HTMLInputElement) {
      this.ui.samplePreviewText = null;
      this.send({
        type: "set_preset_vars",
        changes: [{ blockId: el.dataset.block, name: el.dataset.name, value: el.checked ? 1 : 0 }],
      });
    } else if (action === "set_preset_var_select" && el instanceof HTMLSelectElement) {
      this.ui.samplePreviewText = null;
      this.send({ type: "set_preset_vars", changes: [{ blockId: el.dataset.block, name: el.dataset.name, value: el.value }] });
    } else if (action === "set_preset_var_number" && el instanceof HTMLInputElement) {
      const num = Number(el.value);
      if (Number.isFinite(num)) {
        this.ui.samplePreviewText = null;
        this.send({ type: "set_preset_vars", changes: [{ blockId: el.dataset.block, name: el.dataset.name, value: num }] });
      }
    } else if (action === "set_preset_var_text" && (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) {
      this.ui.samplePreviewText = null;
      this.send({ type: "set_preset_vars", changes: [{ blockId: el.dataset.block, name: el.dataset.name, value: el.value }] });
    }
  };

  private readonly handleInput = (event: Event): void => {
    const el = event.target as HTMLInputElement | null;
    if (!el) return;
    // Live range pill update without backend round-trip until change
    if (el.type === "range" && el.dataset.action === "set_preset_var_number") {
      const pill = el.nextElementSibling;
      if (pill) pill.textContent = el.value;
      return;
    }

    const bind = el.dataset?.bind;
    if (!bind) return;
    if (bind === "timeskipSpan") {
      this.ui.timeskipSpan = el.value;
      return;
    }
    if (bind === "timeskipActivity") {
      this.ui.timeskipActivity = el.value;
      return;
    }

    let listKind: "cast" | "codex" | "preset" | "worldBook" | null = null;
    if (bind === "castSearch") {
      this.ui.castSearch = el.value;
      listKind = "cast";
    } else if (bind === "codexSearch") {
      this.ui.codexSearch = el.value;
      listKind = "codex";
    } else if (bind === "presetSearch") {
      this.ui.presetSearch = el.value;
      listKind = "preset";
    } else if (bind === "worldBookSearch") {
      this.ui.worldBookSearch = el.value;
      listKind = "worldBook";
    }

    if (listKind) {
      if (this.searchRaf !== null && typeof window !== "undefined") {
        window.cancelAnimationFrame(this.searchRaf);
      }
      const target = listKind;
      if (typeof window !== "undefined") {
        this.searchRaf = window.requestAnimationFrame(() => {
          this.searchRaf = null;
          this.updateListOnly(target);
        });
      } else {
        this.updateListOnly(target);
      }
    }
  };

  private readonly handleToggle = (event: Event): void => {
    const details = event.target as HTMLDetailsElement | null;
    const key = details?.dataset?.section;
    if (!details || !key) return;
    if (details.open) {
      this.ui.openSections.add(key);
      const before = details.getBoundingClientRect().top;
      details.parentElement?.querySelectorAll<HTMLDetailsElement>(":scope > details.wc-fold[open]").forEach(other => {
        if (other !== details) other.open = false;
      });
      this.bodyEl.scrollTop += details.getBoundingClientRect().top - before;
    }
    else this.ui.openSections.delete(key);
  };
}
