// Five optional layouts share the same local editions, source reader and profile as Classic.
(()=>{
if(customElements.get('noorhub-hadith-views'))return;
const styles=`
:host{
 display:block;container-type:inline-size;min-width:0;
 --nh-fg:var(--nh-card-text);--nh-muted:var(--nh-card-muted);--nh-line:var(--nh-card-line);
 --nh-selection:var(--nh-card-note-accent);--nh-ink:var(--nh-card-accent-ink);--nh-note:var(--nh-card-note);
 --nh-panel:var(--nh-card-soft);--nh-side:var(--nh-art-day-shade,var(--nh-art-dusk));--nh-hero:var(--nh-art-bg);
 --nh-light:var(--nh-art-accent);--nh-onaction:var(--nh-on-action);
}
:host .nb{
 --paper:var(--nh-card);--fg:var(--nh-fg);--mut:var(--nh-muted);--rule:var(--nh-line);--tone:var(--nh-selection);
 --ink:var(--nh-ink);--pale:var(--nh-note);--sheet:var(--nh-panel);--side:var(--nh-side);--sky:var(--nh-hero);
 --honey:var(--nh-art-day-accent,color-mix(in srgb,var(--nh-light) 70%,#ffe4a3));--milk:var(--nh-art-day-ink,color-mix(in srgb,var(--nh-light) 10%,#fff));
 --dusk:var(--nh-art-shade);--pad:clamp(14px,3.3cqw,26px);--round:19px;--scale:1;
 display:block;position:relative;overflow:hidden;isolation:isolate;border-radius:var(--round);box-sizing:border-box;
 font:400 14px/1.48 "Segoe UI",Arial,sans-serif;letter-spacing:normal;color:var(--fg);background:var(--paper);
 border:1px solid var(--rule);border-top:2px solid var(--nh-accent);box-shadow:0 6px 26px color-mix(in srgb,var(--side) 12%,transparent);
 overflow-wrap:anywhere;text-align:start;
}
:host .nb *{box-sizing:border-box;min-width:0}
:host .nb :is(p,h2,h3,ul,ol,blockquote,form){margin:0}
:host .nb :is(button,input,select){font:inherit;letter-spacing:inherit;color:inherit;background:transparent;border:0;padding:0}
:host .nb button{display:inline-flex;align-items:center;justify-content:center;gap:7px;line-height:1.28;border-radius:11px;text-align:center;transition:var(--nh-card-transition,background .16s,translate .2s,box-shadow .16s);max-width:100%}
:host .nb svg{flex:none;display:block}
:host .nb :is(button,a,select):hover{background-color:color-mix(in srgb,currentColor 7%,transparent)}
:host .nb button:disabled{opacity:.42}
:host .nb button:enabled{cursor:pointer}
:host .nb a{color:var(--ink);text-underline-offset:3px}
:host .nb .nb-flex{display:flex;align-items:center;gap:9px;flex-wrap:wrap}
:host .nb .apart{justify-content:space-between}
:host .nb .stack{display:grid;gap:11px}
:host .nb .area{padding:18px var(--pad) 8px}
:host .nb .small{color:var(--mut);font-size:12px}
:host .nb .kicker{font-size:10px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--tone)}
:host .nb h2{color:inherit;font:500 clamp(23px,4.2cqw,32px)/1.16 Georgia,serif;letter-spacing:-.02em}
:host .nb h3{color:inherit;font:650 16px/1.35 "Segoe UI",Arial,sans-serif}
:host .nb .font{font:400 calc(21px * var(--scale))/1.32 Georgia,serif;text-wrap:pretty}
:host .nb .icon{width:39px;height:40px;flex:none;color:var(--mut)}
:host .nb .soft,:host .nb .solid,:host .nb .link{min-height:37px;font-size:12.5px;font-weight:600;padding:7px 11px}
:host .nb .soft{border:1px solid var(--rule)}
:host .nb .link{color:var(--tone);padding-inline:6px}
:host .nb .solid{background:var(--nh-action);color:var(--nh-onaction)}
:host .nb .solid:hover{filter:brightness(1.09)}
:host .nb .mark{color:var(--ink)}
:host .nb .selected{color:var(--tone);background:var(--pale);box-shadow:inset 0 0 0 1px var(--ink)}
:host .nb .lit svg{fill:currentColor}
:host .nb .top{display:flex;align-items:center;gap:11px;padding:17px var(--pad) 12px;position:relative}
:host .nb .top .tag{font-weight:550;font-size:12px;color:var(--mut);margin-top:4px}
:host .nb .top .brand{flex:1}
:host .nb .top .badge{height:44px;width:44px;border-radius:50% 50% 10px 10px;border:1px solid currentColor;display:grid;place-items:center;color:var(--ink)}
:host .nb .top .mark{border:1px solid var(--rule);border-radius:24px;padding:9px 13px;font-size:13px;font-weight:600;min-height:40px}
:host .nb .search{margin:0 var(--pad);position:relative}
:host .nb .field{display:flex;align-items:center;background:var(--sheet);color:var(--fg);gap:8px;padding:3px 4px 3px 14px;border:1px solid var(--rule);border-radius:14px}
:host .nb .field>svg{color:var(--mut)}
:host .nb .field input{flex:1;width:100%;height:38px;font-size:14px}
:host .nb .field input::placeholder{color:var(--mut);opacity:1}
:host .nb .field .solid{min-width:39px}
:host .nb .filterRow{padding-top:10px;display:flex;gap:7px;flex-wrap:wrap}
:host .nb .filterRow button{font-size:12px}
:host .nb .dark{background:linear-gradient(130deg,var(--sky),var(--dusk));color:var(--milk);position:relative;isolation:isolate}
:host .nb .dark :is(.tag,.kicker,.badge,.mark){color:var(--honey)}
:host .nb .dark .mark{border-color:color-mix(in srgb,currentColor 38%,transparent)}
:host .nb .dark .mark.selected{color:var(--side);background:var(--honey)}
:host .nb .dark .field{background:var(--paper)}
:host .nb .dark .filterRow .soft:not(.selected){color:var(--milk)}
:host .nb .dark .filterRow .link{color:var(--honey)}
:host .nb .blank{display:grid;justify-items:center;gap:9px;padding:30px 12px;text-align:center}
:host .nb .blank>svg{color:var(--ink)}
:host .nb .caption{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:space-between;padding:1px 0 8px}
:host .nb .caption h3{display:flex;align-items:center;gap:8px}
:host .nb .caption h3 svg{color:var(--ink)}
:host .nb .row{display:flex;gap:6px;align-items:center;border-top:1px solid var(--rule);padding:3px 0}
:host .nb .open{flex:1;text-align:start;justify-content:flex-start;gap:13px;padding:10px 4px}
:host .nb .open .stamp{color:var(--ink);width:36px;height:42px;display:grid;place-items:center;border:1px solid var(--rule);background:var(--pale);border-radius:19px 19px 7px 7px;flex:none}
:host .nb .open .words{flex:1;display:grid;gap:6px}
:host .nb .open b{font-size:calc(14px * var(--scale));font-weight:600;line-height:1.38}
:host .nb .open .small{display:flex;align-items:center;gap:5px 8px;flex-wrap:wrap;font-size:11.5px}
:host .nb .letters{color:var(--tone);font-size:10px;font-weight:750;letter-spacing:.04em}
:host .nb .meta{display:flex;gap:6px 10px;align-items:center;flex-wrap:wrap;font-size:12px;color:var(--mut)}
:host .nb .pager{display:flex;align-items:center;justify-content:center;gap:16px;margin:6px 0;font-size:12px;color:var(--mut)}
:host .nb .foot{font-size:11.5px;line-height:1.5;border-top:1px solid var(--rule);padding:12px var(--pad);display:flex;gap:4px 12px;align-items:center;flex-wrap:wrap;justify-content:space-between;color:var(--mut)}
:host .nb .foot a{color:inherit}
:host .nb .trail{display:flex;align-items:center;flex-wrap:wrap;gap:1px 3px;font-size:12px;color:var(--mut);margin-bottom:6px}
:host .nb .trail button{min-height:33px;padding:4px;color:var(--tone);text-align:start}
:host .nb .topics{display:grid;gap:6px;grid-template-columns:repeat(2,minmax(0,1fr));margin-top:12px}
:host .nb .topic{min-height:44px;border:1px solid var(--rule);font-size:13px;text-align:start;justify-content:flex-start;gap:9px;padding:9px 10px}
:host .nb .topic .amt{font-size:12px;margin-left:auto;color:var(--mut)}
:host .nb .topic svg{color:var(--ink)}
:host .nb .minor{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
:host .nb .minor button{font-size:12.5px;text-align:start}
:host .nb .search-matches{padding-top:12px}
:host .nb .read{padding:14px var(--pad);display:grid;gap:12px}
:host .nb .read .bodycopy{font-size:calc(16px * var(--scale));line-height:1.72;white-space:pre-line}
:host .nb .read .arab{font:400 calc(23px * var(--scale))/1.9 Georgia,serif;white-space:pre-line}
:host .nb .read ol{padding-inline-start:22px}
:host .nb .read li{padding-left:5px;margin-bottom:9px}
:host .nb .read li::marker{font-weight:700;color:var(--ink)}
:host .nb .read .subnav{display:flex;border-bottom:1px solid var(--rule);gap:4px;flex-wrap:wrap}
:host .nb .subnav button{font-size:13px;min-height:42px;border-radius:11px 11px 0 0;padding-inline:12px;color:var(--mut)}
:host .nb .subnav button[aria-pressed=true]{background:var(--pale);box-shadow:inset 0 -2px var(--tone);color:var(--tone);font-weight:650}
:host .nb .frame{padding:20px;border:1px solid var(--rule);border-radius:15px;background:var(--sheet)}
:host .nb .read .frame{display:grid;gap:14px}
:host .nb .ornament{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}
:host .nb .skyrow{padding:18px var(--pad) 19px}
:host .nb .gategrid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;margin:12px -5px 0}
:host .nb .arch{display:flex;flex-direction:column;justify-content:flex-start;gap:4px;padding:3px 1px 5px}
:host .nb .arch>svg{width:100%;max-width:100px;height:auto;transition:var(--nh-card-transition,transform .28s)}
:host .nb .arch:hover>svg{transform:translateY(-4px)}
:host .nb .arch b{font-size:clamp(11.5px,1.9cqw,14px);font-weight:600;margin-top:3px}
:host .nb .arch small{color:var(--honey);font:500 13px/1.2 Georgia}
:host .nb .directory{
 --paper:var(--nh-page-bg,var(--nh-card));--sheet:var(--nh-page-shade,var(--nh-panel));
 --fg:var(--nh-page-ink,var(--nh-fg));--mut:var(--nh-page-muted,var(--nh-muted));
 --tone:var(--nh-page-accent,var(--nh-selection));--ink:var(--nh-page-accent,var(--nh-ink));
 color:var(--fg);display:grid;grid-template-columns:36% minmax(0,1fr);margin:18px var(--pad);border:1px solid var(--rule);border-radius:16px;overflow:hidden}
:host .nb .tree{padding:12px 9px;background:var(--sheet);border-inline-end:1px solid var(--rule)}
:host .nb .tree button{justify-content:flex-start;gap:9px;min-height:44px;text-align:start;width:100%;font-size:13px;font-weight:550;padding:9px 10px}
:host .nb .tree button svg{color:var(--ink)}
:host .nb .tree .active{color:var(--nh-onaction);background:var(--nh-action)}
:host .nb .tree .active svg{color:inherit}
:host .nb .tree .kicker{padding:6px 10px 10px}
:host .nb .tree small{margin-inline-start:auto;font-size:12px}
:host .nb .tree .twig{border-left:1px solid var(--rule);margin:4px 6px 7px 17px;padding-left:4px}
:host .nb .twig button{font-size:12px;min-height:34px;font-weight:400;padding-block:5px;color:var(--mut)}
:host .nb .twig button:hover{color:var(--tone)}
:host .nb .paper{display:flex;flex-direction:column;gap:15px;position:relative;padding:23px;background:linear-gradient(90deg,var(--sheet),var(--paper) 6%)}
:host .nb .paper .font{font-size:calc(22px * var(--scale));line-height:1.45}
:host .nb .paper .under{margin-top:auto;border-top:1px solid var(--rule);padding-top:12px}
:host .nb .paper .mark{position:absolute;background:var(--nh-action);color:var(--nh-onaction);width:38px;height:53px;top:0;right:23px;clip-path:polygon(0 0,100% 0,100% 100%,50% 84%,0 100%);border-radius:0;padding-bottom:7px}
:host .nb .paper .kicker{padding-right:36px}
:host .nb .tidy{display:flex;gap:10px;justify-content:space-between;align-items:center;font-size:12px;color:var(--mut);margin:10px var(--pad) 15px}
:host .nb .tidy>span{display:inline-flex;align-items:center;gap:6px}
:host .nb .heavens{position:relative;max-width:650px;margin:auto;height:309px}
:host .nb .planet{position:absolute;transform:translate(-50%,-50%);flex-direction:column;gap:3px;width:27%;padding:3px;border-radius:20px;font-size:13px;font-weight:650;text-shadow:0 1px 5px var(--side)}
:host .nb .planet i{display:grid;place-items:center;width:40px;height:40px;border-radius:50%;border:1px solid var(--honey);background:var(--sky);color:var(--honey);box-shadow:0 0 17px color-mix(in srgb,var(--honey) 30%,transparent);transition:var(--nh-card-transition,scale .18s)}
:host .nb .planet:hover i{scale:1.13}
:host .nb .planet small{font-size:11.5px;color:var(--honey)}
:host .nb .hub{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:clamp(74px,18cqw,116px);aspect-ratio:1;border-radius:100%;background:var(--sky);color:var(--honey);flex-direction:column;gap:2px;box-shadow:0 0 38px color-mix(in srgb,var(--honey) 21%,transparent)}
:host .nb .hub strong{font:500 clamp(20px,4cqw,29px)/1.15 Georgia,serif}
:host .nb .hub small{font-size:12px;color:var(--milk)}
:host .nb .constellation{padding-bottom:10px;background:radial-gradient(ellipse at 50% 70%,var(--nh-art-bg),var(--dusk) 79%)}
:host .nb .nightlabel{display:flex;align-items:center;justify-content:space-between;padding:0 var(--pad);gap:8px;font-size:12px}
:host .nb .nightlabel .link{color:var(--honey)}
:host .nb .bindings{display:flex;align-items:flex-end;justify-content:center;gap:clamp(2px,1cqw,8px);padding:22px var(--pad) 0}
:host .nb .spine{background:linear-gradient(90deg,#ffffff22,transparent 9%,#00000023 14%,transparent 23% 86%,#00000033 95%,#ffffff26),var(--cover);
 border-radius:6px 6px 2px 2px;box-shadow:inset 0 0 0 1px #ffffff18,0 0 8px #00000038;flex:1;max-width:92px;
 height:calc(193px + var(--h) * 1px);padding:9px 4px;position:relative;display:flex;flex-direction:column;justify-content:space-between;color:var(--honey)}
:host .nb .spine:hover{translate:0 -7px}
:host .nb .spine i{border-block:3px double color-mix(in srgb,var(--honey) 65%,transparent);width:88%;display:grid;place-items:center;padding:7px 0}
:host .nb .spine b{writing-mode:vertical-rl;transform:rotate(180deg);font:500 clamp(15px,2.7cqw,20px)/1.2 Georgia,serif;color:var(--milk);letter-spacing:.03em}
:host .nb .spine small{font:500 13px Georgia,serif;letter-spacing:.03em;display:block;width:88%;padding:6px 0 2px;border-top:3px double color-mix(in srgb,var(--honey) 65%,transparent)}
:host .nb .ledge{height:13px;background:linear-gradient(to bottom,var(--honey),var(--nh-page-gold,var(--nh-accent)) 16%,var(--sky) 22%,var(--side) 74%,var(--nh-page-gold,var(--nh-accent)));box-shadow:0 5px 12px #0002}
:host .nb .bookmark{display:flex;align-items:center;gap:12px;text-align:start;padding:14px;background:var(--pale);border:1px solid var(--rule);margin-bottom:10px;border-radius:14px}
:host .nb .bookmark>div{flex:1;display:grid;gap:4px}
:host .nb .bookmark>svg{color:var(--tone)}
:host .nb .land{position:relative;isolation:isolate;overflow:hidden;background:var(--dusk);color:var(--milk)}
:host .nb .feature{padding:18px var(--pad) 20px;position:relative}
:host .nb .feature .title{font:500 clamp(29px,5.6cqw,42px)/1.16 Georgia;letter-spacing:-.02em;margin:8px 0 2px}
:host .nb .feature .summary{max-width:55%;font-size:13px;color:var(--milk)}
:host .nb .feature .solid{margin-top:16px;background:var(--honey);color:var(--dusk);border-radius:22px;padding-inline:16px}
:host .nb .switches{position:absolute;right:var(--pad);bottom:17px}
:host .nb .switches .icon{border-radius:50%;background:var(--side);color:var(--milk);border:1px solid var(--honey)}
:host .nb .topicsline{display:flex;align-items:center;flex-wrap:wrap;gap:3px;padding:8px var(--pad);justify-content:space-between;background:var(--sheet);border-bottom:1px solid var(--rule)}
:host .nb .topicsline button{padding:7px 9px;font-size:13px;min-height:36px;font-weight:550}
:host .nb .topicsline .current{color:var(--nh-onaction);background:var(--nh-action)}
:host .nb .pathrow{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
:host .nb .pathrow button{background:var(--sheet);border:1px solid var(--rule);display:flex;flex-direction:column;align-items:flex-start;gap:6px;padding:12px;text-align:start;font-size:13px}
:host .nb .pathrow svg{color:var(--ink)}
:host .nb .pathrow small{color:var(--mut);margin-top:auto}
:host .nb .pathrow button:hover{background:var(--pale)}
:host .nb .land::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,var(--dusk),color-mix(in srgb,var(--dusk) 85%,transparent) 34%,transparent 73%);z-index:-1}
:host .nb .land .mark:not(.selected){background:var(--dusk)}
:host .nb .hub .ornament{opacity:.42}
:host .nb .hub strong{font-size:clamp(16px,3.55cqw,25px)}
:host .nb .land .search{margin-bottom:13px}
:host .nb .detailtitle{max-width:95%;font-weight:600}
@container(max-width:565px){
 :host .nb .top .badge{display:none}
 :host .nb .top .mark .wide,:host .nb .wide{display:none}
 :host .nb .top .mark{padding:8px 10px}
 :host .nb .field input{font-size:16px}
}
@container(max-width:515px){
 :host .nb .gategrid{grid-template-columns:repeat(8,1fr);row-gap:8px}
 :host .nb .arch{grid-column:span 2}
 :host .nb .arch:nth-child(5){grid-column:2/span 2}
 :host .nb .arch>svg{max-width:78px}
 :host .nb .arch b{font-size:12px}
 :host .nb .directory{grid-template-columns:1fr;margin-top:12px}
 :host .nb .tree{border:0;border-bottom:1px solid var(--rule)}
 :host .nb .tree .kicker{padding:2px 6px 7px}
 :host .nb .tree button{min-height:38px;padding:8px}
 :host .nb .tree .twig{margin-block:3px}
 :host .nb .tree .twig button{min-height:32px}
 :host .nb .paper{padding:18px;gap:11px}
 :host .nb .paper .font{font-size:calc(19px * var(--scale))}
 :host .nb .heavens{height:305px}
 :host .nb .planet{font-size:12px}
 :host .nb .planet i{width:34px;height:34px}
 :host .nb .planet svg{width:18px;height:18px}
 :host .nb .bindings{gap:3px;padding-inline:9px}
 :host .nb .spine{height:calc(177px + var(--h) * 1px)}
 :host .nb .spine i svg{width:17px}
 :host .nb .spine small{font-size:11.5px}
 :host .nb .topics,:host .nb .pathrow{grid-template-columns:1fr}
 :host .nb .pathrow button{flex-direction:row;align-items:center;min-height:44px;gap:9px}
 :host .nb .pathrow small{margin:auto 0 auto auto}
 :host .nb .feature{padding-top:14px}
 :host .nb .feature .summary{max-width:52%}
 :host .nb .land::after{background:linear-gradient(90deg,var(--dusk),color-mix(in srgb,var(--dusk) 79%,transparent) 37%,transparent 73%)}
 :host .nb .land>svg{right:-55px;left:auto;width:calc(100% + 55px)}
 :host .nb .topicsline{justify-content:center;gap:0}
 :host .nb .topicsline button{font-size:12px;padding-inline:8px}
 :host .nb .frame{padding:14px}
 :host .nb .bookmark{flex-wrap:wrap}
 :host .nb .open .stamp{display:none}
 :host .nb .top .tag{font-size:11.5px}
 :host .nb .top{padding-top:14px;gap:5px}
 :host .nb .subnav button{padding-inline:7px}
}
@container(max-width:380px){
 :host .nb .arch b{font-size:11px}
 :host .nb .top h2{font-size:21px}
 :host .nb .top .mark{padding-inline:8px}
 :host .nb .bookmark>svg{display:none}
 :host .nb .topicsline button{padding:6px}
 :host .nb .field{gap:4px;padding-left:9px}
 :host .nb .open{padding-inline:0}
 :host .nb .stamp{display:none}
 :host .nb .arch{padding-inline:0}
 :host .nb .pathrow small{font-size:11px}
}
@media(pointer:coarse){
 :host .nb button:not(.hub,.planet,.spine){min-height:44px}
 :host .nb .field input{font-size:16px}
 :host .nb .icon{width:44px}
 :host .nb .spine{min-width:43px;max-width:98px}
 @container(max-width:345px){:host .nb .bindings{flex-wrap:wrap}:host .nb .spine{max-width:22%;flex:1 1 21%}}
}
@media(prefers-reduced-motion:reduce){:host .nb *{transition:none!important}}

:host .nb [hidden]{display:none!important}
:host .nb :focus-visible{outline:2px solid currentColor;outline-offset:2px}
:host .nb ::slotted(button){flex:none;color:inherit;background:transparent;border:1px solid currentColor}
:host .nb .read details summary{display:none}
:host .nb .read .frame{gap:9px}
:host .nb .read .frame #text{white-space:pre-wrap}
:host .nb .read #arabic{font:400 1.4em/1.95 var(--nh-arabic-font);white-space:pre-wrap;color:var(--ink)}
:host .nb .read details{margin:0;border:none;padding:0}
:host .nb .read .bodycopy{white-space:normal}
:host .nb .read .source-arabic{font-size:1.08rem}
:host .nb :is(.paper blockquote,.words b,.bookmark b)[lang=ar]{font-family:var(--nh-arabic-font);line-height:1.85}
:host .nb .paper .mark{right:auto;inset-inline-end:18px}
:host .nb .paper .kicker{padding-inline-end:40px}
:host .nb .spine b{white-space:nowrap}
@container(max-width:440px){:host .nb .top .badge{display:none}:host .nb .top h2{font-size:16px}}
`;
const paths={
 book:'M12 6C9 3 5 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2v15',
 star:'M12 2l3.08 6.26 6.92 1-5 4.86L18.18 21 12 17.76 5.82 21 7 14.12 2 9.26l6.92-1Z',
 next:'M4 12h16m-7-7 7 7-7 7',more:'M3 9a9 9 0 0 1 15-4l2 2M21 15a9 9 0 0 1-15 4l-2-2M20 2v5h-5M4 22v-5h5',
 shield:'M12 2c3 2 6 3.5 9 4v6q-1 7-9 10-8-3-9-10V6q5-1 9-4Zm-4 10 3 3 5-6',
 leaf:'M12 21v-6Q1 15 2 6q9 0 10 9 0-13 10-13 0 11-10 11M5 22h14',
 gem:'M12 2l9 10-9 10-9-10Zm0 6 3 4-3 4-3-4Z',
 idea:'M9 18c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9ZM10 22h4M12 18v-6',
 down:'M6 9l6 6 6-6',source:'M3 17h18M5 17v4h14v-4M7 17V8l5-5 5 5v9M2 17h20'
};
function icon(name,size=17){return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[name]+'"/></svg>'}

Object.assign(paths,{
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Zm-2 6 6 6',
 filter:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
 moon:'M20 14A9 9 0 1 1 10 3a8 8 0 0 0 10 11Zm-5-9 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z',
 mosque:'M2 21h20M4 20v-9L2 9l2-6 2 6-2 2M8 20v-8h12v8M8 12q-2-4 6-8 8 4 6 8M14 4V2m-2 18v-3a2 2 0 0 1 4 0v3',
 scroll:'M5 6a3 3 0 0 1 3-3h11a2 2 0 0 1 2 2v3h-4V5m0 0a2 2 0 0 1 2-2M5 6v11m12-9v10a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-1h10v1a3 3 0 0 0 3 3M8 8h5M8 12h5',
 heart:'M12 21C9 18 2 13 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 5-7 10-10 13ZM9 11h6m-3-3v6',
 lamp:'M9 5l3-3 3 3M6 8q6-8 12 0l-2 10H8ZM7 18h10M10 21h4M12 9v6m-2-3h4',
 quill:'M3 21 17 7M7 17L6 12 15 3h6v6l-4 4h-5l2 2-3 3Z',
 home:'M2 11 12 3l10 8M5 9v12h14V9M10 21v-7h4v7',
 prev:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',check:'m4 12 5 5L20 6',close:'M5 5l14 14M19 5 5 19',
 flag:'M6 3h12v18l-6-4-6 4Z',layers:'m2 8 10-5 10 5-10 5Zm0 4 10 5 10-5M2 16l10 5 10-5',
 shuffle:'M3 6h3c6 0 6 12 12 12h3m-3-3 3 3-3 3M3 18h3q2 0 4-4m4-5q1-3 4-3h3m-3-3 3 3-3 3',
 compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM7 17l3-7 7-3-3 7Z',
 back:'M20 12H4m7-7-7 7 7 7',exit:'M6 18 18 6M7 6h11v11'
});
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");

const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const btn=(a,h,c='',extra='')=>`<button type="button" class="${c}" data-act="${a}" ${extra}>${h}</button>`;
const nameAttr=s=>'aria-label="'+esc(s)+'"';
const ctrl=(a,p,t,on=false,c='')=>btn(a,icon(p,18),'icon '+c,nameAttr(t)+(on?' aria-pressed="true"':''));
const symbols=['layers','book','scroll','moon','mosque','heart','lamp','quill'];

const roots=[1,2,3,4,5,6,7];
const starPath='M0-5Q.5-.5 4 0Q.5.5 0 5Q-.5.5-4 0Q-.5-.5 0-5';
function stars(n,w,h){
 return repeat(n,i=>`<path transform="translate(${(i*143+i*i*67+11)%w} ${(i*43+i*i*2+9)%h}) scale(${.13+(i%7===0?.45:i%4*.06)})" d="${starPath}" fill="var(--honey)" opacity="${.21+i%5*.15}"/>`)
}
function ornament(){
 return `<svg class="ornament" aria-hidden="true" viewBox="0 0 720 380" preserveAspectRatio="xMidYMin slice">${stars(180,720,380)}
 <g fill="none" stroke="var(--honey)" opacity=".15">${[0,720].map(x=>repeat(14,i=>`<path transform="translate(${x} 0) rotate(${i*360/14})" d="M0 0 37 108 0 175-37 108ZM0 0 57 70 0 144-57 70Z"/>`)).join('')}</g></svg>`;
}
const colors=['','#19756b','#875052','#3a4d94','#2a718a','#97632d','#755084','#33745d'];
// Vary the shade of each volume without bringing the old cover colours into a new palette.
const themeTint=(j,amt=49)=>'color-mix(in srgb,var(--nh-page-'+(j%2?'light':'shade')+','+colors[j]+') '+amt+'%,var(--sky))';
function gate(i){
 const tint=themeTint(i,65),dark='var(--dusk)',gold='var(--honey)';
 const arch='M3 131V54Q3 30 45 4Q87 30 87 54V131Z';
 const moon=i%2?`<circle cx="${i===5?28:61}" cy="68" r="13" fill="${gold}"/>`:`<path d="M60 52a13 13 0 1 0 11 19 14 14 0 0 1-11-19Z" fill="${gold}"/>`;
 const tower=(x,y)=>`<path transform="translate(${x} ${y})" d="M-2 51V18l-2-4h2V8h-1L0 0l3 8H2v6h2l-2 4v33" fill="${dark}"/><path d="M${x} ${y+9}v4m0 8v5" stroke="${gold}"/>`;
 return `<svg aria-hidden="true" viewBox="0 0 90 136">
 <path d="${arch}" fill="${tint}" stroke="${gold}" stroke-width="1.2"/>
 ${repeat(54,k=>`<path d="M4 ${51+k*1.5}h82" fill="none" stroke="${gold}" opacity="${Math.max(.01,.72-Math.abs(30-k)/32)}" stroke-width="1.65"/>`)}
 <path d="M4 96Q21 ${66+i*4} 45 95T86 85V130H4Z" fill="${tint}" opacity=".72"/>
 ${moon}<path d="M4 115q12-20 33-14t49-4v33H4Z" fill="${tint}"/>
 <g transform="translate(${i%2===0?36:50} 109) scale(${i%3===0?.86:1})"><path d="M-15 18V-6h3q-6-11 12-20 18 9 12 20h3v24Z" fill="${dark}"/><path d="M0-26v-6" stroke="${dark}"/>${repeat(4,j=>`<path d="M${-10+j*6} 4V-1q1-3 2 0v5" fill="${gold}"/>`)}</g>
 ${tower(16+i%3*3,63+i%4*4)}${tower(74-i%2*4,76-i%4*3)}
 <path d="M4 109q21-2 45 3t37-4v22H4Z" fill="${dark}"/>
 ${repeat(9,n=>`<path d="M${9+(37*n)%60} ${114+(n*21)%11}h${5+n%5}" stroke="${gold}" opacity=".54"/>`)}
 <path transform="translate(4 5) scale(.91 .94)" d="${arch}" fill="none" stroke="${gold}" opacity=".66"/>
 <g transform="translate(33,28)" stroke="var(--milk)" stroke-width="1.65" stroke-linecap="round" fill="none"><path d="${paths[symbols[i]]}"/></g>
 <path d="M22 47l1 3 3 1-3 1-1 3-1-3-3-1 3-1zM68 35v6m-3-3h6" fill="${gold}" stroke="${gold}" stroke-width=".8"/></svg>`
}
function landscape(i){
const tint=themeTint(i,42);
return `<svg class="ornament" aria-hidden="true" viewBox="0 0 720 300" preserveAspectRatio="xMaxYMax slice">
 <rect width="720" height="300" fill="${tint}"/>
 <defs><linearGradient id="nb-sunset" x2="0" y2="1"><stop offset=".24" stop-color="var(--honey)" stop-opacity="0"/><stop offset=".78" stop-color="var(--honey)" stop-opacity=".93"/><stop offset="1" stop-color="var(--honey)" stop-opacity=".45"/></linearGradient></defs>
 <rect width="720" height="300" fill="url(#nb-sunset)"/>
 ${stars(172,720,185)}
 <circle cx="525" cy="189" r="32" fill="var(--honey)"/><circle cx="525" cy="189" r="25" fill="var(--milk)" opacity=".55"/>
 ${repeat(4,k=>`<path d="M0 245V215Q330 ${140+k*21} 445 ${194+k*10}T603 ${191+k*11}T720 ${182+k*10}V244Z" fill="${k>1?'var(--sky)':tint}" opacity="${.35+k*.14}"/>`)}
 <g fill="var(--dusk)"><path d="M550 240h163v-25l-26-2v-8h-18q4-22-29-39-33 17-28 39h-11v8h-35Z"/>
 <path d="M640 166v-10" stroke="var(--dusk)"/>
 ${[573,596,682,704].map((x,j)=>`<path transform="translate(${x} 231) scale(${[.7,1,1.15,.85][j]})" d="M-5 0v-52l-5-7h6v-21h-2l6-19 6 19H4v21h6l-5 7V0Z"/><path d="M${x} 192v7m2-7v7" stroke="var(--honey)"/>`).join('')}
 ${repeat(7,n=>`<path d="M${612+n*9} 226v-12q2-6 4 0v12Z" fill="var(--honey)"/>`)}
 <path d="M0 233Q390 222 480 242Q582 223 720 229V246H0Z"/></g>
 <rect y="245" width="720" height="55" fill="var(--sky)" opacity=".68"/>
 ${repeat(57,k=>`<path d="M${397+(k*73)%323} ${246+(k*29)%55}h${8+k*7%22}" stroke="var(--honey)" opacity=".24"/>`)}
 ${repeat(21,k=>`<path d="M${493+k*17%35} ${246+k*7%56}h${10+k*9%30}" stroke="var(--honey)" opacity=".74" stroke-width="1.7"/>`)}
 ${repeat(3,k=>`<path d="M${432+k*19} ${169-(k%2)*9}q7 0 10 5 1-7 11-7" fill="none" stroke="var(--sky)" stroke-width="1.6"/>`)}
 </svg>`;
}

const t=key=>window.NoorHubI18n?.tr(key)||key;
const library=()=>customElements.get('noorhub-hadith-library');
let categoryPromise;
function categories(){
 if(window.NOORHUB_HADITH_CATEGORIES)return Promise.resolve(window.NOORHUB_HADITH_CATEGORIES);
 return categoryPromise??=fetch('/noorhub-static/hadith/categories.json',{credentials:'same-origin'})
  .then(response=>{if(!response.ok)throw Error();return response.json();})
  .catch(error=>{categoryPromise=null;throw error;});
}

// Index once per edition. A hadith may occur in multiple branches, but only
// counts once in a parent and once in the total.
const cache=new WeakMap();
function catalogue(data,index,language){
 if(cache.has(data))return cache.get(data);
 const standard=new Set(index.standard);
 const cats={},members={0:[]},list=Object.keys(index.parent).map(Number);
 for(const id of list){
  const fallback=index.labels.en[id]||index.labels.ar[id];
  cats[id]=[index.parent[id],index.labels[language]?.[id]||fallback,fallback];
  members[id]=[];
 }
 const path=c=>{
  const out=[];
  while(c){
   if(!cats[c]||out.includes(c))throw Error('Invalid category tree');
   out.unshift(c);
   c=cats[c][0];
  }
  return out;
 };
 const short=['Alle categorieën','Koran','Hadith','Geloof','Fiqh','Deugden','Daʿwa','Sierah'].map(t);
 const entries=data.entries.map((entry,i)=>{
  const id=Number(entry.id),links=index.topics[id]||[],trail=[...new Set(links.flatMap(path))];
  const tags=trail.map(c=>[short[c],cats[c][1],cats[c][2]].join(' ')).join(' ');
  return {id,entry,links,trail,standard:standard.has(id),local:entry.lang===language,
    title:entry.title,lang:entry.lang,text:entry.hadith_text,source:entry.takhrij,grade:entry.grade,sahih:entry.sahih,
    key:norm(data.index[i]+' '+tags)};
 });
 const featured=[5346,5913,5866,4498,4709,5509,6180];
 const rank=id=>featured.indexOf(id)<0?featured.length:featured.indexOf(id);
 entries.sort((a,b)=>rank(a.id)-rank(b.id));
 members[0]=entries;
 for(const r of entries)for(const id of r.trail)members[id].push(r);
 const byId=new Map(entries.map(r=>[r.id,r]));
 const kids=c=>list.filter(j=>cats[j][0]===c).sort((a,b)=>members[b].length-members[a].length);
 const result={entries,short,byId,kids,list,cats,members,path};
 cache.set(data,result);
 return result;
}
const norm=value=>String(value).normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
 .replace(/['’‘ʿ]/g,'').replace(/hadie*th/g,'hadith').replace(/quran/g,'koran');

function createReader(host,data,index,language){
const {entries,short,byId,kids,list,cats,members,path}=catalogue(data,index,language);
const fmt=n=>n.toLocaleString(language);

const s={node:0,focus:5,page:0,cursor:0,query:'',mode:'start',detail:0,tab:0,filters:false,
 local:false,sahih:false,extra:false,sequence:[],limit:6};
const matches=(r,s)=>(s.extra||r.standard||s.mode==='saved'||s.mode==='history')&&(!s.local||r.local)&&(!s.sahih||r.sahih);
const count=(c,s)=>members[c].filter(r=>matches(r,s)).length;
const fmtCount=(c,s)=>fmt(count(c,s));
const title=c=>c?cats[c][1]:short[0];
const applyFilter=(a,s)=>a.filter(r=>matches(r,s));
function results(s){
 if(s.mode==='saved'||s.mode==='history'){
  const ids=s.mode==='saved'?host.saved:[...host.readIds].reverse();
  return ids.map(id=>byId.get(id)).filter(r=>r&&matches(r,s));
 }
 if(s.mode==='ten')return s.sequence.map(id=>byId.get(id)).filter(Boolean);
 if(s.mode==='query'){
  const q=norm(s.query).trim().replace(/^[#№]\s*/,'').replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15));
  if(/^\d+$/.test(q))return entries.filter(r=>r.id===Number(q)&&matches(r,{...s,extra:true}));
  const groups=library().searchGroups(q,language).map(group=>group.map(norm));
  return applyFilter(entries,s).filter(r=>groups.every(group=>group.some(term=>r.key.includes(term))))
    .sort((a,b)=>Number(norm(b.title).includes(q))-Number(norm(a.title).includes(q)));
 }
 return applyFilter(members[s.node],s)
}
function star(id){
 const on=host.saved.includes(id);
 return btn('star:'+id,icon('star',19),'icon mark '+(on?'lit':''),nameAttr(on?t('Uit favorieten halen'):t('Aan favorieten toevoegen'))+' aria-pressed="'+on+'"')
}
function header(s,tag){
 const active=s.mode==='saved';
 return `<div class="top" part="module-header"><div class="badge">${icon('book',23)}</div><div class="brand"><h2>${t('Hadithbibliotheek')}</h2><p class="tag">${tag||total(s)+' · '+t('7 hoofdcategorieën')}</p></div>${btn('saved',icon('star',18)+'<span class="wide">'+t('Favorieten')+'</span>'+(host.saved.length||''),'mark '+(active?'selected lit':''),nameAttr(t('Favorieten'))+' aria-pressed="'+active+'"')}<slot name="gear"></slot></div>`
}
const total=s=>fmtCount(0,s)+' '+t('hadieth');
function search(s){
 const filters=[['local',language.toUpperCase()+' · '+fmt(entries.filter(r=>r.local&&(r.standard||s.extra)).length)],['sahih','Sahih'],['extra',t('Inclusief overige Arabische teksten')]];
 const enabled=filters.some(([key])=>s[key]);
 return `<div class="search"><form class="field">${icon('search',18)}
 <input type="search" value="${esc(s.query)}" maxlength="110" aria-label="${t('Zoeken')}" placeholder="${t('Zoek op onderwerp, tekst of nummer')}">
 ${btn('filters',icon('filter',18),'icon '+(s.filters||enabled?'selected':''),nameAttr(t('Filters'))+' aria-expanded="'+s.filters+'"')}
 <button aria-label="${t('Zoeken')}" type="submit" class="solid">${icon('next',17)}<span class="wide">${t('Zoeken')}</span></button></form>
 ${s.filters||enabled?`<div class="filterRow">${filters.map(([f,label])=>btn(f,(s[f]?icon('check',15):'')+label,'soft '+(s[f]?'selected':''),'aria-pressed="'+s[f]+'"')).join('')}${btn('clear',t('Wissen'),'link')}</div>`:''}</div>`
}
const credit=`<div class="foot"><a href="https://hadeethenc.com/${language}/home" target="_blank" rel="noopener noreferrer">HadeethEnc.com ↗</a><span>${[...new Set(entries.map(r=>r.lang.toUpperCase()+' '+r.entry.version))].join(' · ')}</span></div>`;
function meta(r){
 return `<span class="meta"><span class="letters">${r.lang.toUpperCase()}</span><span>№ ${r.id}</span><span>${esc(r.grade)}</span></span>`
}
function row(r,kind){
 const c=kind||r.trail[0],done=host.readIds.includes(r.id);
 const cue=done?'check':symbols[path(c)[0]]||'book';
 return `<div class="row">${btn('open:'+r.id,`<span class="stamp">${icon(cue,18)}</span><span class="words"><b dir="auto" lang="${r.lang}">${esc(r.title)}</b><span class="small"><span class="letters">${r.lang.toUpperCase()}</span>${short[path(c)[0]]||'—'} <span>·</span> № ${r.id} <span>·</span> ${esc(r.grade)}${done?' · '+t('Gelezen'):''}</span></span>`,'open')}${star(r.id)}</div>`;
}
function trail(c){
 return `<div class="trail">${btn('home',icon('home',15),'',nameAttr(t('Naar de bibliotheek')))}${path(c).map(n=>icon('right',13)+btn('go:'+n,esc(title(n)))).join('')}</div>`
}
function topics(c,s,limit=6){
 const children=kids(c).filter(n=>count(n,s));
 if(!children.length)return '';
 return `<div class="topics">${children.slice(0,limit).map(n=>btn('go:'+n,icon(kids(n).length?'layers':'book',16)+esc(title(n))+'<span class="amt">'+fmtCount(n,s)+'</span>'+icon('right',13),'topic')).join('')}</div>${children.length>6?btn('expand',limit===6?t('Alle onderwerpen')+' ('+children.length+')':t('Minder onderwerpen'),'link'):''}`
}
const empty=s=>`<div class="blank">${icon(s.mode==='saved'?'star':'search',31)}<h3>${s.mode==='saved'?t('Geen favorieten in deze selectie'):t('Geen resultaten')}</h3>${btn('home',t('Terug naar de bibliotheek'),'soft')}</div>`;
function preview(s,rows=applyFilter(entries,s),n=3,label=t('Ontdek een hadieth')){
 return `<div class="area"><div class="caption"><h3>${icon('compass',18)}${label}</h3>${btn('ten',icon('shuffle',16)+t('Verras me met 10'),'link')}</div>
 ${rows.slice(0,n).map(r=>row(r,s.node)).join('')||empty(s)}
 <div class="nb-flex apart">${btn('all',t('Alle hadith')+' ('+fmt(rows.length)+') '+icon('next',15),'link')}${btn('index',icon('layers',15)+t('Categorieën'),'link')}</div></div>`
}
function browse(s){
 const rows=results(s),q=norm(s.query.trim());
 const here=s.node,ps=5,last=Math.max(0,Math.ceil(rows.length/ps)-1);
 s.page=Math.min(s.page,last);
 const matched=s.mode==='query'&&q?list.filter(c=>count(c,s)&&norm(title(c)+' '+cats[c][2]+' '+(short[c]||'')).includes(q)):[];
 const label=s.mode==='history'?t('Gelezen'):s.mode==='ten'?t('Willekeurige selectie'):s.mode==='saved'?t('Favorieten'):s.mode==='query'?t('Zoekresultaten'):here?title(here):t('Alle hadith');
 const children=s.mode==='browse'&&here?topics(here,s,s.limit):'';
 return `<div class="area"><div class="nb-flex apart">${btn('back',icon('back',16)+t('Terug'),'link')}${here?btn('index',icon('layers',15)+t('Categorieën'),'link'):''}</div>
 ${here?trail(here):''}<div class="caption"><h3>${esc(label)} · ${fmt(rows.length)}</h3>${s.mode==='ten'?btn('ten',icon('more',15)+t('Verversen'),'soft'):''}</div>
 ${matched.length?'<div class="minor">'+matched.slice(0,s.limit).map(c=>btn('go:'+c,esc(title(c))+' · '+fmtCount(c,s),'soft')).join('')+(matched.length>6?btn('expand',s.limit===6?t('Meer categorieën'):t('Minder'),'link'):'')+'</div>':''}
 ${children?children+'<div style="height:16px"></div>':''}
 <div aria-live="polite">${rows.slice(s.page*ps,s.page*ps+ps).map(r=>row(r,here)).join('')||empty(s)}</div>
 ${last?`<div class="pager">${btn('page:-1',icon('prev',16),'soft',nameAttr(t('Vorige pagina'))+(s.page?'':' disabled'))}${s.page+1} / ${last+1}${btn('page:1',icon('right',16),'soft',nameAttr(t('Volgende pagina'))+(s.page<last?'':' disabled'))}</div>`:''}
 </div>`
}

function readPage(r,s){
 const saved=host.readIds.includes(r.id);
 const related=applyFilter(members[r.links[0]]||[],s).filter(v=>v.id!==r.id);
 const next=related.find(v=>!host.readIds.includes(v.id))||related[0];
 return `<article class="read" id="detail">
 <div class="nb-flex apart">${btn('return',icon('back',16)+t('Terug'),'link')}<div class="nb-flex">${star(r.id)}<slot name="gear"></slot></div></div>
 <div class="frame"><div class="kicker">${r.lang.toUpperCase()} · HadeethEnc ${r.id}</div>
 <div><h3 id="title"></h3></div><p id="arabic" lang="ar" dir="rtl"></p>
 <blockquote id="text" class="font" dir="auto"></blockquote><p id="reference" class="small"></p></div>
 <div class="subnav"></div>
 <details><summary></summary><div id="explanation" class="bodycopy"></div></details>
 <details><summary></summary><div id="benefits" class="bodycopy"></div></details>
 <div class="nb-flex apart"><a id="source" target="_blank" rel="noopener noreferrer"></a><span id="version"></span></div>
 ${r.links.length?`<div class="kicker">${t('Categorieën')}</div><div>${r.links.map(trail).join('')}</div>`:''}
 <div class="nb-flex apart">${btn('read:'+r.id,icon(saved?'check':'flag',16)+(saved?t('Gelezen'):t('Markeer als gelezen')),'soft '+(saved?'selected':''),'aria-pressed="'+saved+'"')}
 ${next?btn('open:'+next.id,t('Verder in dit onderwerp')+icon('next',16),'solid'):''}</div></article>`;
}
function allTopics(s){
 return `<div class="area"><div class="caption">${btn('home',icon('back',17)+t('Terug'),'link')}<h3>${t('Alle categorieën')}</h3></div><div class="stack">${roots.map(c=>btn('go:'+c,icon(symbols[c],20)+esc(title(c))+'<span class="amt">'+fmtCount(c,s)+'</span>'+icon('right',14),'topic')).join('')}</div></div>`
}
function arches(s){
 return `<div class="dark">${ornament()}${header(s)}${search(s)}
 <div class="skyrow"><div class="nb-flex apart"><span class="kicker">${t('Categorieën')}</span>${btn('index',t('Alle onderwerpen')+' '+icon('right',14),'link','style="color:var(--honey)"')}</div>
 <div class="gategrid">${roots.map(c=>btn('go:'+c,gate(c)+'<b>'+short[c]+'</b><small>'+fmtCount(c,s)+'</small>','arch',nameAttr(title(c)+' · '+fmtCount(c,s)))).join('')}</div></div></div>${preview(s)}`;
}
function desk(s){
 const c=s.focus,choices=kids(c).filter(k=>count(k,s)),a=applyFilter(members[c],s),r=a[s.cursor%a.length];
 const tree=roots.map(n=>btn('focus:'+n,icon(symbols[n],17)+short[n]+'<small>'+fmtCount(n,s)+'</small>',''+(c===n?'active':''),'aria-pressed="'+(c===n)+'"')+(n===c&&choices.length?'<div class="twig">'+choices.slice(0,3).map(k=>btn('go:'+k,esc(title(k)))).join('')+btn('go:'+c,t('Alle onderwerpen')+' '+icon('right',13))+'</div>':'')).join('');
 return header(s,total(s)+' · '+t('Lezen per onderwerp'))+search(s)+`<div class="directory">
 <div class="tree"><div class="kicker">${t('Inhoudsopgave')}</div>${tree}</div>
 ${r?`<div class="paper">${star(r.id)}<div class="kicker">${short[c]} · ${s.cursor%a.length+1} / ${fmt(a.length)}</div><h3>${esc(title(r.links.find(k=>path(k)[0]===c)))}</h3>
 <blockquote lang="${r.lang}" class="font" dir="auto">${esc(r.text)}</blockquote>${meta(r)}<div class="small">${esc(r.source)}</div>
 <div class="under nb-flex apart">${btn('open:'+r.id,t('Verdieping')+' '+icon('next',16),'solid')}<div class="nb-flex">${ctrl('turn:-1','prev',t('Vorige hadieth'))}${ctrl('turn:1','right',t('Volgende hadieth'))}</div></div></div>`:empty(s)}</div>
 <div class="tidy">${btn('all',t('Alle hadith'),'link')}${btn('ten',icon('shuffle',16)+t('Willekeurige 10'),'link')}</div>`
}
const pos=[[50,15],[74,24],[85,54],[69,82],[31,82],[15,54],[26,24]];
function atlas(s){
 const dots=pos.map(([x,y])=>x*6+','+y*3.09).join(' ');
 return `<div class="dark constellation">${ornament()}${header(s,t('7 hoofdcategorieën')+' · '+list.filter(c=>c>7&&count(c,s)).length+' '+t('subcategorieën'))}${search(s)}<div class="heavens">
 <svg class="ornament" viewBox="0 0 600 309" preserveAspectRatio="none" fill="none" stroke="var(--honey)" aria-hidden="true">
 <ellipse cx="300" cy="155" rx="217" ry="124" opacity=".36" stroke-dasharray="2 5"/>
 <ellipse cx="300" cy="155" rx="170" ry="94" opacity=".22"/><polygon points="${dots}" opacity=".28"/>
 ${pos.map(([x,y])=>`<path d="M300 155L${x*6} ${y*3.09}" opacity=".29" stroke-dasharray="2 6"/>`).join('')}</svg>
 ${roots.map((n,k)=>btn('go:'+n,'<i>'+icon(symbols[n],21)+'</i>'+short[n]+'<small>'+fmtCount(n,s)+'</small>','planet','style="left:'+pos[k][0]+'%;top:'+pos[k][1]+'%" '+nameAttr(title(n)))).join('')}
 ${btn('all',`<svg class="ornament" viewBox="-60 -60 120 120" aria-hidden="true"><g fill="none" stroke="currentColor">${repeat(8,j=>'<path transform="rotate('+j*45+')" d="M-19-40 0-58 19-40 11-35-11-35Z" opacity=".7"/>')}<circle r="39" opacity=".4"/></g></svg><strong>${fmtCount(0,s)}</strong><small>${t('hadieth')}</small>`,'hub')}</div>
 <div class="nightlabel"><span>${iconText('layers',t('Categorieën'))}</span>${btn('index',t('Lijstweergave')+' '+icon('right',14),'link')}</div></div>
 <div class="area"><div class="caption"><h3>${t('Uitgelicht')}</h3>${btn('ten',icon('shuffle',15)+t('Verras me met 10'),'link')}</div><div class="pathrow">${[134,124,137].map((c,k)=>btn('go:'+c,icon(['mosque','home','moon'][k],22)+[t('Gebed'),t('Gezin'),t('Vasten')][k]+'<small>'+fmtCount(c,s)+' '+t('hadieth')+'</small>')).join('')}</div></div>`;
}
function iconText(p,t){return '<span class="nb-flex">'+icon(p,16)+t+'</span>'}
function bookcase(s){
 const resume=host.readIds.length?byId.get(host.readIds.at(-1)):null;
 const c=resume?.links[0]||5;
 const unread=v=>!host.readIds.includes(v.id);
 const r=applyFilter(members[c],s).find(unread)||applyFilter(entries,s).find(unread)||applyFilter(entries,s)[0];
 return `<div class="dark">${ornament()}${header(s,total(s)+' · '+t('Mijn boekenplank'))}${search(s)}
 <div class="bindings">${roots.map((n,k)=>btn('go:'+n,`<i>${icon(symbols[n],22)}</i><b>${short[n]}</b><small>${fmtCount(n,s)}</small>`,'spine','style="--h:'+ [26,10,35,19,32,8,24][k]+';--cover:'+themeTint(n,69)+'" '+nameAttr(title(n)))).join('')}</div><div class="ledge"></div></div>
 <div class="area"><div class="caption"><h3>${t('Mijn leesplek')}</h3>${btn('history',icon('check',16)+host.readIds.length+' '+t('Gelezen'),'link')}</div>
 ${r?`<div class="bookmark">${icon('flag',24)}<div><div class="kicker">${esc(title(r.links[0]))}</div><b dir="auto" lang="${r.lang}">${esc(r.title)}</b>${meta(r)}</div>${btn('open:'+r.id,(resume?t('Verder'):t('Lezen'))+icon('next',15),'solid')}</div>`:empty(s)}
 <div class="caption">${btn('index',icon('layers',16)+t('Alle categorieën'),'link')}${btn('ten',icon('shuffle',16)+t('Willekeurige 10'),'link')}</div></div>`
}
function garden(s){
 const c=s.focus,subs=kids(c).filter(n=>count(n,s));
 const rows=applyFilter(members[c],s);
 return `<div class="land dark">${landscape(c)}${header(s,total(s)+' · '+t('Verken een categorie'))}
 <div class="feature"><div class="kicker">${t('Categorie')} ${c} / 7</div><div class="title">${short[c]}</div><div class="summary">${fmt(rows.length)} ${t('hadieth')} · ${subs.length} ${t('onderwerpen')}</div>${btn('go:'+c,t('Verkennen')+' '+icon('next',16),'solid')}
 <div class="switches nb-flex">${ctrl('slide:-1','prev',t('Vorige categorie'))}${ctrl('slide:1','right',t('Volgende categorie'))}</div></div></div>
 <div class="topicsline">${roots.map(n=>btn('focus:'+n,short[n],n===c?'current':'','aria-pressed="'+(n===c)+'"')).join('')}</div>
 <div style="height:14px"></div>${search(s)}<div class="area"><div class="caption"><h3>${esc(title(c))}</h3>${btn('go:'+c,t('Alle hadith')+' '+fmt(rows.length)+icon('next',16),'link')}</div>
 <div class="minor">${subs.slice(0,3).map(k=>btn('go:'+k,esc(title(k))+' · '+fmtCount(k,s),'soft')).join('')}</div>
 ${rows.slice(0,2).map(r=>row(r,c)).join('')||empty(s)}
 <div class="caption">${btn('index',icon('layers',16)+t('Categorieën'),'link')}${btn('ten',icon('shuffle',16)+t('Willekeurige 10'),'link')}</div></div>`
}
function setMode(s,mode,c=0){
 Object.assign(s,{mode,node:c,page:0,tab:0,detail:0,query:'',limit:6,filters:false});
 if(c)s.focus=path(c)[0];
}

function chooseTen(s){
 setMode(s,'ten');
 s.sequence=library().pickTen(applyFilter(entries,s).map(r=>r.id),s.sequence);
}
const layouts={gates:arches,desk,atlas,shelf:bookcase,garden};
const view=document.createElement('div');
view.className='nb';
view.tabIndex=-1;
host.shadowRoot.append(view);
let source;
function showTab(){
 const panels=[source.details,source.benefits,source.arabic];
 const names=[t('Uitleg'),t('Voordelen')+source.count.textContent,'العربية'];
 if(!panels[s.tab]||panels[s.tab].hidden)s.tab=panels.findIndex(p=>!p.hidden);
 view.querySelector('.subnav').innerHTML=panels.map((panel,i)=>{
  panel.open=s.tab===i;
  return panel.hidden?'':btn('tab:'+i,names[i],'','aria-pressed="'+panel.open+'"');
 }).join('');
}
function render(){
 const draft=view.querySelector('input')?.value;
 const focused=host.shadowRoot.activeElement?.dataset.act;
 if(s.detail){
  const r=byId.get(s.detail);
  view.innerHTML=readPage(r,s);
  const ui=Object.fromEntries([...view.querySelectorAll('[id]')].map(e=>[e.id,e]));
  source=library().sourceView(ui);
  source.show(r.entry,r.lang,r.entry.version,host.phonetic);
  // The paths below lead directly to their categories.
  source.categories.hidden=true;
  showTab();
 }else{
  source=null;
  view.innerHTML=(s.mode==='start'?layouts[host.layout](s):
    header(s)+search(s)+(s.mode==='index'?allTopics(s):browse(s)))+credit;
  for(const node of view.querySelectorAll('[lang="ar"]'))window.NoorHubReading?.after(node,host.phonetic,node.textContent);
  if(draft!=null&&focused?.match(/^(star|filters|local|sahih|extra|clear|focus|turn|slide)/)){
   view.querySelector('input').value=draft;
  }
 }
 if(focused)focus(focused);
}
function focus(key){
 const target=[...view.querySelectorAll('[data-act]')].find(t=>t.dataset.act===key);
 (target||view).focus({preventScroll:true});
}
if(!host.preview){
 view.addEventListener('submit',e=>{
  e.preventDefault();
  const text=e.target.querySelector('input').value.trim();
  setMode(s,text?'query':'browse');s.query=text;
  render();focus('back');
 });
 view.addEventListener('click',async e=>{
  const target=e.target.closest('button[data-act]');if(!target)return;
  const key=target.dataset.act,[action,arg]=key.split(':'),n=Number(arg);
  switch(action){
   case 'back':if(s.node)setMode(s,cats[s.node][0]?'browse':'start',cats[s.node][0]);else setMode(s,'start');break;
   case 'home':setMode(s,'start');break;
   case 'return':s.detail=0;s.tab=0;break;
   case 'index':setMode(s,'index');break;
   case 'go':setMode(s,'browse',n);break;
   case 'all':setMode(s,'browse');break;
   case 'saved':setMode(s,s.mode==='saved'?'start':'saved');break;
   case 'star':case 'read':
    target.disabled=true;
    try{
     if(action==='star')await host.onToggle(arg);
     else await host.onRead(arg,!host.readIds.includes(n));
    }finally{target.disabled=false}
    return;
   case 'history':setMode(s,'history');break;
   case 'open':s.detail=n;s.tab=0;break;
   case 'tab':s.tab=n;showTab();focus(key);return;
   case 'focus':s.focus=n;s.cursor=0;break;
   case 'turn':{const total=count(s.focus,s);s.cursor=(s.cursor+n+total)%total;break}
   case 'slide':s.focus=(s.focus-1+n+7)%7+1;break;
   case 'page':s.page+=n;break;
   case 'filters':s.filters=!s.filters;break;
   case 'extra':case 'local':case 'sahih':s[action]=!s[action];s.page=0;if(s.mode==='ten')chooseTen(s);break;
   case 'clear':s.local=s.extra=s.sahih=s.filters=false;s.page=0;if(s.mode==='ten')chooseTen(s);break;
   case 'expand':s.limit=s.limit===6?500:6;break;
   case 'ten':chooseTen(s);break;
  }

  render();
  if(['open','return','back','go','home','index','page'].includes(action)&&host.getBoundingClientRect().top<0)
   host.scrollIntoView({block:'start'});
 });
}
render();
return render;
}

class HadithViews extends HTMLElement{
 saved=[];
 readIds=[];
 set favorites(ids){this.updateIds('saved',ids)}
 set readHistory(ids){this.updateIds('readIds',ids)}
 updateIds(key,ids){
  const next=ids.map(Number);
  if(next.join()===this[key].join())return;
  this[key]=next;
  this.renderView?.();
 }
 async connectedCallback(){
  if(this.shadowRoot)return;
  this.attachShadow({mode:'open'});
  this.setAttribute('data-i18n-skip','');
  this.shadowRoot.innerHTML=`<style>${styles}</style><p role="status">${t('Laden…')}</p>`;
  try{
   const language=window.NoorHubI18n?.language||'nl';
   const [data,index]=await Promise.all([library().catalogue(language),categories()]);
   if(!this.isConnected)return;
   this.shadowRoot.querySelector('p').remove();
   this.renderView=createReader(this,data,index,language);
  }catch(error){
   if(!this.isConnected)return;
   this.shadowRoot.replaceChildren(document.createTextNode(t('Bibliotheek niet beschikbaar')));
   if(!this.preview)this.onFallback?.();
  }
 }
}
customElements.define('noorhub-hadith-views',HadithViews);
})();
