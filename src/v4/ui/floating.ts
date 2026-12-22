/**
 * Weft Companion v4 — Floating Chat Launcher & Pop-Out Window
 *
 * Renders a draggable floating icon over the chat that opens the live
 * WeftJournalShell inside a sleek floating card/window without duplicating
 * state, listeners, or scroll position.
 *
 * - Mobile (<= 640px): rounded floating sheet over a soft dimmed scrim.
 * - Desktop (> 640px): non-blocking draggable floating deck alongside chat.
 * - Persists orb edge/height & window position in localStorage (safe fallback).
 * - Cleans up all DOM nodes, observers, and event listeners on destroy().
 */

import type { BackendStatePayload } from "../backendApp";
import { isAuditFlagEnabled } from "../director/guardrails";
import type { CompanionTheme, TouchScrollMode } from "../runtime/config";
import type { SpindleFloatWidgetHandle, SpindleFrontendHost } from "../runtime/hostTypes";
import {
  applyTouchScrollMode,
  readLayoutViewport,
  resolveTouchScrollMode,
  toLayoutPx,
} from "./floatSupport";
import { ICONS } from "./icons";
import type { WeftJournalShell } from "./shell";
import { buildV4Styles } from "./styles";
import { themeStyleVars } from "./themes";

const FLOAT_ROOT_ID = "weft-companion-float-root";
const FLOAT_SHADOW_STYLE_ID = "weft-companion-float-shadow-styles";
const POS_STORAGE_KEY = "weft_companion_fab_pos_v1";
const WIN_STORAGE_KEY = "weft_companion_float_win_v1";
const FAB_SIZE = 48;
const EDGE_MARGIN = 14;
const DRAG_THRESHOLD = 6;
const MIN_WIN_W = 220;
const MIN_WIN_H = 240;

interface FabPosition {
  side: "left" | "right";
  topRatio: number;
}

interface WinRect {
  left?: number;
  top?: number;
  width?: number;
  height?: number;
}

type ResizeDir = "t" | "l" | "r" | "b" | "bl" | "br";

