// The Assabile reader numbers verses consecutively across the 114 chapters.
// Load local references only when the user starts playback. No audio is bundled.
let assabileIndex;
async function clipFor(counts, chapter, verse, reciter) {
  assabileIndex ??= (async () => {
    const response = await fetch('/noorhub-static/hifz-assabile.bin');
    if (!response.ok) throw Error('Assabile index');
    return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json();
  })().catch(error => { assabileIndex = null; throw error; });
  const row = (await assabileIndex)[reciter];
  const offset = (counts.slice(0, chapter - 1).reduce((sum, n) => sum + n, 0) + verse - 1) * 10;
  const clip = row?.clips.slice(offset, offset + 10);
  if (!row?.prefix.startsWith('https://media.assabile.com/assabile/') || !/^[a-f0-9]{10}$/.test(clip)) throw Error('Assabile clip');
  return row.prefix + clip + '.mp3';
}

const steps = ['listen', 'read', 'recite', 'check'];
const labels = ['Luisteren', 'Meelezen', 'Uit het hoofd', 'Controleren'];
const prompts = [
  'Luister naar de gekozen verzen.',
  'Lees mee en herhaal elk vers.',
  'Reciteer de hele passage zonder mee te lezen.',
  'Vergelijk je recitatie vers voor vers.'
];
const reference = r => r.chapter + ':' + r.start + '-' + r.end;
const fresh = {chapter:1, start:1, end:1, cursor:1, repeats:1, pause:0, iteration:1, step:'listen'};

export class HifzAcademy {
  static clipFor = clipFor;
  constructor({profile, today, counts, translate, save, reciters, RecitationPlayer, playing, trackListening, Madrassa}) {
    this.Madrassa = Madrassa;
    this.trackListening = trackListening;
    this.RecitationPlayer = RecitationPlayer;
    this.reciters = new Map(reciters);
    this.playing = playing;
    this.profile = profile;
    this.today = today;
    this.counts = counts;
    this.t = translate;
    // Serialize writes so a slow profile save cannot discard the next step.
    let pending = Promise.resolve();
    this.save = (action, value) => pending = pending.then(() => save(action, value));
    this.generation = 0;
  }

