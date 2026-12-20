import { RPC_METHODS, WEFT_KEY_VARIABLES } from '../../shared/constants';
import type {
  DecisionConnectionDTO,
  DecisionModelDTO,
  SpindleFrontendContext,
} from '../../shared/spindle';
import type {
  ChatState,
  DynamicModule,
  OwnershipMode,
  PresetBridgeSnapshot,
  WeftConfig,
} from '../../shared/types';
import { MountManager, clearContainerSafely, el } from '../mountManager';

export interface MoreViewCallbacks {
  onSaveConfig: (patch: Partial<WeftConfig>) => Promise<void>;
  onSaveModules: (modules: DynamicModule[]) => Promise<void>;
  onRebuildChat: () => Promise<void>;
  onUpdatePresetVar: (
    presetId: string,
    blockId: string,
    varName: string,
    value: unknown,
  ) => Promise<void>;
}

function mountSwitchControl(
  ctx: SpindleFrontendContext,
  mounts: MountManager,
  label: string,
  checked: boolean,
  onChange: (next: boolean) => void,
): HTMLElement {
  const row = el('div', 'weft-v4-control-row');
  if (ctx.components?.mountSwitch) {
    const host = el('div');
    mounts.track(
      ctx.components.mountSwitch(host, {
        label,
        checked,
        onChange: (val: boolean) => onChange(Boolean(val)),
      }),
    );
    row.append(host);
  } else {
    const lbl = document.createElement('label');
    lbl.className = 'weft-v4-row';
    lbl.style.justifyContent = 'space-between';
    const inp = document.createElement('input');
    inp.type = 'checkbox';
    inp.checked = checked;
    inp.onchange = () => onChange(inp.checked);
    lbl.append(el('span', 'weft-v4-control-label', label), inp);
    row.append(lbl);
  }
  return row;
}

function mountSelectControl(
  ctx: SpindleFrontendContext,
  mounts: MountManager,
  label: string,
  value: string,
  options: Array<{ value: string; label: string }>,
  onChange: (next: string) => void,
): HTMLElement {
  const row = el('div', 'weft-v4-control-row');
  row.append(el('div', 'weft-v4-control-label', label));

  if (ctx.components?.mountSelect) {
    const host = el('div');
    mounts.track(
      ctx.components.mountSelect(host, {
        value,
        options,
        onChange: (val: string) => onChange(String(val)),
      }),
    );
    row.append(host);
  } else {
    const select = document.createElement('select');
    select.className = 'weft-v4-select';
    for (const o of options) {
      const opt = document.createElement('option');
      opt.value = o.value;
      opt.textContent = o.label;
      if (o.value === value) opt.selected = true;
      select.append(opt);
    }
    select.onchange = () => onChange(select.value);
    row.append(select);
  }
  return row;
}

