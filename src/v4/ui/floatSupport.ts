/**
 * Weft Companion v4
 * Host geometry, visualViewport, and touch-scroll helpers for floating UI.
 *
 * - Prefers Lumiverse Spindle's native geometry helpers (`layoutViewportSize`,
 *   `toLayoutPx`) when exposed by the host; falls back to CSS UI scale math.
 * - Deduplicates inline visualViewport transform writes so mobile scroll events
 *   never trigger unnecessary layout or compositing work.
 * - Supports optional `setTouchScrollMode('native' | 'guarded')` on native
 *   Spindle float widgets without touching document-level scroll handlers.
 */

import type { TouchScrollMode } from "../runtime/config";
import type { SpindleFloatWidgetHandle, SpindleFrontendHost } from "../runtime/hostTypes";

const visualOffsetCache = new WeakMap<
  HTMLElement,
  { tx: string; ty: string; applied: string }
>();

export interface LayoutViewport {
  width: number;
  height: number;
  scale: number;
  isMobile: boolean;
}

export const MOBILE_FLOAT_BREAKPOINT = 640;

export function resolveTouchScrollMode(
  preference: TouchScrollMode,
  userAgent = typeof navigator !== "undefined" ? navigator.userAgent : "",
): "native" | "guarded" {
  if (preference === "native" || preference === "guarded") return preference;
  return /iPhone|iPod/i.test(userAgent) ? "native" : "guarded";
}

export function applyTouchScrollMode(
  widget: SpindleFloatWidgetHandle | null | undefined,
  preference: TouchScrollMode,
): boolean {
  if (!widget || typeof widget.setTouchScrollMode !== "function") return false;
  widget.setTouchScrollMode(resolveTouchScrollMode(preference));
  return true;
}

export function readUiScale(): number {
  if (typeof window === "undefined" || typeof document === "undefined") return 1;
  const raw = window.getComputedStyle(document.documentElement).getPropertyValue("--lumiverse-ui-scale");
  const parsed = Number.parseFloat(raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
}

export function toLayoutPx(host: SpindleFrontendHost | undefined, pixels: number): number {
  if (host?.ui?.geometry?.toLayoutPx) {
    const converted = host.ui.geometry.toLayoutPx(pixels);
    if (Number.isFinite(converted)) return converted;
  }
  const scale = readUiScale();
  return pixels / scale;
}

export function readLayoutViewport(host?: SpindleFrontendHost): LayoutViewport {
  const scale = readUiScale();
  if (host?.ui?.geometry?.layoutViewportSize) {
    const size = host.ui.geometry.layoutViewportSize();
    if (
      size &&
      Number.isFinite(size.width) &&
      Number.isFinite(size.height) &&
      size.width > 0 &&
      size.height > 0
    ) {
      const width = Math.max(280, Math.floor(size.width));
      const height = Math.max(320, Math.floor(size.height));
      return { width, height, scale, isMobile: width <= MOBILE_FLOAT_BREAKPOINT };
    }
  }

  if (typeof window === "undefined") {
    return { width: 390, height: 844, scale: 1, isMobile: true };
  }

  const width = Math.max(280, Math.floor((window.innerWidth || 0) / scale));
  const vhRaw = window.visualViewport?.height ?? window.innerHeight ?? 0;
  const height = Math.max(320, Math.floor(Math.max(window.innerHeight || 0, vhRaw) / scale));
  return { width, height, scale, isMobile: width <= MOBILE_FLOAT_BREAKPOINT };
}

/**
 * Applies a deduped translate3d offset matching `visualViewport.offsetLeft/Top`
 * so fixed floating panels stay anchored cleanly when a mobile keyboard opens.
 */
export function applyVisualViewportOffset(
  el: HTMLElement,
  host?: SpindleFrontendHost,
): void {
  if (typeof window === "undefined") return;
  const vv = window.visualViewport;
  const txNum = Math.round(toLayoutPx(host, vv?.offsetLeft ?? 0));
  const tyNum = Math.round(toLayoutPx(host, vv?.offsetTop ?? 0));
  const tx = `${txNum}px`;
  const ty = `${tyNum}px`;
  const value = txNum === 0 && tyNum === 0 ? "" : `translate3d(${tx},${ty},0)`;

  const prev = visualOffsetCache.get(el);
  if (prev && prev.tx === tx && prev.ty === ty && el.style.transform === prev.applied) {
    return;
  }
  el.style.transform = value;
  visualOffsetCache.set(el, { tx, ty, applied: el.style.transform });
}
