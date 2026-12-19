// src/shared/constants.ts
var CARD_THEME_PALETTES = {
  crimson: { accent: "#c93b52", accentSoft: "rgba(201, 59, 82, 0.16)", bg: "#161114", border: "rgba(201, 59, 82, 0.35)", text: "#f4e9ec" },
  obsidian: { accent: "#9aa4b2", accentSoft: "rgba(154, 164, 178, 0.14)", bg: "#111317", border: "rgba(154, 164, 178, 0.3)", text: "#ebeff5" },
  amber: { accent: "#d99038", accentSoft: "rgba(217, 144, 56, 0.16)", bg: "#171410", border: "rgba(217, 144, 56, 0.35)", text: "#f7efe3" },
  emerald: { accent: "#3ba578", accentSoft: "rgba(59, 165, 120, 0.16)", bg: "#101714", border: "rgba(59, 165, 120, 0.35)", text: "#e8f5ef" },
  cobalt: { accent: "#4d82d6", accentSoft: "rgba(77, 130, 214, 0.16)", bg: "#10141c", border: "rgba(77, 130, 214, 0.35)", text: "#e8effa" },
  violet: { accent: "#9966d6", accentSoft: "rgba(153, 102, 214, 0.16)", bg: "#15111c", border: "rgba(153, 102, 214, 0.35)", text: "#f0e9fa" },
  rose: { accent: "#d66b8c", accentSoft: "rgba(214, 107, 140, 0.16)", bg: "#181215", border: "rgba(214, 107, 140, 0.35)", text: "#f9ebf0" },
  slate: { accent: "#7591a8", accentSoft: "rgba(117, 145, 168, 0.16)", bg: "#121619", border: "rgba(117, 145, 168, 0.32)", text: "#ebf1f5" },
  ivory: { accent: "#8c6d46", accentSoft: "rgba(140, 109, 70, 0.14)", bg: "#1a1815", border: "rgba(140, 109, 70, 0.35)", text: "#f5f0e6" }
};
var DEFAULT_WEFT_VARS = {
  content_mode: "explicit",
  card_theme: "crimson",
  bubble_style: "card",
  pace: "slow",
  reply_length: "short",
  paragraph_cap: 3,
  fall_speed: "slow",
  intimacy_gate: "earned",
  sex_pace: "linger",
  surprise_chance: 0.35,
  dice_mode: "off",
  interrupt_rate: "normal",
  backbone: "strong",
  address_culture: "auto",
  language: "english",
  system_mode: "off",
  anti_slop: "strict"
};
var DEFAULT_CONFIG = {
  enabled: true,
  decisionConnectionId: "",
  decisionModel: "",
  defaultsSaved: false,
  features: {
    preTurnDirector: true,
    dynamicModuleRouter: true,
    slowBurnGatekeeper: true,
    surpriseRoller: true,
    diceArbiter: true,
    postTurnStateEngine: true,
    semanticAuditor: true,
    clockValidator: true,
    xmlAutoHealer: true,
    slopTelemetry: true
  },
  surpriseSources: {
    anatomy: true,
    powers: true,
    personality: true,
    initiative: true,
    setting: true,
    mishap: true
  },
  thresholds: {
    ooc: 0.75,
    moduleRoute: 0.65,
    intimacyGate: 0.7,
    diceTrigger: 0.7,
    timerTrigger: 0.72,
    interruptTrigger: 0.72,
    milestone: 0.78,
    auditFlag: 0.8
  },
  intimacyThresholds: {
    minBond: 45,
    minSpark: 40
  },
  defaultWeftVars: { ...DEFAULT_WEFT_VARS }
};

