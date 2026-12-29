const day=new URL('./scenes/makkah-day.webp',import.meta.url).href;
const night=new URL('./scenes/makkah-night.webp',import.meta.url).href;
export const styles=`
dialog.nh-qibla{
 --accent:var(--nh-primary-ink);--gold:var(--nh-accent);--surface:var(--nh-card);--bg:var(--nh-soft);
 --rug:color-mix(in srgb,var(--nh-primary) 65%,#142023);
 --scene:url("${day}");
 --top:max(12px,env(safe-area-inset-top));--bottom:max(12px,env(safe-area-inset-bottom));
 position:fixed;inset:var(--top) max(10px,env(safe-area-inset-right)) var(--bottom) max(10px,env(safe-area-inset-left));
 width:min(430px,100% - 24px);max-width:calc(100vw - 24px - env(safe-area-inset-left) - env(safe-area-inset-right));
 max-height:calc(100dvh - var(--top) - var(--bottom));overflow:auto;overscroll-behavior:contain;
 margin:auto;padding:16px 18px;box-sizing:border-box;background:var(--surface);color:var(--nh-text);
 border:1px solid var(--nh-line);border-radius:24px;box-shadow:0 12px 64px #0003;
 text-align:center;font:inherit;font-size:15px;line-height:1.45;overflow-wrap:anywhere
}
.nh-qibla[data-night]{--accent:color-mix(in srgb,var(--nh-primary-ink) 45%,var(--nh-text));--scene:url("${night}")}
.nh-qibla[data-design=strip]{margin-block-start:0}
.nh-qibla[data-design=strip]::backdrop{background:#10161254}
.nh-qibla[data-design=strip] .q-instruction{margin:4px 0}
.nh-qibla[data-design=strip] .q-help,.nh-qibla[data-design=strip] .q-result{font-size:13px;margin:6px auto}
.nh-qibla::backdrop{background:var(--nh-scrim,#14171594)}
.nh-qibla [hidden]{display:none!important}
.nh-qibla *{box-sizing:border-box}
.nh-qibla button,.nh-qibla input{font:inherit;color:inherit;background:transparent;min-height:44px;border:1px solid var(--nh-line);border-radius:14px;padding:8px 12px;cursor:pointer}
.nh-qibla :focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.nh-qibla .q-head,.nh-qibla .q-picker,.nh-qibla .q-choices button{display:flex;align-items:center;gap:12px;width:100%;text-align:start}
.nh-qibla .q-head{justify-content:space-between;margin-bottom:8px}
.nh-qibla .q-head strong{font:500 24px/1.1 Georgia,serif;letter-spacing:-.03em}
.nh-qibla .q-x{border-radius:50%;font:25px/1 sans-serif;min-width:44px}
.nh-qibla .q-picker{font-size:14px;background:var(--bg);gap:8px;line-height:1.25}
.nh-qibla .q-picker b{margin-inline-start:auto;color:var(--accent)}
.nh-qibla .q-picker::after{content:'';border-inline-end:2px solid;border-bottom:2px solid;transform:rotate(45deg);width:7px;height:7px;margin:0 3px 4px;flex:none}
.nh-qibla[dir=rtl] .q-picker::after{transform:rotate(-45deg)}
.nh-qibla .q-picker[aria-expanded=true]::after{rotate:180deg;margin-top:8px}
.nh-qibla .q-choices{display:grid;gap:7px;margin-top:12px}
.nh-qibla .q-choices button{min-height:74px;padding:5px 12px;font-weight:600;line-height:1.2}
.nh-qibla .q-choices button[aria-pressed=true]{border-color:var(--accent);color:var(--accent);background:var(--bg)}
.nh-qibla .q-choices button[aria-pressed=true]::after{content:'✓';margin-inline-start:auto;font-size:20px}
.nh-qibla .q-thumb{width:82px;height:64px;display:grid;place-items:center;flex:none;position:relative}
.nh-qibla .q-thumb>svg{width:64px;height:64px}
.nh-qibla .q-save:not(:empty){font-size:13px;margin:8px 0;color:var(--accent)}
.nh-qibla .q-picture{position:relative;display:grid;place-items:center;margin:10px auto;width:min(100%,36dvh,335px);aspect-ratio:1}
.nh-qibla svg{display:block;width:100%;max-height:100%}
.nh-qibla .q-sun{position:absolute;width:89%;aspect-ratio:1;border-radius:50%;background:var(--scene) 72% center/cover;opacity:.13}
.nh-qibla .q-dial{position:relative}
.nh-qibla[data-design=strip] .q-picture{width:100%;aspect-ratio:auto}
.nh-qibla .q-strip{width:100%;padding-top:4px}
.nh-qibla .q-arch{height:100%;width:81%;position:absolute;inset:0 auto;border-radius:53% 53% 10px 10px / 42% 42% 10px 10px;border:1px solid var(--gold);padding:5px}
.nh-qibla .q-arch>div{background:linear-gradient(0deg,#18120fe3,#18120f96 24%,transparent 55%),var(--scene) 72% center/cover;height:100%;border-radius:inherit;display:flex;align-items:end;overflow:hidden}
.nh-qibla .q-thumb .q-arch{padding:1px;width:50px}
.nh-qibla .q-thumb .q-sun{width:56px}
.nh-qibla .q-preview{display:inline-block;margin:12px auto 0;color:var(--nh-accent-ink);letter-spacing:.11em;text-transform:uppercase;font-size:12px;font-weight:600}
.nh-qibla .q-instruction{font:500 23px/1.2 Georgia,serif;color:var(--accent);display:block;margin:14px 0 8px}
.nh-qibla[data-design=arrow] .q-instruction bdi{display:block;font:500 48px/1.1 Georgia,serif}
.nh-qibla .q-instruction[data-ok]::before{content:'✓';margin-inline-end:7px;font:600 19px sans-serif}
.nh-qibla .q-help,.nh-qibla .q-result{color:var(--nh-muted);font-size:14px;max-width:35ch;margin:8px auto}
.nh-qibla .q-result bdi{display:block;color:var(--nh-text);font-size:18px;font-weight:600}
.nh-qibla .q-primary{background:var(--nh-primary);color:var(--nh-on-primary);width:100%;font-weight:600;margin-top:8px}
.nh-qibla summary{cursor:pointer;padding:12px 0;color:var(--accent)}
.nh-qibla form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;text-align:start}
.nh-qibla input{display:block;width:100%;font-size:16px;cursor:text}
.nh-qibla form button,.nh-qibla [role=alert]{grid-column:1/-1}
@media(max-height:500px) and (min-width:520px){
 dialog.nh-qibla{width:min(670px,100% - 24px);padding:10px 14px}
 .nh-qibla .q-head{margin:0}
 .nh-qibla .q-head strong{font-size:19px;max-width:38%}
 .nh-qibla .q-picker{position:absolute;inset-block-start:10px;inset-inline-end:68px;width:calc(58% - 76px);padding:6px 10px}
 .nh-qibla .q-main:has(.q-picture:not([hidden])){display:grid;grid-template-columns:42% 1fr;column-gap:12px;align-items:center;margin-top:8px}
 .nh-qibla .q-picture,.nh-qibla[data-design=strip] .q-picture{width:min(100%,52dvh);grid-row:1/6;margin:0 auto}
 .nh-qibla[data-design=strip] .q-picture{width:100%}
 .nh-qibla .q-instruction{margin:3px 0;font-size:21px}
 .nh-qibla[data-design=arrow] .q-instruction bdi{display:inline;font-size:1.2em}
 .nh-qibla .q-help,.nh-qibla .q-result,.nh-qibla .q-preview{font-size:13px;margin:4px auto}
 .nh-qibla .q-choices{grid-template-columns:repeat(2,minmax(0,1fr))}
 .nh-qibla .q-choices button{font-size:14px;gap:6px}
 .nh-qibla .q-thumb{width:66px}
}
`;