  mount(card, names) {
    this.card = card;
    this.names = names;
    card.ui.another.parentElement.hidden = true;
    card.ui.output.closest('.recitation').hidden = true;
    const article = card.shadowRoot.querySelector('article');
    const host = document.createElement('section');
    article.before(host);
    host.innerHTML = `
      <style>
        .practice-row, #passages li { display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-block:12px; }
        .practice-row button, #passages button { max-width:100%; overflow-wrap:anywhere; }
        .practice-row button:first-child, #passages button:first-child { flex:1; }
        #passages { list-style:none; padding:0; }
        #passages button:first-child { text-align:start; min-width:min(100%,165px); }
        #path { display:grid; grid-template-columns:repeat(4,1fr); list-style:none; padding:0; gap:5px; font-size:13px; }
        #path li { border-top:3px solid var(--nh-card-line,#416356); padding-top:6px; overflow-wrap:anywhere; }
        #path li::before { content:attr(data-number); display:block; font-size:12px; margin-bottom:3px; }
        #path [aria-current] { border-color:currentColor; color:var(--nh-card-accent-ink,#ead29c); font-weight:700; }
        #practiceForm { display:grid; gap:10px; grid-template-columns:repeat(2,minmax(0,1fr)); margin-block:16px; }
        #practiceForm label { display:grid; gap:5px; align-content:end; min-width:0; font-size:14px; }
        #practiceForm label:has(select), #repetition { grid-column:1/-1; }
        #repetition { margin:0; border:0; padding:0; }
        #repetition div { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; padding-top:10px; }
        #practiceForm :is(input,select) { width:100%; min-width:0; font:inherit; border-radius:9px; min-height:42px;
          color:inherit; background:var(--nh-card,#132e27); padding:7px; border:1px solid var(--nh-card-line,#416356); }
        #passage { display:block; margin-block:16px 5px; color:var(--nh-card-accent-ink,#ead29c); }
        #prompt, #result { line-height:1.55; }
        #practiceStatus { display:block; }
        #clearPosition { font-size:14px; }
        #playRange, #nextStep, #remembered, #resume { background:var(--nh-primary,#efd597); color:var(--nh-on-primary,#1e332a); border-color:transparent; }
        @media (max-width:420px) { #path { grid-template-columns:repeat(2,1fr); } }
      </style>
      <div class="practice-row">
        <button id="resume">Verder oefenen</button>
        <button id="dueNow" class="secondary"></button>
        <button id="newPassage" class="secondary">Nieuwe passage</button>
      </div>
      <button class="secondary" id="clearPosition" hidden>Oefenplek wissen</button>
      <strong id="passage" tabindex="-1" data-i18n-skip></strong>
      <ol id="path"></ol>
      <p id="prompt" role="status"></p>
      <form id="practiceForm">
        <label><span>Soera</span><select id="chapter"></select></label>
        <label><span>Reciteur</span><select id="reciter" data-i18n-skip></select></label>
        <label><span>Eerste vers</span><input id="firstVerse" type="number" min="1" required></label>
        <label><span>Laatste vers</span><input id="lastVerse" type="number" min="1" required></label>
        <section id="repetition"><div>
          <label><span>Aantal herhalingen</span><input id="repeatVerse" type="number" min="1" max="20" required></label>
          <label><span>Pauze in seconden</span><input id="pauseVerse" type="number" min="0" max="30" required></label>
        </div></section>
      </form>
      <div id="playback">
        <div class="practice-row">
          <button type="submit" form="practiceForm" id="playRange">Oefenen op dit apparaat</button>
          <button id="endPractice" type="button" class="secondary">Stop</button>
        </div>
        <small><span id="voice" data-i18n-skip></span> · <a id="source" rel="noopener noreferrer" target="_blank" data-i18n-skip>Assabile</a></small>
        <br><small><span>Opnamerechten nog niet bevestigd</span></small>
        <output id="practiceStatus" aria-live="polite"></output>
      </div>
      <button id="stopSpeaker" class="secondary" hidden>Stop op speaker</button>
      <div id="reader"></div>
      <div class="practice-row" id="verses">
        <button class="secondary" id="prevVerse">Vorig vers</button>
        <button class="secondary" id="nextVerse">Volgend vers</button>
      </div>
      <div class="practice-row">
        <button class="secondary" id="prevStep">Vorige</button>
        <button id="nextStep"></button>
      </div>
      <div id="rating" hidden>
        <p>Hoe ging het zonder mee te lezen?</p>
        <div class="practice-row">
          <button class="secondary" id="again">Nog oefenen</button>
          <button id="remembered">Gelukt</button>
        </div>
      </div>
      <p id="result" role="status"></p>
      <details id="reviews"><summary></summary><ul id="passages"></ul></details>`;
    this.ui = Object.fromEntries([...host.querySelectorAll('[id]')].map(el => [el.id, el]));
    const ui = this.ui;
    ui.reader.prepend(article);
    ui.reciter.replaceChildren(...Array.from(this.reciters, ([id, name]) => new Option(name, id)));
    this.wave=new this.RecitationPlayer(ui,this.t);
    ui.stopSpeaker.onclick = () => this.stopSpeaker();
    this.updateSpeakers();
    ui.chapter.replaceChildren(...Object.entries(names).map(([id,name]) => new Option(id+' · '+name,id)));
    ui.path.replaceChildren(...labels.map((label, index) => {
      const item = document.createElement('li');
      item.dataset.number = index+1;
      item.textContent = this.t(label);
      return item;
    }));
    const saved = this.profile().hifz_range;
    ui.clearPosition.onclick = async () => {
      const current = this.profile().hifz_range;
      if (!current || !confirm(this.t('Alleen de oefenplek wissen? Je herhaallijst blijft bewaard.')+'\n'+this.describe(current))) return;
      this.stop();
      host.inert = true;
      const ok = await this.save('hifz_clear_position', {...current});
      host.inert = false;
      if (!this.card.isConnected) return;
      if (!ok) { ui.result.textContent = this.t('Niet opgeslagen'); return; }
      this.select(null);
      ui.newPassage.focus();
    };
    ui.resume.onclick = () => {
      this.select(this.profile().hifz_range);
      ui.passage.focus();
      if (!ui.playback.hidden) this.play();
    };
    ui.newPassage.onclick = () => {
      const {chapter, end} = this.range;
      const start = this.range.step === 'done' && end < this.counts[chapter-1] ? end+1 : 1;
      this.select({...this.range, start, end:start, cursor:start, step:'listen', iteration:1});
      this.madrassa?.editPassage();
      ui.chapter.focus();
    };
    ui.practiceForm.oninput = event => this.edit(event.target);
    ui.practiceForm.onsubmit = event => {
      event.preventDefault();
      if(this.audio){
        if(this.audio.paused)this.startAudio(this.audio);
        else this.audio.pause();
      }else this.play();
    };
    ui.endPractice.onclick = () => this.stop();
    ui.prevStep.onclick = () => this.moveStep(-1);
    ui.nextStep.onclick = () => this.moveStep(1);
    ui.prevVerse.onclick = () => this.moveVerse(-1);
    ui.nextVerse.onclick = () => this.moveVerse(1);
    for (const result of ['again','remembered']) ui[result].onclick = () => this.assess(result);
    if (this.Madrassa) this.madrassa = new this.Madrassa(this, host, labels);
    this.refreshDay();
    this.select(saved);
    this.initial = null;
  }