// src/frontend/styles.ts
function buildWeftStyles(themeName) {
  const p = CARD_THEME_PALETTES[themeName] ?? CARD_THEME_PALETTES.crimson;
  return `
.wc, .wc * { box-sizing: border-box; min-width: 0; }
.wc {
  --a: ${p.accent};
  --a-soft: ${p.accentSoft};
  --a-line: ${p.border};
  --tx: ${p.text};
  --mu: rgba(255,255,255,0.55);
  --sf: rgba(14,12,15,0.78);
  --sf2: rgba(255,255,255,0.055);
  --ln: rgba(255,255,255,0.09);
  --bond: #34d399; --spark: #f472b6; --heat: #fb7185;
  font: 13px/1.4 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
  color: var(--tx);
  color-scheme: dark;
  display: flex; flex-direction: column;
  height: calc(100dvh - 132px); min-height: 380px; width: 100%;
}
:where(.wc) button { font: inherit; color: inherit; cursor: pointer; border: 0; background: none; padding: 0; -webkit-tap-highlight-color: transparent; }
.wc button:disabled { opacity: .4; cursor: default; }

/* status strip */
.wc-strip { display:flex; align-items:center; justify-content:space-between; gap:8px; padding:9px 14px; border-bottom:1px solid var(--ln); flex-shrink:0; }
.wc-clock { display:flex; align-items:center; gap:8px; font-weight:650; font-size:12.5px; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; }
.wc-led { width:8px; height:8px; border-radius:50%; background:#34d399; flex-shrink:0; }
.wc-led.off { background:#fbbf24; }
.wc-pills { display:flex; gap:6px; flex-shrink:0; }

/* scroll area */
.wc-scroll { flex:1; overflow-y:auto; overscroll-behavior:contain; padding:12px 12px 16px; display:flex; flex-direction:column; gap:10px; }

/* bottom tabs */
.wc-tabs { display:grid; grid-template-columns:repeat(5,1fr); border-top:1px solid var(--ln); flex-shrink:0; background:rgba(0,0,0,.25); }
.wc-tab { display:flex; flex-direction:column; align-items:center; gap:3px; padding:9px 2px 8px; font-size:10.5px; font-weight:650; color:var(--mu); border-top:2px solid transparent; margin-top:-1px; }
.wc-tab svg { width:20px; height:20px; fill:none; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round; }
.wc-tab.on { color:var(--a); border-top-color:var(--a); }
.wc-tab .dot { position:relative; }
.wc-tab .dot::after { content:''; position:absolute; top:-2px; right:-5px; width:7px; height:7px; border-radius:50%; background:#fbbf24; }

/* surfaces */
.wc-card { background:var(--sf); border:1px solid var(--ln); border-radius:14px; padding:12px; display:flex; flex-direction:column; gap:10px; }
.wc-card.hl { border-color:var(--a-line); }
.wc-card.warn { border-color:rgba(251,191,36,.45); background:rgba(251,191,36,.07); }
.wc-card.bad { border-color:rgba(248,113,113,.5); background:rgba(248,113,113,.08); }
button.wc-card { text-align:left; width:100%; }
.wc-h { font-size:10.5px; font-weight:750; letter-spacing:.07em; text-transform:uppercase; color:var(--mu); }
.wc-row { display:flex; align-items:center; justify-content:space-between; gap:8px; }
.wc-col { display:flex; flex-direction:column; gap:6px; }
.wc-mu { color:var(--mu); font-size:12px; }
.wc-big { font-size:17px; font-weight:750; line-height:1.2; }
.wc-wrap { white-space:normal; overflow-wrap:anywhere; }
.wc-empty { color:var(--mu); font-size:12px; padding:2px 0; }

/* pills & buttons */
.wc-pill { display:inline-flex; align-items:center; gap:4px; padding:3px 8px; border-radius:99px; font-size:10.5px; font-weight:700; letter-spacing:.03em; text-transform:uppercase; background:var(--sf2); color:var(--tx); border:1px solid var(--ln); white-space:nowrap; }
.wc-pill.a { background:var(--a-soft); border-color:var(--a-line); }
.wc-pill.ok { color:#6ee7b7; border-color:rgba(52,211,153,.35); background:rgba(52,211,153,.1); }
.wc-pill.warn { color:#fcd34d; border-color:rgba(251,191,36,.4); background:rgba(251,191,36,.1); }
.wc-pill.bad { color:#fca5a5; border-color:rgba(248,113,113,.4); background:rgba(248,113,113,.1); }
button.wc-pill { cursor:pointer; }
.wc-btn { min-height:38px; padding:0 14px; border-radius:10px; font-weight:700; background:var(--a); color:#fff; display:inline-flex; align-items:center; justify-content:center; gap:6px; }
.wc-btn.ghost { background:var(--sf2); border:1px solid var(--ln); color:var(--tx); }
.wc-btn.danger { color:#fca5a5; }
.wc-btn.sm { min-height:30px; padding:0 10px; font-size:12px; border-radius:8px; }
.wc-btn.block { width:100%; }
.wc-btns { display:flex; gap:8px; flex-wrap:wrap; }
.wc-btns > .wc-btn { flex:1; }
.wc-x { width:28px; height:28px; border-radius:8px; background:var(--sf2); border:1px solid var(--ln); font-weight:700; line-height:1; flex-shrink:0; }

/* inputs */
.wc-in, .wc-sel, .wc-ta { width:100%; min-height:38px; padding:8px 10px; border-radius:10px; background:rgba(0,0,0,.35); border:1px solid var(--ln); color:var(--tx); font:inherit; }
.wc-in:focus, .wc-sel:focus, .wc-ta:focus { outline:none; border-color:var(--a); }
.wc-ta { min-height:92px; resize:vertical; font-size:12px; }
.wc-lbl { font-size:11px; color:var(--mu); font-weight:650; }
.wc-grid2 { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
.wc-range { width:100%; accent-color:var(--a); }

/* switch */
.wc-sw { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:5px 0; }
.wc-sw input { appearance:none; -webkit-appearance:none; width:38px; height:22px; border-radius:99px; background:rgba(255,255,255,.16); position:relative; flex-shrink:0; margin:0; cursor:pointer; }
.wc-sw input::after { content:''; position:absolute; top:3px; left:3px; width:16px; height:16px; border-radius:50%; background:#fff; }
.wc-sw input:checked { background:var(--a); }
.wc-sw input:checked::after { left:19px; }

/* segmented control */
.wc-seg { display:flex; background:rgba(0,0,0,.35); border:1px solid var(--ln); border-radius:10px; padding:2px; gap:2px; }
.wc-seg button { flex:1; min-height:32px; padding:0 4px; border-radius:8px; font-size:11.5px; font-weight:650; color:var(--mu); text-transform:capitalize; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
.wc-seg button.on { background:var(--a); color:#fff; }

/* meters */
.wc-m { display:grid; grid-template-columns:42px 1fr 26px; align-items:center; gap:8px; }
.wc-m.nudge { grid-template-columns:42px 1fr 26px auto; }
.wc-m span:first-child { font-size:11px; color:var(--mu); font-weight:650; }
.wc-m span:nth-child(3) { text-align:right; font-weight:700; font-size:12px; }
.wc-bar { position:relative; height:7px; border-radius:99px; background:rgba(255,255,255,.1); }
.wc-bar i { position:absolute; left:0; top:0; bottom:0; border-radius:99px; }
.wc-bar.bond i { background:var(--bond); } .wc-bar.spark i { background:var(--spark); } .wc-bar.heat i { background:var(--heat); }
.wc-bar b { position:absolute; top:-3px; bottom:-3px; width:2px; background:#fff; opacity:.75; border-radius:1px; }
.wc-nudge { display:flex; gap:3px; }
.wc-nudge button { width:24px; height:24px; border-radius:7px; background:var(--sf2); border:1px solid var(--ln); font-weight:700; }

/* avatar */
.wc-av { width:38px; height:38px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-weight:800; font-size:16px; color:#111; flex-shrink:0; }

/* arc steps */
.wc-steps { display:grid; grid-template-columns:repeat(5,1fr); gap:4px; }
.wc-step { text-align:center; font-size:10px; font-weight:700; color:var(--mu); padding-top:6px; border-top:3px solid var(--ln); border-radius:2px; }
.wc-step.done { border-top-color:var(--a-line); color:var(--tx); }
.wc-step.now { border-top-color:var(--a); color:var(--a); }

/* list rows */
.wc-li { padding:8px 0; border-top:1px solid var(--ln); display:flex; flex-direction:column; gap:5px; }
.wc-li:first-of-type { border-top:0; padding-top:0; }
.wc-pre { margin:0; padding:8px; background:rgba(0,0,0,.35); border-radius:8px; font:11.5px/1.45 ui-monospace, Menlo, monospace; white-space:pre-wrap; overflow-wrap:anywhere; max-height:160px; overflow:auto; }
.wc-sw-row { display:flex; gap:7px; flex-wrap:wrap; }
.wc-swatch { width:26px; height:26px; border-radius:50%; border:2px solid transparent; }
.wc-swatch.on { border-color:#fff; }
.wc-fold { display:flex; align-items:center; justify-content:space-between; width:100%; padding:2px 0; }
.wc-fold span:last-child { color:var(--mu); font-size:16px; }
`;
}

