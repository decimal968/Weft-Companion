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
import type { CompanionTheme } from "../runtime/config";
import { ICONS } from "./icons";
import type { WeftJournalShell } from "./shell";
import { themeStyleVars } from "./themes";

const FLOAT_ROOT_ID = "weft-companion-float-root";
const POS_STORAGE_KEY = "weft_companion_fab_pos_v1";
const WIN_STORAGE_KEY = "weft_companion_float_win_v1";
const FAB_SIZE = 48;
const EDGE_MARGIN = 14;
const DRAG_THRESHOLD = 6;
const MOBILE_BREAKPOINT = 640;
const MIN_WIN_W = 300;
const MIN_WIN_H = 300;

interface FabPosition {
  side: "left" | "right";
  topRatio: number;
}

interface WinRect {
  left?: number;
  top?: number;
  width?: number;
  height?: number;
  mobileHeight?: number;
}

type ResizeDir = "t" | "l" | "r" | "b" | "bl" | "br";

export interface WeftFloatingLauncherOptions {
  shell: WeftJournalShell;
  drawerRoot: HTMLElement | null;
  onOpen?: () => void;
  onDockToDrawer?: () => void;
}

function readUiScale(): number {
  if (typeof window === "undefined") return 1;
  const raw = window.getComputedStyle(document.documentElement).getPropertyValue("--lumiverse-ui-scale");
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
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
  private readonly shell: WeftJournalShell;
  private readonly drawerRoot: HTMLElement | null;
  private readonly onOpenCb?: () => void;
  private readonly onDockCb?: () => void;

  private readonly rootEl: HTMLDivElement | null = null;
  private readonly backdropEl: HTMLDivElement | null = null;
  private readonly winEl: HTMLDivElement | null = null;
  private readonly winHeadEl: HTMLDivElement | null = null;
  private readonly winTitleMetaEl: HTMLSpanElement | null = null;
  private readonly winBodyEl: HTMLDivElement | null = null;
  private readonly fabEl: HTMLButtonElement | null = null;
  private readonly fabIconEl: HTMLSpanElement | null = null;
  private readonly fabBadgeEl: HTMLSpanElement | null = null;
  private readonly placeholderEl: HTMLDivElement | null = null;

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
  } | null = null;

  private suppressNextClick = false;
  private destroyed = false;

  constructor(opts: WeftFloatingLauncherOptions) {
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
        mobileHeight:
          typeof savedWin.mobileHeight === "number" && Number.isFinite(savedWin.mobileHeight)
            ? savedWin.mobileHeight
            : undefined,
      };
    }

    // Remove any stale root left by a hot reload
    document.getElementById(FLOAT_ROOT_ID)?.remove();

    const rootEl = document.createElement("div");
    rootEl.id = FLOAT_ROOT_ID;
    rootEl.className = "wc-float-root";
    rootEl.setAttribute("style", themeStyleVars(this.theme));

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
        <span class="wc-float-title">Weft Companion</span>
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
    winHeadEl.addEventListener("pointermove", this.handleWinPointerMove);
    winHeadEl.addEventListener("pointerup", this.handleWinPointerUp);
    winHeadEl.addEventListener("pointercancel", this.handleWinPointerUp);

    const winBodyEl = document.createElement("div");
    winBodyEl.className = "wc-float-body";

    const handlesHtml = [
      { dir: "t", cls: "wc-resize wc-resize-t", label: "Resize height" },
      { dir: "l", cls: "wc-resize wc-resize-l", label: "Resize width" },
      { dir: "r", cls: "wc-resize wc-resize-r", label: "Resize width" },
      { dir: "b", cls: "wc-resize wc-resize-b", label: "Resize height" },
      { dir: "bl", cls: "wc-resize wc-resize-bl", label: "Resize window" },
      { dir: "br", cls: "wc-resize wc-resize-br", label: "Resize window" },
    ];
    winEl.append(winHeadEl, winBodyEl);
    for (const h of handlesHtml) {
      const handle = document.createElement("div");
      handle.className = h.cls;
      handle.dataset.resize = h.dir;
      handle.setAttribute("aria-label", h.label);
      handle.title = "Drag to resize (double-click to reset)";
      winEl.appendChild(handle);
    }
    winEl.addEventListener("pointerdown", this.handleResizePointerDown);
    winEl.addEventListener("pointermove", this.handleResizePointerMove);
    winEl.addEventListener("pointerup", this.handleResizePointerUp);
    winEl.addEventListener("pointercancel", this.handleResizePointerUp);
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
    document.body.appendChild(rootEl);

    this.rootEl = rootEl;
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
  }

  private getViewportLayout(): { width: number; height: number; isMobile: boolean; scale: number } {
    const scale = readUiScale();
    const width = Math.max(280, Math.floor((window.innerWidth || 0) / scale));
    const vhRaw = window.visualViewport?.height ?? window.innerHeight ?? 0;
    const height = Math.max(320, Math.floor(Math.max(window.innerHeight || 0, vhRaw) / scale));
    return { width, height, isMobile: width <= MOBILE_BREAKPOINT, scale };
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
    if (vp.isMobile) {
      this.winEl.classList.remove("desktop");
      this.winEl.classList.add("mobile");
      this.winEl.style.left = "";
      this.winEl.style.top = "";
      this.winEl.style.width = "";
      if (this.winRect.mobileHeight) {
        const maxH = Math.max(MIN_WIN_H, vp.height - 96);
        const h = clamp(Math.round(this.winRect.mobileHeight), MIN_WIN_H, maxH);
        this.winEl.style.height = `${h}px`;
      } else {
        this.winEl.style.height = "";
      }
      return;
    }

    this.winEl.classList.remove("mobile");
    this.winEl.classList.add("desktop");
    const maxW = Math.max(MIN_WIN_W, vp.width - EDGE_MARGIN * 2);
    const maxH = Math.max(MIN_WIN_H, vp.height - EDGE_MARGIN * 2);
    const defaultW = Math.min(404, maxW);
    const defaultH = Math.min(680, Math.max(420, vp.height - 96));
    const width = clamp(Math.round(this.winRect.width ?? defaultW), MIN_WIN_W, maxW);
    const height = clamp(Math.round(this.winRect.height ?? defaultH), MIN_WIN_H, maxH);
    let left = this.winRect.left ?? (this.fabPos.side === "left" ? EDGE_MARGIN : vp.width - width - EDGE_MARGIN);
    let top = this.winRect.top ?? Math.max(56, vp.height - height - 76);
    left = clamp(Math.round(left), EDGE_MARGIN, Math.max(EDGE_MARGIN, vp.width - width - EDGE_MARGIN));
    top = clamp(Math.round(top), EDGE_MARGIN, Math.max(EDGE_MARGIN, vp.height - height - EDGE_MARGIN));
    this.winEl.style.width = `${width}px`;
    this.winEl.style.height = `${height}px`;
    this.winEl.style.left = `${left}px`;
    this.winEl.style.top = `${top}px`;
  }

  update(payload: BackendStatePayload): void {
    if (this.destroyed || !this.rootEl || !this.fabEl || !this.fabBadgeEl) return;

    this.theme = payload.config.theme;
    this.rootEl.setAttribute("style", themeStyleVars(this.theme));

    const show = payload.config.floatingButton !== false;
    this.enabled = show;
    this.fabEl.hidden = !show;
    if (!show && this.isOpen) {
      this.close({ dock: true });
    }

    const flagCount = payload.auditFlags.filter(f => !f.dismissed).length;
    if (flagCount > 0) {
      this.fabBadgeEl.textContent = flagCount > 9 ? "9+" : String(flagCount);
      this.fabBadgeEl.hidden = false;
    } else {
      this.fabBadgeEl.hidden = true;
    }

    if (this.winTitleMetaEl) {
      const turn = payload.publicView?.turn ?? 0;
      this.winTitleMetaEl.textContent = `T${turn}`;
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

    const vp = this.getViewportLayout();
    this.backdropEl.hidden = !vp.isMobile;
    this.winEl.hidden = false;
    this.applyWinPosition();

    // Put placeholder in drawer and move the single live shell into the floating window
    if (this.drawerRoot && this.placeholderEl) {
      this.drawerRoot.appendChild(this.placeholderEl);
    }
    this.shell.dockInto(this.winBodyEl, "floating");
    this.shell.resetScroll();

    this.fabEl.classList.add("active");
    this.fabEl.setAttribute("aria-expanded", "true");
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
    if (typeof window !== "undefined") {
      window.removeEventListener("resize", this.handleViewportChange);
      window.removeEventListener("keydown", this.handleKeyDown);
      window.visualViewport?.removeEventListener("resize", this.handleViewportChange);
    }
    this.backdropEl?.removeEventListener("click", this.handleBackdropClick);
    this.winHeadEl?.removeEventListener("click", this.handleHeadClick);
    this.winHeadEl?.removeEventListener("pointerdown", this.handleWinPointerDown);
    this.winHeadEl?.removeEventListener("pointermove", this.handleWinPointerMove);
    this.winHeadEl?.removeEventListener("pointerup", this.handleWinPointerUp);
    this.winHeadEl?.removeEventListener("pointercancel", this.handleWinPointerUp);
    this.winEl?.removeEventListener("pointerdown", this.handleResizePointerDown);
    this.winEl?.removeEventListener("pointermove", this.handleResizePointerMove);
    this.winEl?.removeEventListener("pointerup", this.handleResizePointerUp);
    this.winEl?.removeEventListener("pointercancel", this.handleResizePointerUp);
    this.winEl?.removeEventListener("dblclick", this.handleResizeReset);
    this.fabEl?.removeEventListener("click", this.handleFabClick);
    this.fabEl?.removeEventListener("pointerdown", this.handleFabPointerDown);
    this.fabEl?.removeEventListener("pointermove", this.handleFabPointerMove);
    this.fabEl?.removeEventListener("pointerup", this.handleFabPointerUp);
    this.fabEl?.removeEventListener("pointercancel", this.handleFabPointerUp);
    this.rootEl?.remove();
  }

  private readonly handleViewportChange = (): void => {
    if (this.destroyed) return;
    if (this.enabled) this.applyFabPosition();
    if (this.isOpen && this.backdropEl) {
      const vp = this.getViewportLayout();
      this.backdropEl.hidden = !vp.isMobile;
      this.applyWinPosition();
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
    if (!this.fabEl || event.button !== 0) return;
    const scale = readUiScale();
    const rect = this.fabEl.getBoundingClientRect();
    this.fabDrag = {
      pointerId: event.pointerId,
      startX: event.clientX / scale,
      startY: event.clientY / scale,
      originLeft: rect.left / scale,
      originTop: rect.top / scale,
      moved: false,
    };
    this.fabEl.setPointerCapture?.(event.pointerId);
  };

  private readonly handleFabPointerMove = (event: PointerEvent): void => {
    if (!this.fabEl || !this.fabDrag || event.pointerId !== this.fabDrag.pointerId) return;
    const scale = readUiScale();
    const dx = event.clientX / scale - this.fabDrag.startX;
    const dy = event.clientY / scale - this.fabDrag.startY;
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
    if (!this.fabEl || !this.fabDrag || event.pointerId !== this.fabDrag.pointerId) return;
    const drag = this.fabDrag;
    this.fabDrag = null;
    this.fabEl.releasePointerCapture?.(event.pointerId);
    this.fabEl.classList.remove("dragging");

    if (drag.moved) {
      this.suppressNextClick = true;
      const scale = readUiScale();
      const rect = this.fabEl.getBoundingClientRect();
      const vp = this.getViewportLayout();
      const centerX = rect.left / scale + FAB_SIZE / 2;
      this.fabPos = {
        side: centerX < vp.width / 2 ? "left" : "right",
        topRatio: clamp(rect.top / scale / vp.height, 0.08, 0.9),
      };
      saveJson(POS_STORAGE_KEY, this.fabPos);
      this.applyFabPosition();
    }
  };

  private readonly handleWinPointerDown = (event: PointerEvent): void => {
    if (!this.winEl || !this.winHeadEl || event.button !== 0) return;
    const target = event.target as HTMLElement | null;
    if (target?.closest("[data-float-action]")) return;
    const vp = this.getViewportLayout();
    if (vp.isMobile) return;

    const rect = this.winEl.getBoundingClientRect();
    this.winDrag = {
      pointerId: event.pointerId,
      startX: event.clientX / vp.scale,
      startY: event.clientY / vp.scale,
      originLeft: rect.left / vp.scale,
      originTop: rect.top / vp.scale,
    };
    this.winHeadEl.setPointerCapture?.(event.pointerId);
    this.winEl.classList.add("dragging");
  };

  private readonly handleWinPointerMove = (event: PointerEvent): void => {
    if (!this.winEl || !this.winDrag || event.pointerId !== this.winDrag.pointerId) return;
    const vp = this.getViewportLayout();
    const dx = event.clientX / vp.scale - this.winDrag.startX;
    const dy = event.clientY / vp.scale - this.winDrag.startY;
    const rect = this.winEl.getBoundingClientRect();
    const w = rect.width / vp.scale;
    const h = rect.height / vp.scale;
    const left = clamp(Math.round(this.winDrag.originLeft + dx), EDGE_MARGIN, Math.max(EDGE_MARGIN, vp.width - w - EDGE_MARGIN));
    const top = clamp(Math.round(this.winDrag.originTop + dy), EDGE_MARGIN, Math.max(EDGE_MARGIN, vp.height - h - EDGE_MARGIN));
    this.winEl.style.left = `${left}px`;
    this.winEl.style.top = `${top}px`;
    this.winRect = { ...this.winRect, left, top };
  };

  private readonly handleWinPointerUp = (event: PointerEvent): void => {
    if (!this.winEl || !this.winHeadEl || !this.winDrag || event.pointerId !== this.winDrag.pointerId) return;
    this.winDrag = null;
    this.winHeadEl.releasePointerCapture?.(event.pointerId);
    this.winEl.classList.remove("dragging");
    saveJson(WIN_STORAGE_KEY, this.winRect);
  };

  private readonly handleResizePointerDown = (event: PointerEvent): void => {
    if (!this.winEl || event.button !== 0) return;
    const handle = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-resize]");
    if (!handle) return;
    const dir = handle.dataset.resize as ResizeDir | undefined;
    if (!dir) return;
    const vp = this.getViewportLayout();
    if (vp.isMobile && dir !== "t") return;

    event.stopPropagation();
    const rect = this.winEl.getBoundingClientRect();
    this.winResize = {
      pointerId: event.pointerId,
      dir,
      startX: event.clientX / vp.scale,
      startY: event.clientY / vp.scale,
      originLeft: rect.left / vp.scale,
      originTop: rect.top / vp.scale,
      originWidth: rect.width / vp.scale,
      originHeight: rect.height / vp.scale,
    };
    handle.setPointerCapture?.(event.pointerId);
    this.winEl.classList.add("dragging");
  };

  private readonly handleResizePointerMove = (event: PointerEvent): void => {
    if (!this.winEl || !this.winResize || event.pointerId !== this.winResize.pointerId) return;
    const r = this.winResize;
    const vp = this.getViewportLayout();
    const dx = event.clientX / vp.scale - r.startX;
    const dy = event.clientY / vp.scale - r.startY;

    if (vp.isMobile) {
      const maxH = Math.max(MIN_WIN_H, vp.height - 96);
      const height = clamp(Math.round(r.originHeight - dy), MIN_WIN_H, maxH);
      this.winEl.style.height = `${height}px`;
      this.winRect = { ...this.winRect, mobileHeight: height };
      this.shell.scheduleMeasure();
      return;
    }

    let left = r.originLeft;
    let top = r.originTop;
    let width = r.originWidth;
    let height = r.originHeight;

    if (r.dir === "r" || r.dir === "br") {
      width = clamp(r.originWidth + dx, MIN_WIN_W, vp.width - EDGE_MARGIN - left);
    }
    if (r.dir === "l" || r.dir === "bl") {
      const rightEdge = r.originLeft + r.originWidth;
      width = clamp(r.originWidth - dx, MIN_WIN_W, rightEdge - EDGE_MARGIN);
      left = rightEdge - width;
    }
    if (r.dir === "b" || r.dir === "br" || r.dir === "bl") {
      height = clamp(r.originHeight + dy, MIN_WIN_H, vp.height - EDGE_MARGIN - top);
    }
    if (r.dir === "t") {
      const bottomEdge = r.originTop + r.originHeight;
      height = clamp(r.originHeight - dy, MIN_WIN_H, bottomEdge - EDGE_MARGIN);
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
    this.winRect = { ...this.winRect, left, top, width, height };
    this.shell.scheduleMeasure();
  };

  private readonly handleResizePointerUp = (event: PointerEvent): void => {
    if (!this.winEl || !this.winResize || event.pointerId !== this.winResize.pointerId) return;
    this.winResize = null;
    (event.target as HTMLElement | null)?.releasePointerCapture?.(event.pointerId);
    this.winEl.classList.remove("dragging");
    saveJson(WIN_STORAGE_KEY, this.winRect);
    this.shell.scheduleMeasure();
  };

  private readonly handleResizeReset = (event: Event): void => {
    const handle = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-resize]");
    if (!handle) return;
    const vp = this.getViewportLayout();
    if (vp.isMobile) {
      this.winRect = { ...this.winRect, mobileHeight: undefined };
    } else {
      this.winRect = { ...this.winRect, width: undefined, height: undefined };
    }
    saveJson(WIN_STORAGE_KEY, this.winRect);
    this.applyWinPosition();
    this.shell.scheduleMeasure();
  };
}