export async function renderMoreView(
  container: HTMLElement,
  mounts: MountManager,
  state: ChatState,
  config: WeftConfig,
  modules: DynamicModule[],
  presetSnapshot: PresetBridgeSnapshot | null,
  ctx: SpindleFrontendContext,
  callbacks: MoreViewCallbacks,
): Promise<void> {
  clearContainerSafely(container, mounts);

  // 1. Recovery & Maintenance
  const recCard = el('div', 'weft-v4-card weft-v4-card-accent');
  recCard.append(el('div', 'weft-v4-card-title', 'State & Recovery'));
  const rebuildBtn = el('button', 'weft-v4-btn weft-v4-btn-primary', 'Rebuild State from Chat');
  rebuildBtn.onclick = async () => {
    const confirmed = ctx.ui.showConfirm
      ? await ctx.ui.showConfirm({
          title: 'Rebuild Weft State?',
          message:
            'Replays all visible assistant messages in this chat through the v4 deterministic parsers to reconstruct Scene, Cast, World, and Codex cleanly.',
          confirmLabel: 'Rebuild',
          cancelLabel: 'Cancel',
        })
      : true;
    if (confirmed) {
      await callbacks.onRebuildChat();
      ctx.ui.toast?.('Weft state rebuilt from chat history', 'success');
    }
  };
  recCard.append(rebuildBtn);
  container.append(recCard);

  // 2. Ownership Modes (all 7 mechanics, default Assisted)
  const ownCard = el('div', 'weft-v4-card');
  ownCard.append(el('div', 'weft-v4-card-title', 'Mechanic Ownership'));
  const ownershipOptions = [
    { value: 'assisted', label: 'Assisted (Default)' },
    { value: 'preset', label: 'Preset Only (Read-only)' },
    { value: 'extension', label: 'Extension Primary' },
  ];
  const mechanics: Array<[keyof WeftConfig['ownership'], string]> = [
    ['sceneClock', 'Scene & Clock'],
    ['worldState', 'World Ledger (Threads / Seeds / Timers)'],
    ['relations', 'Relations'],
    ['status', 'Status & Quests'],
    ['choices', 'CYOA Choices'],
    ['dice', 'Dice Rolls'],
    ['timeskip', 'Timeskips'],
  ];
  for (const [key, label] of mechanics) {
    ownCard.append(
      mountSelectControl(ctx, mounts, label, config.ownership[key], ownershipOptions, (v) => {
        void callbacks.onSaveConfig({
          ownership: { ...config.ownership, [key]: v as OwnershipMode },
        });
      }),
    );
  }
  container.append(ownCard);

  // 3. Decision Model Director (Pre-Turn, Async Post-Turn, Connection, Model, Test button)
  const ddCard = el('div', 'weft-v4-card');
  ddCard.append(el('div', 'weft-v4-card-title', 'Decision Model Director'));
  ddCard.append(
    mountSwitchControl(
      ctx,
      mounts,
      'Enable Adaptive Decision Director',
      config.decisionDirector.enabled,
      (checked) =>
        void callbacks.onSaveConfig({
          decisionDirector: { ...config.decisionDirector, enabled: checked },
        }),
    ),
    mountSwitchControl(
      ctx,
      mounts,
      'Pre-Turn Batched Decision Pass',
      config.decisionDirector.preTurnEnabled,
      (checked) =>
        void callbacks.onSaveConfig({
          decisionDirector: { ...config.decisionDirector, preTurnEnabled: checked },
        }),
    ),
    mountSwitchControl(
      ctx,
      mounts,
      'Async Post-Turn Salience Pass',
      config.decisionDirector.postTurnEnabled,
      (checked) =>
        void callbacks.onSaveConfig({
          decisionDirector: { ...config.decisionDirector, postTurnEnabled: checked },
        }),
    ),
  );

  let connections: DecisionConnectionDTO[] = [];
  try {
    if (ctx.connections?.list) {
      connections = await ctx.connections.list({ kind: 'decision' });
    } else {
      connections = await ctx.rpc.call<DecisionConnectionDTO[]>(RPC_METHODS.LIST_DECISION_CONNECTIONS);
    }
  } catch {
    connections = [];
  }

  ddCard.append(
    mountSelectControl(
      ctx,
      mounts,
      'Decision Connection',
      config.decisionDirector.connectionId,
      [
        { value: '', label: 'Active Host Default' },
        ...connections.map((c) => ({ value: c.id, label: c.name || c.id })),
      ],
      (connId) =>
        void callbacks.onSaveConfig({
          decisionDirector: { ...config.decisionDirector, connectionId: connId },
        }),
    ),
  );

  if (config.decisionDirector.connectionId) {
    try {
      const models = await ctx.rpc.call<DecisionModelDTO[]>(RPC_METHODS.LIST_DECISION_MODELS, {
        connectionId: config.decisionDirector.connectionId,
      });
      if (Array.isArray(models) && models.length > 0) {
        ddCard.append(
          mountSelectControl(
            ctx,
            mounts,
            'Discovered Models',
            config.decisionDirector.model,
            [
              { value: '', label: 'Connection Default' },
              ...models.map((m) => ({
                value: m.id,
                label: `${m.label || m.id}${m.protocol ? ` [${m.protocol}]` : ''}`,
              })),
            ],
            (modelId) =>
              void callbacks.onSaveConfig({
                decisionDirector: { ...config.decisionDirector, model: modelId },
              }),
          ),
        );
      }
    } catch {
      // ignore if host doesn't expose model listing
    }
  }

  const modelRow = el('div', 'weft-v4-control-row');
  modelRow.append(el('div', 'weft-v4-control-label', 'Exact Decision Model ID'));
  const modelInp = document.createElement('input');
  modelInp.className = 'weft-v4-input';
  modelInp.placeholder = 'e.g. ~typesafe/jev-latest (leave blank for default)';
  modelInp.value = config.decisionDirector.model;
  modelInp.onchange = () =>
    void callbacks.onSaveConfig({
      decisionDirector: { ...config.decisionDirector, model: modelInp.value.trim() },
    });
  modelRow.append(modelInp);
  ddCard.append(modelRow);

  const testRow = el('div', 'weft-v4-row');
  const testBtn = el('button', 'weft-v4-btn weft-v4-btn-sm', 'Test Decision Model');
  const testStatus = el('span', 'weft-v4-sub', '');
  testBtn.onclick = async () => {
    testStatus.textContent = 'Testing...';
    const res = await ctx.rpc.call<{ ok: boolean; message: string }>(RPC_METHODS.TEST_DECISION_MODEL);
    testStatus.textContent = res?.message || (res?.ok ? 'Connected' : 'Failed');
    ctx.ui.toast?.(testStatus.textContent, res?.ok ? 'success' : 'warning');
  };
  testRow.append(testBtn, testStatus);
  ddCard.append(testRow);
  container.append(ddCard);

  // 4. Dynamic Modules Manager (Toggle, Add Custom, Delete)
  const modCard = el('div', 'weft-v4-card');
  modCard.append(el('div', 'weft-v4-card-title', 'Dynamic Director Modules'));
  for (const mod of modules) {
    const wrap = el('div', 'weft-v4-control-row');
    wrap.append(
      mountSwitchControl(ctx, mounts, `${mod.name} (${mod.category})`, mod.enabled, (checked) => {
        const next = modules.map((m) => (m.id === mod.id ? { ...m, enabled: checked } : m));
        void callbacks.onSaveModules(next);
      }),
    );
    const metaRow = el('div', 'weft-v4-row');
    metaRow.style.justifyContent = 'space-between';
    metaRow.append(el('span', 'weft-v4-sub', `Threshold ${mod.threshold.toFixed(2)}`));
    const delBtn = el('button', 'weft-v4-btn weft-v4-btn-sm weft-v4-btn-danger', 'Delete');
    delBtn.onclick = () => {
      const next = modules.filter((m) => m.id !== mod.id);
      void callbacks.onSaveModules(next);
    };
    metaRow.append(delBtn);
    wrap.append(metaRow);
    modCard.append(wrap);
  }

  // Inline Add Custom Module form
  const addDetails = document.createElement('details');
  const addSum = document.createElement('summary');
  addSum.textContent = '+ Add Custom Module';
  addSum.style.cursor = 'pointer';
  addSum.style.fontWeight = '600';
  addSum.style.padding = '6px 0';
  addDetails.append(addSum);

  const nameInp = document.createElement('input');
  nameInp.className = 'weft-v4-input';
  nameInp.placeholder = 'Module name (e.g. Noir Subtext)';
  const qInp = document.createElement('input');
  qInp.className = 'weft-v4-input';
  qInp.placeholder = 'Decision question (yes/no)';
  const dirInp = document.createElement('textarea');
  dirInp.className = 'weft-v4-textarea';
  dirInp.placeholder = 'Directive injected when triggered...';
  const addBtn = el('button', 'weft-v4-btn weft-v4-btn-sm weft-v4-btn-primary', 'Save Module');
  addBtn.onclick = async () => {
    const name = nameInp.value.trim();
    const question = qInp.value.trim();
    const directive = dirInp.value.trim();
    if (!name || !question || !directive) {
      ctx.ui.toast?.('Fill in name, question, and directive', 'warning');
      return;
    }
    const id = name.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    const next: DynamicModule[] = [
      ...modules,
      { id, name, category: 'custom', enabled: true, threshold: 0.6, question, directive },
    ];
    await callbacks.onSaveModules(next);
    ctx.ui.toast?.(`Added module "${name}"`, 'success');
  };
  const formWrap = el('div', 'weft-v4-card');
  formWrap.append(nameInp, qInp, dirInp, addBtn);
  addDetails.append(formWrap);
  modCard.append(addDetails);
  container.append(modCard);

  // 5. Guardrails & UI Preferences
  const guardCard = el('div', 'weft-v4-card');
  guardCard.append(el('div', 'weft-v4-card-title', 'Guardrails & Journal'));
  guardCard.append(
    mountSwitchControl(ctx, mounts, 'Heal Unclosed Weft XML Tags', config.guardrails.healUnclosedTags, (v) =>
      void callbacks.onSaveConfig({ guardrails: { ...config.guardrails, healUnclosedTags: v } }),
    ),
    mountSwitchControl(ctx, mounts, 'Enforce Midnight Clock Continuity', config.guardrails.enforceClockContinuity, (v) =>
      void callbacks.onSaveConfig({ guardrails: { ...config.guardrails, enforceClockContinuity: v } }),
    ),
    mountSwitchControl(ctx, mounts, 'Protect Lore Definitions from Stubs', config.guardrails.preserveLoreDefinitions, (v) =>
      void callbacks.onSaveConfig({ guardrails: { ...config.guardrails, preserveLoreDefinitions: v } }),
    ),
    mountSwitchControl(ctx, mounts, 'Strip [roll:*] Tags from History', config.guardrails.stripRollTagsFromHistory, (v) =>
      void callbacks.onSaveConfig({ guardrails: { ...config.guardrails, stripRollTagsFromHistory: v } }),
    ),
    mountSwitchControl(ctx, mounts, 'Expand Cast Secrets by Default', config.ui.showSecretsByDefault, (v) =>
      void callbacks.onSaveConfig({ ui: { ...config.ui, showSecretsByDefault: v } }),
    ),
  );
  container.append(guardCard);

  // 6. Two-Way Preset Quick Sync (switch, select, slider)
  if (presetSnapshot && presetSnapshot.presetId) {
    const pCard = el('div', 'weft-v4-card');
    const pHead = el('div', 'weft-v4-card-title');
    pHead.append(
      el('span', '', `Preset Sync: ${presetSnapshot.presetName}`),
      el('span', 'weft-v4-pill weft-v4-pill-dim', `rev ${presetSnapshot.cacheRevision ?? '?'}`),
    );
    pCard.append(pHead);

    const keySet = new Set<string>(WEFT_KEY_VARIABLES);
    const keyVars = presetSnapshot.variables.filter((v) => keySet.has(v.name));
    for (const v of keyVars) {
      if (v.type === 'switch') {
        pCard.append(
          mountSwitchControl(ctx, mounts, v.label, Number(v.value) === 1, (checked) => {
            void callbacks.onUpdatePresetVar(
              presetSnapshot.presetId!,
              v.blockId,
              v.name,
              checked ? 1 : 0,
            );
          }),
        );
      } else if (v.type === 'select' && v.options) {
        pCard.append(
          mountSelectControl(
            ctx,
            mounts,
            v.label,
            String(v.value ?? ''),
            v.options.map((o) => ({ value: o.id, label: o.label || o.id })),
            (val) => {
              void callbacks.onUpdatePresetVar(presetSnapshot.presetId!, v.blockId, v.name, val);
            },
          ),
        );
      } else if (v.type === 'slider') {
        const sRow = el('div', 'weft-v4-control-row');
        const lbl = el('div', 'weft-v4-control-label', `${v.label}: ${v.value}`);
        const rng = document.createElement('input');
        rng.type = 'range';
        rng.min = String(v.min ?? 0);
        rng.max = String(v.max ?? 100);
        rng.step = String(v.step ?? 1);
        rng.value = String(v.value ?? 0);
        rng.oninput = () => {
          lbl.textContent = `${v.label}: ${rng.value}`;
        };
        rng.onchange = () => {
          void callbacks.onUpdatePresetVar(
            presetSnapshot.presetId!,
            v.blockId,
            v.name,
            Number(rng.value),
          );
        };
        sRow.append(lbl, rng);
        pCard.append(sRow);
      }
    }
    container.append(pCard);
  }

  // 7. Diagnostics
  const diagCard = el('div', 'weft-v4-card');
  diagCard.append(el('div', 'weft-v4-card-title', 'Runtime Diagnostics'));
  const d = state.diagnostics;
  const lines = [
    `Decision Capability: ${d.decisionCapabilityAvailable ? 'Available' : 'Fallback only'}`,
    `Last Decision Mode: ${d.lastDecisionMode}${d.lastDecisionLatencyMs !== null ? ` (${d.lastDecisionLatencyMs}ms)` : ''}`,
    `Injected Modules: ${d.lastInjectedModules.join(', ') || 'None'}`,
    `Healed XML Tags: ${d.healedTagCount}`,
    `Last Preset ID: ${d.lastPresetId || 'None'}`,
  ];
  if (d.lastDecisionError) lines.push(`Last Decision Note: ${d.lastDecisionError}`);
  for (const line of lines) {
    diagCard.append(el('div', 'weft-v4-sub', line));
  }
  container.append(diagCard);
}