// src/frontend/drawer.ts
var ARC_ORDER = ["setup", "escalation", "complication", "crisis", "resolution"];
var ARC_SHORT = { setup: "Setup", escalation: "Rising", complication: "Twist", crisis: "Crisis", resolution: "Resolve" };
var PHASES = ["Early Simmer", "Building", "Midpoint Tension", "Climax", "Breather"];
var VAR_GROUPS = [
  {
    title: "Story",
    vars: [
      { key: "pace", label: "Pace", opts: ["slow", "steady", "brisk"] },
      { key: "reply_length", label: "Reply length", opts: ["brief", "short", "medium", "long"] },
      { key: "fall_speed", label: "Fall speed", opts: ["realistic", "slow", "moderate", "fast"] },
      { key: "backbone", label: "Backbone", opts: ["standard", "strong", "unyielding"] }
    ]
  },
  {
    title: "Intimacy & dice",
    vars: [
      { key: "intimacy_gate", label: "Intimacy gate", opts: ["earned", "open", "override"] },
      { key: "sex_pace", label: "Sex pace", opts: ["quick", "normal", "linger", "drawn"] },
      { key: "content_mode", label: "Content", opts: ["explicit", "fade", "clean"] },
      { key: "dice_mode", label: "Dice", opts: ["off", "choices", "player", "everyone"] }
    ]
  },
  {
    title: "Style",
    vars: [
      { key: "bubble_style", label: "Bubbles", opts: ["off", "card", "rail", "novel", "letter"] },
      { key: "language", label: "Language", opts: ["english", "hinglish", "hindi"] },
      { key: "address_culture", label: "Address", opts: ["auto", "indian", "western"] },
      { key: "anti_slop", label: "Anti-slop", opts: ["off", "standard", "strict"] }
    ]
  }
];
var FEATURE_LABELS = {
  preTurnDirector: "Pre-turn director (Decision model)",
  dynamicModuleRouter: "Module router (texting, docs, props…)",
  slowBurnGatekeeper: "Slow-burn intimacy gate",
  surpriseRoller: "Intimate surprise roller",
  diceArbiter: "Dice on tapped choices (1d20)",
  postTurnStateEngine: "Post-turn meter engine",
  semanticAuditor: "Semantic auditor (godmode, slips…)",
  clockValidator: "Clock / weekday fixer",
  xmlAutoHealer: "XML tag healer",
  slopTelemetry: "Length & anti-slop linter"
};
var THRESHOLD_LABELS = {
  ooc: "OOC bypass",
  moduleRoute: "Module routing",
  intimacyGate: "Intimacy gate",
  diceTrigger: "Dice trigger",
  timerTrigger: "World-moves timer",
  interruptTrigger: "NPC interrupt",
  milestone: "3x milestone",
  auditFlag: "Audit flag floor"
};
var ICON = {
  now: '<svg viewBox="0 0 24 24"><path d="M3 12h4l3-8 4 16 3-8h4"/></svg>',
  cast: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.4c2.2.7 3.5 2.6 3.5 5.6"/></svg>',
  world: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>',
  codex: '<svg viewBox="0 0 24 24"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/></svg>',
  setup: '<svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>'
};
var TAB_LABEL = { now: "Now", cast: "Cast", world: "World", codex: "Codex", setup: "Setup" };
function esc(value) {
  return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
var signed = (n) => `${n >= 0 ? "+" : ""}${n}`;

class WeftDrawerController {
  ctx;
  root;
  view = "now";
  open = new Set(["vars-Story"]);
  showAddCast = false;
  codexQuery = "";
  cyoaIncludeRoll = true;
  statAllocDraft = {};
  state = null;
  config = null;
  modules = {};
  decisionsSupported = false;
  decisionTest = null;
  removeStyleFn = null;
  currentTheme = "";
  lastRendered = "";
  constructor(ctx, root) {
    this.ctx = ctx;
    this.root = root;
    this.root.addEventListener("click", (ev) => this.handleClick(ev));
    this.root.addEventListener("change", (ev) => this.handleChange(ev));
    this.root.addEventListener("input", (ev) => this.handleInput(ev));
    this.root.addEventListener("keydown", (ev) => this.handleKey(ev));
    this.applyTheme("crimson");
    this.render();
  }
  applyTheme(themeName) {
    if (this.currentTheme === themeName && this.removeStyleFn)
      return;
    this.currentTheme = themeName;
    try {
      this.removeStyleFn?.();
    } catch {}
    const css = buildWeftStyles(themeName);
    if (typeof this.ctx.dom?.addStyle === "function") {
      this.removeStyleFn = this.ctx.dom.addStyle(css) ?? null;
    } else {
      const styleEl = document.createElement("style");
      styleEl.setAttribute("data-weft-companion-style", "1");
      styleEl.textContent = css;
      document.head.appendChild(styleEl);
      this.removeStyleFn = () => styleEl.remove();
    }
  }
  destroy() {
    try {
      this.removeStyleFn?.();
    } catch {}
    this.removeStyleFn = null;
  }
  update(state, config, decisionsSupported, modules) {
    this.state = state;
    if (config)
      this.config = config;
    if (modules)
      this.modules = modules;
    if (typeof decisionsSupported === "boolean")
      this.decisionsSupported = decisionsSupported;
    this.applyTheme(state.weftVars.card_theme || "crimson");
    this.render();
  }
  updateConfig(config) {
    this.config = config;
    this.render();
  }
  updateModules(modules) {
    this.modules = modules;
    this.render();
  }
  setDecisionTest(res) {
    this.decisionTest = res;
    this.render();
  }
  send(msg) {
    this.ctx.sendToBackend({ ...msg, chatId: this.state?.chatId });
  }
  writeComposer(text, sendNow = false) {
    const composer = this.ctx.composer;
    if (!composer || (this.ctx.host?.capabilities?.["composer-v1"] ?? 1) < 1)
      return;
    if (!composer.getState().mounted)
      return;
    composer.setText(text);
    composer.focus();
    if (sendNow && typeof composer.send === "function")
      composer.send().catch(() => {});
  }
  patchConfig(patch) {
    if (!this.config)
      return;
    this.ctx.sendToBackend({ type: "update_config", chatId: this.state?.chatId, config: { ...this.config, ...patch } });
  }
  handleKey(ev) {
    const el = ev.target;
    if (ev.key === "Enter" && el?.id === "wc-new-timer")
      this.addTimer();
  }
  addTimer() {
    const input = this.root.querySelector("#wc-new-timer");
    const kind = this.root.querySelector("#wc-new-timer-kind")?.value || "timer";
    const label = input?.value.trim();
    if (!label)
      return;
    this.send({ type: "add_timer", label, kind });
    if (input)
      input.value = "";
  }
  handleClick(ev) {
    const target = ev.target?.closest("[data-action]");
    if (!target || !this.state)
      return;
    const d = target.dataset;
    const action = d.action;
    const st = this.state;
    switch (action) {
      case "nav":
        this.view = d.view;
        this.render();
        return;
      case "fold":
        if (d.sec) {
          if (this.open.has(d.sec))
            this.open.delete(d.sec);
          else
            this.open.add(d.sec);
        }
        this.render();
        return;
      case "toggle-add-cast":
        this.showAddCast = !this.showAddCast;
        this.render();
        return;
      case "set-var":
        if (d.key && d.val !== undefined)
          this.send({ type: "set_weft_vars", vars: { [d.key]: d.val } });
        return;
      case "sync-preset":
        this.send({ type: "sync_preset" });
        return;
      case "test-decision":
        this.decisionTest = "running";
        this.ctx.sendToBackend({ type: "test_decision", chatId: st.chatId });
        this.render();
        return;
      case "save-vars-default":
        this.send({ type: "save_vars_as_default" });
        return;
      case "reset-chat-vars":
        this.send({ type: "reset_chat_vars" });
        return;
      case "cyoa-pick": {
        const choice = st.lastChoices.find((c) => String(c.index) === d.index);
        if (!choice)
          return;
        this.writeComposer(`${choice.text} [roll:${this.cyoaIncludeRoll ? choice.kind : "none"}]`, d.send === "1");
        return;
      }
      case "nudge-meter":
        this.send({ type: "nudge_npc_meter", name: d.npc, field: d.field, delta: Number(d.delta) });
        return;
      case "toggle-present": {
        const npc = d.npc ? st.npcs[d.npc] : undefined;
        if (npc)
          this.send({ type: "upsert_npc", name: npc.name, present: !npc.present });
        return;
      }
      case "delete-npc":
        this.send({ type: "delete_npc", name: d.npc });
        return;
      case "add-npc": {
        const val = (id) => this.root.querySelector(id)?.value.trim() ?? "";
        const name = val("#wc-npc-name");
        if (!name)
          return;
        this.send({ type: "upsert_npc", name, role: val("#wc-npc-role") || "Cast", address: val("#wc-npc-address") || name });
        this.showAddCast = false;
        this.render();
        return;
      }
      case "insert-skip": {
        const span = (d.preset || this.root.querySelector("#wc-skip-span")?.value || "Next morning").trim();
        const act = (this.root.querySelector("#wc-skip-activity")?.value || "").trim();
        this.writeComposer(act ? `[Skip: ${span} | ${act}]` : `[Skip: ${span}]`, d.send === "1");
        this.view = "now";
        this.render();
        return;
      }
      case "add-timer":
        this.addTimer();
        return;
      case "toggle-timer":
        this.send({ type: "toggle_timer", id: d.id });
        return;
      case "delete-codex":
        this.send({ type: "delete_codex_entry", collection: d.collection, id: d.id });
        return;
      case "alloc-stat": {
        if (!d.stat || !d.delta)
          return;
        const delta = Number(d.delta);
        const spent = Object.values(this.statAllocDraft).reduce((a, b) => a + b, 0);
        const cur = this.statAllocDraft[d.stat] ?? 0;
        if (delta > 0 && spent >= (st.statusWindow?.points ?? 0))
          return;
        if (delta < 0 && cur <= 0)
          return;
        this.statAllocDraft[d.stat] = cur + delta;
        this.render();
        return;
      }
      case "insert-allocate": {
        const entries = Object.entries(this.statAllocDraft).filter(([, v]) => v > 0).map(([k, v]) => `${k} +${v}`);
        if (entries.length === 0)
          return;
        this.writeComposer(`[Allocate: ${entries.join(", ")}]`, true);
        this.statAllocDraft = {};
        this.render();
        return;
      }
      case "insert-fix":
        this.writeComposer(`((OOC: Please revise the previous reply to fix this Weft rule slip: ${d.detail}))`);
        return;
      case "dismiss-flag":
        this.send({ type: "dismiss_flag", code: d.code });
        return;
      case "save-modules": {
        const next = { ...this.modules };
        this.root.querySelectorAll("[data-module-key]").forEach((ta) => {
          if (ta.dataset.moduleKey)
            next[ta.dataset.moduleKey] = ta.value;
        });
        this.ctx.sendToBackend({ type: "save_modules", modules: next });
        return;
      }
    }
  }
  handleChange(ev) {
    const el = ev.target;
    if (!el || !this.state)
      return;
    const d = el.dataset;
    if (el.id === "wc-cyoa-roll-toggle") {
      this.cyoaIncludeRoll = el.checked;
      return;
    }
    if (d.weftVar) {
      this.send({ type: "set_weft_vars", vars: { [d.weftVar]: el.type === "range" ? Number(el.value) : el.value } });
      return;
    }
    if (d.arcPhase) {
      this.send({ type: "set_arc_phase", [d.arcPhase]: el.value });
      return;
    }
    if (d.npcColor && d.npcName) {
      this.send({ type: "upsert_npc", name: d.npcName, color: el.value });
      return;
    }
    if (!this.config)
      return;
    if (d.featureToggle) {
      const k = d.featureToggle;
      this.patchConfig({ features: { ...this.config.features, [k]: el.checked } });
    } else if (d.surpriseSource) {
      const k = d.surpriseSource;
      this.patchConfig({ surpriseSources: { ...this.config.surpriseSources, [k]: el.checked } });
    } else if (d.thresholdKey) {
      const k = d.thresholdKey;
      this.patchConfig({ thresholds: { ...this.config.thresholds, [k]: Number(el.value) } });
    } else if (d.intimacyKey) {
      const k = d.intimacyKey;
      this.patchConfig({ intimacyThresholds: { ...this.config.intimacyThresholds, [k]: Number(el.value) } });
    } else if (el.id === "wc-decision-conn" || el.id === "wc-decision-model") {
      this.decisionTest = null;
      this.patchConfig({
        decisionConnectionId: this.root.querySelector("#wc-decision-conn")?.value.trim() ?? "",
        decisionModel: this.root.querySelector("#wc-decision-model")?.value.trim() ?? ""
      });
    }
  }
  handleInput(ev) {
    const el = ev.target;
    if (el?.id === "wc-codex-search") {
      this.codexQuery = el.value.trim().toLowerCase();
      this.render();
    }
  }
  render() {
    if (!this.state) {
      this.root.innerHTML = `<div class="wc"><div class="wc-scroll"><div class="wc-card"><div class="wc-mu">Connecting to Weft Companion…</div></div></div></div>`;
      return;
    }
    const st = this.state;
    const sync = st.presetSync;
    const dt = this.decisionTest;
    const decisionBad = !this.decisionsSupported || typeof dt === "object" && dt !== null && !dt.ok;
    const strip = `
      <div class="wc-strip">
        <div class="wc-clock"><span class="wc-led ${this.decisionsSupported ? "" : "off"}"></span><span>${esc(st.clock?.raw || `Turn ${st.turnCount}`)}</span></div>
        <div class="wc-pills">
          <button class="wc-pill ${decisionBad ? "warn" : "ok"}" data-action="nav" data-view="setup">${this.decisionsSupported ? "AI" : "No AI"}</button>
          <span class="wc-pill ${sync?.connected ? "ok" : ""}">${sync?.connected ? "Preset" : "No preset"}</span>
        </div>
      </div>`;
    const body = {
      now: () => this.renderNow(st),
      cast: () => this.renderCast(st),
      world: () => this.renderWorld(st),
      codex: () => this.renderCodex(st),
      setup: () => this.renderSetup(st)
    };
    const tabs = Object.keys(TAB_LABEL).map((k) => `
        <button class="wc-tab ${this.view === k ? "on" : ""}" data-action="nav" data-view="${k}">
          <span class="${k === "setup" && decisionBad ? "dot" : ""}">${ICON[k]}</span>${TAB_LABEL[k]}
        </button>`).join("");
    const key = this.view;
    const scrollTop = key === this.lastRendered ? this.root.querySelector(".wc-scroll")?.scrollTop ?? 0 : 0;
    const form = this.captureForm();
    this.root.innerHTML = `<div class="wc">${strip}<div class="wc-scroll">${body[this.view]()}</div><nav class="wc-tabs">${tabs}</nav></div>`;
    this.lastRendered = key;
    const sc = this.root.querySelector(".wc-scroll");
    if (sc && scrollTop)
      sc.scrollTop = scrollTop;
    this.restoreForm(form);
  }
  captureForm() {
    const values = new Map;
    let focus = null;
    let selStart = null;
    let selEnd = null;
    const rootNode = this.root.getRootNode();
    const active = rootNode.activeElement ?? document.activeElement;
    this.root.querySelectorAll("input[id], textarea[id], select[id], textarea[data-module-key]").forEach((el) => {
      if (el instanceof HTMLInputElement && ["checkbox", "radio", "range", "color"].includes(el.type))
        return;
      const k = el.id || `module:${el.dataset.moduleKey}`;
      values.set(k, el.value);
      if (el === active) {
        focus = k;
        if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
          selStart = el.selectionStart;
          selEnd = el.selectionEnd;
        }
      }
    });
    return { values, focus, selStart, selEnd };
  }
  restoreForm(form) {
    const find = (k) => k.startsWith("module:") ? this.root.querySelector(`textarea[data-module-key="${CSS.escape(k.slice(7))}"]`) : this.root.querySelector(`#${CSS.escape(k)}`);
    for (const [k, v] of form.values) {
      const el = find(k);
      if (el && el.value !== v)
        el.value = v;
    }
    if (form.focus) {
      const el = find(form.focus);
      if (el) {
        el.focus();
        if ((el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) && form.selStart !== null) {
          try {
            el.setSelectionRange(form.selStart, form.selEnd ?? form.selStart);
          } catch {}
        }
      }
    }
  }
  meter(label, field, value, tick, npcName) {
    const nudge = npcName ? `<span class="wc-nudge"><button data-action="nudge-meter" data-npc="${esc(npcName)}" data-field="${field}" data-delta="-5">−</button><button data-action="nudge-meter" data-npc="${esc(npcName)}" data-field="${field}" data-delta="5">+</button></span>` : "";
    return `
      <div class="wc-m ${npcName ? "nudge" : ""}">
        <span>${label}</span>
        <div class="wc-bar ${field}"><i style="width:${value}%"></i>${typeof tick === "number" ? `<b style="left:${tick}%"></b>` : ""}</div>
        <span>${value}</span>${nudge}
      </div>`;
  }
  avatar(n) {
    return `<span class="wc-av" style="background:${esc(n.color)}">${esc(n.name.slice(0, 1).toUpperCase())}</span>`;
  }
  seg(key, opts, current) {
    const cur = String(current ?? "").toLowerCase();
    const all = opts.includes(cur) || !cur ? opts : [cur, ...opts];
    return `<div class="wc-seg">${all.map((o) => `<button class="${o === cur ? "on" : ""}" data-action="set-var" data-key="${key}" data-val="${esc(o)}">${esc(o)}</button>`).join("")}</div>`;
  }
  fold(sec, title, inner) {
    const isOpen = this.open.has(sec);
    return `
      <div class="wc-card">
        <button class="wc-fold" data-action="fold" data-sec="${sec}"><span class="wc-h">${title}</span><span>${isOpen ? "▾" : "▸"}</span></button>
        ${isOpen ? inner : ""}
      </div>`;
  }
  renderNow(st) {
    const npcs = Object.values(st.npcs);
    const inScene = npcs.filter((n) => n.present);
    const lead = inScene[0] ?? npcs[0] ?? null;
    const minBond = this.config?.intimacyThresholds.minBond;
    const minSpark = this.config?.intimacyThresholds.minSpark;
    const dt = this.decisionTest;
    const arcIdx = Math.max(0, ARC_ORDER.indexOf(st.arc));
    const flags = (st.lastTelemetry?.auditFlags ?? []).filter((f) => !f.dismissed);
    const out = [];
    if (!this.decisionsSupported || typeof dt === "object" && dt !== null && !dt.ok) {
      out.push(`
        <button class="wc-card warn" data-action="nav" data-view="setup">
          <div class="wc-row"><strong>Decision model not working</strong><span class="wc-pill warn">Set up ›</span></div>
          <div class="wc-mu wc-wrap">${!this.decisionsSupported ? "This Lumiverse build exposes no Decisions API, so only the deterministic features run." : esc(typeof dt === "object" && dt ? dt.error || "Test failed" : "")} Tap to fix.</div>
        </button>`);
    }
    for (const f of flags) {
      out.push(`
        <div class="wc-card bad">
          <div class="wc-row"><strong>${esc(f.label)}</strong><button class="wc-x" data-action="dismiss-flag" data-code="${esc(f.code)}">×</button></div>
          <div class="wc-mu wc-wrap">${esc(f.detail)}</div>
          <button class="wc-btn ghost sm" data-action="insert-fix" data-detail="${esc(f.detail)}">Draft an OOC fix</button>
        </div>`);
    }
    if (lead) {
      out.push(`
        <button class="wc-card hl" data-action="nav" data-view="cast">
          <div class="wc-row">
            <div class="wc-row" style="justify-content:flex-start;gap:10px;">
              ${this.avatar(lead)}
              <div><div class="wc-big">${esc(lead.name)}</div><div class="wc-mu">${esc(lead.role)} · “${esc(lead.address)}”</div></div>
            </div>
            <span class="wc-pill">${inScene.length} here ›</span>
          </div>
          ${this.meter("Bond", "bond", lead.bond, minBond)}
          ${this.meter("Spark", "spark", lead.spark, minSpark)}
          ${this.meter("Heat", "heat", lead.heat)}
        </button>`);
    } else {
      out.push(`
        <div class="wc-card hl">
          <div class="wc-big">Nothing tracked yet</div>
          <div class="wc-mu wc-wrap">Play a turn and the cast, clock and codex fill in from the reply's tags. Or add someone by hand.</div>
          <button class="wc-btn" data-action="nav" data-view="cast">+ Add cast</button>
        </div>`);
    }
    const t = st.lastTelemetry;
    out.push(`
      <div class="wc-card">
        <div class="wc-row"><span class="wc-h">Story</span><span class="wc-pill a">${esc(st.phase)}</span></div>
        <div class="wc-steps">${ARC_ORDER.map((a, i) => `<span class="wc-step ${i < arcIdx ? "done" : i === arcIdx ? "now" : ""}">${ARC_SHORT[a]}</span>`).join("")}</div>
        <div class="wc-row">
          <span class="wc-mu wc-wrap">${esc([st.place, st.weather].filter(Boolean).join(" · ") || "Location appears after the first <place> tag")}</span>
          ${t ? `<span class="wc-mu" style="flex-shrink:0;">${t.words}/${t.wordCap}w${t.slopHits.length ? ` · ${t.slopHits.length} slop` : ""}</span>` : ""}
        </div>
      </div>`);
    if (st.lastChoices.length > 0) {
      out.push(`
        <div class="wc-card">
          <div class="wc-row">
            <span class="wc-h">Choices</span>
            <label class="wc-sw" style="gap:8px;padding:0;"><span class="wc-mu">Roll</span><input id="wc-cyoa-roll-toggle" type="checkbox" ${this.cyoaIncludeRoll ? "checked" : ""} /></label>
          </div>
          ${st.lastChoices.slice(0, 5).map((c) => `
            <div class="wc-li">
              <div class="wc-row"><span class="wc-pill a">${esc(c.kind)}</span>
                <div class="wc-btns" style="flex:0 0 auto;">
                  <button class="wc-btn ghost sm" data-action="cyoa-pick" data-index="${c.index}" data-send="0">Edit</button>
                  <button class="wc-btn sm" data-action="cyoa-pick" data-index="${c.index}" data-send="1">Send</button>
                </div>
              </div>
              <div class="wc-wrap">${esc(c.text)}</div>
            </div>`).join("")}
        </div>`);
    }
    out.push(`
      <div class="wc-btns">
        <button class="wc-btn ghost" data-action="nav" data-view="world">⏩ Timeskip</button>
        <button class="wc-btn ghost" data-action="sync-preset">↻ Sync preset</button>
      </div>`);
    return out.join("");
  }
  renderCast(st) {
    const npcs = Object.values(st.npcs).sort((a, b) => Number(b.present) - Number(a.present));
    const minBond = this.config?.intimacyThresholds.minBond ?? 45;
    const minSpark = this.config?.intimacyThresholds.minSpark ?? 40;
    const add = this.showAddCast ? `
      <div class="wc-card hl">
        <span class="wc-h">New or update character</span>
        <input id="wc-npc-name" class="wc-in" placeholder="Name (e.g. Aarav)" />
        <div class="wc-grid2">
          <input id="wc-npc-role" class="wc-in" placeholder="Role" />
          <input id="wc-npc-address" class="wc-in" placeholder="Address (yaar, didi…)" />
        </div>
        <div class="wc-btns"><button class="wc-btn ghost" data-action="toggle-add-cast">Cancel</button><button class="wc-btn" data-action="add-npc">Save</button></div>
      </div>` : `<button class="wc-btn ghost block" data-action="toggle-add-cast">+ Add character</button>`;
    const cards = npcs.length ? npcs.map((n) => `
      <div class="wc-card" style="${n.present ? `border-color:${esc(n.color)}55;` : "opacity:.7;"}">
        <div class="wc-row">
          <div class="wc-row" style="justify-content:flex-start;gap:10px;">
            ${this.avatar(n)}
            <div><div class="wc-big" style="font-size:15px;">${esc(n.name)}</div><div class="wc-mu">${esc(n.role)} · “${esc(n.address)}”</div></div>
          </div>
          <button class="wc-pill ${n.present ? "ok" : ""}" data-action="toggle-present" data-npc="${esc(n.name)}">${n.present ? "In scene" : "Off"}</button>
        </div>
        ${this.meter("Bond", "bond", n.bond, minBond, n.name)}
        ${this.meter("Spark", "spark", n.spark, minSpark, n.name)}
        ${this.meter("Heat", "heat", n.heat, undefined, n.name)}
        <div class="wc-row">
          <span class="wc-mu">${n.mood && n.mood !== "Neutral" ? esc(n.mood) : `Gate: ${minBond} bond / ${minSpark} spark`}</span>
          <div class="wc-row" style="gap:8px;">
            <input type="color" value="${esc(n.color)}" data-npc-color="1" data-npc-name="${esc(n.name)}" style="width:28px;height:28px;border:0;background:none;padding:0;" />
            <button class="wc-btn ghost sm danger" data-action="delete-npc" data-npc="${esc(n.name)}">Remove</button>
          </div>
        </div>
      </div>`).join("") : `<div class="wc-card"><div class="wc-empty wc-wrap">No cast yet. Characters appear from the reply's &lt;Relations&gt; / &lt;World_State&gt; tags (needs tracker_mode on in the preset), or add them here.</div></div>`;
    return add + cards;
  }
  renderWorld(st) {
    const skip = `
      <div class="wc-card hl">
        <span class="wc-h">Timeskip</span>
        <div class="wc-big">${esc(st.clock?.raw || "No clock parsed yet")}</div>
        <div class="wc-seg">
          <button data-action="insert-skip" data-preset="30 mins">+30m</button>
          <button data-action="insert-skip" data-preset="2 hours">+2h</button>
          <button data-action="insert-skip" data-preset="Next morning">Morning</button>
          <button data-action="insert-skip" data-preset="3 days">+3d</button>
        </div>
        <input id="wc-skip-span" class="wc-in" placeholder="Custom span (an hour, next Friday…)" />
        <input id="wc-skip-activity" class="wc-in" placeholder="What happens meanwhile (optional)" />
        <div class="wc-btns">
          <button class="wc-btn ghost" data-action="insert-skip" data-send="0">Insert draft</button>
          <button class="wc-btn" data-action="insert-skip" data-send="1">Send [Skip]</button>
        </div>
      </div>`;
    const arcPhase = `
      <div class="wc-card">
        <span class="wc-h">Arc & phase</span>
        <div class="wc-grid2">
          <select class="wc-sel" data-arc-phase="arc">${ARC_ORDER.map((a) => `<option value="${a}" ${st.arc === a ? "selected" : ""}>${ARC_SHORT[a]}</option>`).join("")}</select>
          <select class="wc-sel" data-arc-phase="phase">${PHASES.map((p) => `<option value="${p}" ${st.phase === p ? "selected" : ""}>${p}</option>`).join("")}</select>
        </div>
      </div>`;
    const open = st.timers.filter((t) => !t.resolved);
    const threads = `
      <div class="wc-card">
        <div class="wc-row"><span class="wc-h">Threads & timers</span><span class="wc-mu">${open.length} open</span></div>
        ${st.timers.length === 0 ? '<div class="wc-empty">None yet. They’re picked up from &lt;timer&gt; / &lt;seed&gt; / &lt;thread&gt; tags.</div>' : st.timers.map((t) => `
          <div class="wc-li"><div class="wc-row">
            <span class="wc-wrap" style="${t.resolved ? "text-decoration:line-through;opacity:.5;" : ""}"><span class="wc-pill" style="margin-right:6px;">${esc(t.kind)}</span>${esc(t.label)}</span>
            <button class="wc-btn ghost sm" data-action="toggle-timer" data-id="${esc(t.id)}">${t.resolved ? "Reopen" : "Done"}</button>
          </div></div>`).join("")}
        <div class="wc-grid2" style="grid-template-columns:92px 1fr;">
          <select id="wc-new-timer-kind" class="wc-sel"><option value="timer">Timer</option><option value="seed">Seed</option><option value="thread">Thread</option></select>
          <input id="wc-new-timer" class="wc-in" placeholder="Add…" />
        </div>
        <button class="wc-btn" data-action="add-timer">Add</button>
      </div>`;
    const log = `
      <div class="wc-card">
        <span class="wc-h">Director log</span>
        ${st.decisionLog.length === 0 ? '<div class="wc-empty">Play a turn to see what the director injected.</div>' : st.decisionLog.slice(0, 6).map((e) => `
          <div class="wc-li">
            <div class="wc-row"><span class="wc-pill a">${e.phase} · T${e.turn}</span><span class="wc-mu">${esc(e.model || "")}</span></div>
            <div class="wc-wrap">${esc(e.summary)}</div>
            ${e.injectedModules?.length ? `<div class="wc-mu wc-wrap">${esc(e.injectedModules.join(" · "))}</div>` : ""}
            ${e.diceRoll ? `<div class="wc-mu wc-wrap">\uD83C\uDFB2 ${esc(e.diceRoll)}</div>` : ""}
            ${e.meterDeltas ? `<div class="wc-mu">${e.meterDeltas.focus ? esc(e.meterDeltas.focus) + ": " : ""}bond ${signed(e.meterDeltas.bond)} · spark ${signed(e.meterDeltas.spark)} · heat ${signed(e.meterDeltas.heat)}${e.meterDeltas.milestone ? " · milestone" : ""}</div>` : ""}
          </div>`).join("")}
      </div>`;
    const hist = st.timeskips.length ? `<div class="wc-card"><span class="wc-h">Recent skips</span>${st.timeskips.slice(0, 3).map((t) => `<div class="wc-li"><div class="wc-row"><strong>${esc(t.length || "Skip")}</strong><span class="wc-mu">T${t.turn}</span></div><div class="wc-mu wc-wrap">${esc(t.to)} ${esc(t.summary)}</div></div>`).join("")}</div>` : "";
    return skip + arcPhase + threads + hist + log;
  }
  renderCodex(st) {
    const q = this.codexQuery;
    const items = st.items.filter((i) => !q || i.text.toLowerCase().includes(q));
    const lore = st.lore.filter((l) => !q || l.term.toLowerCase().includes(q) || l.definition.toLowerCase().includes(q));
    const props = st.props.filter((p) => !q || p.title.toLowerCase().includes(q) || p.content.toLowerCase().includes(q));
    const sw = st.statusWindow;
    const spent = Object.values(this.statAllocDraft).reduce((a, b) => a + b, 0);
    const status = sw ? `
      <div class="wc-card hl">
        <div class="wc-row"><span class="wc-h">Status</span>${sw.points > 0 ? `<span class="wc-pill a">${Math.max(0, sw.points - spent)} pts</span>` : ""}</div>
        <div class="wc-mu wc-wrap">${[sw.hp && `HP ${esc(sw.hp)}`, sw.mp && `MP ${esc(sw.mp)}`, sw.sp && `SP ${esc(sw.sp)}`, sw.xp && `XP ${esc(sw.xp)}`, sw.cash && esc(sw.cash)].filter(Boolean).join(" · ")}</div>
        <div class="wc-grid2">
          ${Object.entries(sw.stats).map(([k, v]) => {
      const add = this.statAllocDraft[k] ?? 0;
      return `<div class="wc-row"><strong>${esc(k)} ${v}${add ? `+${add}` : ""}</strong>${sw.points > 0 ? `<span class="wc-nudge"><button data-action="alloc-stat" data-stat="${esc(k)}" data-delta="-1">−</button><button data-action="alloc-stat" data-stat="${esc(k)}" data-delta="1">+</button></span>` : ""}</div>`;
    }).join("")}
        </div>
        ${spent > 0 ? `<button class="wc-btn" data-action="insert-allocate">Send [Allocate]</button>` : ""}
      </div>` : "";
    const del = (col, id) => `<button class="wc-x" data-action="delete-codex" data-collection="${col}" data-id="${esc(id)}">×</button>`;
    return `
      <input id="wc-codex-search" class="wc-in" value="${esc(this.codexQuery)}" placeholder="Search items, lore, documents…" />
      ${status}
      <div class="wc-card">
        <span class="wc-h">Items & clues (${items.length})</span>
        ${items.length === 0 ? '<div class="wc-empty">Captured from &lt;item&gt; tags.</div>' : items.map((i) => `<div class="wc-li"><div class="wc-row"><span class="wc-wrap"><span class="wc-pill a" style="margin-right:6px;">${esc(i.kind)}</span>${esc(i.text)}</span>${del("items", i.id)}</div></div>`).join("")}
      </div>
      <div class="wc-card">
        <span class="wc-h">Lore (${lore.length})</span>
        ${lore.length === 0 ? '<div class="wc-empty">Captured from &lt;lore&gt; tags.</div>' : lore.map((l) => `<div class="wc-li"><div class="wc-row"><strong>${esc(l.term)}</strong>${del("lore", l.term)}</div><div class="wc-mu wc-wrap">${esc(l.definition)}</div></div>`).join("")}
      </div>
      <div class="wc-card">
        <span class="wc-h">Documents (${props.length})</span>
        ${props.length === 0 ? '<div class="wc-empty">Captured from [DOCUMENT] / [LETTER] blocks.</div>' : props.map((p) => `<div class="wc-li"><div class="wc-row"><strong><span class="wc-pill" style="margin-right:6px;">${esc(p.tag)}</span>${esc(p.title)}</strong>${del("props", p.id)}</div><pre class="wc-pre">${esc(p.content)}</pre></div>`).join("")}
      </div>`;
  }
  renderSetup(st) {
    const v = st.weftVars;
    const sync = st.presetSync;
    const cfg = this.config;
    const dt = this.decisionTest;
    let status = '<span class="wc-pill">Not tested</span>';
    if (!this.decisionsSupported)
      status = '<span class="wc-pill bad">No Decisions API</span>';
    else if (dt === "running")
      status = '<span class="wc-pill warn">Testing…</span>';
    else if (dt && dt.ok)
      status = `<span class="wc-pill ok">Working · ${dt.ms}ms${dt.model ? " · " + esc(dt.model) : ""}</span>`;
    else if (dt && !dt.ok)
      status = '<span class="wc-pill bad">Failed</span>';
    const decision = `
      <div class="wc-card ${dt && dt !== "running" && !dt.ok ? "bad" : "hl"}">
        <div class="wc-row"><span class="wc-h">Decision model</span>${status}</div>
        <div class="wc-mu wc-wrap">The small model that classifies each turn (scene type, intimacy push, audits). Leave both fields blank to use the Decision connection chosen in Lumiverse's own settings; fill them only to override it for this extension.</div>
        ${typeof dt === "object" && dt && !dt.ok ? `<div class="wc-wrap" style="color:#fca5a5;">${esc(dt.error || "No response")}</div>` : ""}
        ${cfg ? `<div class="wc-col"><span class="wc-lbl">Connection ID (override)</span><input id="wc-decision-conn" class="wc-in" value="${esc(cfg.decisionConnectionId)}" placeholder="blank = Lumiverse default" /></div>
               <div class="wc-col"><span class="wc-lbl">Model (override)</span><input id="wc-decision-model" class="wc-in" value="${esc(cfg.decisionModel)}" placeholder="blank = connection's model" /></div>` : '<div class="wc-empty">Loading settings…</div>'}
        <button class="wc-btn" data-action="test-decision" ${dt === "running" || !this.decisionsSupported ? "disabled" : ""}>Test connection</button>
        <label class="wc-sw"><span>Director on (master switch)</span><input type="checkbox" data-feature-toggle="preTurnDirector" ${cfg?.features.preTurnDirector ? "checked" : ""} /></label>
      </div>`;
    const presetCard = `
      <div class="wc-card">
        <div class="wc-row"><div><span class="wc-h">Preset</span><div style="font-weight:700;">${esc(sync?.presetName || "No active preset")}</div></div><button class="wc-btn ghost sm" data-action="sync-preset">↻ Sync</button></div>
        ${sync?.connected && !sync.isWeftPreset ? '<div class="wc-mu wc-wrap">This doesn’t look like a Weft preset, so nothing is written to it.</div>' : ""}
        ${(sync?.notes ?? []).map((n) => `<div class="wc-mu wc-wrap">• ${esc(n)}</div>`).join("")}
        <span class="wc-lbl">Card theme</span>
        <div class="wc-sw-row">${Object.entries(CARD_THEME_PALETTES).map(([name, pal]) => `<button class="wc-swatch ${v.card_theme === name ? "on" : ""}" style="background:${pal.accent};" title="${name}" data-action="set-var" data-key="card_theme" data-val="${name}"></button>`).join("")}</div>
      </div>`;
    const vars = VAR_GROUPS.map((g) => this.fold(`vars-${g.title.replace(/\W+/g, "")}`, g.title, g.vars.map((x) => `<div class="wc-col"><span class="wc-lbl">${x.label}</span>${this.seg(x.key, x.opts, String(v[x.key]))}</div>`).join(""))).join("");
    const canReset = Boolean(cfg?.defaultsSaved);
    const defaults = `
      <div class="wc-btns">
        <button class="wc-btn ghost" data-action="save-vars-default">Save as default</button>
        <button class="wc-btn ghost" data-action="reset-chat-vars" ${canReset ? "" : "disabled"} title="${canReset ? "Restore saved defaults" : "Save a default first"}">Reset</button>
      </div>`;
    let director = "";
    if (cfg) {
      director = this.fold("features", "Director features", Object.keys(cfg.features).map((k) => `<label class="wc-sw"><span>${esc(FEATURE_LABELS[k] ?? k)}</span><input type="checkbox" data-feature-toggle="${esc(k)}" ${cfg.features[k] ? "checked" : ""} /></label>`).join("") + `<div class="wc-grid2">
               <div class="wc-col"><span class="wc-lbl">Min bond for intimacy</span><input class="wc-in" type="number" min="0" max="100" value="${cfg.intimacyThresholds.minBond}" data-intimacy-key="minBond" /></div>
               <div class="wc-col"><span class="wc-lbl">Min spark for intimacy</span><input class="wc-in" type="number" min="0" max="100" value="${cfg.intimacyThresholds.minSpark}" data-intimacy-key="minSpark" /></div>
             </div>`) + this.fold("surprise", `Surprise roller · ${Math.round((v.surprise_chance ?? 0.35) * 100)}%`, `<input class="wc-range" type="range" min="0" max="1" step="0.05" value="${v.surprise_chance ?? 0.35}" data-weft-var="surprise_chance" />` + Object.keys(cfg.surpriseSources).map((k) => `<label class="wc-sw"><span style="text-transform:capitalize;">${esc(k)}</span><input type="checkbox" data-surprise-source="${esc(k)}" ${cfg.surpriseSources[k] ? "checked" : ""} /></label>`).join("")) + this.fold("thresholds", "Confidence floors", Object.keys(cfg.thresholds).map((k) => `<div class="wc-col"><div class="wc-row"><span class="wc-lbl">${esc(THRESHOLD_LABELS[k] ?? k)}</span><span class="wc-lbl">${Math.round(cfg.thresholds[k] * 100)}%</span></div><input class="wc-range" type="range" min="0.4" max="0.95" step="0.05" value="${cfg.thresholds[k]}" data-threshold-key="${esc(k)}" /></div>`).join("")) + this.fold("modules", "Prompt modules", Object.entries(this.modules).map(([k, val]) => `<div class="wc-col"><span class="wc-lbl">${esc(k)}</span><textarea class="wc-ta" data-module-key="${esc(k)}">${esc(val)}</textarea></div>`).join("") + `<button class="wc-btn" data-action="save-modules">Save modules</button>`);
    }
    return decision + presetCard + vars + defaults + director;
  }
}