export interface WeftFloatingLauncherOptions {
  host?: SpindleFrontendHost;
  shell: WeftJournalShell;
  drawerRoot: HTMLElement | null;
  onOpen?: () => void;
  onDockToDrawer?: () => void;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function loadJson<T>(key: string): T | null {
  try {
    if (typeof localStorage === "undefined") return null;
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function saveJson(key: string, value: unknown): void {
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota / privacy mode errors
  }
}

export class WeftFloatingLauncher {
  private readonly host?: SpindleFrontendHost;
  private readonly shell: WeftJournalShell;
  private readonly drawerRoot: HTMLElement | null;
  private readonly onOpenCb?: () => void;
  private readonly onDockCb?: () => void;

  private readonly hostEl: HTMLDivElement | null = null;
  private readonly rootEl: HTMLDivElement | null = null;
  private readonly shadowRoot: ShadowRoot | null = null;
  private readonly backdropEl: HTMLDivElement | null = null;
  private readonly winEl: HTMLDivElement | null = null;
  private readonly winHeadEl: HTMLDivElement | null = null;
  private readonly winTitleMetaEl: HTMLSpanElement | null = null;
  private readonly winBodyEl: HTMLDivElement | null = null;
  private readonly fabEl: HTMLButtonElement | null = null;
  private readonly fabIconEl: HTMLSpanElement | null = null;
  private readonly fabBadgeEl: HTMLSpanElement | null = null;
  private readonly placeholderEl: HTMLDivElement | null = null;
  private nativeOrbWidget: SpindleFloatWidgetHandle | null = null;
  private nativeOrbUnsubDrag: (() => void) | null = null;
  private nativeOrbHostEl: HTMLDivElement | null = null;
  private nativeOrbShadow: ShadowRoot | null = null;
  private touchScrollMode: TouchScrollMode = "auto";

  private isOpen = false;
  private enabled = true;
  private theme: CompanionTheme = "nocturne";
  private fabPos: FabPosition = { side: "right", topRatio: 0.72 };
  private winRect: WinRect = {};

  private fabDrag: {
    pointerId: number;
    startX: number;
    startY: number;
    originLeft: number;
    originTop: number;
    moved: boolean;
  } | null = null;

  private winDrag: {
    pointerId: number;
    startX: number;
    startY: number;
    originLeft: number;
    originTop: number;
    width: number;
    height: number;
    scale: number;
  } | null = null;

  private winResize: {
    pointerId: number;
    dir: ResizeDir;
    startX: number;
    startY: number;
    originLeft: number;
    originTop: number;
    originWidth: number;
    originHeight: number;
    scale: number;
  } | null = null;

  private moveRaf: number | null = null;
  private pendingMove: { clientX: number; clientY: number } | null = null;
  private suppressNextClick = false;
  private destroyed = false;

  constructor(opts: WeftFloatingLauncherOptions) {
    this.host = opts.host;
    this.shell = opts.shell;
    this.drawerRoot = opts.drawerRoot;
    this.onOpenCb = opts.onOpen;
    this.onDockCb = opts.onDockToDrawer;

    if (typeof document === "undefined" || typeof window === "undefined" || !document.body) {
      return;
    }

    const savedFab = loadJson<FabPosition>(POS_STORAGE_KEY);
    if (
      savedFab &&
      (savedFab.side === "left" || savedFab.side === "right") &&
      typeof savedFab.topRatio === "number" &&
      Number.isFinite(savedFab.topRatio)
    ) {
      this.fabPos = { side: savedFab.side, topRatio: clamp(savedFab.topRatio, 0.08, 0.9) };
    }

    const savedWin = loadJson<WinRect>(WIN_STORAGE_KEY);
    if (savedWin && typeof savedWin === "object") {
      this.winRect = {
        left: typeof savedWin.left === "number" && Number.isFinite(savedWin.left) ? savedWin.left : undefined,
        top: typeof savedWin.top === "number" && Number.isFinite(savedWin.top) ? savedWin.top : undefined,
        width: typeof savedWin.width === "number" && Number.isFinite(savedWin.width) ? savedWin.width : undefined,
        height: typeof savedWin.height === "number" && Number.isFinite(savedWin.height) ? savedWin.height : undefined,
      };
    }

    // Remove any stale root left by a hot reload
    document.getElementById(FLOAT_ROOT_ID)?.remove();

    const hostEl = document.createElement("div");
    hostEl.id = FLOAT_ROOT_ID;
    hostEl.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:900;";

    // Isolate floating UI inside an open ShadowRoot so hostile host theme CSS
    // cannot bleed into buttons, inputs, or typography. Falls back to light DOM.
    let shadowRoot: ShadowRoot | null = null;
    try {
      if (typeof hostEl.attachShadow === "function") {
        shadowRoot = hostEl.attachShadow({ mode: "open" });
      }
    } catch {
      shadowRoot = null;
    }

    const rootEl = document.createElement("div");
    rootEl.className = "wc-float-root";
    rootEl.setAttribute("style", themeStyleVars(this.theme));

    if (shadowRoot) {
      const styleEl = document.createElement("style");
      styleEl.id = FLOAT_SHADOW_STYLE_ID;
      styleEl.textContent = `:host{all:initial;position:fixed;inset:0;pointer-events:none;z-index:900;display:block;}\n${buildV4Styles()}`;
      shadowRoot.appendChild(styleEl);
      shadowRoot.appendChild(rootEl);
    } else {
      hostEl.appendChild(rootEl);
    }

    const backdropEl = document.createElement("div");
    backdropEl.className = "wc-float-backdrop";
    backdropEl.hidden = true;
    backdropEl.addEventListener("click", this.handleBackdropClick);

    const winEl = document.createElement("div");
    winEl.className = "wc-float-win";
    winEl.setAttribute("role", "dialog");
    winEl.setAttribute("aria-label", "Weft Companion");
    winEl.hidden = true;

    const winHeadEl = document.createElement("div");
    winHeadEl.className = "wc-float-head";
    winHeadEl.innerHTML = `
      <span class="wc-float-brand">
        <span class="wc-float-grip" aria-hidden="true"></span>
        <span class="wc-float-title">Weft</span>
        <span class="wc-float-meta"></span>
      </span>
      <span class="wc-float-actions">
        <button class="wc-float-btn" type="button" data-float-action="dock" title="Open in drawer" aria-label="Dock into sidebar drawer">${ICONS.dock}</button>
        <button class="wc-float-btn" type="button" data-float-action="close" title="Close floating tab" aria-label="Close floating tab">${ICONS.close}</button>
      </span>
    `;
    const winTitleMetaEl = winHeadEl.querySelector<HTMLSpanElement>(".wc-float-meta");
    winHeadEl.addEventListener("click", this.handleHeadClick);
    winHeadEl.addEventListener("pointerdown", this.handleWinPointerDown);
    winHeadEl.addEventListener("touchstart", this.preventHandleTouchScroll, { passive: false });

    const winBodyEl = document.createElement("div");
    winBodyEl.className = "wc-float-body";

    const winFootEl = document.createElement("div");
    winFootEl.className = "wc-float-foot";
    winFootEl.innerHTML = `
      <div class="wc-foot-grip wc-foot-bl" data-resize="bl" aria-label="Resize bottom-left" title="Drag to resize (double-click to reset)"></div>
      <div class="wc-foot-grip wc-foot-b" data-resize="b" aria-label="Resize height" title="Drag to resize height (double-click to reset)"></div>
      <div class="wc-foot-grip wc-foot-br" data-resize="br" aria-label="Resize bottom-right" title="Drag to resize (double-click to reset)"></div>
    `;

    winEl.append(winHeadEl, winBodyEl, winFootEl);
    for (const h of [
      { dir: "l", cls: "wc-resize wc-resize-l", label: "Resize width" },
      { dir: "r", cls: "wc-resize wc-resize-r", label: "Resize width" },
    ]) {
      const handle = document.createElement("div");
      handle.className = h.cls;
      handle.dataset.resize = h.dir;
      handle.setAttribute("aria-label", h.label);
      handle.title = "Drag to resize (double-click to reset)";
      winEl.appendChild(handle);
    }
    winEl.addEventListener("pointerdown", this.handleResizePointerDown);
    winEl.addEventListener("touchstart", this.preventResizeTouchScroll, { passive: false });
    winEl.addEventListener("dblclick", this.handleResizeReset);

    const fabEl = document.createElement("button");
    fabEl.type = "button";
    fabEl.className = "wc-fab";
    fabEl.setAttribute("aria-label", "Toggle Weft Companion floating tab");
    fabEl.setAttribute("aria-expanded", "false");
    fabEl.setAttribute("title", "Weft Companion (drag to move)");

    const fabIconEl = document.createElement("span");
    fabIconEl.className = "wc-fab-ico";
    fabIconEl.innerHTML = ICONS.orb;

    const fabBadgeEl = document.createElement("span");
    fabBadgeEl.className = "wc-fab-badge";
    fabBadgeEl.hidden = true;

    fabEl.append(fabIconEl, fabBadgeEl);
    fabEl.addEventListener("click", this.handleFabClick);
    fabEl.addEventListener("pointerdown", this.handleFabPointerDown);
    fabEl.addEventListener("pointermove", this.handleFabPointerMove);
    fabEl.addEventListener("pointerup", this.handleFabPointerUp);
    fabEl.addEventListener("pointercancel", this.handleFabPointerUp);

    const placeholderEl = document.createElement("div");
    placeholderEl.className = "wc-float-placeholder";
    placeholderEl.innerHTML = `
      <span class="wc-float-placeholder-title">Open in floating mode</span>
      <span class="wc-float-placeholder-sub">Weft Companion is currently floating over the chat.</span>
      <button class="wc-float-placeholder-btn" type="button">Dock here</button>
    `;
    placeholderEl.querySelector("button")?.addEventListener("click", () => {
      this.close({ dock: true });
    });

    rootEl.append(backdropEl, winEl, fabEl);
    document.body.appendChild(hostEl);

    this.hostEl = hostEl;
    this.rootEl = rootEl;
    this.shadowRoot = shadowRoot;
    this.backdropEl = backdropEl;
    this.winEl = winEl;
    this.winHeadEl = winHeadEl;
    this.winTitleMetaEl = winTitleMetaEl;
    this.winBodyEl = winBodyEl;
    this.fabEl = fabEl;
    this.fabIconEl = fabIconEl;
    this.fabBadgeEl = fabBadgeEl;
    this.placeholderEl = placeholderEl;

    window.addEventListener("resize", this.handleViewportChange, { passive: true });
    window.addEventListener("keydown", this.handleKeyDown);
    window.visualViewport?.addEventListener("resize", this.handleViewportChange, { passive: true });

    this.applyFabPosition();
    void this.tryMountNativeOrbWidget();
  }

  /**
   * Uses Lumiverse's native `ui.createFloatWidget` for the draggable orb when
   * `ui_panels` permission is granted; seamlessly falls back to the Shadow DOM orb.
   */
  private async tryMountNativeOrbWidget(): Promise<void> {
    if (!this.host?.ui?.createFloatWidget || !this.fabEl || this.nativeOrbWidget || this.destroyed) return;
    try {
      if (this.host.permissions?.getGranted) {
        const granted = await this.host.permissions.getGranted();
        if (!granted.includes("ui_panels") || this.destroyed) return;
      }
      const vp = this.getViewportLayout();
      const maxTop = Math.max(EDGE_MARGIN, vp.height - FAB_SIZE - 88);
      const minTop = Math.max(EDGE_MARGIN, 56);
      const initialPosition = {
        x: this.fabPos.side === "left" ? EDGE_MARGIN : Math.max(EDGE_MARGIN, vp.width - FAB_SIZE - EDGE_MARGIN),
        y: clamp(Math.round(vp.height * this.fabPos.topRatio), minTop, maxTop),
      };
      const widget = this.host.ui.createFloatWidget({
        width: FAB_SIZE,
        height: FAB_SIZE,
        initialPosition,
        snapToEdge: true,
        tooltip: "Weft Companion",
        chromeless: true,
        resizable: false,
        persistGeometry: false,
        touchScrollMode: resolveTouchScrollMode(this.touchScrollMode),
      });
      if (this.destroyed) {
        widget.destroy?.();
        return;
      }
      applyTouchScrollMode(widget, this.touchScrollMode);

      const orbHost = document.createElement("div");
      orbHost.className = "wc-native-orb-host";
      orbHost.style.cssText = "width:100%;height:100%;display:block;pointer-events:auto;";
      let orbShadow: ShadowRoot | null = null;
      try {
        if (typeof orbHost.attachShadow === "function") {
          orbShadow = orbHost.attachShadow({ mode: "open" });
          const st = document.createElement("style");
          st.textContent = `:host{all:initial;display:block;width:100%;height:100%;}\n${buildV4Styles()}\n.wc-float-root{position:relative !important;inset:auto !important;width:100% !important;height:100% !important;}\n.wc-fab{position:relative !important;left:0 !important;top:0 !important;width:100% !important;height:auto !important;aspect-ratio:1 !important;}`;
          orbShadow.appendChild(st);
          const inner = document.createElement("div");
          inner.className = "wc-float-root";
          inner.setAttribute("style", themeStyleVars(this.theme));
          inner.appendChild(this.fabEl);
          orbShadow.appendChild(inner);
          this.nativeOrbHostEl = inner;
        } else {
          orbHost.appendChild(this.fabEl);
        }
      } catch {
        orbHost.appendChild(this.fabEl);
      }

      widget.root.appendChild(orbHost);
      widget.setVisible?.(this.enabled && !this.isOpen);
      this.nativeOrbWidget = widget;
      this.nativeOrbShadow = orbShadow;
      this.nativeOrbUnsubDrag = widget.onDragEnd?.(() => {
        this.suppressNextClick = true;
        window.setTimeout(() => { this.suppressNextClick = false; }, 180);
        const pos = widget.getPosition?.();
        if (!pos || !Number.isFinite(pos.x) || !Number.isFinite(pos.y)) return;
        const curVp = this.getViewportLayout();
        this.fabPos = {
          side: pos.x + FAB_SIZE / 2 < curVp.width / 2 ? "left" : "right",
          topRatio: clamp(pos.y / curVp.height, 0.08, 0.9),
        };
        saveJson(POS_STORAGE_KEY, this.fabPos);
      }) ?? null;
    } catch {
      // Keep fallback Shadow DOM orb active
    }
  }

  private getViewportLayout(): { width: number; height: number; isMobile: boolean; scale: number } {
    const vp = readLayoutViewport(this.host);
    // Measure actual rendered/layout ratio directly from our fixed host so
    // pointer deltas match CSS px 1:1 even under CSS zoom or WebView scaling.
    if (this.hostEl && this.hostEl.clientWidth > 0) {
      const rect = this.hostEl.getBoundingClientRect();
      const measured = rect.width / this.hostEl.clientWidth;
      if (Number.isFinite(measured) && measured > 0.2 && measured < 5) {
        return {
          width: Math.max(280, Math.floor(this.hostEl.clientWidth)),
          height: Math.max(320, Math.floor(this.hostEl.clientHeight || vp.height)),
          isMobile: this.hostEl.clientWidth <= 640,
          scale: measured,
        };
      }
    }
    return vp;
  }

  private readWinStyleRect(): { left: number; top: number; width: number; height: number } {
    if (!this.winEl) return { left: 0, top: 0, width: MIN_WIN_W, height: MIN_WIN_H };
    const s = this.winEl.style;
    const left = Number.parseFloat(s.left);
    const top = Number.parseFloat(s.top);
    const width = Number.parseFloat(s.width);
    const height = Number.parseFloat(s.height);
    if (
      Number.isFinite(left) &&
      Number.isFinite(top) &&
      Number.isFinite(width) &&
      Number.isFinite(height)
    ) {
      return { left, top, width, height };
    }
    const scale = this.getViewportLayout().scale;
    const rect = this.winEl.getBoundingClientRect();
    return {
      left: rect.left / scale,
      top: rect.top / scale,
      width: rect.width / scale,
      height: rect.height / scale,
    };
  }

  private applyFabPosition(): void {
    if (!this.fabEl) return;
    const vp = this.getViewportLayout();
    const maxTop = Math.max(EDGE_MARGIN, vp.height - FAB_SIZE - 88);
    const minTop = Math.max(EDGE_MARGIN, 56);
    const top = clamp(Math.round(vp.height * this.fabPos.topRatio), minTop, maxTop);
    const left = this.fabPos.side === "left" ? EDGE_MARGIN : Math.max(EDGE_MARGIN, vp.width - FAB_SIZE - EDGE_MARGIN);
    this.fabEl.style.left = `${left}px`;
    this.fabEl.style.top = `${top}px`;
    this.fabEl.dataset.side = this.fabPos.side;
  }

  private applyWinPosition(): void {
    if (!this.winEl) return;
    const vp = this.getViewportLayout();
    const margin = vp.isMobile ? 8 : EDGE_MARGIN;
    this.winEl.classList.toggle("mobile", vp.isMobile);
    this.winEl.classList.toggle("desktop", !vp.isMobile);

    const maxW = Math.max(MIN_WIN_W, vp.width - margin * 2);
    const maxH = Math.max(MIN_WIN_H, vp.height - margin * 2);
    const defaultW = vp.isMobile ? maxW : Math.min(404, maxW);
    const defaultH = vp.isMobile
      ? Math.min(660, Math.max(360, Math.round(vp.height * 0.72)))
      : Math.min(680, Math.max(420, vp.height - 96));

    const width = clamp(Math.round(this.winRect.width ?? defaultW), MIN_WIN_W, maxW);
    const height = clamp(Math.round(this.winRect.height ?? defaultH), MIN_WIN_H, maxH);
    let left =
      this.winRect.left ??
      (vp.isMobile ? Math.round((vp.width - width) / 2) : this.fabPos.side === "left" ? margin : vp.width - width - margin);
    let top = this.winRect.top ?? Math.max(margin, vp.height - height - (vp.isMobile ? 72 : 76));

    left = clamp(Math.round(left), margin, Math.max(margin, vp.width - width - margin));
    top = clamp(Math.round(top), margin, Math.max(margin, vp.height - height - margin));
    this.winEl.style.width = `${width}px`;
    this.winEl.style.height = `${height}px`;
    this.winEl.style.left = `${left}px`;
    this.winEl.style.top = `${top}px`;
    this.winEl.style.transform = "";
    this.winEl.classList.toggle("wc-compact-h", height <= 420);
  }

  update(payload: BackendStatePayload): void {
    if (this.destroyed || !this.rootEl || !this.fabEl || !this.fabBadgeEl) return;

    this.theme = payload.config.theme;
    const vars = themeStyleVars(this.theme);
    this.rootEl.setAttribute("style", vars);
    if (this.nativeOrbHostEl) {
      this.nativeOrbHostEl.setAttribute("style", vars);
    }

    const nextTouchMode: TouchScrollMode = payload.config.touchScrollMode ?? "auto";
    if (nextTouchMode !== this.touchScrollMode) {
      this.touchScrollMode = nextTouchMode;
      applyTouchScrollMode(this.nativeOrbWidget, nextTouchMode);
    }

    const show = payload.config.floatingButton !== false;
    this.enabled = show;
    this.fabEl.hidden = !show;
    this.nativeOrbWidget?.setVisible?.(show && !this.isOpen);
    if (!show && this.isOpen) {
      this.close({ dock: true });
    }

    const flagCount = payload.auditFlags.filter(f => !f.dismissed && isAuditFlagEnabled(f, payload.config.features)).length;
    const hasError = Boolean(payload.lastError);
    this.fabBadgeEl.classList.toggle("error", hasError);
    if (hasError) {
      this.fabBadgeEl.textContent = flagCount > 0 ? String(flagCount > 9 ? "9+" : flagCount) : "!";
      this.fabBadgeEl.hidden = false;
    } else if (flagCount > 0) {
      this.fabBadgeEl.textContent = flagCount > 9 ? "9+" : String(flagCount);
      this.fabBadgeEl.hidden = false;
    } else {
      this.fabBadgeEl.hidden = true;
    }

    if (this.winTitleMetaEl) {
      const turn = payload.publicView?.turn ?? 0;
      this.winTitleMetaEl.textContent = `turn ${turn}`;
    }
  }

  toggle(): void {
    if (this.isOpen) {
      this.close({ dock: true });
    } else {
      this.open();
    }
  }

  open(): void {
    if (this.destroyed || this.isOpen || !this.winEl || !this.winBodyEl || !this.backdropEl || !this.fabEl) {
      return;
    }
    this.fabEl.blur?.();
    this.isOpen = true;
    this.rootEl?.classList.add("open");

    this.backdropEl.hidden = true;
    this.winEl.hidden = false;
    this.applyWinPosition();

    // Put placeholder in drawer and move the single live shell into the floating window
    if (this.drawerRoot && this.placeholderEl) {
      this.drawerRoot.appendChild(this.placeholderEl);
    }
    this.shell.dockInto(this.winBodyEl, "floating");
    this.shell.resetScroll();
    // Ensure a late focus/layout frame never nudges the newly opened card's scroll
    if (typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") {
      window.requestAnimationFrame(() => {
        if (this.isOpen) this.shell.resetScroll();
      });
    }

    this.fabEl.classList.add("active");
    this.fabEl.setAttribute("aria-expanded", "true");
    this.nativeOrbWidget?.setVisible?.(false);
    if (this.fabIconEl) this.fabIconEl.innerHTML = ICONS.close;
    this.onOpenCb?.();
  }

  close(opts?: { dock?: boolean }): void {
    if (this.destroyed || !this.isOpen || !this.winEl || !this.backdropEl || !this.fabEl) return;
    this.isOpen = false;
    this.rootEl?.classList.remove("open");
    this.winEl.hidden = true;
    this.backdropEl.hidden = true;

    this.fabEl.classList.remove("active");
    this.fabEl.setAttribute("aria-expanded", "false");
    this.nativeOrbWidget?.setVisible?.(this.enabled);
    if (this.fabIconEl) this.fabIconEl.innerHTML = ICONS.orb;

    if (opts?.dock !== false && this.drawerRoot) {
      this.placeholderEl?.remove();
      this.shell.dockInto(this.drawerRoot, "drawer");
    }
  }

  isFloatingOpen(): boolean {
    return this.isOpen;
  }

  destroy(): void {
    this.destroyed = true;
    if (this.isOpen) {
      this.close({ dock: true });
    }
    this.placeholderEl?.remove();
    this.detachGlobalMoveListeners();
    if (this.moveRaf !== null && typeof window !== "undefined") {
      window.cancelAnimationFrame(this.moveRaf);
      this.moveRaf = null;
    }
    if (typeof window !== "undefined") {
      window.removeEventListener("resize", this.handleViewportChange);
      window.removeEventListener("keydown", this.handleKeyDown);
      window.visualViewport?.removeEventListener("resize", this.handleViewportChange);
    }
    this.nativeOrbUnsubDrag?.();
    this.nativeOrbUnsubDrag = null;
    this.nativeOrbWidget?.destroy?.();
    this.nativeOrbWidget = null;
    this.nativeOrbHostEl = null;
    this.nativeOrbShadow = null;
    this.backdropEl?.removeEventListener("click", this.handleBackdropClick);
    this.winHeadEl?.removeEventListener("click", this.handleHeadClick);
    this.winHeadEl?.removeEventListener("pointerdown", this.handleWinPointerDown);
    this.winHeadEl?.removeEventListener("touchstart", this.preventHandleTouchScroll);
    this.winEl?.removeEventListener("pointerdown", this.handleResizePointerDown);
    this.winEl?.removeEventListener("touchstart", this.preventResizeTouchScroll);
    this.winEl?.removeEventListener("dblclick", this.handleResizeReset);
    this.fabEl?.removeEventListener("click", this.handleFabClick);
    this.fabEl?.removeEventListener("pointerdown", this.handleFabPointerDown);
    this.fabEl?.removeEventListener("pointermove", this.handleFabPointerMove);
    this.fabEl?.removeEventListener("pointerup", this.handleFabPointerUp);
    this.fabEl?.removeEventListener("pointercancel", this.handleFabPointerUp);
    this.hostEl?.remove();
    this.rootEl?.remove();
  }

  private readonly handleViewportChange = (): void => {
    if (this.destroyed || this.winDrag || this.winResize) return;
    if (this.enabled) this.applyFabPosition();
    if (this.isOpen && this.backdropEl) {
      this.backdropEl.hidden = true;
      this.applyWinPosition();
      this.shell.scheduleMeasure();
    }
  };

  private readonly preventHandleTouchScroll = (event: TouchEvent): void => {
    const target = event.target as HTMLElement | null;
    if (target?.closest("[data-float-action]")) return;
    event.preventDefault();
  };

  private readonly preventResizeTouchScroll = (event: TouchEvent): void => {
    const target = event.target as HTMLElement | null;
    if (target?.closest("[data-resize]")) {
      event.preventDefault();
    }
  };

  private attachGlobalMoveListeners(): void {
    if (typeof window === "undefined") return;
    window.addEventListener("pointermove", this.handleGlobalPointerMove, { passive: false });
    window.addEventListener("pointerup", this.handleGlobalPointerUp);
    window.addEventListener("pointercancel", this.handleGlobalPointerUp);
  }

  private detachGlobalMoveListeners(): void {
    if (typeof window === "undefined") return;
    window.removeEventListener("pointermove", this.handleGlobalPointerMove);
    window.removeEventListener("pointerup", this.handleGlobalPointerUp);
    window.removeEventListener("pointercancel", this.handleGlobalPointerUp);
  }

  private readonly handleGlobalPointerMove = (event: PointerEvent): void => {
    if (this.winDrag && event.pointerId === this.winDrag.pointerId) {
      event.preventDefault();
      this.pendingMove = { clientX: event.clientX, clientY: event.clientY };
      this.scheduleMoveFrame();
    } else if (this.winResize && event.pointerId === this.winResize.pointerId) {
      event.preventDefault();
      this.pendingMove = { clientX: event.clientX, clientY: event.clientY };
      this.scheduleMoveFrame();
    }
  };

  private scheduleMoveFrame(): void {
    if (this.moveRaf !== null || typeof window === "undefined") return;
    this.moveRaf = window.requestAnimationFrame(() => {
      this.moveRaf = null;
      const move = this.pendingMove;
      this.pendingMove = null;
      if (!move || !this.winEl) return;
      if (this.winDrag) {
        this.applyDragFrame(move.clientX, move.clientY);
      } else if (this.winResize) {
        this.applyResizeFrame(move.clientX, move.clientY);
      }
    });
  }

  private readonly handleGlobalPointerUp = (event: PointerEvent): void => {
    if (this.winDrag && event.pointerId === this.winDrag.pointerId) {
      if (this.pendingMove) {
        this.applyDragFrame(this.pendingMove.clientX, this.pendingMove.clientY);
        this.pendingMove = null;
      }
      if (this.moveRaf !== null && typeof window !== "undefined") {
        window.cancelAnimationFrame(this.moveRaf);
        this.moveRaf = null;
      }
      this.winDrag = null;
      this.detachGlobalMoveListeners();
      this.winEl?.classList.remove("dragging");
      saveJson(WIN_STORAGE_KEY, this.winRect);
    } else if (this.winResize && event.pointerId === this.winResize.pointerId) {
      if (this.pendingMove) {
        this.applyResizeFrame(this.pendingMove.clientX, this.pendingMove.clientY);
        this.pendingMove = null;
      }
      if (this.moveRaf !== null && typeof window !== "undefined") {
        window.cancelAnimationFrame(this.moveRaf);
        this.moveRaf = null;
      }
      this.winResize = null;
      this.detachGlobalMoveListeners();
      this.winEl?.classList.remove("dragging");
      saveJson(WIN_STORAGE_KEY, this.winRect);
      this.shell.scheduleMeasure();
    }
  };

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (event.key === "Escape" && this.isOpen) {
      this.close({ dock: true });
    }
  };

  private readonly handleBackdropClick = (): void => {
    this.close({ dock: true });
  };

  private readonly handleHeadClick = (event: Event): void => {
    const target = event.target as HTMLElement | null;
    const btn = target?.closest<HTMLButtonElement>("[data-float-action]");
    if (!btn) return;
    const action = btn.dataset.floatAction;
    if (action === "close") {
      this.close({ dock: true });
    } else if (action === "dock") {
      this.close({ dock: true });
      this.onDockCb?.();
    }
  };

  private readonly handleFabClick = (): void => {
    if (this.suppressNextClick) {
      this.suppressNextClick = false;
      return;
    }
    this.toggle();
  };

  private readonly handleFabPointerDown = (event: PointerEvent): void => {
    if (this.nativeOrbWidget || !this.fabEl || event.button !== 0) return;
    const rect = this.fabEl.getBoundingClientRect();
    this.fabDrag = {
      pointerId: event.pointerId,
      startX: toLayoutPx(this.host, event.clientX),
      startY: toLayoutPx(this.host, event.clientY),
      originLeft: toLayoutPx(this.host, rect.left),
      originTop: toLayoutPx(this.host, rect.top),
      moved: false,
    };
    this.fabEl.setPointerCapture?.(event.pointerId);
  };

  private readonly handleFabPointerMove = (event: PointerEvent): void => {
    if (this.nativeOrbWidget || !this.fabEl || !this.fabDrag || event.pointerId !== this.fabDrag.pointerId) return;
    const dx = toLayoutPx(this.host, event.clientX) - this.fabDrag.startX;
    const dy = toLayoutPx(this.host, event.clientY) - this.fabDrag.startY;
    if (!this.fabDrag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    this.fabDrag.moved = true;
    this.fabEl.classList.add("dragging");

    const vp = this.getViewportLayout();
    const left = clamp(this.fabDrag.originLeft + dx, EDGE_MARGIN, vp.width - FAB_SIZE - EDGE_MARGIN);
    const top = clamp(this.fabDrag.originTop + dy, EDGE_MARGIN, vp.height - FAB_SIZE - EDGE_MARGIN);
    this.fabEl.style.left = `${Math.round(left)}px`;
    this.fabEl.style.top = `${Math.round(top)}px`;
  };

  private readonly handleFabPointerUp = (event: PointerEvent): void => {
    if (this.nativeOrbWidget || !this.fabEl || !this.fabDrag || event.pointerId !== this.fabDrag.pointerId) return;
    const drag = this.fabDrag;
    this.fabDrag = null;
    this.fabEl.releasePointerCapture?.(event.pointerId);
    this.fabEl.classList.remove("dragging");

    if (drag.moved) {
      this.suppressNextClick = true;
      const rect = this.fabEl.getBoundingClientRect();
      const vp = this.getViewportLayout();
      const centerX = toLayoutPx(this.host, rect.left) + FAB_SIZE / 2;
      this.fabPos = {
        side: centerX < vp.width / 2 ? "left" : "right",
        topRatio: clamp(toLayoutPx(this.host, rect.top) / vp.height, 0.08, 0.9),
      };
      saveJson(POS_STORAGE_KEY, this.fabPos);
      this.applyFabPosition();
    }
  };

  private readonly handleWinPointerDown = (event: PointerEvent): void => {
    if (!this.winEl || !this.winHeadEl || (event.pointerType === "mouse" && event.button !== 0)) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest("[data-float-action]") || target?.closest("[data-resize]")) return;
    const vp = this.getViewportLayout();
    const cur = this.readWinStyleRect();

    event.preventDefault();
    this.winDrag = {
      pointerId: event.pointerId,
      startX: event.clientX / vp.scale,
      startY: event.clientY / vp.scale,
      originLeft: cur.left,
      originTop: cur.top,
      width: cur.width,
      height: cur.height,
      scale: vp.scale,
    };
    this.winEl.classList.add("dragging");
    this.attachGlobalMoveListeners();
  };

  private applyDragFrame(clientX: number, clientY: number): void {
    if (!this.winEl || !this.winDrag) return;
    const d = this.winDrag;
    const vp = this.getViewportLayout();
    const margin = vp.isMobile ? 8 : EDGE_MARGIN;
    const dx = clientX / d.scale - d.startX;
    const dy = clientY / d.scale - d.startY;
    const left = clamp(Math.round(d.originLeft + dx), margin, Math.max(margin, vp.width - d.width - margin));
    const top = clamp(Math.round(d.originTop + dy), margin, Math.max(margin, vp.height - d.height - margin));
    this.winEl.style.left = `${left}px`;
    this.winEl.style.top = `${top}px`;
    this.winRect = { ...this.winRect, left, top };
  }

  private readonly handleResizePointerDown = (event: PointerEvent): void => {
    if (!this.winEl || (event.pointerType === "mouse" && event.button !== 0)) return;
    const handle = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-resize]");
    if (!handle) return;
    const dir = handle.dataset.resize as ResizeDir | undefined;
    if (!dir) return;
    const vp = this.getViewportLayout();
    const cur = this.readWinStyleRect();
    event.preventDefault();
    event.stopPropagation();
    this.winResize = {
      pointerId: event.pointerId,
      dir,
      startX: event.clientX / vp.scale,
      startY: event.clientY / vp.scale,
      originLeft: cur.left,
      originTop: cur.top,
      originWidth: cur.width,
      originHeight: cur.height,
      scale: vp.scale,
    };
    this.winEl.classList.add("dragging");
    this.attachGlobalMoveListeners();
  };

