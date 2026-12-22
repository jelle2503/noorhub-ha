// The wave is a progress indicator. No audio decoding, sampling or extra requests.
const icons={
  play:'<path d="M6 4.8Q6 2.6 8 3.8L21 11Q22.5 12 21 13L8 20.2Q6 21.4 6 19.2Z"/>',
  pause:'<rect x="5" y="4" width="5" height="16" rx="1.5"/><rect x="14" y="4" width="5" height="16" rx="1.5"/>',
  stop:'<rect x="5" y="5" width="14" height="14" rx="2.2"/>',
  star:'<path d="M12 2.2l3.05 6.14 6.78.98-4.91 4.79 1.16 6.78L12 17.7l-6.08 3.19 1.16-6.78-4.91-4.79 6.78-.98z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/>',
  dots:'<circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/>',
  list:'<path d="M3 5h18M3 11h10M3 17h8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="m16 10 7 5-7 5z"/>',
  add:'<path d="M12 4v16M4 12h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  arrow:'<path d="m10 7 5 5-5 5" stroke="currentColor" stroke-width="2" fill="none"/>'
};
function icon(name){
  return `<svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="currentColor">${icons[name]}</svg>`;
}
function label(button,text){
  if(button.title===text)return;
  button.title=text;
  button.setAttribute('aria-label',text);
}
function transport(button,type,text){
  if(button.dataset.icon!==type){
    button.innerHTML=icon(type);
    button.dataset.icon=type;
  }
  label(button,text);
}

const waveStyle=`
  #recitation-player{--gold:var(--nh-card-accent-ink,#efbe81);--base:var(--nh-card,#1d362c);
    --surface:color-mix(in srgb,var(--base) 93%,var(--nh-card-text,#fcf7e8));width:100%;min-width:0;flex-basis:100%}
  #recitation-player .strip{display:flex;align-items:center;gap:6px;border-radius:38px;padding:7px;direction:ltr;
    border:1px solid var(--nh-card-line,#47695b);background:var(--surface)}
  #recitation-player .strip button[data-icon]{display:grid;place-items:center;flex:none;width:52px;height:52px;padding:0;
    border:none;border-radius:50%;color:var(--gold);background:radial-gradient(circle,var(--base) 61%,var(--surface) 62% 64%,transparent 65%),
    conic-gradient(var(--gold) var(--at,0%),var(--nh-card-line,#536d61) 0)}
  #recitation-player .strip button[data-icon=stop]{width:44px;height:44px;background:none;color:var(--nh-card-text,#fcf7e8)}
  #recitation-player .strip button[data-icon]:hover:not(:disabled){box-shadow:inset 0 0 0 2px var(--gold)}
  #recitation-player .strip [hidden]{display:none!important}
  #recitation-player .signal{flex:1;min-width:0;position:relative;display:flex;align-items:center;gap:clamp(1px,.5vw,3px);height:44px}
  #recitation-player .signal i{flex:1;border-radius:8px;
    background:linear-gradient(to right,var(--gold) var(--filled),color-mix(in srgb,var(--nh-card-muted,#b5c8bf) 37%,transparent) 0)}
  #recitation-player .signal :is(input,progress){position:absolute;inset:0;opacity:0;width:100%;height:100%;margin:0;cursor:pointer}
  #recitation-player .signal:has(input:focus-visible){outline:2px solid var(--gold);outline-offset:3px;border-radius:4px}
  #recitation-player .times{display:flex;justify-content:space-between;font-size:12px;font-variant-numeric:tabular-nums;
    color:var(--nh-card-muted,#b5c8bf);margin:7px 12px 0;direction:ltr}
  #recitation-player .times span{font-size:inherit}
  @media(forced-colors:active){#recitation-player .signal i{display:none}#recitation-player .signal :is(input,progress){opacity:1}}
`;

