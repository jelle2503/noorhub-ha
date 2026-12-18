/* Offline equivalent of the Kids service. Only test profiles from this browser are used. */
function makeKidsDemoService(lessons) {
  const storageKey='noorhub-kids-profiles-v1';
  function apply(action,value={}) {
    const profiles=JSON.parse(localStorage.getItem(storageKey)||'{}');
    const p=profiles[value.id];
    const visible=profile=>lessons.filter(l=>l.band===profile.band&&profile.topics.includes(l.topic));
    const quiz=window.noorhubFamilyQuiz||[],topic=q=>q.topic==='sunnah'?'samen':'koran';
    const view=profile=>({profile,lessons:visible(profile),quiz:quiz.filter(q=>profile.topics.includes(topic(q)))});
    if(action==='home')return {admin:true,profiles:Object.values(profiles),users:[],quiz,topics:[...new Set([...lessons.map(l=>l.topic),...quiz.map(topic)])]};
    if(action!=='create'&&!p)throw Error('Dit profiel bestaat niet meer.');
    if(action==='view')return view(p);
    if(p&&value.revision!==p.revision)throw Error('Het profiel is gewijzigd. Open het opnieuw.');
    let result={saved:true};
    if(action==='create'||action==='edit'){
      if(!value.name?.trim()||!KIDS_BANDS[value.band]||!value.topics?.length)throw Error('Kies een roepnaam, leeftijdsroute en onderwerpen.');
      if(action==='create' && (p||Object.keys(profiles).length>=64))throw Error('Dit profiel kan niet worden toegevoegd.');
      profiles[value.id]={...(p||{id:value.id,current:'',progress:{}}),name:value.name.trim(),band:value.band,topics:value.topics,speech:value.speech===true,user:'',revision:(p?.revision||0)+1};
    }else if(action==='delete'){
      delete profiles[value.id];
    }else{
      const lesson=visible(p).find(l=>l.id===value.lesson);
      if(!lesson)throw Error('Deze les is niet beschikbaar.');
      if(action==='open'){p.current=lesson.id;}
      else{
        if(p.current!==lesson.id)throw Error('Open eerst deze les.');
        const e=p.progress[lesson.id]||={answered:[],completed:false};
        if(action==='start'||action==='practice'){e.started=true;if(action==='practice')e.answered=[];}
        else if(action==='answer'){
          const q=lesson.questions.find(q=>!e.answered.includes(q.id));
          if(!e.started||!q||q.id!==value.question||q.answer!==value.choice)throw Error('Deze vraag is niet meer aan de beurt.');
          e.answered.push(q.id);
          if(lesson.questions.every(q=>e.answered.includes(q.id)))e.completed=true;
        }else throw Error('Onbekende actie.');
      }
      p.revision++;
      result=view(p);
    }
    try{localStorage.setItem(storageKey,JSON.stringify(profiles));}
    catch{throw Error('Opslaan is niet gelukt. Controleer de browseropslag.');}
    return result;
  }
  // A reload can cancel a queued Web Lock. Keep the pending answer in this tab
  // until the shared profile write commits. Its revision makes replay idempotent.
  const pendingKey=storageKey+'-pending-answer';
  return async (action,value={})=>{
    if(action==='answer')sessionStorage.setItem(pendingKey,JSON.stringify(value));
    const commit=()=>{
      if(action==='home'){
        const pending=JSON.parse(sessionStorage.getItem(pendingKey)||'null');
        if(pending){
          const profiles=JSON.parse(localStorage.getItem(storageKey)||'{}');
          if(profiles[pending.id]?.revision===pending.revision)apply('answer',pending);
          sessionStorage.removeItem(pendingKey);
        }
      }
      const result=apply(action,value);
      if(action==='answer')sessionStorage.removeItem(pendingKey);
      return result;
    };
    return navigator.locks?navigator.locks.request(storageKey,commit):commit();
  };
}
