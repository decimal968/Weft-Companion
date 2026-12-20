import type { MountedComponentHandle } from '../shared/spindle';

/**
 * Tracks all native `ctx.components.mount*` React handles for a container so
 * `destroy()` is ALWAYS called before replacing DOM contents or unmounting.
 */
export class MountManager {
  private readonly handles: MountedComponentHandle[] = [];

  track(handle: MountedComponentHandle | null | undefined): void {
    if (handle && typeof handle.destroy === 'function') {
      this.handles.push(handle);
    }
  }

  destroyAll(): void {
    while (this.handles.length > 0) {
      const h = this.handles.pop();
      try {
        h?.destroy();
      } catch {
        // ignore host teardown errors
      }
    }
  }
}

export function clearContainerSafely(
  container: HTMLElement,
  mounts?: MountManager,
): void {
  mounts?.destroyAll();
  container.replaceChildren();
}

export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