const clock=sec=>Math.floor(sec/60)+':'+String(Math.floor(sec%60)).padStart(2,'0');
export class RecitationPlayer {
  constructor(ui,t){
    this.ui=ui;
    this.t=t;
    const player=this.root=document.createElement('div');
    player.id='recitation-player';
    const levels=[9,14,20,16,8,15,25,29,17,13,22,14,10,7,12,23,19,29,24,17,12,17,9,20,24,14,17,22,11,8,16,12,19,29,23,14,20,10,6];
    player.innerHTML=`<style>${waveStyle}</style><div class="strip"><div class="signal">${levels.map((h,i)=>
      `<i aria-hidden="true" style="height:${h}px;--filled:clamp(0%,calc(var(--at,0%) * ${levels.length} - ${100*i}%),100%)"></i>`).join('')}</div></div><div class="times"></div>`;
    const strip=player.querySelector('.strip'),signal=player.querySelector('.signal'),times=player.querySelector('.times');
    if(ui.playRange){
      ui.playRange.before(player);
      strip.prepend(ui.playRange);
      strip.append(ui.endPractice);
      signal.insertAdjacentHTML('beforeend','<input type="range" min="0" step="0.1" id="practiceSeek" hidden>');
      this.seek=signal.querySelector('input');
      this.seek.setAttribute('aria-label',t('Spring naar een tijdstip'));
      this.seek.oninput=()=>{if(this.audio&&Number.isFinite(this.audio.duration))this.audio.currentTime=+this.seek.value;};
      times.innerHTML='<span></span><span></span>';
      this.times=times;
      transport(ui.endPractice,'stop',t('Stoppen'));
      this.practice(null);
      return;
    }
    if(ui.listen){
      ui.listen.before(player);
      strip.prepend(ui.listen);
      strip.insertAdjacentHTML('beforeend','<button id="stop" type="button" hidden></button>');
      signal.insertAdjacentHTML('beforeend','<input type="range" min="0" step="0.1" id="seek" hidden>');
      times.innerHTML='<span id="elapsed"></span><span id="duration"></span>';
      for(const node of player.querySelectorAll('[id]'))ui[node.id]=node;
      ui.seek.setAttribute('aria-label',t('Spring naar een tijdstip'));
      ui.seek.oninput=()=>{if(Number.isFinite(ui.audio.duration))ui.audio.currentTime=+ui.seek.value;};
      for(const event of ['timeupdate','durationchange','loadedmetadata','seeked']){
        ui.audio.addEventListener(event,()=>this.verse());
      }
    }else{
      const controls=ui.play.parentElement;
      controls.replaceWith(player);
      player.before(ui.track);
      strip.prepend(ui.play,ui.pause);
      strip.append(ui.stop);
      signal.append(ui.progress,ui.seek);
      const old=ui.elapsed.closest('.progress');
      times.append(ui.elapsed,ui.duration);
      old.remove();
      transport(ui.play,'play',t('Afspelen'));
    }
    transport(ui.stop,'stop',t('Stoppen'));
  }
  progress(seconds,total){
    const percent=total>0&&Number.isFinite(seconds)?Math.min(100,Math.max(0,100*seconds/total)):0;
    this.root.style.setProperty('--at',percent.toFixed(2)+'%');
  }
  studio(paused,sameTrack,elapsed,duration){
    const {play,pause,seek}=this.ui;
    const before=play.getRootNode().activeElement;
    play.hidden=!pause.hidden&&sameTrack;
    transport(pause,paused?'play':'pause',this.t(paused?'Hervatten':'Pauzeren'));
    if((before===play&&play.hidden)||(before===pause&&pause.hidden)){
      (play.hidden?pause:play).focus({preventScroll:true});
    }
    this.progress(seek.hidden?elapsed:+seek.value,duration);
  }
  practice(audio){
    this.audio=audio;
    const duration=Number.isFinite(audio?.duration)?audio.duration:0;
    const elapsed=audio?.currentTime||0;
    const playing=audio&&!audio.paused;
    transport(this.ui.playRange,playing?'pause':'play',this.t(playing?'Pauzeren':audio?'Hervatten':'Oefenen op dit apparaat'));
    this.seek.hidden=!duration;
    if(duration){
      this.seek.max=duration;
      this.seek.value=elapsed;
      this.seek.setAttribute('aria-valuetext',clock(elapsed));
    }
    this.times.firstChild.textContent=clock(elapsed);
    this.times.lastChild.textContent=duration?clock(duration):'—';
    this.progress(elapsed,duration);
  }
  verse(){
    const {audio,output,listen,seek,stop,elapsed,duration}=this.ui;
    const {remote,trackLength}=this.ui;
    const local=(output.value==='local'||trackLength)&&audio.hasAttribute('src')&&!audio.ended;
    const active=local||remote;
    const total=remote?.media_duration||(local&&Number.isFinite(audio.duration)?audio.duration:trackLength||0);
    const playing=remote?remote.state!=='paused':local&&!audio.paused;
    const stamp=Date.parse(remote?.media_position_updated_at);
    const delay=remote&&playing&&Number.isFinite(stamp)?Math.max(0,(Date.now()-stamp)/1000):0;
    const at=remote?Math.min(total,(remote.media_position||0)+delay):local?audio.currentTime:0;
    transport(listen,playing?'pause':'play',this.t(playing?'Pauzeren':active&&(at||remote)?'Hervatten':'Afspelen'));
    stop.hidden=!active;
    seek.hidden=!(local&&Number.isFinite(audio.duration)&&audio.duration);
    if(!seek.hidden){
      seek.max=total;
      seek.value=at;
      seek.setAttribute('aria-valuetext',clock(at));
    }
    elapsed.textContent=clock(at);
    duration.textContent=total?clock(total):'—';
    this.progress(at,total);
  }
}