// src/frontend.ts
var cleanupFns = [];
function setup(ctx) {
  ctx.deferReady?.();
  cleanupFns = [];
  let activeChatId = ctx.composer?.getState?.().chatId ?? null;
  let controller = null;
  const tab = ctx.ui?.registerDrawerTab?.({
    id: "weft_companion",
    title: "Weft Companion",
    shortName: "Weft",
    description: "Slow-burn director, live cast/relations, CYOA, codex, and Weft control deck.",
    keywords: ["weft", "slowburn", "codex", "relations", "timeskip", "decisions", "cyoa"]
  });
  const mountRoot = tab?.root ?? tab?.element ?? null;
  if (mountRoot) {
    controller = new WeftDrawerController(ctx, mountRoot);
    cleanupFns.push(() => controller?.destroy());
    if (tab?.destroy)
      cleanupFns.push(() => tab.destroy?.());
  }
  const unsubBackend = ctx.onBackendMessage((payload) => {
    if (!payload || typeof payload !== "object")
      return;
    if (payload.type === "init_state" && payload.state) {
      if (payload.chatId && activeChatId && payload.chatId !== "default" && payload.chatId !== activeChatId)
        return;
      controller?.update(payload.state, payload.config, Boolean(payload.decisionsSupported), payload.modules);
    } else if (payload.type === "state_updated" && payload.state) {
      if (!activeChatId && payload.chatId) {
        activeChatId = payload.chatId;
        ctx.sendToBackend({ type: "get_state", chatId: activeChatId });
      }
      if (!payload.chatId || payload.chatId === activeChatId) {
        controller?.update(payload.state);
      }
    } else if (payload.type === "config_updated" && payload.config) {
      controller?.updateConfig(payload.config);
    } else if (payload.type === "decision_test" && payload.result) {
      controller?.setDecisionTest(payload.result);
    } else if (payload.type === "modules_updated" && payload.modules) {
      controller?.updateModules(payload.modules);
    }
  });
  cleanupFns.push(unsubBackend);
  if (ctx.composer?.onChange && (ctx.host?.capabilities?.["composer-v1"] ?? 1) >= 1) {
    const unsubComposer = ctx.composer.onChange((st) => {
      if (st.chatId && st.chatId !== activeChatId) {
        activeChatId = st.chatId;
        ctx.sendToBackend({ type: "get_state", chatId: activeChatId });
      }
    });
    cleanupFns.push(unsubComposer);
  }
  ctx.ready?.();
  ctx.sendToBackend({ type: "get_state", chatId: activeChatId ?? undefined });
  if (!activeChatId && ctx.composer?.getState) {
    let tries = 0;
    const timer = setInterval(() => {
      const id = ctx.composer?.getState?.().chatId ?? null;
      if (id) {
        activeChatId = id;
        ctx.sendToBackend({ type: "get_state", chatId: id });
      }
      if (id || ++tries >= 40)
        clearInterval(timer);
    }, 1500);
    cleanupFns.push(() => clearInterval(timer));
  }
  return () => {
    teardown(ctx);
  };
}
function teardown(ctx) {
  for (const fn of cleanupFns) {
    try {
      fn();
    } catch {}
  }
  cleanupFns = [];
  ctx?.dom?.cleanup?.();
}
export {
  setup,
  teardown
};
