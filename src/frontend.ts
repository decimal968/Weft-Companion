import type { BackendStatePayload } from "./v4/backendApp";
import type { SpindleFrontendHost } from "./v4/runtime/hostTypes";
import { ICONS } from "./v4/ui/icons";
import { applyDialogueColorCss, removeDialogueColorCss } from "./v4/ui/dialogueColors";
import { WeftFloatingLauncher } from "./v4/ui/floating";
import { WeftJournalShell } from "./v4/ui/shell";

let cleanupFns: (() => void)[] = [];

export function setup(ctx: SpindleFrontendHost): () => void {
  ctx.deferReady?.();
  cleanupFns = [];

  let activeChatId: string | null = ctx.composer?.getState?.().chatId ?? null;
  let shell: WeftJournalShell | null = null;
  let floating: WeftFloatingLauncher | null = null;
  let presetTabRoot: HTMLElement | null = null;

  const drawerTab = ctx.ui?.registerDrawerTab?.({
    id: "weft_companion",
    title: "Weft Companion",
    shortName: "Weft",
    description: "The loom behind your story: live cast, scene clock, codex, preset bridge and Decision Director.",
    keywords: ["weft", "slowburn", "journal", "codex", "relations", "timeskip", "cyoa"],
    iconSvg: ICONS.inputAction,
  });

  const mountRoot = drawerTab?.root ?? drawerTab?.element ?? null;
  if (mountRoot) {
    shell = new WeftJournalShell(ctx, mountRoot);
    floating = new WeftFloatingLauncher({
      host: ctx,
      shell,
      drawerRoot: mountRoot,
      onOpen: () => {
        const liveChatId = ctx.composer?.getState ? (ctx.composer.getState().chatId ?? null) : activeChatId;
        activeChatId = liveChatId;
        ctx.sendToBackend({ type: "get_state", chatId: liveChatId });
      },
      onDockToDrawer: () => {
        drawerTab?.activate?.();
      },
    });
    if (drawerTab?.onActivate) {
      let activateTimers: ReturnType<typeof setTimeout>[] = [];
      const unsubActivate = drawerTab.onActivate(() => {
        floating?.close({ dock: true });
        for (const t of activateTimers) clearTimeout(t);
        activateTimers = [];
        shell?.scheduleMeasure();
        activateTimers.push(setTimeout(() => shell?.scheduleMeasure(), 120));
        activateTimers.push(setTimeout(() => shell?.scheduleMeasure(), 350));
        const liveChatId = ctx.composer?.getState ? (ctx.composer.getState().chatId ?? null) : activeChatId;
        activeChatId = liveChatId;
        ctx.sendToBackend({ type: "get_state", chatId: liveChatId });
      });
      cleanupFns.push(() => {
        for (const t of activateTimers) clearTimeout(t);
        activateTimers = [];
      });
      if (unsubActivate) cleanupFns.push(unsubActivate);
    }
    cleanupFns.push(() => floating?.destroy());
    cleanupFns.push(() => shell?.destroy());
    if (drawerTab?.destroy) cleanupFns.push(() => drawerTab.destroy?.());
  }

  // Extras input-bar shortcut to open the companion drawer quickly
  const inputAction = ctx.ui?.registerInputBarAction?.({
    id: "weft_open",
    label: "Weft Companion",
    iconSvg: ICONS.inputAction,
    enabled: true,
  });
  if (inputAction) {
    const unsubClick = inputAction.onClick?.(() => {
      drawerTab?.activate?.();
    });
    if (unsubClick) cleanupFns.push(unsubClick);
    if (inputAction.destroy) cleanupFns.push(() => inputAction.destroy?.());
  }

  // Native Preset Editor tab showing Weft Bridge compatibility status
  const presetTab = ctx.ui?.registerPresetEditorTab?.({
    id: "weft_bridge",
    title: "Weft Bridge",
    guide: "Live compatibility summary and conflict status for Weft Companion.",
  });
  if (presetTab?.root) {
    presetTabRoot = presetTab.root;
    presetTabRoot.textContent = "Weft Companion Bridge ready — open the Weft drawer to inspect or merge conflicts.";
    if (presetTab.destroy) cleanupFns.push(() => presetTab.destroy?.());
  }

  const updatePresetTabSummary = (payload: BackendStatePayload) => {
    if (!presetTabRoot) return;
    const conflicts = payload.conflicts.conflicts.filter(c => c.severity === "conflict").length;
    const version = payload.preset.hasNpcLives ? "v1.4.1" : payload.preset.versionHint ?? (payload.preset.isWeft ? "Weft" : "non-Weft");
    presetTabRoot.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.style.cssText = "padding:14px;display:flex;flex-direction:column;gap:8px;font-size:14px;";
    const title = document.createElement("strong");
    title.textContent = `Weft Companion Bridge · ${version}`;
    const info = document.createElement("div");
    info.textContent = !payload.preset.presetId
      ? `No active preset linked (${payload.preset.error ?? "unlinked"}).`
      : payload.preset.isWeft
        ? `${payload.preset.variables.length} schema variables synced · ${conflicts} conflict(s).`
        : "Active preset is not Weft Slow Burn (read-only mode).";
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Open Weft Companion";
    btn.style.cssText = "min-height:44px;padding:0 14px;border-radius:10px;border:1px solid currentColor;background:transparent;color:inherit;font-weight:600;cursor:pointer;align-self:flex-start;";
    btn.addEventListener("click", () => drawerTab?.activate?.());
    wrap.append(title, info, btn);
    presetTabRoot.appendChild(wrap);
  };

  const unsubBackend = ctx.onBackendMessage(raw => {
    if (!raw || typeof raw !== "object") return;
    const payload = raw as Record<string, unknown>;
    const type = payload.type;
    if ((type === "init_state" || type === "state_updated") && payload.publicView) {
      const statePayload = payload as unknown as BackendStatePayload;
      const isChatSwitch = statePayload.reason === "chat_switch";
      if (isChatSwitch) {
        activeChatId =
          statePayload.chatId && statePayload.chatId !== "__preview__"
            ? statePayload.chatId
            : null;
      } else if (
        statePayload.chatId &&
        activeChatId &&
        statePayload.chatId !== "__preview__" &&
        statePayload.chatId !== activeChatId
      ) {
        return;
      } else if (!activeChatId && statePayload.chatId && statePayload.chatId !== "__preview__") {
        activeChatId = statePayload.chatId;
      }
      shell?.update(statePayload);
      floating?.update(statePayload);
      applyDialogueColorCss(
        statePayload.config.dialogueColors !== false,
        statePayload.rawCast?.characters ?? [],
      );
      updatePresetTabSummary(statePayload);
      const flagCount = statePayload.auditFlags.filter(f => !f.dismissed).length;
      drawerTab?.setBadge?.(flagCount > 0 ? String(flagCount) : null);
    } else if (type === "toast") {
      const level = payload.level === "ok" || payload.level === "error" ? payload.level : "info";
      shell?.showToast(level, String(payload.text ?? ""));
    } else if (type === "decision_test") {
      shell?.setDecisionTest(Boolean(payload.ok), String(payload.message ?? ""));
    } else if (type === "prompt_preview" && payload.preview) {
      shell?.setPromptPreview(payload.preview as Parameters<WeftJournalShell["setPromptPreview"]>[0]);
    } else if (type === "sample_preview") {
      shell?.setSamplePreview(
        Boolean(payload.ok),
        String(payload.text ?? ""),
        payload.error ? String(payload.error) : null,
      );
    } else if (type === "backup_export" && typeof payload.json === "string") {
      shell?.exportBackupJson(payload.json);
    }
  });
  cleanupFns.push(unsubBackend);

  if (ctx.composer?.onChange && Number(ctx.host?.capabilities?.["composer-v1"] ?? 1) >= 1) {
    const unsubComposer = ctx.composer.onChange(st => {
      const nextId = st.chatId ?? null;
      if (nextId !== activeChatId) {
        activeChatId = nextId;
        ctx.sendToBackend({ type: "get_state", chatId: activeChatId });
      }
    });
    cleanupFns.push(unsubComposer);
  }

  ctx.ready?.();
  ctx.sendToBackend({ type: "get_state", chatId: activeChatId });

  if (!activeChatId && ctx.composer?.getState) {
    let tries = 0;
    const timer = setInterval(() => {
      const id = ctx.composer?.getState?.().chatId ?? null;
      if (id) {
        activeChatId = id;
        ctx.sendToBackend({ type: "get_state", chatId: id });
      }
      if (id || ++tries >= 40) clearInterval(timer);
    }, 1500);
    cleanupFns.push(() => clearInterval(timer));
  }

  return () => teardown(ctx);
}

export function teardown(ctx?: SpindleFrontendHost): void {
  for (const fn of cleanupFns) {
    try {
      fn();
    } catch {
      // ignore teardown errors
    }
  }
  cleanupFns = [];
  removeDialogueColorCss();
  ctx?.dom?.cleanup?.();
}