  select(passage) {
    this.stop();
    this.madrassa?.reset();
    const ui = this.ui, r = this.range = {...fresh, ...passage, mode:'range'};
    r.reciter ??= this.reciters.keys().next().value;
    ui.reciter.value = r.reciter;
    ui.chapter.value = r.chapter;
    ui.firstVerse.value = r.start;
    ui.lastVerse.value = r.end;
    ui.repeatVerse.value = r.repeats;
    ui.pauseVerse.value = r.pause;
    this.limits();
    this.show();
  }

  limits() {
    const {chapter, firstVerse, lastVerse} = this.ui;
    firstVerse.max = lastVerse.max = this.counts[Number(chapter.value)-1];
    lastVerse.min = firstVerse.value || '1';
  }

  edit(field) {
    this.stop();
    const ui = this.ui;
    if (field === ui.chapter) ui.firstVerse.value = ui.lastVerse.value = 1;
    if (field === ui.firstVerse && ui.firstVerse.valueAsNumber > ui.lastVerse.valueAsNumber) {
      ui.lastVerse.value = ui.firstVerse.value;
    }
    this.limits();
    if (!ui.practiceForm.checkValidity()) return;
    this.madrassa?.reset(true);
    this.range = {reciter:ui.reciter.value, chapter:Number(ui.chapter.value), start:ui.firstVerse.valueAsNumber, end:ui.lastVerse.valueAsNumber,
      cursor:ui.firstVerse.valueAsNumber, repeats:ui.repeatVerse.valueAsNumber, pause:ui.pauseVerse.valueAsNumber,
      mode:'range', iteration:1, step:'listen'};
    this.show();
  }

  describe(r) {
    const end = r.start === r.end ? '' : '–'+r.end;
    return this.names[r.chapter]+' · '+r.chapter+':'+r.start+end;
  }

  show() {
    const ui = this.ui, r = this.range;
    const index = steps.indexOf(r.step), done = r.step === 'done';
    ui.passage.textContent = this.describe(r);
    const available = this.reciters.has(r.reciter);
    ui.voice.textContent = this.reciters.get(r.reciter) || this.t('Audio niet beschikbaar');
    ui.source.href = 'https://www.assabile.com/read-quran/';
    this.updateSpeakers();
    this.updateResume();
    ui.path.hidden = done;
    [...ui.path.children].forEach((item, i) => {
      if (i === index) item.setAttribute('aria-current','step');
      else item.removeAttribute('aria-current');
    });
    ui.prompt.textContent = this.t(done ? 'Oefensessie afgerond' : prompts[index]);
    ui.practiceForm.hidden = index !== 0;
    ui.playback.hidden = done || r.step === 'recite';
    ui.reader.hidden = done || r.step === 'recite';
    ui.verses.hidden = !['read','check'].includes(r.step) || r.start === r.end;
    ui.prevVerse.disabled = r.cursor === r.start;
    ui.nextVerse.disabled = r.cursor === r.end;
    ui.prevStep.hidden = index <= 0;
    ui.nextStep.hidden = done || index === 3;
    ui.nextStep.textContent = this.t(labels[index+1] || 'Volgende');
    ui.rating.hidden = r.step !== 'check' || r.cursor !== r.end;
    ui.result.textContent = '';
    this.madrassa?.show(index);
    if (done) {
      const review = this.profile().hifz_reviews?.[reference(r)];
      ui.result.textContent = review ? this.dueLabel(review.due) : this.t('Niet opgeslagen');
    } else if (!ui.reader.hidden) this.card.openVerse(r.chapter+':'+r.cursor);
  }

  updateResume() {
    const saved = this.profile().hifz_range;
    this.ui.resume.hidden = !saved || saved.step === 'done';
    this.ui.clearPosition.hidden = this.ui.resume.hidden;
    this.ui.resume.title = this.ui.clearPosition.title = saved ? this.describe(saved) : '';
  }