// Both cards use the same controls. Their saved lists and playable references stay separate.
const libraryStyle=`
  .reciter-title{display:flex;align-items:center;gap:4px;min-width:0}
  .reciter-title h2{min-width:0}
  .hero .reciter-info{min-width:0}
  .hero:has(#libraryToggle){gap:clamp(5px,1vw,14px);padding-inline:0;container-type:inline-size}
  .verse-reciter{display:flex;align-items:center;width:100%;gap:4px}
  @container(max-width:355px){.hero .portrait{width:50px;height:50px;flex-basis:50px}.hero h2{font-size:18px}}
  #favorite.icon-btn,#libraryToggle.icon-btn{display:grid;place-items:center;flex:none;width:44px;height:44px;
    background:transparent;padding:0;border:none;color:var(--nh-card-accent-ink,#efbe81);border-radius:50%}
  #favorite[aria-pressed=false] svg{fill:none}
  #libraryToggle.icon-btn{margin-inline-start:auto;border:1px solid var(--nh-card-line,#537763);color:inherit}
  #favorite.icon-btn:hover,#libraryToggle.icon-btn:hover,#libraryToggle.icon-btn[aria-expanded=true]{background:var(--nh-card-soft,#34584a)}
  #library[hidden],#library [hidden],#libraryToggle[hidden],#favorite[hidden]{display:none!important}
  #library{--gold:var(--nh-card-accent-ink,#efbe81);--line:var(--nh-card-line,#476457);margin-block:14px;
    border-radius:15px;border:1px solid var(--line);padding:8px;min-width:0;
    background:color-mix(in srgb,var(--nh-card,#1d362c) 85%,#000)}
  #library [role=tablist]{display:flex;gap:5px;margin-bottom:6px}
  #library button{display:flex;align-items:center;gap:9px;min-height:44px;color:inherit;
    background:none;border:0;text-align:start;padding:5px 8px;min-width:0;font:inherit;font-size:13px;
    border-radius:10px;overflow-wrap:anywhere;line-height:1.35}
  #library button:hover:not(:disabled){background:var(--nh-card-soft,#315041)}
  #library button[role=tab]{flex:1;justify-content:center;text-align:center;padding:5px;font-weight:600}
  #library button[role=tab][aria-selected=true]{background:color-mix(in srgb,var(--nh-card-text,#eee) 14%,var(--nh-card,#1d362c));color:var(--gold)}
  #library .item{display:flex;align-items:center;gap:4px}
  #library .item button:first-child{flex:1;padding-block:8px}
  #library .item button:first-child>svg{width:33px;height:33px;box-sizing:border-box;padding:6px;border-radius:10px;background:var(--nh-card-soft,#34584a)}
  #library svg{flex:none;color:var(--gold)}
  #library .item button:last-child:not(:only-child){width:44px;justify-content:center}
  #library .item button[aria-expanded=true] svg{transform:rotate(90deg)}
  #library .item bdi{display:block;font-weight:600}
  #library .item small{display:block;font-size:12px;color:var(--nh-card-muted,#bcd0c1)}
  #library .item [aria-current=true] svg{outline:1px solid var(--gold)}
  #library .item .open-verse{flex:1;display:block;padding:0}
  #library .actions{display:flex;flex-wrap:wrap;gap:4px;padding-block:5px;border-block-start:1px solid var(--line)}
  #library .actions button{color:var(--gold)}
  #library .actions input{min-width:0;flex:1;width:100%;padding:8px;background:var(--nh-card-soft,#1d362c);
    border:1px solid var(--line);border-radius:9px;color:inherit;font:inherit}
  #libraryStatus{color:var(--nh-card-muted,#c5dacd);font-size:12px;margin:6px 8px}
  #libraryStatus:empty{display:none}
  #queue{max-height:20rem;overflow:auto;overscroll-behavior:contain}
  #track{display:block;margin-bottom:8px;font-size:13px;color:var(--nh-card-muted,#c5dacd)}
`;

