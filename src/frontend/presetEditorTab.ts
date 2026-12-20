import { coercePresetVariableValue, extractPresetVariables } from '../backend/preset/schema';
import type { SpindleFrontendContext, UserPresetDTO } from '../shared/spindle';
import { MountManager, clearContainerSafely, el } from './mountManager';

export function registerWeftPresetEditorTab(ctx: SpindleFrontendContext): (() => void) | null {
  if (!ctx.ui.registerPresetEditorTab || !ctx.ui.presetEditor) return null;

  const editor = ctx.ui.presetEditor;
  const reg = ctx.ui.registerPresetEditorTab({
    id: 'weft_companion_preset_tab',
    title: 'Weft Companion',
    icon: 'book-open',
    render: (container) => {
      const mounts = new MountManager();

      const draw = (preset: UserPresetDTO | null) => {
        clearContainerSafely(container, mounts);
        container.className = 'weft-v4-shell';
        const body = el('div', 'weft-v4-body');

        if (!preset) {
          body.append(el('div', 'weft-v4-empty', 'Open a preset to edit Weft variables.'));
          container.append(body);
          return;
        }

        const vars = extractPresetVariables(preset);
        if (vars.length === 0) {
          body.append(el('div', 'weft-v4-empty', 'No prompt variables defined on this preset.'));
          container.append(body);
          return;
        }

        // Group variables by block
        const byBlock = new Map<string, typeof vars>();
        for (const v of vars) {
          const list = byBlock.get(v.blockId) ?? [];
          list.push(v);
          byBlock.set(v.blockId, list);
        }

        const applyUpdate = (blockId: string, varName: string, rawVal: unknown) => {
          editor.updatePreset((current) => {
            const block = current.prompt_order?.find((b) => b.id === blockId);
            const def = block?.variables?.find((d) => d.name === varName);
            const coerced = def ? coercePresetVariableValue(def, rawVal) : rawVal;
            const prevPv = current.metadata?.promptVariables ?? {};
            return {
              ...current,
              metadata: {
                ...(current.metadata ?? {}),
                promptVariables: {
                  ...prevPv,
                  [blockId]: {
                    ...(prevPv[blockId] ?? {}),
                    [varName]: coerced,
                  },
                },
              },
            };
          });
        };

        for (const [blockId, group] of byBlock.entries()) {
          const card = el('div', 'weft-v4-card');
          card.append(el('div', 'weft-v4-card-title', group[0].blockName));

          for (const v of group) {
            const row = el('div', 'weft-v4-control-row');
            if (v.type === 'switch') {
              if (ctx.components?.mountSwitch) {
                const host = el('div');
                mounts.track(
                  ctx.components.mountSwitch(host, {
                    label: v.label,
                    checked: Number(v.value) === 1,
                    onChange: (checked: boolean) => applyUpdate(blockId, v.name, checked ? 1 : 0),
                  }),
                );
                row.append(host);
              } else {
                const lbl = document.createElement('label');
                lbl.className = 'weft-v4-row';
                lbl.style.justifyContent = 'space-between';
                const cb = document.createElement('input');
                cb.type = 'checkbox';
                cb.checked = Number(v.value) === 1;
                cb.onchange = () => applyUpdate(blockId, v.name, cb.checked ? 1 : 0);
                lbl.append(el('span', 'weft-v4-control-label', v.label), cb);
                row.append(lbl);
              }
            } else if (v.type === 'select' && v.options) {
              row.append(el('div', 'weft-v4-control-label', v.label));
              if (ctx.components?.mountSelect) {
                const host = el('div');
                mounts.track(
                  ctx.components.mountSelect(host, {
                    value: String(v.value ?? ''),
                    options: v.options.map((o) => ({ value: o.id, label: o.label || o.id })),
                    onChange: (val: string) => applyUpdate(blockId, v.name, val),
                  }),
                );
                row.append(host);
              } else {
                const sel = document.createElement('select');
                sel.className = 'weft-v4-select';
                for (const o of v.options) {
                  const opt = document.createElement('option');
                  opt.value = o.id;
                  opt.textContent = o.label || o.id;
                  if (o.id === String(v.value ?? '')) opt.selected = true;
                  sel.append(opt);
                }
                sel.onchange = () => applyUpdate(blockId, v.name, sel.value);
                row.append(sel);
              }
            } else if (v.type === 'slider') {
              row.append(el('div', 'weft-v4-control-label', `${v.label}: ${v.value}`));
              const rng = document.createElement('input');
              rng.type = 'range';
              rng.min = String(v.min ?? 0);
              rng.max = String(v.max ?? 100);
              rng.step = String(v.step ?? 1);
              rng.value = String(v.value ?? 0);
              rng.onchange = () => applyUpdate(blockId, v.name, Number(rng.value));
              row.append(rng);
            } else {
              row.append(el('div', 'weft-v4-control-label', v.label));
              const inp = document.createElement(v.type === 'textarea' ? 'textarea' : 'input');
              inp.className = 'weft-v4-input';
              inp.value = String(v.value ?? '');
              inp.onchange = () => applyUpdate(blockId, v.name, inp.value);
              row.append(inp);
            }
            card.append(row);
          }

          body.append(card);
        }

        container.append(body);
      };

      draw(editor.getState()?.preset ?? null);
      const unsub = editor.onChange((st) => draw(st?.preset ?? null));

      return () => {
        unsub();
        mounts.destroyAll();
      };
    },
  });

  return () => reg.destroy();
}
