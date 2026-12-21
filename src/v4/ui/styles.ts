export function buildV4Styles(): string {
  return `
.wc-shell{
  display:flex;
  flex-direction:column;
  height:100%;
  min-height:420px;
  max-height:100%;
  background:var(--wc-bg);
  color:var(--wc-text);
  font-family:inherit;
  font-size:14px;
  line-height:1.45;
  overflow:hidden;
  box-sizing:border-box;
}
.wc-shell *,.wc-shell *::before,.wc-shell *::after{box-sizing:border-box;}
.wc-top{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  padding:10px 14px;
  border-bottom:1px solid var(--wc-border);
  background:var(--wc-surface);
  flex-shrink:0;
}
.wc-brand{display:flex;flex-direction:column;gap:2px;min-width:0;}
.wc-title{font-size:15px;font-weight:700;letter-spacing:.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.wc-health{display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:12px;color:var(--wc-text-dim);}
.wc-pill{
  display:inline-flex;align-items:center;gap:5px;
  padding:2px 8px;border-radius:999px;
  border:1px solid var(--wc-border);
  background:var(--wc-surface-alt);
  color:var(--wc-text-dim);
  font-size:11px;font-weight:600;
  white-space:nowrap;
}
.wc-pill.ok{color:var(--wc-ok);border-color:color-mix(in srgb,var(--wc-ok) 40%,transparent);}
.wc-pill.warn{color:var(--wc-warn);border-color:color-mix(in srgb,var(--wc-warn) 40%,transparent);}
.wc-pill.danger{color:var(--wc-danger);border-color:color-mix(in srgb,var(--wc-danger) 40%,transparent);}
.wc-pill.accent{color:var(--wc-accent-text);background:var(--wc-accent-soft);border-color:color-mix(in srgb,var(--wc-accent) 45%,transparent);}
.wc-dot{width:6px;height:6px;border-radius:50%;background:currentColor;}

.wc-toast{
  margin:8px 14px 0;
  padding:10px 12px;
  border-radius:12px;
  font-size:13px;
  border:1px solid var(--wc-border);
  background:var(--wc-surface-alt);
  color:var(--wc-text);
  flex-shrink:0;
}
.wc-toast.ok{border-color:var(--wc-ok);color:var(--wc-ok);}
.wc-toast.error{border-color:var(--wc-danger);color:var(--wc-danger);}
.wc-toast[hidden]{display:none;}

.wc-body{
  flex:1 1 auto;
  overflow-y:auto;
  overflow-x:hidden;
  padding:14px;
  display:flex;
  flex-direction:column;
  gap:12px;
  -webkit-overflow-scrolling:touch;
}

.wc-card{
  background:var(--wc-surface);
  border:1px solid var(--wc-border);
  border-radius:16px;
  padding:14px;
  display:flex;
  flex-direction:column;
  gap:10px;
}
.wc-card-head{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
}
.wc-card-title{font-size:14px;font-weight:700;color:var(--wc-text);}
.wc-subtle{font-size:12px;color:var(--wc-text-dim);}
.wc-mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;}

.wc-grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;}
.wc-grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;}
@media(min-width:640px){
  .wc-body{padding:18px;max-width:780px;width:100%;margin:0 auto;}
}

.wc-stat-box{
  background:var(--wc-surface-alt);
  border:1px solid var(--wc-border);
  border-radius:12px;
  padding:8px 10px;
}
.wc-stat-label{font-size:11px;color:var(--wc-text-dim);text-transform:uppercase;letter-spacing:.04em;}
.wc-stat-val{font-size:15px;font-weight:700;margin-top:2px;}

.wc-bar{height:7px;border-radius:999px;background:var(--wc-surface-alt);overflow:hidden;border:1px solid var(--wc-border);}
.wc-bar-fill{height:100%;border-radius:999px;background:var(--wc-accent);transition:width .2s ease;}
.wc-bar-row{display:flex;flex-direction:column;gap:4px;}
.wc-bar-meta{display:flex;justify-content:space-between;font-size:12px;color:var(--wc-text-dim);}

.wc-btn{
  appearance:none;
  display:inline-flex;
  align-items:center;
  justify-content:center;
  gap:6px;
  min-height:44px;
  padding:0 14px;
  border-radius:12px;
  border:1px solid var(--wc-border);
  background:var(--wc-surface-alt);
  color:var(--wc-text);
  font-size:14px;
  font-weight:600;
  cursor:pointer;
  transition:background .15s ease,border-color .15s ease;
}
.wc-btn:active{transform:scale(.99);}
.wc-btn.primary{background:var(--wc-accent);border-color:var(--wc-accent);color:#fff;}
.wc-btn.accent-soft{background:var(--wc-accent-soft);border-color:var(--wc-accent);color:var(--wc-accent-text);}
.wc-btn.sm{min-height:36px;padding:0 10px;font-size:12px;border-radius:10px;}
.wc-btn.danger{color:var(--wc-danger);border-color:color-mix(in srgb,var(--wc-danger) 45%,transparent);}
.wc-btn.active{background:var(--wc-accent-soft);border-color:var(--wc-accent);color:var(--wc-accent-text);}

.wc-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;}
.wc-row-between{display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;}
.wc-stack{display:flex;flex-direction:column;gap:8px;}

.wc-input,.wc-select,.wc-textarea{
  width:100%;
  min-height:44px;
  padding:10px 12px;
  border-radius:12px;
  border:1px solid var(--wc-border);
  background:var(--wc-surface-alt);
  color:var(--wc-text);
  font-size:16px;
  font-family:inherit;
}
.wc-textarea{min-height:84px;resize:vertical;line-height:1.4;}
.wc-input:focus,.wc-select:focus,.wc-textarea:focus{
  outline:2px solid var(--wc-accent);
  outline-offset:1px;
}

.wc-chip-row{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;}
.wc-chip{
  flex:0 0 auto;
  min-height:36px;
  padding:0 12px;
  border-radius:999px;
  border:1px solid var(--wc-border);
  background:var(--wc-surface-alt);
  color:var(--wc-text-dim);
  font-size:13px;
  font-weight:600;
  cursor:pointer;
}
.wc-chip.active{background:var(--wc-accent-soft);color:var(--wc-accent-text);border-color:var(--wc-accent);}

.wc-action-btn{
  width:100%;
  text-align:left;
  padding:12px;
  min-height:48px;
  border-radius:14px;
  border:1px solid var(--wc-border);
  background:var(--wc-surface-alt);
  color:var(--wc-text);
  cursor:pointer;
  display:flex;
  flex-direction:column;
  gap:4px;
}
.wc-action-btn:active{border-color:var(--wc-accent);}
.wc-action-meta{display:flex;flex-wrap:wrap;gap:6px;font-size:11px;color:var(--wc-text-dim);align-items:center;}

.wc-spoiler{
  padding:10px;
  border-radius:12px;
  background:var(--wc-surface-alt);
  border:1px dashed var(--wc-border);
  font-size:13px;
}
.wc-pre{
  white-space:pre-wrap;
  word-break:break-word;
  background:var(--wc-surface-alt);
  border:1px solid var(--wc-border);
  border-radius:12px;
  padding:10px;
  font-size:12px;
  margin:0;
}

.wc-details{
  background:var(--wc-surface);
  border:1px solid var(--wc-border);
  border-radius:16px;
  overflow:hidden;
}
.wc-details > summary{
  list-style:none;
  padding:14px;
  min-height:48px;
  display:flex;
  align-items:center;
  justify-content:space-between;
  font-weight:700;
  font-size:14px;
  cursor:pointer;
}
.wc-details > summary::-webkit-details-marker{display:none;}
.wc-details-body{padding:0 14px 14px;display:flex;flex-direction:column;gap:10px;border-top:1px solid var(--wc-border);padding-top:12px;}

.wc-swatch-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;}
.wc-swatch{
  min-height:44px;
  border-radius:12px;
  border:1px solid var(--wc-border);
  background:var(--wc-surface-alt);
  color:var(--wc-text);
  font-size:13px;
  font-weight:600;
  display:flex;
  align-items:center;
  gap:8px;
  padding:0 10px;
  cursor:pointer;
}
.wc-swatch.active{border-color:var(--wc-accent);background:var(--wc-accent-soft);}
.wc-swatch-dot{width:14px;height:14px;border-radius:50%;flex-shrink:0;}

.wc-nav{
  display:grid;
  grid-template-columns:repeat(5,minmax(0,1fr));
  border-top:1px solid var(--wc-border);
  background:var(--wc-surface);
  flex-shrink:0;
  padding-bottom:env(safe-area-inset-bottom,0);
}
.wc-nav-btn{
  appearance:none;
  background:transparent;
  border:0;
  color:var(--wc-text-dim);
  min-height:56px;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  gap:3px;
  font-size:11px;
  font-weight:600;
  cursor:pointer;
  position:relative;
}
.wc-nav-btn.active{color:var(--wc-accent-text);}
.wc-nav-btn.active::before{
  content:"";
  position:absolute;
  top:0;
  width:28px;
  height:3px;
  border-radius:0 0 4px 4px;
  background:var(--wc-accent);
}
.wc-badge{
  position:absolute;
  top:6px;
  right:calc(50% - 20px);
  min-width:16px;
  height:16px;
  padding:0 4px;
  border-radius:999px;
  background:var(--wc-accent);
  color:#fff;
  font-size:10px;
  line-height:16px;
  text-align:center;
}
.wc-empty{
  padding:20px 14px;
  text-align:center;
  display:flex;
  flex-direction:column;
  gap:10px;
  align-items:center;
  color:var(--wc-text-dim);
}
.wc-var-item{
  padding:10px;
  border-radius:12px;
  background:var(--wc-surface-alt);
  border:1px solid var(--wc-border);
  display:flex;
  flex-direction:column;
  gap:6px;
}
.wc-toggle-row{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:10px;
  min-height:44px;
}
`;
}