export class RecitationLibrary {
  constructor(ui,options){
    Object.assign(this,options);
    this.ui=ui;
    const {library,favorite,libraryToggle}=ui;
    favorite.hidden=libraryToggle.hidden=false;
    favorite.innerHTML=icon('star');
    libraryToggle.innerHTML=icon('dots');
    label(libraryToggle,this.t('Afspeellijsten en favorieten'));
    libraryToggle.setAttribute('aria-controls','library');
    libraryToggle.setAttribute('aria-expanded','false');
    library.innerHTML=`<style>${libraryStyle}</style>
      <div role="tablist"><button type="button" role="tab" id="favoritesTab" aria-controls="libraryPanel"></button>
      <button type="button" role="tab" id="listsTab" aria-controls="libraryPanel"></button></div>
      <div role="tabpanel" id="libraryPanel"></div><p id="libraryStatus" role="status"></p>`;
    for(const node of library.querySelectorAll('[id]'))ui[node.id]=node;
    this.tab='favorites';
    this.listName='';
    favorite.onclick=()=>this.change('favorite',this.current());
    libraryToggle.onclick=()=>this.toggle(library.hidden);
    ui.favoritesTab.onclick=()=>this.show('favorites');
    ui.listsTab.onclick=()=>this.show('lists');
    library.onkeydown=e=>{
      if(e.key==='Escape'){this.toggle(false);libraryToggle.focus();}
      if(e.target.role==='tab'&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
        e.preventDefault();
        this.show(e.key==='Home'?'favorites':e.key==='End'?'lists':this.tab==='lists'?'favorites':'lists');
        ui[this.tab+'Tab'].focus();
      }
    };
  }
  toggle(open){
    this.ui.library.hidden=!open;
    this.ui.libraryToggle.setAttribute('aria-expanded',String(open));
    if(open)this.render(true);
  }
  show(tab,name='',adding=false){
    this.tab=tab;
    this.listName=name;
    this.adding=adding;
    this.detail=null;
    this.message('');
    this.render(true);
  }
  message(text){
    this.ui.libraryStatus.textContent=text?this.t(text):'';
  }
  button(parent,action,text,click,symbol=''){
    const b=document.createElement('button');
    b.type='button';
    b.dataset.library=action;
    if(symbol)b.innerHTML=icon(symbol);
    if(text)b.append(this.t(text));
    b.onclick=click;
    parent.append(b);
    return b;
  }
  group(parent,cls){
    const row=document.createElement('div');
    row.className=cls;
    parent.append(row);
    return row;
  }
  describe(button,title,sub){
    const body=document.createElement('span'),name=document.createElement('bdi'),info=document.createElement('small');
    body.setAttribute('data-i18n-skip','');
    name.textContent=title;
    info.textContent=sub;
    body.append(name,info);
    button.append(body);
  }
  render(force=false){
    const {favorite,library,favoritesTab,listsTab,libraryPanel:panel}=this.ui;
    const data=this.read(),ref=this.current(),favorites=data.lists[0];
    const saved=favorites.tracks.includes(ref);
    favorite.disabled=!ref||this.busy;
    if(favorite.getAttribute('aria-pressed')!==String(saved)){
      favorite.setAttribute('aria-pressed',String(saved));
      label(favorite,this.t(saved?'Favoriet verwijderen':'Favoriet opslaan'));
    }
    if(library.hidden||(!force&&this.revision===data.revision&&this.shown===ref))return;
    this.revision=data.revision;
    this.shown=ref;
    const isFav=this.tab==='favorites';
    for(const [tab,active,text,count] of [[favoritesTab,isFav,'Favorieten',favorites.tracks.length],[listsTab,!isFav,'Afspeellijsten',data.lists.length-1]]){
      tab.setAttribute('aria-selected',String(active));
      tab.tabIndex=active?0:-1;
      tab.textContent=this.t(text)+' · '+count;
      if(active)panel.setAttribute('aria-labelledby',tab.id);
    }
    const position=panel.querySelector('#queue')?.scrollTop||0;
    panel.replaceChildren();
    const list=isFav?favorites:data.lists.find(l=>l.name&&l.name===this.listName);
    if(!list){
      if(this.adding)this.button(panel,'cancel','Terug',()=>this.show('favorites'));
      for(const row of data.lists.slice(1)){
        const b=this.button(this.group(panel,'item'),this.adding?'add':'open','',()=>{
          if(this.adding)this.change('add',this.current(),row.name);
          else this.show('lists',row.name);
        },this.adding?'add':'list');
        this.describe(b,row.name,this.t('Opnamen')+' · '+row.tracks.length);
      }
      const actions=this.group(panel,'actions');
      this.button(actions,'new','Nieuwe afspeellijst',()=>{
        actions.replaceChildren();
        const field=document.createElement('input');
        field.maxLength=60;
        field.id='listName';
        field.placeholder=this.t('Nieuwe afspeellijst');
        field.setAttribute('aria-label',field.placeholder);
        actions.append(field);
        const create=this.button(actions,'create','Lijst maken',()=>this.change('create',this.current(),field.value.trim()));
        field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();create.click();}};
        field.focus();
      },'add');
      return;
    }
    if(!isFav){
      const back=this.button(panel,'back','Terug',()=>this.show('lists'));
      const name=document.createElement('bdi');
      name.textContent=list.name;
      name.setAttribute('data-i18n-skip','');
      back.append(' · ',name);
    }
    const queue=this.group(panel,'tracks');
    queue.id='queue';
    for(const [index,id] of list.tracks.entries()){
      const item=this.resolve(id),row=this.group(queue,'item');
      const play=this.button(row,'resume','',()=>this.change('resume',id,list.name),'play');
      play.dataset.ref=id;
      play.setAttribute('aria-current',String(id===list.cursor));
      play.disabled=!item;
      const title=item?.title||this.t('Opname niet beschikbaar');
      this.describe(play,title,item?.sub||id);
      label(play,this.t('Lijst afspelen of hervatten')+' · '+title);
      if(this.openVerse){
        const open=this.button(row,'read','',()=>this.openVerse(id));
        open.className='open-verse';
        open.append(play.lastChild);
        play.style.flex='0 0 44px';
        label(open,title+' · '+id);
      }
      const more=this.button(row,'details','',()=>{
        this.detail=this.detail===id?null:id;
        this.render(true);
        this.ui.libraryPanel.querySelectorAll('[data-library=details]')[index]?.focus({preventScroll:true});
      },'arrow');
      label(more,this.t('Instellingen')+' · '+title);
      more.setAttribute('aria-expanded',String(this.detail===id));
      if(this.detail!==id)continue;
      const tools=this.group(queue,'actions');
      const action=(key,title)=>this.button(tools,key,title,()=>this.change(key,id,list.name));
      action('up','Omhoog').disabled=index===0;
      action('down','Omlaag').disabled=index===list.tracks.length-1;
      action('remember','Luisterplek bewaren');
      action('remove','Verwijder opname');
    }
    queue.scrollTop=position;
    const actions=this.group(panel,'actions');
    if(isFav)this.button(actions,'choose','Toevoegen aan lijst',()=>this.show('lists','',true),'add');
    else{
      this.button(actions,'add','Voeg gekozen opname toe',()=>this.change('add',this.current(),list.name),'add').disabled=!ref||list.tracks.includes(ref);
      if(!list.tracks.length)this.button(actions,'delete','Verwijder lege lijst',()=>this.change('delete',null,list.name));
    }
  }

  async change(action,id,name=''){
    if(this.busy)return;
    const data=structuredClone(this.read());
    const playbackKey=action==='resume'?this.playbackKey?.():null;
    let list=data.lists.find(row=>row.name===name);
    this.busy=true;
    this.ui.favorite.disabled=true;
    this.message('');
    try{
      if(action==='create'){
        if(!name||data.lists.length>=16||data.lists.some(row=>row.name.toLowerCase()===name.toLowerCase())){
          this.message('Kies een unieke lijstnaam');
          return;
        }
        list={name,tracks:[],cursor:'',seconds:0};
        data.lists.push(list);
      }
      if(!list)return;
      const index=list.tracks.indexOf(id);
      const add=action==='add'||(action==='favorite'&&index<0)||(action==='create'&&this.adding);
      if(add){
        if(!id||!this.resolve(id))return;
        if(index!==-1){this.message('Opname staat al in deze lijst');return;}
        list.tracks.push(id);
        if(!list.cursor)list.cursor=id;
      }else if((action==='favorite'||action==='remove')&&index>=0){
        list.tracks.splice(index,1);
        if(list.cursor===id){
          list.cursor=list.tracks[index]||list.tracks[index-1]||'';
          list.seconds=0;
        }
      }else if(action==='delete'&&name&&!list.tracks.length){
        data.lists=data.lists.filter(row=>row!==list);
        if(data.open===name)data.open='';
      }else if(action==='resume'||action==='remember'){
        if(index<0)return;
        if(action==='remember'){
          const seconds=this.position(id);
          if(!Number.isFinite(seconds)){this.message('Speel eerst deze opname af');return;}
          list.seconds=Math.max(0,Math.floor(seconds));
        }else if(list.cursor!==id)list.seconds=0;
        list.cursor=id;
        data.open=name;
      }else if(action==='up'||action==='down'){
        const next=index+(action==='up'?-1:1);
        if(index<0||next<0||next>=list.tracks.length)return;
        [list.tracks[index],list.tracks[next]]=[list.tracks[next],list.tracks[index]];
      }else if(action!=='create')return;
      if(!await this.save(data))return;
      if(action==='resume'&&this.playbackKey?.()===playbackKey)await this.play(list);
      if(action==='delete'||action==='add'||action==='create')this.show('lists',action==='delete'?'':name);
      if(action==='remember')this.message('Luisterplek opgeslagen');
    }finally{
      this.busy=false;
      this.render();
    }
  }
}