  async persist() {
    const generation = this.generation;
    const ok = await this.save('hifz_range', {...this.range});
    if (generation !== this.generation || !this.card.isConnected) return false;
    if (!ok) {
      this.stop();
      this.ui.result.textContent = this.t('Niet opgeslagen');
      return false;
    }
    this.updateResume();
    return true;
  }

  async moveStep(offset, chain = false) {
    if (!this.ui.practiceForm.reportValidity()) return;
    const step = steps[steps.indexOf(this.range.step)+offset];
    if (!step || this.sending) return;
    if (chain && (!this.madrassa || step !== 'read' || this.range.start >= this.range.end)) return;
    if (step === 'recite' && this.playing()) {
      // Do not enter unaided recitation while our speaker is still playing.
      const current = this.range;
      if (!await this.stopSpeaker() || this.playing() || this.range !== current) return;
    }
    this.stop();
    const cursor = chain ? Math.min(this.range.cursor, this.range.end - 1) : this.range.start;
    this.madrassa?.setChain(chain);
    this.range = {...this.range, step, cursor, iteration:1};
    this.show();
    this.ui.passage.focus({preventScroll:!!this.madrassa});
    await this.persist();
  }

  async moveVerse(offset) {
    this.stop();
    const cursor = this.range.cursor + offset;
    if (cursor < this.range.start || cursor > this.range.end) return;
    this.range.cursor = cursor;
    this.range.iteration = 1;
    this.show();
    await this.persist();
  }

  async assess(result) {
    const ui = this.ui, ref = reference(this.range);
    if (ui.rating.hidden || ui.rating.inert) return;
    this.stop();
    ui.rating.inert = true;
    const session = this.generation;
    const saved = await this.save('hifz_review', {ref, result});
    ui.rating.inert = false;
    if (!saved || !this.card.isConnected) return;
    this.list();
    if (session !== this.generation) return;
    this.select(this.profile().hifz_range);
    ui.passage.focus();
  }

  refreshDay() {
    const day = this.today();
    if (day === this.day) return;
    this.day = day;
    this.card.ui.date.textContent = '';
    this.list();
  }

  dueLabel(due) {
    const date = new Intl.DateTimeFormat(this.card.language, {dateStyle:'medium',timeZone:'UTC'});
    return this.t(due <= this.day ? 'Te herhalen' : 'Volgende herhaling')+' · '+date.format(new Date(due+'T12:00:00Z'));
  }

  list() {
    const ui = this.ui;
    const rows = Object.entries(this.profile().hifz_reviews || {}).sort(([,a],[,b]) => a.due.localeCompare(b.due));
    const due = rows.filter(([,r]) => r.due <= this.day);
    ui.dueNow.hidden = !due.length;
    ui.dueNow.textContent = this.t('Te herhalen')+' · '+due.length;
    ui.dueNow.onclick = () => this.review(due[0][0]);
    ui.reviews.querySelector('summary').textContent = this.t('Herhaallijst')+' · '+rows.length;
    ui.passages.replaceChildren();
    if (!rows.length) {
      const empty = document.createElement('li');
      empty.textContent = this.t('Bewaar een oefensessie om hier een passage te zien.');
      ui.passages.append(empty);
    }
    for (const [ref, row] of rows) {
      const item = document.createElement('li');
      const open = document.createElement('button'), remove = document.createElement('button');
      const description = this.describe(this.parse(ref));
      open.textContent = description+' · '+this.dueLabel(row.due);
      open.dataset.passage = ref;
      open.onclick = () => this.review(ref);
      remove.className = 'secondary';
      remove.textContent = this.t('Verwijderen');
      remove.setAttribute('aria-label', this.t('Verwijderen')+' · '+description);
      remove.onclick = async () => {
        if (!confirm(this.t('Passage uit je herhaallijst verwijderen?')+'\n'+description)) return;
        this.stop();
        if (!await this.save('hifz_forget', ref)) return;
        if (reference(this.range) === ref) this.select(this.profile().hifz_range);
        this.updateResume();
        this.list();
        ui.reviews.querySelector('summary').focus();
      };
      item.append(open,remove);
      ui.passages.append(item);
    }
  }

  parse(ref) {
    const [chapter,start,end] = ref.split(/[:-]/).map(Number);
    return {chapter,start,end};
  }