  private applyResizeFrame(clientX: number, clientY: number): void {
    if (!this.winEl || !this.winResize) return;
    const r = this.winResize;
    const vp = this.getViewportLayout();
    const margin = vp.isMobile ? 8 : EDGE_MARGIN;
    const dx = clientX / r.scale - r.startX;
    const dy = clientY / r.scale - r.startY;

    let left = r.originLeft;
    let top = r.originTop;
    let width = r.originWidth;
    let height = r.originHeight;

    if (r.dir === "r" || r.dir === "br") {
      width = clamp(r.originWidth + dx, MIN_WIN_W, vp.width - margin - left);
    }
    if (r.dir === "l" || r.dir === "bl") {
      const rightEdge = r.originLeft + r.originWidth;
      width = clamp(r.originWidth - dx, MIN_WIN_W, rightEdge - margin);
      left = rightEdge - width;
    }
    if (r.dir === "b" || r.dir === "br" || r.dir === "bl") {
      height = clamp(r.originHeight + dy, MIN_WIN_H, vp.height - margin - top);
    }
    if (r.dir === "t") {
      const bottomEdge = r.originTop + r.originHeight;
      height = clamp(r.originHeight - dy, MIN_WIN_H, bottomEdge - margin);
      top = bottomEdge - height;
    }

    left = Math.round(left);
    top = Math.round(top);
    width = Math.round(width);
    height = Math.round(height);
    this.winEl.style.left = `${left}px`;
    this.winEl.style.top = `${top}px`;
    this.winEl.style.width = `${width}px`;
    this.winEl.style.height = `${height}px`;
    this.winEl.classList.toggle("wc-compact-h", height <= 420);
    this.winRect = { ...this.winRect, left, top, width, height };
  }

  private readonly handleResizeReset = (event: Event): void => {
    const handle = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-resize]");
    if (!handle) return;
    this.winRect = {};
    saveJson(WIN_STORAGE_KEY, this.winRect);
    this.applyWinPosition();
    this.shell.scheduleMeasure();
  };
}
