// The demo keeps the whole family board in this browser. Guest names and answers never enter storage.
window.noorhubDemoQuiz=(()=>{
 const key='noorhub-quiz-board-v1';
 const read=()=>JSON.parse(localStorage.getItem(key))||{totals:{},recent:[]};
 function currentFamily(){
  const family=JSON.parse(localStorage.getItem('noorhub-families-v1'));
  const settings=JSON.parse(localStorage.getItem('noorhub-demo-global'));
  if(!family?.competition||!family.members||Object.keys(family.members).length<2)return null;
  if(settings&&(!settings.settings?.modules?.includes(25)||!settings.settings.modules.includes(30)))return null;
  return family;
 }
 const run=fn=>navigator.locks?navigator.locks.request(key,fn):Promise.resolve().then(fn);
 // Match the dashboard demo's Amsterdam calendar, even on a tablet in a different zone.
 const calendar=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Amsterdam',year:'numeric',month:'2-digit',day:'2-digit'});
 function starts(){
  const localDay=calendar.format(new Date());
  // UTC arithmetic on calendar dates avoids adding/subtracting a local day of 23 or 25 hours.
  const day=new Date(localDay+'T00:00:00Z');
  day.setUTCDate(day.getUTCDate()-(day.getUTCDay()+6)%7);
  return {day:localDay,week:day.toISOString().slice(0,10),month:localDay.slice(0,7)+'-01'};
 }
 function board(family){
  try{
   family??=currentFamily();
   if(!family)return null;
   const data=read();
   const visible=totals=>Object.fromEntries(Object.entries(totals).filter(([id])=>Object.hasOwn(family.members,id)));
   const result={starts:starts(),all:visible(data.totals)};
   for(const [key,start] of Object.entries(result.starts)){
    const bucket=data.periods?.[key];
    result[key]=bucket?.start===start?visible(bucket.totals):{};
   }
   return result;
  }catch{return null;}
 }
 function history(id,competitionRound=0){
  try{
   const data=read(),latest=data.periods?.day,days={...data.days?.[id]};
   if(competitionRound)return data.competition_round===competitionRound?days:{};
   if(latest?.start&&latest.totals[id]?.points)days[latest.start]=latest.totals[id].points;
   return days;
  }catch{return {};}
 }
 function save({round,players,awards}){
  return run(()=>{
   const family=currentFamily(),ids=players.filter(id=>id!==null);
   if(!family||!ids.length||new Set(ids).size!==ids.length||ids.some(id=>!Object.hasOwn(family.members,id)))throw Error('Registratie niet beschikbaar');
   const data=read();
   if(data.recent.includes(round))return board();
   const scores=players.map(()=>0);
   awards.forEach((v,i)=>{scores[i%players.length]+=v;});
   const best=Math.max(...scores);
   const periods=data.periods??={},targets=[data.totals];
   const startDates=starts(),previous=periods.day;
   if(family.competition_round&&data.competition_round!==family.competition_round){
    data.competition_round=family.competition_round;
    data.days={};
   }
   if(!family.competition_round&&previous?.start&&previous.start!==startDates.day){
    for(const [id,row] of Object.entries(previous.totals)){
     if(!row.points||!Object.hasOwn(family.members,id))continue;
     const days=data.days??={};
     (days[id]??={})[previous.start]=row.points;
    }
   }
   for(const [key,start] of Object.entries(startDates)){
    if(periods[key]?.start!==start)periods[key]={start,totals:{}};
    targets.push(periods[key].totals);
   }
   players.forEach((id,i)=>{
    if(id===null)return;
    if(family.competition_round&&scores[i]){
     const days=data.days[id]??={};
     days[startDates.day]=(days[startDates.day]||0)+scores[i];
    }
    for(const totals of targets){
     const row=totals[id]??={points:0,wins:0,played:0};
     row.points+=scores[i];row.played++;
     if(best>0&&scores[i]===best)row.wins++;
    }
   });
   data.recent=[...data.recent.slice(-255),round];
   localStorage.setItem(key,JSON.stringify(data));
   return board();
  });
 }
 function erase(id){
  return run(()=>{
   const data=read();
   if(!Object.hasOwn(data.totals,id))return;
   delete data.totals[id];
   delete data.days?.[id];
   for(const bucket of Object.values(data.periods||{}))delete bucket.totals[id];
   localStorage.setItem(key,JSON.stringify(data));
  });
 }
 return {key,board,history,save,erase};
})();
