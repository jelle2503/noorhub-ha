const mosque = 'stichting_moskee_en_islamitisch_centrum_groningen';
const prayers = [
  ['fajr','Fajr','الفجر','sensor.fajr_adhan','sensor.fajr_iqama'],
  ['shuruq','Shoeroeq','الشروق','sensor.shurouq_time'],
  ['dhuhr','Dhuhr','الظهر','sensor.dhuhr_adhan','sensor.dhuhr_iqama'],
  ['asr','Asr','العصر','sensor.asr_adhan','sensor.asr_iqama'],
  ['maghrib','Maghrib','المغرب','sensor.maghrib_adhan','sensor.maghrib_iqama'],
  ['isha','Isha','العشاء','sensor.isha_adhan','sensor.isha_iqama'],
];
const months = {
  muharram:'Muharram', safar:'Safar', rabi_al_awwal:'Rabīʿ al-awwal',
  rabi_al_thani:'Rabīʿ ath-thānī', jumada_al_ula:'Jumādā al-ūlā',
  jumada_al_akhirah:'Jumādā al-ākhirah', rajab:'Rajab', shaban:'Shaʿbān',
  ramadan:'Ramadan', shawwal:'Shawwāl', dhu_al_qidah:'Dhū al-Qaʿdah', dhu_al_hijjah:'Dhū al-Ḥijjah',
};
const format = options => ({format:value=>new Intl.DateTimeFormat(window.NoorHubI18n?.language||'nl-NL',{timeZone:window.NoorHubI18n?.timezone||'Europe/Amsterdam',calendar:'gregory',...options}).format(value)});
const clock = format({hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const date = format({weekday:'long',day:'numeric',month:'long'});
const shortDate = format({weekday:'short',day:'numeric',month:'short'});
const day = format({year:'numeric',month:'numeric',day:'numeric'});
const timeText = value => Number.isFinite(value) ? clock.format(value) : '—';

class MawaqitGebedstijdenCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({mode:'open'});
    this.shadowRoot.innerHTML = `
      <style>
        :host { display:block; color:var(--nh-card-text,#fcf7e8); }
        * { box-sizing:border-box; }
        ha-card { display:block; overflow:hidden; color:inherit; border:1px solid var(--nh-card-line,#416356); border-radius:var(--nh-legacy-radius,24px);
          background:radial-gradient(ellipse at top right,var(--nh-card-tint,#315b4b) 0%,transparent 57%),var(--nh-card,#132e27); }
        main { padding:clamp(16px,5%,32px); }
        header { display:flex; align-items:flex-start; justify-content:space-between; gap:12px; }
        h1,h2,p { margin:0; }
        h1 { font:normal clamp(26px,7vw,42px)/1.1 Georgia,serif; letter-spacing:-.04em; }
        h2 { font:normal clamp(26px,7vw,36px)/1.06 Georgia,serif; }
        .clock { color:var(--nh-card-accent-ink,#ead29c); font:normal clamp(22px,5vw,36px)/1 Georgia,serif; }
        .meta,.caption,.hint { color:var(--nh-card-muted,#c5dacd); font-size:13px; }
        .meta { margin-top:6px; }
        .hero { margin-block:19px 15px; padding:15px; border:1px solid var(--nh-card-line,#ead29c55);
          border-radius:15px; background:var(--nh-card-soft,#ead29c10); display:grid; gap:6px; }
        .hero-top,.hero-times,.friday { display:flex; align-items:baseline; justify-content:space-between;
          flex-wrap:wrap; gap:5px 14px; }
        .count { color:var(--nh-card-accent-ink,#efd597); font-weight:650; }
        .hero-times { justify-content:flex-start; color:var(--nh-card-text,#e5eddf); font-size:13px; }
        table { border-collapse:separate; border-spacing:0 4px; width:100%; }
        th,td { padding:8px clamp(5px,2vw,12px); text-align:right; }
        thead { color:var(--nh-card-muted,#c5dacd); font-size:12px; }
        th:first-child { text-align:left; }
        tbody th { font-weight:600; }
        tbody td, .clock { font-variant-numeric:tabular-nums; }
        tbody tr > * { background:var(--nh-card-soft,#ffffff08); }
        tbody th { border-radius:9px 0 0 9px; }
        tbody td:last-child { border-radius:0 9px 9px 0; }
        tbody tr[data-next] > * { background:var(--nh-card-soft,#e9cf901b); color:var(--nh-card-primary-ink,#f7dda3); }
        .arabic { color:var(--nh-card-muted,#bcd2c4); margin-inline-start:6px; font-weight:400; }
        small { font-size:10px; color:var(--nh-card-muted,#c5dacd); display:block; }
        .friday { margin-top:12px; padding-top:12px; border-top:1px solid var(--nh-card-line,#ffffff25); }
        .hint { margin-top:8px; }
        [hidden] { display:none!important; }
      </style>
      <ha-card><main>
        <header><div><h1 id="title"></h1><p class="meta" id="mosque"></p></div>
          <time class="clock" id="clock"></time></header>
        <p class="meta" id="date"></p>
        <section class="hero" aria-labelledby="next">
          <p class="caption" id="caption">Volgend gebed</p>
          <div class="hero-top"><h2 id="next"></h2><span class="count" id="count"></span></div>
          <p class="hero-times"><span id="nextTime"></span><span id="nextIqama"></span></p>
        </section>
        <table aria-label="Gebedstijden">
          <thead><tr><th scope="col">Gebed</th><th scope="col">Adhan</th><th scope="col">Iqama</th></tr></thead>
          <tbody>${prayers.map(([key,name,arabic]) => `
            <tr id="${key}"><th scope="row">${name} <span class="arabic" lang="ar" dir="rtl">${arabic}</span></th>
              <td><span id="${key}Time"></span><small id="${key}Day"></small></td>
              <td id="${key}Iqama"></td></tr>`).join('')}</tbody>
        </table>
        <div class="friday" id="friday" hidden><strong>Jumu’a</strong><span id="fridayTime"></span></div>
        <p class="hint" id="hint" hidden>Shoeroeq is zonsopkomst.</p>
      </main></ha-card>`;
    this.ui = Object.fromEntries([...this.shadowRoot.querySelectorAll('[id]')].map(el => [el.id,el]));
  }

  static getStubConfig() { return {}; }
  getCardSize() { return 9; }
  getGridOptions() { return {columns:12,min_columns:6}; }

  setConfig(config) {
    this.ui.title.textContent = config.title ?? 'Gebedstijden';
    this.ui.mosque.textContent = config.mosque ?? 'Stichting Moskee en Islamitisch Centrum · Groningen';
    this.render();
  }

  set hass(hass) {
    this._hass = hass;
    this.render();
  }

  connectedCallback() { this.timer = setInterval(() => this.render(),1000); }
  disconnectedCallback() { clearInterval(this.timer); }

  state(id) {
    const value = this._hass?.states[id]?.state;
    return value && value !== 'unknown' && value !== 'unavailable' ? value : '';
  }

  render(now = Date.now()) {
    const {ui} = this;
    const rows = prayers.map(([key,name,,adhan,iqama]) => ({
      key,name,time:Date.parse(this.state(adhan)),iqama:iqama ? Date.parse(this.state(iqama)) : NaN,
    }));
    const nextKey = this.state('sensor.next_salat_name').toLowerCase();
    const official = Date.parse(this.state('sensor.next_salat_time'));
    const scheduled = rows.find(row => row.key === nextKey);
    const upcoming = rows.filter(row => row.time >= now).sort((a,b) => a.time-b.time)[0];
    const next = scheduled && official >= now ? {...scheduled,time:official} : upcoming;
    const today = day.format(now);
    const showDate = value => Number.isFinite(value) && day.format(value) !== today ? shortDate.format(value) : '';
    const hijriDay = this.state('sensor.'+mosque+'_hijri_dag');
    const hijriMonth = months[this.state('sensor.'+mosque+'_hijri_maand')];
    const hijriYear = this.state('sensor.'+mosque+'_hijri_jaar');
    ui.clock.textContent = timeText(now);
    ui.date.textContent = date.format(now)+(hijriDay && hijriMonth && hijriYear ?
      ` · ${hijriDay} ${hijriMonth} ${hijriYear} AH` : '');
    ui.caption.textContent = next?.key === 'shuruq' ? 'Volgende tijd' : 'Volgend gebed';
    ui.next.textContent = next?.name ?? 'Geen tijd beschikbaar';
    const minutes = next ? Math.ceil((next.time-now)/60000) : 0;
    const hours = Math.floor(minutes/60);
    ui.count.textContent = next ? `Nog ${hours ? hours+' u ' : ''}${minutes%60} min` : '';
    ui.nextTime.textContent = next ? [
      (next.key === 'shuruq' ? 'Zonsopkomst ' : 'Adhan ')+timeText(next.time),showDate(next.time),
    ].filter(Boolean).join(' · ') : '';
    ui.nextIqama.textContent = next && next.iqama >= next.time && day.format(next.iqama) === day.format(next.time)
      ? 'Iqama '+timeText(next.iqama) : '';

    for (const row of rows) {
      ui[row.key].toggleAttribute('data-next',next?.key === row.key && next.time === row.time);
      ui[row.key+'Time'].textContent = timeText(row.time);
      ui[row.key+'Day'].textContent = showDate(row.time);
      ui[row.key+'Iqama'].textContent = timeText(row.iqama);
    }
    const friday = Date.parse(this.state('sensor.jumua_adhan'));
    ui.friday.hidden = !Number.isFinite(friday);
    ui.fridayTime.textContent = Number.isFinite(friday) ? date.format(friday)+' · '+timeText(friday) : '';
    ui.hint.hidden = !Number.isFinite(rows[1].time);
  }
}

if (!customElements.get('mawaqit-gebedstijden-card')) {
  customElements.define('mawaqit-gebedstijden-card',MawaqitGebedstijdenCard);
  window.customCards ??= [];
  window.customCards.push({type:'mawaqit-gebedstijden-card',name:'Mawaqit Gebedstijden',
    description:'Adhan, iqama en het volgende gebed voor Groningen.'});
}
