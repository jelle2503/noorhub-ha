/* Record and preview locally. Send only the explicitly saved mono PCM recording. */
class NoorHubSuhoorVoice extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({mode:'open'});
  }

  configure(options) {
    this.options=options;
    const t=options.translate;
    this.shadowRoot.innerHTML=`<style>
      :host{display:block;margin:1rem 0}fieldset{border:0;padding:0;display:grid;gap:.6rem}
      .row{display:flex;flex-wrap:wrap;gap:.5rem}button,input{font:inherit}button{padding:.45rem .8rem}
      audio{max-width:100%}summary{cursor:pointer}p{margin:.4rem 0}
    </style><details><summary></summary><fieldset><p></p><input type="file" accept="audio/*">
      <div class="row"><button data-op="record"></button><button data-op="stop" hidden></button></div>
      <audio controls hidden></audio><div class="row"><button data-op="preview"></button>
      <button data-op="save" hidden></button><button data-op="remove"></button></div>
      <output role="status"></output></fieldset></details>`;
    this.root=this.shadowRoot;
    this.root.querySelector('summary').textContent=t(options.label||'Eigen suhoor-opname');
    this.root.querySelector('p').textContent=t('Kies een audiobestand of neem maximaal 60 seconden op.');
    const labels={record:'Microfoon starten',stop:'Opname afronden',preview:'Opgeslagen opname beluisteren',save:'Gebruik als wekker',remove:'Opgeslagen opname verwijderen'};
    for(const button of this.root.querySelectorAll('button')){
      button.textContent=t(labels[button.dataset.op]);
      button.onclick=()=>this.act(button.dataset.op);
    }
    const input=this.root.querySelector('input');
    input.setAttribute('aria-label',t(options.label||'Eigen suhoor-opname'));
    input.onchange=()=>{const file=input.files[0]; if(file)this.prepare(file);};
    this.control('record').disabled=!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder==='undefined';
    this.control('preview').hidden=this.control('remove').hidden=!options.saved;
  }

  control(op){return this.root.querySelector('[data-op="'+op+'"]');}
  status(key){if(this.isConnected)this.root.querySelector('output').textContent=this.options.translate(key);}

  disconnectedCallback(){
    this.generation=(this.generation||0)+1;
    this.endRecording();
    if(this.objectURL)URL.revokeObjectURL(this.objectURL);
    this.draft=null;
  }

  endRecording(){
    clearTimeout(this.timer);
    if(this.recorder?.state==='recording')this.recorder.stop();
    this.stream?.getTracks().forEach(track=>track.stop());
  }

  showAudio(blob){
    if(this.objectURL)URL.revokeObjectURL(this.objectURL);
    this.objectURL=URL.createObjectURL(blob);
    const audio=this.root.querySelector('audio');
    audio.src=this.objectURL;
    if(this.options.Player)audio._player??=this.options.Player.preview(audio,this.options.translate);
    else audio.hidden=false;
  }

  async prepare(file){
    const generation=this.generation=(this.generation||0)+1;
    this.draft=null;
    this.control('save').hidden=true;
    try{
      if(file.size>8*1024*1024)throw Error('Kies een audiobestand tot 8 MB.');
      const ctx=new AudioContext();
      let decoded;
      try{decoded=await ctx.decodeAudioData(await file.arrayBuffer());}finally{await ctx.close();}
      if(!decoded.length || decoded.duration>60)throw Error('Kies een opname van maximaal 60 seconden');
      const count=Math.ceil(decoded.duration*16000);
      const offline=new OfflineAudioContext(1,count,16000);
      const source=offline.createBufferSource();
      source.buffer=decoded;source.connect(offline.destination);source.start();
      const samples=(await offline.startRendering()).getChannelData(0);
      const bytes=new Uint8Array(44+2*samples.length), v=new DataView(bytes.buffer);
      const tag=(i,text)=>bytes.set(new TextEncoder().encode(text),i);
      tag(0,'RIFF');v.setUint32(4,bytes.length-8,true);tag(8,'WAVEfmt ');
      v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
      v.setUint32(24,16000,true);v.setUint32(28,32000,true);v.setUint16(32,2,true);v.setUint16(34,16,true);
      tag(36,'data');v.setUint32(40,bytes.length-44,true);
      for(let i=0;i<samples.length;i++){
        const s=Math.max(-1,Math.min(1,samples[i]));v.setInt16(44+2*i,Math.round(s*(s<0?32768:32767)),true);
      }
      if(!this.isConnected || generation!==this.generation)return;
      this.draft=new Blob([bytes],{type:'audio/wav'});
      this.showAudio(this.draft);this.control('save').hidden=false;
      this.status('Beluister de opname en sla haar op als wekroep.');
    }catch(error){
      if(generation===this.generation)this.status(error.message?.startsWith('Kies een')?error.message:'Dit audiobestand kan niet worden gelezen.');
    }
  }

  async act(op){
    if(this.busy && op!=='stop')return;
    if(op==='stop'){this.endRecording();return;}
    this.busy=true;
    try{
      if(op==='record'){
        this.stream=await navigator.mediaDevices.getUserMedia({audio:true});
        if(!this.isConnected){this.endRecording();return;}
        this.recorder=new MediaRecorder(this.stream);
        const chunks=[];
        this.recorder.ondataavailable=event=>{if(event.data.size)chunks.push(event.data);};
        this.recorder.onstop=async()=>{
          this.stream?.getTracks().forEach(track=>track.stop());
          if(!this.isConnected)return;
          this.control('stop').hidden=true;
          this.control('record').hidden=false;
          this.root.querySelector('input').disabled=false;
          this.busy=false;
          if(chunks.length)await this.prepare(new Blob(chunks,{type:this.recorder.mimeType}));
        };
        this.recorder.start();
        this.control('record').hidden=true;this.control('stop').hidden=false;
        this.root.querySelector('input').disabled=true;
        this.timer=setTimeout(()=>this.endRecording(),59000);
        this.status('Microfoon neemt op.');
        return;
      }
      if(op==='preview'){
        const {audio}=await this.options.read();
        if(this.isConnected && audio)this.showAudio(new Blob([Uint8Array.from(atob(audio),c=>c.charCodeAt(0))],{type:'audio/wav'}));
      }else if(op==='save' && this.draft){
        const encoded=await new Promise((resolve,reject)=>{
          const reader=new FileReader();reader.onload=()=>resolve(reader.result.split(',')[1]);reader.onerror=reject;reader.readAsDataURL(this.draft);
        });
        if(this.isConnected)await this.options.save(encoded);
      }else if(op==='remove' && confirm(this.options.translate('Deze opgeslagen wekroep verwijderen?'))){
        await this.options.remove();
      }
    }catch{
      if(op==='record')this.endRecording();
      this.status(op==='record'?'Microfoon niet beschikbaar. Kies een audiobestand.':'De opname kon niet worden verwerkt.');
    }finally{
      if(this.recorder?.state!=='recording')this.busy=false;
    }
  }
}
if(!customElements.get('noorhub-suhoor-voice'))customElements.define('noorhub-suhoor-voice',NoorHubSuhoorVoice);