  async review(ref) {
    const passage = this.parse(ref);
    this.select({...this.range, ...passage, cursor:passage.start, iteration:1, step:'listen'});
    this.ui.passage.focus({preventScroll:!!this.madrassa});
    await this.persist();
  }

  updateSpeakers() {
    // Older tabs may still have an active speaker session. Allow it to be stopped.
    const ui=this.ui;
    ui.stopSpeaker.hidden=!this.playing();
    ui.nextStep.disabled=ui.prevStep.disabled=!!this.sending;
    ui.playRange.disabled=!!this.playing()||!!this.sending||!!(this.range&&!this.reciters.has(this.range.reciter));
  }

  async stopSpeaker() {
    if(this.sending)return false;
    this.sending=true;
    this.updateSpeakers();
    try { return await this.save('hifz_stop',null); }
    finally { this.sending=false;this.updateSpeakers(); }
  }

  stop() {
    this.generation++;
    clearTimeout(this.timer);
    clearTimeout(this.stallTimer);
    if (this.audio) {
      this.audio.onended = this.audio.onerror = this.audio.onpause = null;
      this.audio.onplaying = this.audio.onwaiting = this.audio.ontimeupdate = this.audio.onloadedmetadata = null;
      this.audio.pause();
      this.audio.removeAttribute('src');
      this.audio.load();
      this.audio = null;
    }
    this.ui.practiceStatus.textContent = '';
    this.ui.endPractice.disabled = true;
    this.wave.practice(null);
  }

  async startAudio(audio) {
    // A quick pause can interrupt play() while metadata is still loading.
    // A late rejection must never clear a resumed or a different verse.
    const attempt = this.playAttempt = {};
    try {
      await audio.play();
    } catch (error) {
      if (this.audio !== audio || this.playAttempt !== attempt) return;
      if (error?.name === 'AbortError' && audio.paused && !audio.error) return;
      audio.onerror?.();
    }
  }

  async play() {
    if (this.ui.playback.hidden || this.ui.playRange.disabled || !this.reciters.has(this.range.reciter) || !this.ui.practiceForm.reportValidity()) return;
    this.stop();
    const session = this.generation;
    const r = this.range;
    const playVerse = async () => {
      if (session !== this.generation || !this.card.isConnected) return;
      let url;
      try {
        url = await clipFor(this.counts, r.chapter, r.cursor, r.reciter);
      } catch {
        if (session === this.generation) {
          this.stop();
          this.ui.practiceStatus.textContent = this.t('Audio niet beschikbaar');
        }
        return;
      }
      if (session !== this.generation || !this.card.isConnected) return;
      const audio = this.audio = new Audio(url);
      this.ui.endPractice.disabled = false;
      this.ui.practiceStatus.textContent = r.cursor+' · '+r.iteration+' / '+r.repeats;
      audio.onerror = () => {
        if (session !== this.generation) return;
        this.stop();
        this.ui.practiceStatus.textContent = this.t('Audio niet beschikbaar');
      };
      const waitForAudio = () => {
        clearTimeout(this.stallTimer);
        this.stallTimer = setTimeout(() => audio.onerror?.(), 20000);
      };
      audio.onwaiting = waitForAudio;
      const refresh=()=>{if(this.audio===audio)this.wave.practice(audio);};
      audio.ontimeupdate=audio.onloadedmetadata=refresh;
      audio.onplaying=()=>{clearTimeout(this.stallTimer);refresh();this.trackListening?.(audio);};
      audio.onpause=()=>{clearTimeout(this.stallTimer);refresh();};
      refresh();
      waitForAudio();
      audio.onended = async () => {
        if (session !== this.generation) return;
        clearTimeout(this.stallTimer);
        this.audio = null;
        audio.ontimeupdate=audio.onloadedmetadata=null;
        this.wave.practice(null);
        audio.onpause = audio.onerror = audio.onended = audio.onwaiting = audio.onplaying = null;
        const finished = r.cursor === r.end && r.iteration === r.repeats;
        if (finished) {
          r.cursor = r.step === 'check' ? r.end : r.start;
          r.iteration = 1;
        } else if (r.cursor === r.end) {
          r.cursor = r.start;
          r.iteration++;
        } else r.cursor++;
        if (!await this.persist() || session !== this.generation) return;
        this.show();
        if (finished) { this.stop(); return; }
        this.timer = setTimeout(playVerse, r.pause*1000);
      };
      await this.startAudio(audio);
    };
    if (!await this.persist() || session !== this.generation) return;
    this.show();
    await playVerse();
  }
}
