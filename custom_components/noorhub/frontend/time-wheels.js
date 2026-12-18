// The form's time input remains the source of truth for validation and submission.
class NoorHubTime extends HTMLElement {
  connectedCallback(){
    if(this.shadowRoot)return;
    const input=this.querySelector('input[type=time]');
    if(!input)return;
    const t=s=>window.NoorHubI18n?.tr(s)||s;
    const root=this.attachShadow({mode:'open'});
    const manual=input.hasAttribute('data-field');
    const optional=input.dataset.field==='jumua_time';
    const wheel=limit=>`<div role="spinbutton" tabindex="0" aria-valuemin="0" aria-valuemax="${limit-1}">
      ${[-2,-1,0,1,2].map(n=>`<span data-step="${n}" aria-hidden="true"></span>`).join('')}</div>`;
    root.innerHTML=`<style>
      :host{display:block;width:100%;max-width:360px;min-width:0;margin-inline:auto;box-sizing:border-box;
        font:inherit;font-variant-numeric:tabular-nums;color:var(--nh-card-text)}
      .units,.pair{display:grid;grid-template-columns:minmax(0,1fr) 16px minmax(0,1fr);align-items:center;text-align:center;direction:ltr}
      .units{font-size:12px;color:var(--nh-card-muted);margin-top:5px}
      .pair{position:relative;isolation:isolate}
      .pair::before{content:"";position:absolute;inset-inline:0;top:50%;height:62px;transform:translateY(-50%);
        border-radius:16px;background:color-mix(in srgb,var(--nh-card-text) 10%,var(--nh-card-soft));
        border:1px solid color-mix(in srgb,var(--nh-card-accent-ink) 35%,var(--nh-card-line));z-index:-1}
      [role=spinbutton]{display:grid;grid-template-rows:40px 44px 66px 44px 40px;cursor:pointer;touch-action:pan-x pinch-zoom;
        user-select:none;-webkit-user-select:none;border-radius:16px;outline-offset:-2px}
      [role=spinbutton] span{display:grid;place-items:center;font-size:21px;color:var(--nh-card-muted)}
      [role=spinbutton] span:is(:first-child,:last-child){font-size:16px;opacity:.55}
      [role=spinbutton] span[data-step="0"],strong{color:var(--nh-card-accent-ink);font-size:clamp(28px,6vw,41px);font-weight:600}
      strong{font-size:31px}
      :focus-visible{outline:2px solid var(--nh-card-accent-ink)}
      .actions{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
      button{border:1px solid var(--nh-card-line);border-radius:12px;min-height:44px;background:var(--nh-card-soft);color:inherit;
        padding:6px 15px;cursor:pointer;font:inherit;font-size:14px}
      button:disabled{opacity:.6;cursor:default}
      button:not(:disabled):hover{border-color:var(--nh-card-accent-ink)}
      button[aria-pressed=true],button.save:not(:disabled){background:var(--nh-action);color:var(--nh-on-action)}
      @media(hover:hover){[data-step]:hover{border-radius:12px;background:color-mix(in srgb,var(--nh-card-text) 7%,transparent)}}
    </style>
    <div class="units"><span></span><i></i><span></span></div>
    <div class="pair">${wheel(24)}<strong aria-hidden="true">:</strong>${wheel(60)}</div>
    ${manual?`<div class="actions">${optional?'<button type="button" class="auto">MAWAQIT</button>':''}<button type="button" class="save"></button></div>`:''}`;
    const wheels=[...root.querySelectorAll('[role=spinbutton]')];
    const save=root.querySelector('.save'),auto=root.querySelector('.auto');
    const initial=()=>{
      const value=input.value||this.dataset.suggested||'';
      return /^(?:[01]\d|2[0-3]):[0-5]\d/.test(value)?value.slice(0,5).split(':').map(Number):[0,0];
    };
    let time=initial();
    const pad=n=>String(n).padStart(2,'0');
    const stamp=()=>time.map(pad).join(':');
    const draw=()=>{
      wheels.forEach((w,i)=>{
        const limit=i?60:24;
        w.setAttribute('aria-valuenow',String(time[i]));
        for(const row of w.children)row.textContent=pad((time[i]+Number(row.dataset.step)+limit)%limit);
      });
      if(save)save.disabled=stamp()===input.value;
      if(auto)auto.setAttribute('aria-pressed',String(!input.value));
    };
    const commit=value=>{
      if(input.disabled||input.value===value)return;
      input.value=value;
      input.dispatchEvent(new Event('input',{bubbles:true}));
      input.dispatchEvent(new Event('change',{bubbles:true}));
    };
    if(save){
      save.textContent=t('Opslaan');
      save.onclick=()=>commit(stamp());
    }
    if(auto)auto.onclick=()=>{time=initial();commit('');};
    input.addEventListener('input',()=>{time=initial();draw();});
    wheels.forEach((w,i)=>{
      const unit=t(i?'Minuut':'Uur'),limit=i?60:24;
      root.querySelectorAll('.units span')[i].textContent=unit;
      w.setAttribute('aria-label',unit);
      let digit='',lastKey=0,drag=null;
      const set=n=>{
        if(input.disabled)return;
        time[i]=(n+limit)%limit;
        draw();
        if(!manual)commit(stamp());
      };
      const move=step=>{digit='';set(time[i]+step);};
      w.onkeydown=e=>{
        if(e.ctrlKey||e.altKey||e.metaKey)return;
        const steps={ArrowUp:-1,ArrowDown:1,PageUp:-5,PageDown:5};
        if(e.key in steps)move(steps[e.key]);
        else if(e.key==='Home')set(0);
        else if(e.key==='End')set(limit-1);
        else if(e.key==='Enter'&&manual)commit(stamp());
        else if(/^[0-9]$/.test(e.key)){
          if(e.timeStamp-lastKey>1400)digit='';
          const pair=digit+e.key;
          const n=Number(pair);
          if(n<limit)set(n);
          digit=pair.length===1&&n<=Math.floor((limit-1)/10)?pair:'';
          lastKey=e.timeStamp;
        }else return;
        e.preventDefault();
      };
      w.onblur=()=>{digit='';};
      w.addEventListener('wheel',e=>{
        if(e.ctrlKey||!e.deltaY||input.disabled)return;
        e.preventDefault();
        move(Math.sign(e.deltaY));
      },{passive:false});
      w.onpointerdown=e=>{
        if(!e.isPrimary||e.button!==0||input.disabled)return;
        w.focus({preventScroll:true});
        drag={id:e.pointerId,y:e.clientY,step:Number(e.target.dataset.step)||0,moved:false};
        w.setPointerCapture(e.pointerId);
      };
      w.onpointermove=e=>{
        if(drag?.id!==e.pointerId)return;
        const steps=Math.trunc((drag.y-e.clientY)/32);
        if(steps){
          drag.moved=true;
          drag.y-=steps*32;
          move(steps%limit);
        }
      };
      w.onpointerup=e=>{
        if(drag?.id===e.pointerId&&!drag.moved)move(drag.step);
        drag=null;
      };
      w.onlostpointercapture=w.onpointercancel=()=>{drag=null;};
    });
    draw();
  }
}
if(!customElements.get('noorhub-time'))customElements.define('noorhub-time',NoorHubTime);
