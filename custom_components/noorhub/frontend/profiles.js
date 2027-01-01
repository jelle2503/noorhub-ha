// Small, self-contained illustrations. Keep this order stable for saved avatar IDs.
const shape=(fill,d)=>`<path fill="${fill}" d="${d}"/>`;
const dot=(fill,x,y,r)=>`<circle fill="${fill}" cx="${x}" cy="${y}" r="${r}"/>`;
const line=(color,width,d)=>`<path fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" d="${d}"/>`;
const gold='#ffd477',cream='#fff4d9',ink='#352039';
const shine=(x,y,s=1)=>`<path transform="translate(${x} ${y}) scale(${s})" fill="${cream}" d="M0 -7Q1 -1 6 0Q1 1 0 7Q-1 1 -6 0Q-1 -1 0 -7"/>`;
function portrait(skin,cloth,light,style,glasses=false){
 const scarf=style==='scarf',beard=style==='beard';
 const smile=beard?cream:ink;
 return shape(cloth,'M6 74Q9 54 36 53Q63 54 66 74Z')+
  (scarf?shape(cloth,'M9 61C19 50 6 9 36 8C65 8 53 48 64 61Q37 84 9 61')+
    shape(light,'M16 46Q25 57 54 55L29 69Q18 63 16 46')+
    shape(cloth,'M17 56Q33 68 56 48Q50 66 28 72Z')+dot(gold,49,58,3):
    shape(light,'M25 55L36 64L47 55V61L36 69L25 61Z')+dot(gold,36,68,1.8)+dot(skin,18,37,5)+dot(skin,54,37,5))+
  shape(skin,'M18 32Q18 15 36 15T54 32V38C54 62 18 62 18 38Z')+
  (scarf?shape(light,'M15 37Q13 11 36 11Q57 11 56 36Q43 30 39 22Q29 31 15 37'):
    shape(ink,'M17 36Q12 10 36 12Q60 10 55 36L50 27Q35 31 22 27Z')+
    shape(cream,'M15 25L17 16Q36 4 55 16L57 25Q36 21 15 25')+
    line(cloth,3,'M18 20Q36 14 54 20')+dot(gold,36,17,2.4))+
  (beard?shape(ink,'M18 38Q25 46 36 44Q47 46 54 38Q54 59 36 59T18 38'):'')+
  dot(ink,28,37,2.3)+dot(ink,44,37,2.3)+
  (glasses?'<g fill="none" stroke="#38273b" stroke-width="2.1"><circle cx="27" cy="37" r="7"/><circle cx="45" cy="37" r="7"/><path d="M34 37h4"/></g>':
   '<g opacity=".40">'+dot('#f97c6d',23,42,3)+dot('#f97c6d',49,42,3)+'</g>')+
  line(smile,2.3,'M32 47q4 4 8 0');
}
function mosque(dome){
 return shape(cream,'M11 57V24L15 17L19 24V57M53 57V24L57 17L61 24V57M20 39H52V57H20Z')+
  line(gold,3,'M10 28H20M52 28H62M36 17V11M10 57H62')+
  shape(dome,'M19 39C16 26 29 25 36 16C43 25 56 26 53 39Z')+
  shape('#fff6','M24 37Q22 32 35 22Q29 32 31 37Z')+
  shape('#204963','M30 57V49Q36 39 42 49V57Z')+dot(gold,36,11,2.5);
}
function flower(x,y,size=1){
 return '<g transform="translate('+x+' '+y+') scale('+size+')">'+
  [0,1,2,3,4].map(i=>dot(cream,4*Math.sin(i*1.257),4*Math.cos(i*1.257),3)).join('')+dot('#ff9059',0,0,3)+'</g>';
}
function turban(skin,cloth,wrap,fold,glasses){
 return portrait(skin,cloth,fold,'beard',glasses)+
  shape(wrap,'M14 28Q6 8 34 7Q63 7 58 28Q35 23 14 28')+
  shape(fold,'M15 26Q9 17 20 11Q29 19 52 25Q31 23 15 26')+
  line(fold,2.5,'M47 11Q41 17 31 19')+dot(gold,43,21,3.3);
}
const symbols=[
 ['Moskee','#115966',mosque('#59e1be')],
 ['Roze hijab','#702b5e',portrait('#edaa78','#d44e80','#ffb7c9','scarf')],
 ['Blauwe kufi','#24607b',portrait('#ad5c3a','#2670cb','#91def6','cap')],
 ['Ramadanlantaarn','#582976',dot('#ffcc562e',36,36,26)+line(gold,3,'M36 9V17M36 54V63')+
   shape(gold,'M16 28L36 14L56 28L51 31L48 51L52 55H20L24 51L21 31Z')+
   shape('#f38738','M23 31H49L46 50H26Z')+shape(cream,'M30 31H42L40 50H32Z')+dot(gold,36,63,3)],
 ['Kaäba','#097980',shape('#403349','M10 22L37 12L62 21V53L37 61L10 53Z')+shape('#231f35','M37 31L62 21V53L37 61Z')+
   shape(gold,'M10 27L37 36L62 27V33L37 42L10 33ZM42 43L50 40V55L42 57Z')+line(cream,2,'M11 49L37 57L61 49')],
 ['Turquoise hijab','#125b52',portrait('#924a31','#128b83','#7fe3c7','scarf',true)],
 ['Groene kufi','#d58d42',portrait('#ffcc98','#126956','#83d2b1','beard')],
 ['Maansikkel','#24264c',shape(gold,'M41 11A25 25 0 1 0 60 43A22 22 0 0 1 41 11')+shine(49,26,1.55)+shine(33,34,.72)],
 ['Gebedskleed','#922b43',line(cream,2,'M20 11V16M28 11V16M36 11V16M44 11V16M52 11V16M20 56V61M28 56V61M36 56V61M44 56V61M52 56V61')+
   shape(gold,'M16 15H56V57H16Z')+shape('#cc4c60','M19 18H53V54H19Z')+line(cream,2.5,'M24 49V32L36 23L48 32V49Z')+shine(36,38)],
 ['Paarse hijab','#443683',portrait('#ffd19f','#7d57bb','#d6baff','scarf',true)],
 ['Rode kufi','#622949',portrait('#dd9053','#b83747','#f7a68d','cap',true)],
 ['Koranstandaard','#7a463a',line(gold,6,'M20 57L49 36M52 57L23 36')+
   shape('#20957e','M9 24L36 35L63 24V40L36 49L9 40Z')+shape(cream,'M12 19Q26 19 36 28Q46 19 60 19V37Q46 37 36 44Q26 37 12 37Z')+line('#deb57e',2.5,'M36 28V43M18 26L28 30M44 30L54 26')],
 ['Dadelpalm','#1a5861',shape(gold,'M12 59Q26 50 31 55L38 24L39 54Q48 50 60 59Z')+
   shape('#68df9f','M36 24Q22 4 10 26Q25 18 30 25Q8 25 15 43Q24 29 36 29Q49 29 56 43Q62 24 42 25Q47 18 62 26Q50 4 36 24')+
   dot('#ff955b',30,32,4)+dot('#ffbc71',40,33,4)],
 ['Gouden hijab','#915021',portrait('#c47842','#d7801c',gold,'scarf')],
 ['Paarse kufi','#564786',portrait('#8d482e','#714eab','#cca9ff','beard',true)],
 ['Gebedskralen','#773458',Array.from({length:15},(_,i)=>dot(i%3?'#ffc376':cream,36+19*Math.sin(i*.419),31+18*Math.cos(i*.419),3.7)).join('')+shape('#ffab8b','M33 53H39L44 64H28Z')],
 ['Gouden koepel','#263c74',mosque('#f8ae39')],
 ['Achtpuntige ster','#b54938',shape(gold,'M36 7L45 16H56V27L65 36L56 45V56H45L36 65L27 56H16V45L7 36L16 27V16H27Z')+
   shape('#983c43','M36 17L55 36L36 55L17 36Z')+shine(36,36,1.6)],
 ['Gebedsnis','#28415b',shape(gold,'M14 58V31Q14 21 36 10Q58 21 58 31V58Z')+shape('#298a95','M19 58V32Q19 24 36 16Q53 24 53 32V58Z')+dot(cream,36,41,9)+shape('#115669','M19 44L33 49L53 42V58H19Z')+shine(38,26,.63)],
 ['Roos van de tuin','#176455',shape('#91d587','M36 60Q13 59 12 40Q30 42 36 54Q42 42 60 40Q59 59 36 60')+
   shape('#ff9ca7','M16 19Q23 19 27 23L36 10L45 23Q49 19 56 19Q57 45 36 46Q15 45 16 19')+
   shape('#db4568','M22 22Q47 30 42 45Q23 46 22 22')+shape('#ff7981','M50 22Q29 30 30 45Q49 46 50 22')],
 ['Bloemenhijab','#6d2352',portrait('#ffc598','#942957','#ee6996','scarf')+flower(53,26)],
 ['Witte tulband','#10786f',turban('#ab5b36','#075247',cream,'#d7c6a9',true)],
 ['Woestijnduin','#893749',dot(gold,42,26,13)+shape('#ffae52','M2 44Q14 29 38 40T71 42L65 67H8Z')+
   shape('#ec6c44','M2 53Q25 57 43 43Q56 34 71 36L59 69H10Z')+line(cream,2,'M20 53Q32 51 46 41')],
 ['Smaragden Koran','#362958',shape(gold,'M16 11H55V60H16Q12 56 15 50Z')+
   shape(cream,'M18 53H55V58H18Q15 56 18 53Z')+shape('#137968','M17 13H53V51H17Z')+
   line(gold,1.8,'M22 14V50M27 18H48M27 46H48')+shape(gold,'M37 20L47 32L37 44L27 32Z')+
   shape('#a3354d','M38 56H46V65L42 62L38 65Z')+dot('#137968',37,32,5)+shine(37,32,.58)],
 ['Witte duif','#307399',shape(cream,'M11 45L21 43C27 20 48 43 48 26A7 7 0 1 1 59 32Q53 58 26 52L13 57L17 50Z')+
   shape('#d2edff','M45 42Q22 50 13 14Q23 19 34 20Q47 27 45 42')+
   shape(cream,'M37 34Q22 31 16 17Q32 20 39 28Z')+dot(ink,55,26,1.7)+shape(gold,'M61 27L68 30L60 32Z')],
 ['Nachtblauwe hijab','#bd704b',portrait('#82432a','#1a305b','#496eac','scarf')+shine(20,25,.75)+shine(25,20,.46)],
 ['Fez','#193963',portrait('#f1ac71','#a6233f','#fc8981','cap')+
   shape('#e03d4a','M14 25L19 10Q36 5 53 10L58 25Q36 22 14 25')+
   line(ink,2.4,'M36 9L55 13L58 26')+dot(gold,58,27,3)],
 ['Minaret','#34346c',shape(cream,'M25 61L29 32H43L47 61ZM29 25V17L36 8L43 17V25Z')+
   shape('#50d1c8','M29 17L36 6L43 17ZM23 24H49L43 33H29Z')+line(gold,3,'M21 25H51M24 49H48M22 60H50')+
   shape('#284568','M33 44V39Q36 33 39 39V44Z')+shine(56,41,1.2)],
 ['Olijftak','#0c5844',line('#ddbe77',3.5,'M19 58Q39 43 47 21')+
   shape('#afe278','M43 29Q39 11 57 10Q58 25 43 29M32 44Q15 38 19 21Q34 25 32 44M26 50Q47 43 53 58Q35 65 26 50M40 35Q54 24 63 32Q56 45 40 35')+
   dot('#32244a',35,23,6)+dot('#32244a',46,44,6)+dot('#fff8',33,21,2)+dot('#fff8',44,42,2)],
 ['Qibla-kompas','#9c492c',dot(gold,36,36,26)+dot('#17495a',36,36,22)+
   line(cream,2,'M36 17V20M36 52V55M17 36H20M52 36H55')+
   shape('#ff855b','M50 20L41 41L30 31Z')+shape(cream,'M30 31L41 41L22 52Z')+dot(gold,36,36,4)],
 ['Witte hijab','#526c7c',portrait('#b86744','#bbcad8',cream,'scarf',true)+flower(51,22)],
 ['Groene tulband','#614088',turban('#f6c292','#28506a','#4dc497','#147b6c',false)],
 ['Rozenwater','#663c77',shape('#78dce8','M29 16H43V29Q62 39 53 53Q36 68 19 53Q10 39 29 29Z')+
   shape(gold,'M27 12H45V20H27ZM26 25H46V30H26Z')+dot('#325c88',36,44,11)+flower(36,44,1.4)+line(cream,2,'M21 44Q21 39 26 36')],
 ['Vijg','#235e60',shape('#aff090','M36 25Q14 32 12 13Q31 10 36 25')+
   shape('#693263','M34 14Q31 29 18 35C-2 66 66 72 56 38Q39 20 40 12Z')+
   shape(cream,'M38 20Q40 30 49 37C70 62 8 64 24 38Q35 29 38 20')+shape('#dc576e','M38 29Q42 35 47 40C60 58 14 58 28 40Z')+
   dot(gold,32,45,1.6)+dot(gold,39,39,1.6)+dot(gold,43,47,1.6)],
 ['Eid-cadeau','#1b5b68',shape('#ec6d85','M15 30H57V57H15Z')+shape('#fc99a9','M11 24H61V34H11Z')+
   line(gold,4,'M36 24C9 24 23 0 36 23C49 0 63 24 36 24Z')+shape(gold,'M31 23H41V57H31Z')+shine(48,45,.8)],
 ['Oranje hijab','#283e71',portrait('#ffd39a','#c7472b','#ff944e','scarf')+flower(19,31)],
 ['Gouden tulband','#7c2d3f',turban('#773a26','#8d2940',gold,'#ec9036',false)],
 ['Maannacht','#342453',dot(cream,36,31,20)+dot('#ffdf9a',28,23,4)+dot('#ffdf9a',43,32,3)+
   shape('#866ac0','M4 47L22 32L37 46L47 37L67 51L56 60H14Z')+shape('#423781','M6 57L28 42L40 50L54 37L68 49L55 65H16Z')+shine(54,22,.86)],
 ['Mozaïek','#123c60',Array.from({length:8},(_,i)=>'<g transform="rotate('+45*i+' 36 36)">'+
   shape(i%2?gold:'#55e3c3','M36 7Q48 18 36 32Q24 18 36 7')+'</g>').join('')+dot(cream,36,36,8)+dot('#34648e',36,36,4)],
 ['Kat met kufi','#693852',shape('#feaa58','M15 35L14 17L28 26Q36 24 44 26L58 17L57 35Q67 60 36 60Q5 60 15 35')+
   shape(cream,'M19 28L22 16Q36 9 50 16L53 28Q36 24 19 28')+line('#178d77',3,'M23 22Q36 18 49 22')+
   dot(ink,26,38,2.7)+dot(ink,46,38,2.7)+dot(cream,31,48,7)+dot(cream,41,48,7)+
   shape('#a23f57','M31 43H41L36 48Z')+line(ink,1.7,'M31 49Q32 52 36 48Q40 52 41 49M21 45L9 43M21 49L10 51M51 45L63 43M51 49L62 51')]
];

// Capture on the list so the dragged item can move between siblings on touchscreens.
function enableOverviewDrag(list,scroll,announce){
 let drag,frame;
 const update=()=>{
  const {row,y,offset}=drag;
  const bounds=scroll.getBoundingClientRect();
  const speed=y<bounds.top+36?-1:y>bounds.bottom-36?1:0;
  if(speed){
   const before=scroll.scrollTop;
   const limit=list.getBoundingClientRect().bottom-bounds.bottom+8;
   scroll.scrollTop+=speed<0?-9:Math.max(0,Math.min(9,limit));
   if(scroll.scrollTop!==before)frame=requestAnimationFrame(update);
  }
  row.style.transform='';
  // Cross into the adjacent row before swapping, with room for rounded touch coordinates.
  let other;
  while((other=row.previousElementSibling)){
   const r=other.getBoundingClientRect();
   if(y>=r.top+r.height*.6)break;
   list.insertBefore(row,other);
  }
  while((other=row.nextElementSibling)){
   const r=other.getBoundingClientRect();
   if(y<=r.top+r.height*.4)break;
   list.insertBefore(row,other.nextSibling);
  }
  const rect=row.getBoundingClientRect();
  const top=Math.max(bounds.top,Math.min(y-offset,bounds.bottom-rect.height));
  row.style.transform='translateY('+(top-rect.top)+'px)';
 };
 const finish=cancel=>{
  if(!drag)return;
  cancelAnimationFrame(frame);
  const {row,after,pointer}=drag;
  drag=null;
  row.style.transform='';
  row.classList.remove('dragging');
  list.classList.remove('sorting');
  if(cancel)list.insertBefore(row,after);
  if(list.hasPointerCapture(pointer))list.releasePointerCapture(pointer);
  announce(row);
 };
 // A fast touch drag can otherwise consume the next tap as a stop-scroll gesture.
 list.addEventListener('touchstart',e=>{
  if(e.target.closest('[data-grip]')&&e.cancelable)e.preventDefault();
 },{passive:false});
 list.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||drag||list.childElementCount<2)return;
  const grip=e.target.closest('[data-grip]');
  if(!grip)return;
  e.preventDefault();
  const row=grip.closest('li');
  drag={row,after:row.nextSibling,pointer:e.pointerId,y:e.clientY,offset:e.clientY-row.getBoundingClientRect().top};
  list.setPointerCapture(e.pointerId);
  list.classList.add('sorting');
  row.classList.add('dragging');
 };
 list.onpointermove=e=>{
  if(e.pointerId!==drag?.pointer)return;
  drag.y=e.clientY;
  cancelAnimationFrame(frame);
  update();
 };
 list.onpointerup=e=>{if(e.pointerId===drag?.pointer)finish(false);};
 list.onpointercancel=list.onlostpointercapture=e=>{if(e.pointerId===drag?.pointer)finish(true);};
 return ()=>finish(true);
}

export class ProfileUI {
 static statusGroups=[["Geloof",["praying","quran","hifz","dhikr","dua","dua_request","fasting","masjid","jumua","adhkar","lesson","iftar","umrah","hajj"]],
  ["Gevoel",["attention","grateful","happy","celebrate","quiet","resting","help","hug"]],
  ["Samen",["available","together","tea","dinner","helping","cooking","walk","game"]],
  ["Mijn dag",["busy","work","study","school","away","reading","listening","sleep","vacation"]]];
 static statuses={
  vacation:["Op vakantie","M3 8Q3 6 6 6H18Q21 6 21 9V18Q21 20 18 20H6Q3 20 3 18ZM9 6V3H15V6M7 6V20M17 6V20M7 20V22M17 20V22"],
  umrah:["Op Umrah","M8 10L13 8L18 10V16L13 18L8 16ZM8 12L13 10L18 12M13 11V18M20 6A10 10 0 1 0 22 17M20 2V6H16"],
  hajj:["Op Hadj","M3 6L12 3L21 6V18L12 21L3 18ZM3 10L12 7L21 10M12 7V21M6 19V13L9 12V20"],
  radio:["Radio luisteren","M3 8H21V21H3ZM3 8L18 2M8 12A2.5 2.5 0 1 0 8.1 12M14 13H18M14 16H18"],
  praying:["Aan het bidden","M5 4H19V20H5ZM5 2v2m5-2v2m4-2v2m5-2v2M5 20v2m5-2v2m4-2v2m5-2v2M9 16v-4q0-2 3-4q3 2 3 4v4Z"],
  quran:["Koran lezen","M12 7Q8 4 2 5V17Q8 16 12 19Q16 16 22 17V5Q16 4 12 7V19M16 5V12L18 10L20 12V5M7 21l5-2 5 2"],
  hifz:["Koran memoriseren","M5 3H20V21H5Q2 19 5 17H20M12 6l3.5 4-3.5 4-3.5-4ZM6 3V17"],
  dhikr:["Bezig met dhikr","M4 10A8 8 0 1 1 20 10A8 8 0 0 1 4 10M12 15v7M9 22l3-4 3 4M5 7l2 1M17 7l2-1M12 2v3M5 13l2-1M17 12l2 1"],
  dua:["Bezig met dua","M8 21Q3 18 2 9Q2 6 5 10L7 13L5 6Q5 3 8 6L12 13L16 6Q19 3 19 6L17 13L19 10Q22 6 22 9Q21 18 16 21M12 13V18"],
  dua_request:["Doe je dua voor mij?","M4 17Q2 15 2 10Q2 3 12 3T22 10T12 18H9L4 22ZM12 15L8 11C5 7 10 6 12 9C14 6 19 7 16 11Z"],
  fasting:["Ik vast vandaag","M21 15A10 10 0 0 1 9 2a10 10 0 1 0 12 13ZM17 3L18 6L21 7L18 8L17 11L16 8L13 7L16 6Z"],
  masjid:["In de moskee","M2 21H22M4 21V13H18V21M5 13Q2 9 11 4Q20 9 17 13M11 2V4M9 21V17Q11 14 13 17V21M21 21V6L20 8H22"],
  jumua:["Naar Jumu’ah","M3 5H21V21H3ZM7 3V7M17 3V7M3 10H21M9 18Q6 15 12 12Q18 15 15 18Z"],
  adhkar:["Ochtend- of avondadhkar","M3 11H6M18 11H21M12 2V5M5 4L7 6M19 4L17 6M8 11a4 4 0 0 1 8 0M2 15Q7 13 12 16Q17 13 22 15V21Q17 19 12 22Q7 19 2 21ZM12 16V22"],
  lesson:["Islamitische les","M5 4H19V17H5ZM2 17H22M12 17V22M8 9H16M8 13H13"],
  iftar:["Samen iftar?","M2 15H22Q21 20 17 20H7Q3 20 2 15ZM7 12a5 5 0 0 1 10 0M12 2V4M4 5L6 7M20 5L18 7M2 11H4M20 11H22"],
  attention:["Extra aandacht welkom","M8.6 6.7a3.5 3.5 0 1 1 6.8 0a3.5 3.5 0 1 1 2.1 6.5a3.5 3.5 0 1 1-5.5 4a3.5 3.5 0 1 1-5.5-4a3.5 3.5 0 1 1 2.1-6.5ZM14.5 11.6a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0"],
  grateful:["Dankbaar","M12 21V10M12 17Q2 17 2 7Q12 7 12 17M12 17Q22 17 22 7Q12 7 12 17M9 8Q9 5 12 2Q15 5 15 8"],
  happy:["Vrolijk","M12 2a10 10 0 1 0 .1 0M8 9v1M16 9v1M7 14Q12 20 17 14"],
  celebrate:["Iets te vieren","M3 21L7 8L16 17ZM11 7l1-4M15 10l5-6M17 13l5-1M4 3l2 2M20 18l1 2"],
  quiet:["Even rust","M4 17H20L18 14V9Q18 3 12 3T6 9V14ZM10 21h4M2 2l20 20"],
  resting:["Aan het uitrusten","M17 3A10 10 0 1 0 21 16Q9 17 12 4ZM16 8h6l-6 5h6"],
  help:["Hulp welkom","M3 12A9 9 0 1 0 21 12A9 9 0 1 0 3 12M9 9Q9 5 13 6Q18 8 13 11L12 13M12 17h.1"],
  hug:["Knuffel welkom","M12 10a4 4 0 1 0-.1 0ZM3 12Q4 19 12 20Q20 19 21 12M6 17L10 14M18 17L14 14"],
  available:["Tijd voor een praatje","M5 17Q2 16 2 11Q2 3 12 3T22 11T10 19L5 22Z M7 11h.3M12 11h.3M17 11h.3"],
  together:["Graag samen","M12 21L3 12C-2 4 7 0 12 7C17 0 26 4 21 12Z"],
  tea:["Samen thee?","M3 9H18V14Q18 20 11 20H10Q3 20 3 14ZM18 10Q25 10 21 15L18 16M8 6Q6 5 8 2M13 6Q11 5 13 2"],
  dinner:["Samen eten?","M3 3V8Q3 12 7 12Q11 12 11 8V3M7 3V21M19 21V3Q15 6 15 13H19"],
  helping:["Ik kan helpen","M4 21V14H9L13 16H17Q21 11 22 15L15 21ZM17 16L14 18M12 11L7 6Q6 1 12 4Q18 1 17 6Z"],
  cooking:["Aan het koken","M3 10H21L19 20H5ZM1 13H4M20 13H23M6 7H18M12 4V7"],
  walk:["Aan het wandelen","M14 4a2 2 0 1 0 .1 0M5 12l5-4 4 1 4 4h3M12 9l-2 6 5 2 2 5M10 15l-5 7"],
  game:["Zin in een spelletje","M6 6H18Q21 6 22 18Q22 22 16 16H8Q2 22 2 18Q3 6 6 6ZM6 11h5M8.5 8.5v5M16 11h.2M19 9h.2"],
  busy:["Niet storen","M12 2a10 10 0 1 0 .1 0M7 12h10"],
  work:["Aan het werk","M3 7H21V20H3ZM8 7V3H16V7M3 12Q12 16 21 12M12 12v4"],
  study:["Aan het leren","M1 9L12 4L23 9L12 14ZM5 11V17Q12 22 19 17V11M22 10v7"],
  school:["Op school","M2 10L12 3L22 10M5 9V21H19V9M10 21V15H14V21M12 9v2"],
  away:["Onderweg","M3 14L6 6H18L21 14V19H3ZM4 13H20M7 16h1M16 16h1M5 19v2M19 19v2"],
  reading:["Aan het lezen","M12 6Q8 3 2 4V19Q7 17 12 20Q17 17 22 19V4Q16 3 12 6V20"],
  listening:["Aan het luisteren","M3 17V12A9 9 0 0 1 21 12V17M3 13H7V20H4L3 17M21 13H17V20H20L21 17"],
  sleep:["Ik slaap","M2 20V8M2 17H22V20M2 12H8V17M8 11H19Q22 11 22 14V17M13 3H19L13 8H19"]
 };
 static get avatarCount(){return symbols.length;}
 static styles=`
 .nh-person-icon{display:inline-grid;place-items:center;flex:none;color:#fff;width:38px;height:38px;border-radius:50%;background:var(--avatar-bg);box-shadow:inset 0 0 0 1px #ffffff42}
 .nh-person-icon svg{display:block;width:100%;height:100%;border-radius:50%}
 .profile-switch{display:flex;align-items:center;text-align:start;padding:9px;gap:10px;border:1px solid #ffffff29;background:#ffffff0b;border-radius:15px;color:inherit;min-width:0;max-width:100%}
 .profile-switch:hover{background:#ffffff1a}
 .profile-switch .identity{min-width:0;flex:1}
 .profile-switch strong{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14px}
 .profile-switch small{display:block;color:var(--nh-side-muted);font-size:11px}
 .profile-switch>svg{flex:none;width:16px}
 .profile-switch.inactive{border:2px solid var(--nh-side-accent)}
 @media(width>850px){.shell:not(.menu-compact) .sidebar-head{flex-wrap:wrap}
 .shell:not(.menu-compact) .profile-switch{flex:0 0 100%;margin-top:12px}}
 .menu-compact .profile-switch{flex:none;width:44px;height:44px;justify-content:center;padding:0;border:0;background:transparent}
 .menu-compact .profile-switch :is(.identity,svg.arrow){display:none}
 @media(max-width:850px){
  .profile-switch{margin-inline-start:auto;max-width:210px;padding:4px 8px;flex-shrink:1}
  .sidebar-head .ha-sidebar-button{flex:none}
  .shell:not(.menu-compact) .sidebar-head .brand{min-width:0;flex-shrink:1}
 }
 @media(max-width:560px){
  .profile-switch{padding:0;flex:none;width:44px;height:44px;justify-content:center;background:transparent;border:0}
  .profile-switch :is(.identity,svg.arrow){display:none}
  .shell:not(.menu-compact) .sidebar-head.with-ha .wordmark{font-size:16px}
 }
 .avatar-edit{position:relative;display:inline-grid;place-items:center;padding:3px;border-radius:50%;background:none;border:1px solid var(--nh-card-line)}
 .avatar-edit .edit-mark{position:absolute;inset-inline-end:-3px;bottom:-2px;display:grid;place-items:center;background:var(--nh-card);color:var(--nh-card-primary-ink);width:20px;height:20px;border:1px solid var(--nh-card-line);border-radius:50%}
 .family-create{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-block:.6rem 1rem}
 .family-create [data-family-add]{flex:1 1 270px;margin:0}
 .family-create [data-family-add] label{flex:1 1 155px}
 .family-create [data-family-name]{box-sizing:border-box;width:100%;min-width:0}
 .family-create [data-new-avatar]{display:flex;align-items:center;gap:9px;min-height:48px;max-width:100%;padding:6px 12px;border:1px solid var(--nh-card-line);border-radius:14px;color:var(--nh-card-primary-ink);background:var(--nh-card);font:inherit;cursor:pointer}
 .family-create [data-new-avatar]:hover,.family-create [data-new-avatar]:focus-visible{border-color:currentColor}
 .avatar-edit:hover{border-color:var(--nh-card-primary-ink)}
 .family-settings .family-members li{align-items:center;justify-content:flex-start}
 .family-settings .family-edit{margin-inline-start:auto}
 .family-settings .family-members li{flex-wrap:wrap}
 .family-settings .profile-origin{font-size:.77rem;line-height:1.4;border-radius:1rem;padding:.2rem .65rem;background:var(--nh-card-soft);color:var(--nh-card-primary-ink);overflow-wrap:anywhere}
 .family-settings .account-sync{font-size:.9rem;line-height:1.5;overflow-wrap:anywhere}
 .family-settings .account-sync p{margin-block:.45rem}
 .profile-manage{width:100%;margin-inline-start:54px;min-width:0}
 .profile-manage summary{font-size:13px;font-weight:600;cursor:pointer}
 .profile-manage select{min-width:0;width:100%}
 .profile-manage [hidden]{display:none}
 @media(max-width:600px){.profile-manage{margin-inline-start:0}}
 .profile-dialog form label{display:grid;gap:6px;margin-block:10px}
 [data-verse-alarm] [hidden]{display:none}
 [data-verse-alarm] .day-tag{display:inline-flex;align-items:center;gap:4px;padding:8px 10px;border:1px solid var(--nh-card-line);border-radius:11px}
 [data-verse-alarm] .day-tag:has(:checked){background:var(--nh-card-soft);border-color:var(--nh-card-primary-ink)}
 [data-verse-alarm] [role=alert]:empty{display:none}
 [data-verse-alarm] fieldset{min-width:0;border:1px solid var(--nh-card-line);border-radius:12px;padding:8px 12px 12px}
 [data-verse-alarm] .field,[data-verse-alarm] legend{font-size:13px;font-weight:600}
 [data-verse-alarm]{gap:14px}
 [data-verse-alarm] .wake-time{border-radius:18px;background:var(--nh-card-soft);padding:12px;display:grid;gap:12px}
 .wake-time-grid{display:grid;grid-template-columns:55px minmax(0,1fr) 55px;gap:7px;align-items:center;width:min(100%,410px);margin:auto}
 .wake-time .wake-steps{display:grid;gap:6px}
 .wake-time button.btn{min-height:44px;padding:6px 3px;touch-action:manipulation;font-variant-numeric:tabular-nums}
 .wake-time button.btn:active{background:var(--nh-primary);color:var(--nh-on-primary)}
 .wake-time input[type=time]{width:100%;min-width:0;box-sizing:border-box;font-size:clamp(22px,5vw,39px);line-height:1.4;font-weight:650;font-variant-numeric:tabular-nums;text-align:center;padding:6px 0;border:0;background:transparent;color:var(--nh-card-primary-ink)}
 .wake-time input::-webkit-datetime-edit{display:flex;justify-content:center}
 .wake-time input::-webkit-calendar-picker-indicator{display:none}
 .wake-shortcuts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;width:min(100%,410px);margin:auto}
 .wake-time output{display:block;text-align:center;font-size:14px;font-weight:600;font-variant-numeric:tabular-nums}
 @media(max-width:480px){.wake-time-grid{grid-template-columns:48px minmax(0,1fr) 48px;gap:3px}.wake-shortcuts{grid-template-columns:repeat(2,minmax(0,1fr))}}
 .wake-curve{display:flex;align-items:center;gap:14px;margin:12px 0;font-size:14px;font-variant-numeric:tabular-nums}
 .wake-curve svg{width:88px;height:32px;color:var(--nh-card-primary-ink)}
 [data-verse-alarm] .grid{grid-template-columns:repeat(auto-fit,minmax(min(150px,100%),1fr))}
 .verse-wake h3{margin:16px 0 4px}
 .profile-dialog{width:min(490px,94vw);padding:20px;max-height:88dvh;overflow:auto;overscroll-behavior:contain;border:1px solid var(--nh-card-line);border-radius:20px;color:var(--nh-card-text);background:var(--nh-card);box-shadow:0 30px 90px #0004}
 .profile-dialog::backdrop{background:var(--nh-scrim,#061f1ddd);opacity:.65}
 .profile-dialog header,.profile-dialog footer{display:flex;align-items:center;justify-content:space-between;gap:12px}
 .profile-dialog header{margin-bottom:10px}
 .profile-dialog h2{margin:0;font:650 21px/1.3 system-ui}
 .profile-dialog p{font-size:14px;line-height:1.55;color:var(--nh-card-muted)}
 .profile-dialog .recovery-url{display:block;overflow-wrap:anywhere;padding:12px;background:var(--nh-card-soft);border-radius:10px;user-select:all}
 .profile-dialog.recovery footer{flex-wrap:wrap}
 .profile-dialog.competition-reset footer{flex-wrap:wrap;gap:8px}
 .profile-dialog.competition-reset button{min-height:44px;white-space:normal;overflow-wrap:anywhere}
 .profile-dialog.competition-reset [data-confirm]{background:#972f29;color:white;border:1px solid #972f29}
 .btn[data-action=family_competition_reset]{margin-block-start:12px;min-height:44px;white-space:normal;max-width:100%}
 .profile-dialog.recovery [role=alert]:empty{display:none}
 .profile-dialog .close{color:inherit;background:transparent;border:1px solid var(--nh-card-line);border-radius:50%;font-size:22px;width:40px;height:40px;flex:none}
 .profile-list{display:grid;gap:7px;margin:12px 0}
 .profile-list button,.profile-list label{display:flex;align-items:center;text-align:start;gap:12px;padding:11px 12px;border-radius:13px;border:1px solid var(--nh-card-line);background:transparent;color:inherit;min-height:48px;cursor:pointer;overflow-wrap:anywhere;min-width:0}
 .profile-list bdi{flex:1;font-weight:600;min-width:0}
 .profile-list :is(button:hover,label:hover,[aria-pressed=true],label:has(:checked)){background:var(--nh-card-soft);border-color:var(--nh-card-primary-ink)}
 .profile-list input{width:18px;height:18px;accent-color:var(--nh-card-primary-ink);flex:none}
 .profile-icons{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px;margin-top:12px}
 .profile-icons .nh-person-icon{width:min(54px,12vw);height:auto;aspect-ratio:1}
 @media(min-width:680px){
  .profile-dialog.avatar-picker{width:min(650px,92vw)}
  .profile-icons{grid-template-columns:repeat(8,minmax(0,1fr))}
 }
 @media(max-width:415px){.profile-icons{grid-template-columns:repeat(4,minmax(0,1fr))}}
 .avatar-picker{box-sizing:border-box}
 .avatar-picker header{position:sticky;top:-20px;background:var(--nh-card);padding-block:10px;z-index:1}
 .profile-icons button:focus-visible{outline:2px solid currentColor;outline-offset:1px}
 .profile-icons button{display:grid;place-items:center;padding:5px;border:2px solid transparent;border-radius:50%;background:none;justify-self:center}
 .profile-icons button[aria-pressed=true],.profile-icons button:hover{border-color:var(--nh-card-primary-ink)}
 .profile-icons button:disabled{opacity:.36;cursor:not-allowed}
 .profile-dialog footer{position:sticky;bottom:-20px;background:var(--nh-card);padding:14px 0;border-top:1px solid var(--nh-card-line)}
 .profile-dialog.overview-editor{display:flex;flex-direction:column;box-sizing:border-box;width:min(540px,95vw);padding:0;overflow:hidden}
 .overview-editor header,.overview-editor footer{margin:0;padding:16px 20px;position:static;flex:none}
 .overview-editor header{padding-bottom:0}
 .overview-scroll{overflow:auto;overscroll-behavior:contain;overflow-anchor:none;padding:0 20px 16px}
 .overview-editor p{margin:6px 0 16px}
 .overview-editor h3:not([hidden]){display:flex;align-items:center;gap:8px;font-size:14px;margin:18px 0 9px}
 .overview-editor [data-count]{border-radius:1em;font-size:12px;padding:2px 8px;background:var(--nh-card-soft);color:var(--nh-card-primary-ink)}
 .overview-editor :is(ol,ul){list-style:none;padding:0;margin:0;display:grid;gap:6px}
 .overview-editor li{display:flex;align-items:center;min-width:0;border:1px solid var(--nh-card-line);border-radius:12px;padding:2px 5px}
 .overview-editor label{display:flex;align-items:center;flex:1;min-width:0;gap:10px;font-size:14px;padding:8px 6px;min-height:44px;overflow-wrap:anywhere;cursor:pointer}
 .overview-editor input{margin:0;flex:none;width:18px;height:18px;accent-color:var(--nh-action)}
 .overview-highlights{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
 .overview-editor .overview-highlights label{border:1px solid var(--nh-card-line);border-radius:12px;padding:8px 11px;line-height:1.35}
 .overview-editor .overview-highlights label:has(:checked){background:var(--nh-card-soft);border-color:color-mix(in srgb,var(--nh-action) 60%,var(--nh-card-line))}
 .overview-editor .btn.primary{background:var(--nh-action);color:var(--nh-on-action);border-color:transparent}
 .overview-editor ol li{background:var(--nh-card-soft);font-weight:600}
 .overview-editor ul li{padding-inline-start:10px}
 .overview-editor ul :is([data-grip],[data-step]){display:none}
 .overview-editor [data-grip],.overview-editor [data-step]{display:grid;place-items:center;flex:none;width:40px;height:42px;padding:0;border-radius:9px;border:none;background:transparent;color:inherit}
 .overview-editor [data-grip]{touch-action:none;cursor:grab;color:var(--nh-card-muted);user-select:none;-webkit-touch-callout:none}
 .overview-editor [data-grip]:hover,.overview-editor [data-step]:enabled:hover{background:color-mix(in srgb,currentColor 10%,transparent)}
 .overview-editor [data-step]:disabled{opacity:.27;cursor:default}
 .overview-editor :is(button,input):focus-visible{outline:2px solid var(--nh-card-primary-ink);outline-offset:1px}
 .overview-editor li.dragging{position:relative;z-index:1;box-shadow:0 8px 18px #0003;border-color:var(--nh-card-primary-ink);background:var(--nh-card);pointer-events:none}
 .overview-editor ol.sorting{cursor:grabbing;user-select:none}
 .overview-editor [data-grip] svg{pointer-events:none}
 .overview-editor button{touch-action:manipulation}
 .overview-editor [role=status]{position:absolute;inset-block-start:0;inset-inline-start:0;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
 @media(max-width:460px),(max-height:520px){
  .overview-editor header,.overview-editor footer{padding:10px 12px}
  .overview-editor header{padding-bottom:0}
  .overview-scroll{padding:0 12px 12px}
  .overview-editor label{font-size:13px;gap:7px;padding-inline:3px}
  .overview-editor [data-grip],.overview-editor [data-step]{width:34px}
 }
 .status-wrap{display:inline-grid;position:relative;flex:none;vertical-align:middle}
 .status-badge{display:grid;place-items:center;position:absolute;inset-inline-end:-5px;bottom:-4px;width:21px;height:21px;background:var(--nh-card);color:var(--nh-card-accent-ink);border:1.5px solid currentColor;border-radius:50%;box-shadow:0 1px 5px #0003}
 .status-badge svg,.status-mark svg{width:75%;height:75%;display:block}
 .profile-choice{position:relative;display:grid;align-items:center}
 .profile-list .profile-choice>[data-pick]{width:100%;padding-inline-start:67px;min-height:64px}
 .profile-list .profile-choice>[data-status-read]{position:absolute;inset-inline-start:5px;width:55px;height:54px;padding:4px;justify-content:center;border:none;background:none}
 .status-mark{min-width:36px;width:36px;height:36px;padding:3px;display:inline-grid;place-items:center;border:1px solid var(--nh-card-line);border-radius:50%;color:var(--nh-card-accent-ink);background:var(--nh-card-soft)}
 .status-mark svg,.status-badge svg{pointer-events:none}
 .profile-dialog [data-status-group],.profile-dialog [data-set-status=""],.profile-dialog [data-own-status],.profile-dialog [data-return-picker],.profile-dialog .status-private button:not(.primary),.profile-dialog [data-action=profile_relief],.status-row .btn.small{color:var(--nh-card-text);min-height:42px}
 .status-categories{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
 .status-categories button{flex:auto;min-height:42px}
 .profile-dialog .status-categories button[aria-pressed=true]{color:var(--nh-card-accent-ink);background:var(--nh-card-soft);border-color:currentColor}
 .status-grid[hidden]{display:none}
 .status-wrap .status-drop{inset-inline-start:-5px;inset-inline-end:auto;border-color:var(--nh-card-line)}
 .status-badge .nh-drop,.status-mark .nh-drop,.status-result .nh-drop{color:#e44c5d;pointer-events:none}
 .status-private .status-wrap .nh-person-icon{width:50px;height:50px}
 .status-private [data-share-drop] .nh-drop{width:20px;height:20px;vertical-align:middle;margin-inline-end:7px;color:#e44c5d}
 .status-private header{display:flex;align-items:center;gap:16px;margin-block:8px 18px}
 .profile-dialog [data-share-drop],.profile-dialog [data-auto-status]{min-height:44px;color:var(--nh-card-text)}
 .profile-dialog [data-auto-status][aria-pressed=true],.profile-dialog [data-set-status=""][aria-pressed=true]{color:var(--nh-card-accent-ink);border-color:currentColor}
 .profile-dialog .status-family{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}
 .profile-dialog .status-family button{display:flex;flex-direction:column;align-items:center;color:var(--nh-card-text);gap:10px;padding:12px;max-width:100%;overflow-wrap:anywhere}
 .status-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(126px,100%),1fr));gap:7px;margin:12px 0}
 .status-grid button{display:flex;align-items:center;flex-direction:column;justify-content:center;gap:6px;min-height:75px;border:1px solid var(--nh-card-line);padding:8px 4px;font:inherit;font-size:13px;border-radius:14px;color:var(--nh-card-text);background:var(--nh-card);overflow-wrap:anywhere;line-height:1.2}
 .status-grid svg{width:24px;height:24px;color:var(--nh-card-accent-ink)}
 .status-grid button[aria-pressed=true]{border-color:var(--nh-card-accent-ink);background:var(--nh-card-soft);box-shadow:inset 0 0 0 1px var(--nh-card-accent-ink)}
 @media(hover:hover){.status-grid button:hover{background:var(--nh-card-soft)}}
 .status-result{display:flex;align-items:center;justify-content:center;gap:14px;padding:24px 12px;font-size:18px;text-align:center}
 .status-result svg{width:34px;height:34px;flex-shrink:0;color:var(--nh-card-accent-ink)}
 .status-private{margin-block:12px;background:var(--nh-card-soft);border-radius:12px;padding:14px}
 .status-private summary{font-weight:600;cursor:pointer}
 .status-private p{margin:8px 0;line-height:1.5}
 .status-private button,.family-settings .profile-woman{min-height:40px}
 .profile-woman{display:flex;align-items:center;gap:8px;cursor:pointer}
 .profile-woman input{width:19px;height:19px;accent-color:var(--nh-card-primary-ink)}
 .status-row{display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin-block:8px}
 .status-row [data-action=profile_status]{margin-inline-end:auto}
 .status-faint{color:var(--nh-card-muted);font-size:13px}
 .overview-title{display:flex;align-items:center;gap:12px}
 .overview-title .overview-gear{margin:0;padding:0;color:var(--nh-text)}
 `;

 constructor(panel,translate,escape){
  this.panel=panel;this.t=translate;this.esc=escape;
 }
 get family(){return this.panel.data.household;}
 name(id){
  const name=this.family.members[id]??this.family.managed_profiles?.[id];
  return id==='self'&&name==='Mijn profiel'?this.t(name):name;
 }
 icon(index){
  const [,color,art]=symbols[index]||symbols[0];
  return `<span class="nh-person-icon" aria-hidden="true" style="--avatar-bg:${color}"><svg viewBox="0 0 72 72">${dot('#ffffff10',36,51,34)}${art}${shine(11,17,.61)}${shine(60,12,.5)}${dot('#fff9',53,8,1.3)}</svg></span>`;
 }
 avatar(id){
  return this.icon(this.family.avatars?.[id]??Object.keys(this.family.members).indexOf(id));
 }
 edit(id){
  if(!this.admin&&id!==this.family.active)return this.avatar(id);
  const label=this.esc(this.t('Profielicoon kiezen')+' · '+this.name(id));
  return `<button type="button" class="avatar-edit" data-action="profile_avatar" data-value="${this.esc(id)}" aria-haspopup="dialog" aria-label="${label}" title="${label}">${this.avatar(id)}<span class="edit-mark" aria-hidden="true"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="m4 15 12-12 5 5-12 12-6 1zM13 6l5 5"/></svg></span></button>`;
 }
 nextIcon(){
  const taken=Object.values(this.family.avatars||{});
  return symbols.findIndex((_,n)=>!taken.includes(n));
 }
 newAvatar(){
  return `<button type="button" data-new-avatar data-action="profile_new_avatar" aria-haspopup="dialog"><span data-icon-preview>${this.icon(this.nextIcon())}</span><span>${this.esc(this.t('Profielicoon kiezen'))}</span></button>`;
 }
 addValue(form,name){
  return form.dataset.newIcon===undefined?name:{name,icon:Number(form.dataset.newIcon)};
 }
 statusIcon(code){
  const row=ProfileUI.statuses[code];
  return row?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+row[1]+'"/></svg>':'';
 }
 verseOpened(id){
  const f=this.family;
  if(f?.status_auto&&!f.statuses?.[f.active])this.reading={id,member:f.active,at:Date.now()};
 }
 readingVisible(){
  const p=this.panel,f=this.family;
  if(document.hidden||!document.hasFocus())return false;
  const dialog=p.journey?.dialog;
  if(dialog?.open&&dialog.querySelector('[data-j-text] .jq-verse .arabic')?.textContent?.trim()){
   return !!dialog.getClientRects().length;
  }
  const r=this.reading;
  if(!r||r.member!==f.active||Date.now()-r.at>=90000)return false;
  const card=p.cards.get(r.id),el=card?.shadowRoot?.querySelector('#text');
  if(!el?.isConnected||!el.textContent.trim())return false;
  const rect=el.getBoundingClientRect();
  const top=Math.max(0,rect.top),bottom=Math.min(innerHeight,rect.bottom);
  return bottom>top&&p.shadowRoot.elementFromPoint(rect.left+rect.width/2,(top+bottom)/2)===card;
 }
 activityTick(){
  const p=this.panel,f=this.family;
  if(!f?.status_auto||f.statuses?.[f.active]){
   this.reading=null;this.lastReading=null;
   return;
  }
  const active=this.readingVisible(),now=Date.now();
  if(p.demo){
   const a=f.automatic_statuses??={},r=p.radio;
   const code=active?'quran':this.demoLast?.member===f.active&&now-this.demoLast.at<90000?this.demoLast.code:
    r?.playing&&!r.adhanStation&&r.audio?.readyState>=2&&!r.audio.paused&&!r.audio.ended&&!r.audio.muted&&r.audio.volume>0?'radio':'';
   if(code)a[f.active]=code;else delete a[f.active];
   return;
  }
  const connection=p.listening.connection,old=this.lastReading;
  if(!connection||!p.listening.off||this.reporting||p._hass?.connected===false||now<(this.retryReading||0))return;
  // Renew only an open, visible reading. Inactivity and lost devices expire server-side.
  if(!active&&(!old||old.member!==f.active)||active&&old?.member===f.active&&old.connection===connection&&now-old.at<45000)return;
  this.reporting=true;
  p.request('profile_activity',active?'quran':'').then(()=>{
   if(this.family?.active===f.active)this.lastReading=active?{member:f.active,connection,at:now}:null;
  }).catch(()=>{this.retryReading=Date.now()+5000}).finally(()=>{this.reporting=false});
 }
 statusCode(id){
  const key=this.family.statuses?.[id]||this.family.automatic_statuses?.[id];
  return key&&Object.hasOwn(ProfileUI.statuses,key)?key:'';
 }
 sharedDrop(id){
  return this.family.shared_drops?.includes(id)===true;
 }
 dropIcon(){
  return '<svg class="nh-drop" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1C10 6 4 11 4 15a8 8 0 0 0 16 0c0-4-6-9-8-14Z"/><path d="M8 15q0 3 3 4" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/></svg>';
 }
 statusAvatar(id,privateView=false){
  const code=this.statusCode(id),drop=this.sharedDrop(id)||(privateView&&id===this.family.active);
  return `<span class="status-wrap" data-status-avatar="${this.esc(id)}"${privateView?' data-private-face':''}>${this.avatar(id)}${code?'<span class="status-badge">'+this.statusIcon(code)+'</span>':''}${drop?'<span class="status-badge status-drop">'+this.dropIcon()+'</span>':''}</span>`;
 }
 statusLabel(id){
  const code=this.statusCode(id),labels=[];
  if(code)labels.push(this.t(ProfileUI.statuses[code][0]));
  if(this.sharedDrop(id))labels.push(this.t('Vrijstelling'));
  return labels.join(' · ')||this.t('Geen status');
 }
 statusButton(id){
  const status=this.statusCode(id),drop=this.sharedDrop(id);
  const mark=(icon,text)=>`<button type="button" class="status-mark" data-action="profile_status_read" data-value="${this.esc(id)}" aria-label="${this.esc(this.name(id)+' · '+text)}" title="${this.esc(text)}" aria-haspopup="dialog">${icon}</button>`;
  return (status?mark(this.statusIcon(status),this.t(ProfileUI.statuses[status][0])):'')+
   (drop?mark(this.dropIcon(),this.t('Vrijstelling')):'');
 }
 statusResult(id){
  const code=this.statusCode(id),drop=this.sharedDrop(id);
  const line=(icon,label)=>`<div class="status-result">${icon}<strong>${this.esc(this.t(label))}</strong></div>`;
  return (code?line(this.statusIcon(code),ProfileUI.statuses[code][0]):'')+
   (drop?line(this.dropIcon(),'Vrijstelling'):'')+(!code&&!drop?line('','Geen status'):'');
 }
 syncStatuses(){
  // Patch only the little indicators. Do not interrupt a reader, player or open menu.
  this.privateCheck?.();
  const f=this.family,root=this.panel.shadowRoot;
  if(!f)return;
  const stamp=JSON.stringify([f.active,f.statuses,f.automatic_statuses,f.shared_drops,f.relief_day,f.woman,f.competition]);
  if(this.statusStamp===stamp)return;
  this.statusStamp=stamp;
  for(const face of root.querySelectorAll('[data-status-avatar]')){
   const id=face.dataset.statusAvatar,button=face.closest('[data-status-read]');
   if(button){
    button.title=this.statusLabel(id);
    button.setAttribute('aria-label',this.name(id)+' · '+button.title);
   }
   face.outerHTML=this.statusAvatar(id,face.hasAttribute('data-private-face'));
  }
  for(const summary of root.querySelectorAll('[data-status-rank]')){
   summary.querySelectorAll('.status-mark').forEach(el=>el.remove());
   summary.lastElementChild.insertAdjacentHTML('beforebegin',this.statusButton(summary.dataset.statusRank));
  }
  for(const item of root.querySelectorAll('[data-status-result]'))item.innerHTML=this.statusResult(item.dataset.statusResult);
  for(const b of root.querySelectorAll('[data-my-status]'))b.textContent=this.statusCaption();
 }
 statusCaption(){
  const code=this.statusCode(this.family.active);
  return this.t('Mijn status')+(code?' · '+this.t(ProfileUI.statuses[code][0]):'');
 }
 statusControl(){
  return `<div class="status-row"><button type="button" class="btn small" data-my-status data-action="profile_status" aria-haspopup="dialog">${this.esc(this.statusCaption())}</button>${this.reliefButton()}</div>`;
 }
 reliefButton(){
  const {woman,competition}=this.family;
  if(!woman||!competition)return '';
  return `<button type="button" class="btn small" data-action="profile_relief" aria-haspopup="dialog">${this.esc(this.t('Privé'))}</button>`;
 }
 pinSettings(offer=false){
  const f=this.family,p=this.panel;
  if(!f?.pin_set||f.active==='self'||!Object.hasOwn(f,'private_pin_set')||!!f.pin_offer!==offer)return '';
  if(!f.private_pin_set&&!f.start_pin_ready){
   return `<div class="vstack" data-personal-pin><strong>${this.esc(this.t('Persoonlijke pincode'))}</strong>
    ${this.esc(this.t('Vraag de beheerder om een startcode'))}</div>`;
  }
  const button=p.button(this.t(f.private_pin_set?'Persoonlijke pincode wijzigen':'Persoonlijke pincode instellen'),'personal_pin','',offer?'primary':'small');
  if(!offer)return `<div class="row" data-personal-pin>${button}</div>`;
  return `<section class="card full" data-pin-offer>
   <div class="row">${this.avatar(f.active)}<h3><bdi data-i18n-skip>${this.esc(this.name(f.active))}</bdi> · ${this.esc(this.t('Persoonlijke pincode'))}</h3></div>
   <p>${this.esc(this.t('Vul je startcode in en kies je eigen pincode voor Privé en je tv-tijd.'))}</p>
   <div class="row">${button}${p.button(this.t('Later'),'pin_later','','small')}</div>
  </section>`;
 }
 async deferPin(){
  const p=this.panel,owner=this.family.active;
  try{
   await p.request('private_pin',{op:'later',settings:true});
   if(this.family.active===owner){this.family.pin_offer=false;p.render()}
  }catch(e){p.toast(e?.message||String(e),true)}
 }
 canUseKey(scope){
  // Browser credentials belong to the LAN domain, never to the bundled app origin.
  if(location.hostname==='noorhub.localhost')return false;
  const p=this.panel,f=p.data?.household;
  return !!(!p.demo&&p._hass?.standalone&&!f?.device_shared&&Object.hasOwn(f?.device_passkey||{},scope)&&
   window.isSecureContext&&window.top===window&&window.PublicKeyCredential&&navigator.credentials?.get&&
   window.AuthenticatorAttestationResponse?.prototype.getPublicKey&&window.AuthenticatorAttestationResponse?.prototype.getAuthenticatorData);
 }
 async deviceKey(purpose,pin){
  const p=this.panel,owner=this.family.active,link=p._hass,create=pin!==undefined;
  const scope=purpose==='admin'?'admin':'personal';
  if(!this.canUseKey(scope)||this.keyPending)throw Error();
  const controller=this.keyPending=new AbortController();
  const valid=()=>p.isConnected&&p._hass===link&&this.family.active===owner&&this.canUseKey(scope)&&!controller.signal.aborted;
  const call=body=>link.callWS({type:'noorhub/device_unlock',scope,...body});
  const unpack=s=>Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
  const pack=buf=>btoa(String.fromCharCode(...new Uint8Array(buf))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  try{
   const opts=await call(create?{op:'enrol',pin}:{op:'challenge',purpose});
   if(!valid()||opts.origin!==location.origin||opts.rp!==location.hostname)throw Error();
   const base={challenge:unpack(opts.challenge),timeout:75000},signal=controller.signal;
   const name=String(this.name(owner)||'NoorHub')+' · '+p.menus.t(scope==='admin'?'trustManage':'trustPersonal');
   const key=create?await navigator.credentials.create({signal,publicKey:{...base,rp:{id:opts.rp,name:'NoorHub'},
    user:{id:unpack(opts.handle),name,displayName:name},pubKeyCredParams:[{type:'public-key',alg:-7}],
    authenticatorSelection:{authenticatorAttachment:'platform',residentKey:'preferred',userVerification:'required'},
    attestation:'none'}}):await navigator.credentials.get({signal,publicKey:{...base,rpId:opts.rp,userVerification:'required',
    allowCredentials:[{type:'public-key',id:unpack(opts.id),transports:['internal']}]}});
   if(!valid()||!key||key.type!=='public-key'||document.hidden)throw Error();
   const res=key.response,common={id:pack(key.rawId),client:pack(res.clientDataJSON)};
   if(!create)return {passkey:{...common,auth:pack(res.authenticatorData),signature:pack(res.signature),
    handle:res.userHandle?pack(res.userHandle):null}};
   const publicKey=res.getPublicKey();
   if(!publicKey||res.getPublicKeyAlgorithm()!==-7)throw Error();
   await call({op:'save',response:{...common,auth:pack(res.getAuthenticatorData()),publicKey:pack(publicKey)}});
   if(!valid())throw Error();
   this.family.device_passkey[scope]=true;
   this.family.device_trust[scope]=false;
   return true;
  }finally{if(this.keyPending===controller)this.keyPending=null;}
 }
 setupKey(scope){
  if(!this.canUseKey(scope)||this.keyPending)return;
  this.close();
  const p=this.panel,t=k=>this.esc(p.menus.t(k)),owner=this.family.active;
  const dialog=this.dialog=document.createElement('dialog');
  dialog.className='profile-dialog';dialog.setAttribute('aria-labelledby','key-title');
  dialog.innerHTML=`<form data-enrol-key data-i18n-skip><h2 id="key-title">${t('keySetup')}</h2>
   <strong>${t(scope==='admin'?'trustManage':'trustPersonal')}</strong><p>${t('keyHint')}</p>
   <label class="field">${t(scope==='admin'?'trustAdmin':'trustPin')}<input type="password" inputmode="numeric" name="pin" autocomplete="off" required pattern="[0-9]{4,12}" maxlength="12"></label>
   <p role="alert"></p><footer><button type="button" class="btn">${this.esc(this.t('Annuleren'))}</button>
   <button type="submit" class="btn primary">${t('keySetup')}</button></footer></form>`;
  const form=dialog.querySelector('form');
  form.querySelector('button').onclick=()=>this.close();
  dialog.oncancel=e=>{e.preventDefault();this.close();};
  form.onsubmit=async e=>{
   e.preventDefault();
   if(this.keyPending||this.family.active!==owner)return;
   const pin=form.elements.pin.value;form.reset();
   try{
    await this.deviceKey(scope,pin);
    if(this.dialog!==dialog)return;
    this.close();await p.load(true);p.render();p.toast(p.menus.t('keySaved'));
   }catch{if(this.dialog===dialog)form.querySelector('[role=alert]').textContent=p.menus.t('keyError');}
  };
  p.shadowRoot.append(dialog);dialog.showModal();
 }
 privateDialog(dialog,add,text,settings=false,erase=false){
  const p=this.panel,f=this.family,owner=f.active,day=p.localDay(p.now()),round=f.competition_round||0;
  if(!settings&&(!f.woman||!f.competition))return this.close();
  const demo=p.demo&&!Object.hasOwn(f,'private_pin_set');
  let token='',timer,pending=false;
  const valid=()=>dialog===this.dialog&&this.family?.active===owner&&(settings?
   p.page==='settings'&&this.family.pin_set:
   this.family.woman&&this.family.competition&&(this.family.competition_round||0)===round&&p.localDay(p.now())===day);
  const lock=()=>{if(dialog===this.dialog)this.close()};
  const hidden=()=>{if(document.hidden&&!this.keyPending)lock()};
  const expire=()=>{clearTimeout(timer);timer=setTimeout(lock,120000)};
  this.privateCheck=()=>{if(!valid()||p._hass?.connected===false)lock()};
  document.addEventListener('visibilitychange',hidden);
  window.addEventListener('pagehide',lock);
  this.endPrivate=()=>{
   clearTimeout(timer);
   document.removeEventListener('visibilitychange',hidden);
   window.removeEventListener('pagehide',lock);
   if(token&&this.family?.active===owner)p.request('private_pin',{op:'close',token}).catch(()=>{});
   token='';dialog.querySelector('form')?.reset();this.privateCheck=null;
  };
  const clear=()=>{while(dialog.children.length>1)dialog.lastElementChild.remove()};
  const form=op=>{
   clear();
   const create=op==='setup'||op==='change',approval=op==='start';
   const title=op==='open'&&!settings&&!erase?'Pincode':owner==='self'?'Beheercode':approval?'Startcode':op==='setup'?'Persoonlijke pincode instellen':op==='change'?'Persoonlijke pincode wijzigen':'Persoonlijke pincode';
   add(`<form data-private-pin="${op}">
    <p><bdi>${this.esc(this.name(owner))}</bdi> · ${text(approval?'Vul je startcode in en kies je eigen pincode voor Privé en je tv-tijd.':create?'Gebruik 4 tot 12 cijfers':erase?'Mijn profiel wissen':settings?'Persoonlijke pincode wijzigen':'Privé')}</p>
    ${create?'<p class="status-faint">'+text('Kies een andere pincode dan je startcode en de beheercode. Deze pincode vervangt je oude tv-code.')+'</p>':''}
    <label class="field">${text(owner!=='self'&&settings&&op==='open'?'Huidige pincode':title)}<input type="password" inputmode="numeric" name="pin" autocomplete="off" required pattern="[0-9]{4,12}" maxlength="12"></label>
    ${create?`<label class="field">${text('Herhaal je pincode')}<input type="password" name="repeat" inputmode="numeric" autocomplete="off" required pattern="[0-9]{4,12}" maxlength="12"></label>`:''}
    <p role="alert"></p><footer><button type="button" class="btn" data-cancel>${text('Annuleren')}</button><button type="submit" class="btn primary">${text(create?'Opslaan':erase?'Mijn profiel wissen':approval?'Bevestigen':'Openen')}</button></footer></form>`);
   const el=dialog.querySelector('form'),error=el.querySelector('[role=alert]');
   el.querySelector('[data-cancel]').onclick=lock;
   el.onsubmit=async e=>{
    e.preventDefault();
    if(pending||!valid())return;
    const code=el.elements.pin.value;
    if(create&&code!==el.elements.repeat.value){error.textContent=this.t('De codes verschillen');return;}
    pending=true;el.reset();error.textContent='';
    try{
     const view=await p.request('private_pin',{op,code,token,settings});
     if(!valid()){
      if(view?.token&&this.family?.active===owner)p.request('private_pin',{op:'close',token:view.token}).catch(()=>{});
      return;
     }
     token=view.token;expire();
     if(approval){form('setup');return;}
     if(erase&&op==='open'){
      await p.change('erase_profile',{confirm:true,token});lock();return;
     }
     if(settings&&op==='open'){form('change');return;}
     this.family.private_pin_set=true;this.family.start_pin_ready=false;this.family.pin_offer=false;
     if(settings){
      lock();p.render();p.toast(this.t('Persoonlijke pincode opgeslagen'));
      if(!p.demo)p.load(true);
      return;
     }
     show(view);
    }catch(err){
     if(!valid())return;
     error.textContent=this.t(err?.message||String(err));
    }finally{pending=false}
   };
  };
  const show=view=>{
   clear();
   const n=view.relief_day||0,sharing=demo?this.sharedDrop(owner):view.sharing;
   add(`<div class="status-private">
    <header>${this.statusAvatar(owner,!!n)}<strong>${text(n?'Vrijstelling actief':'Vrijstelling')}${n?' · '+text('Dag')+' '+n+' / 7':''}</strong></header>
    ${n>=6?'<p role="status">'+text(n===6?'Je vrijstelling stopt morgen aan het einde van de dag.':'Je vrijstelling stopt aan het einde van vandaag.')+'</p>':''}
    <p>${text(sharing?'Je gezin ziet de druppel tot je stopt met delen of de vrijstelling eindigt.':'De druppel is alleen hier zichtbaar. Bij elke nieuwe vrijstelling staat delen uit.')}</p>
    ${n?`<button class="btn" type="button" data-share-drop aria-pressed="${sharing}">${this.dropIcon()}${text(sharing?'Delen stoppen':'Druppel delen met gezin')}</button>`:''}
    <p>${text('Maximaal 7 dagen, inclusief de startdag. Een volledige dag telt voor 10 punten. Andere activiteiten tellen apart mee.')}</p>
    <p>${text('Je kunt ook dhikr doen, een dua leren of een les volgen.')}</p>
    <button class="btn primary" type="button" data-relief-confirm>${text(n?'Nu stoppen':'Vrijstelling starten')}</button>
    <button class="btn" type="button" data-cancel>${text('Sluiten')}</button></div>
    ${demo||owner==='self'||f.device_trust?.personal?'':`<button type="button" class="btn small" data-private-change>${text('Persoonlijke pincode wijzigen')}</button>`}`);
   const change=async(action,args)=>{
    if(!valid()||pending||p.busy||p.loading)return;
    pending=true;
    try{
     const ok=await p.change(action,{...args,day,round,...(demo?{}:{token})});
     if(!valid()||!ok||action==='family_relief'&&n){lock();return;}
     const fresh=demo?this.family:await p.request('private_pin',{op:'view',token});
     if(valid())show(fresh);
    }catch{lock()}finally{pending=false}
   };
   dialog.querySelector('[data-cancel]').onclick=lock;
   dialog.querySelector('[data-relief-confirm]').onclick=()=>change('family_relief',{enabled:!n});
   const share=dialog.querySelector('[data-share-drop]');
   if(share)share.onclick=()=>change('family_share_drop',{enabled:!sharing,period_day:n});
   const pin=dialog.querySelector('[data-private-change]');
   if(pin)pin.onclick=()=>{if(!pending)form('change')};
  };
  expire();
  if(demo)show(f);
  else if(f.private_pin_set&&f.device_passkey?.personal&&this.canUseKey('personal')&&!settings&&!erase){
   form('open');
   const btn=document.createElement('button');
   btn.className='btn primary';btn.type='button';btn.textContent=p.menus.t('keyOpen');
   dialog.querySelector('form').prepend(btn);
   btn.onclick=async()=>{
    if(pending||!valid())return;
    pending=true;
    try{
     const code=await this.deviceKey('private');
     if(!valid())return;
     const view=await p.request('private_pin',{op:'open',code});
     if(!valid()){p.request('private_pin',{op:'close',token:view.token}).catch(()=>{});return;}
     token=view.token;expire();show(view);
    }catch{if(valid())dialog.querySelector('[role=alert]').textContent=p.menus.t('keyError');}
    finally{pending=false;}
   };
  }
  else if(f.private_pin_set&&f.device_trust?.personal&&!f.device_shared&&!settings&&!erase){
   p.request('private_pin',{op:'open',code:{device:true}}).then(view=>{
    if(!valid()){if(this.family?.active===owner)p.request('private_pin',{op:'close',token:view.token}).catch(()=>{});return;}
    token=view.token;expire();show(view);
   }).catch(()=>{if(valid())form('open')});
  }
  else if(f.private_pin_set)form('open');
  else if(f.start_pin_ready)form('start');
  else add(`<p>${text('Vraag de beheerder om een startcode')}</p>`);
 }
 statusDialog(dialog,kind,id,add,text){
  const family=this.family,p=this.panel,owner=family.active,day=p.localDay(p.now());
  const valid=()=>!p.loading&&!p.busy&&dialog===this.dialog&&this.family?.active===owner&&day===p.localDay(p.now());
  if(kind==='profile_status_read'){
   if(!Object.hasOwn(family.members,id))return;
   add(`<div data-status-result="${this.esc(id)}">${this.statusResult(id)}</div>`);
   if(!family.linked)add(`<button type="button" class="btn small" data-return-picker>${text('Gezinsprofielen')}</button>`);
   const back=dialog.querySelector('[data-return-picker]');
   if(back)back.onclick=()=>this.show('profile_switch');
   return;
  }
  if(kind==='profile_relief')return this.privateDialog(dialog,add,text);
  const code=family.statuses?.[owner]||'',groups=ProfileUI.statusGroups;
  const chosen=Math.max(0,groups.findIndex(([,keys])=>keys.includes(code)));
  const others=Object.keys(family.members).filter(k=>k!==owner);
  if(family.linked&&others.length){
   add(`<div class="status-family">${others.map(k=>`<button type="button" class="btn" data-status-read="${this.esc(k)}" aria-label="${this.esc(this.name(k)+' · '+this.statusLabel(k))}">${this.statusAvatar(k)}<bdi>${this.esc(this.name(k))}</bdi></button>`).join('')}</div>`);
   for(const b of dialog.querySelectorAll('[data-status-read]'))b.onclick=()=>this.show('profile_status_read',b.dataset.statusRead);
  }
  add(`<p>${text('Automatisch deelt je activiteit met je gezin. Een handmatige keuze gaat voor tot middernacht.')}</p>
   <p class="status-faint">${text('Koran lezen, dhikr, adhkar, Hifz en radio. Kies Geen status om automatisch delen uit te zetten.')}</p>
   <div class="status-row"><button class="btn small" type="button" data-auto-status aria-pressed="${!!family.status_auto&&!code}">${text('Automatisch')}</button><button class="btn small" type="button" data-set-status="" aria-pressed="${!code&&!family.status_auto}">${text('Geen status')}</button>${this.reliefButton()}</div>
   <div class="status-categories">${groups.map(([group],i)=>`<button class="btn small" type="button" data-status-group="${i}" aria-pressed="${chosen===i}">${text(group)}</button>`).join('')}</div>
   ${groups.map(([group,keys],i)=>`<div class="status-grid" role="group" aria-label="${text(group)}" ${i===chosen?'':'hidden'}>${keys.map(key=>`<button type="button" data-set-status="${key}" aria-pressed="${key===code}">${this.statusIcon(key)}${text(ProfileUI.statuses[key][0])}</button>`).join('')}</div>`).join('')}`);
  const buttons=dialog.querySelectorAll('[data-status-group]'),grids=dialog.querySelectorAll('.status-grid');
  buttons.forEach((button,index)=>button.onclick=()=>{
   buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
   grids.forEach((grid,i)=>grid.hidden=i!==index);
  });
  for(const button of dialog.querySelectorAll('[data-set-status],[data-auto-status]'))button.onclick=async()=>{
   if(!valid())return;
   if(await p.change('family_status',{day,id:button.dataset.setStatus??'auto'}))this.close();
  };
  const relief=dialog.querySelector('[data-action=profile_relief]');
  if(relief)relief.onclick=e=>{e.stopPropagation();this.show('profile_relief')};
 }
 trigger(){
  const family=this.family;
  if(!family)return '';
  if(family.linked)return `<button type="button" data-action="profile_status" aria-haspopup="dialog" class="profile-switch" data-i18n-skip>${this.statusAvatar(family.active)}
    <span class="identity"><strong dir="auto">${this.esc(this.name(family.active))}</strong></span></button>`;
  const name=this.esc(this.name(family.active)),caption=this.esc(this.t(family.house_active===false?'Profiel activeren':'Profiel wisselen'));
  return `<button type="button" data-i18n-skip class="profile-switch${family.house_active===false?' inactive':''}" data-action="profile_switch" aria-haspopup="dialog" title="${caption} · ${name}" aria-label="${caption} · ${name}">${this.statusAvatar(family.active)}
   <span class="identity"><strong dir="auto">${name}</strong><small>${caption}</small></span>
   <svg class="arrow" viewBox="0 0 16 20" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 8 8 4l4 4m-8 4 4 4 4-4"/></svg></button>`;
 }
 get admin(){return this.family?.admin===true;}
 get limited(){return !this.admin||this.family?.wake_speaker!=null;}
 get speakers(){
  return this.panel.availableSpeakers().filter(row=>!row.is_group&&row.platform!=='group'&&!row.group?.some(id=>id!==row.id));
 }
 // The authority to enable a shared module is separate from editing
 // the active profile's alarm, prayer preferences or other personal settings.
 canEdit(id){
  return this.admin||![13,23,28].includes(id);
 }
 accountOrigin(id){
  const f=this.family;
  if(!this.admin||this.panel.demo||!f.ha_users)return '';
  const nl=this.panel.locale==='nl';
  const account=id==='self'||f.ha_users[id];
  const label=f.ha_inactive?.includes(id)?(nl?'Home Assistant · inactief':'Home Assistant · inactive')
   :account?'Home Assistant':(nl?'Alleen NoorHub':'NoorHub only');
  return `<span class="profile-origin" data-i18n-skip>${label}</span>`;
 }
 accountNotice(){
  const f=this.family;
  if(!this.admin||this.panel.demo||!f.ha_pending)return '';
  const t=(nl,en)=>this.panel.locale==='nl'?nl:en;
  const intro=f.pin_set
   ?t('Actieve gewone gebruikers van Home Assistant krijgen automatisch een eigen profiel. Gezinsleden die je hier toevoegt, blijven in NoorHub.',
      'Active regular Home Assistant users automatically get their own profile. Family members added here stay in NoorHub.')
   :t('Stel een beheercode in om gewone Home Assistant-gebruikers automatisch hun eigen dashboard te geven.',
      'Set an admin PIN to give regular Home Assistant users their own dashboard automatically.');
  const pending=f.ha_pending.map(name=>'<bdi>'+this.esc(name)+'</bdi>').join(', ');
  const hint=!f.pin_set?t('Gevonden in Home Assistant','Found in Home Assistant')
   :Object.keys(f.members).length>=16?t('Alle 16 profielen zijn in gebruik. Controleer de koppelingen onder Profiel beheren.',
     'All 16 profiles are in use. Check the links under Manage profile.')
   :t('Deze naam komt al voor. Controleer het account bij Profiel beheren → Home Assistant-account en bevestig met Koppelen.',
     'A profile already has this name. Check the account under Manage profile → Home Assistant account and confirm with Link.');
  return `<div class="account-sync" data-i18n-skip><p class="muted">${intro}</p>${pending?`<p class="note"><strong>${pending}</strong> · ${hint}</p>`:''}</div>`;
 }
 accountField(id){
  const f=this.family,h=this.esc,t=s=>h(this.t(s));
  if(!this.admin||this.panel.demo||!f.pin_set||!f.ha_users||id==='self'||f.admins?.includes(id))return '';
  const linked=!!f.ha_users[id];
  return `<div class="vstack" data-login-for="${h(id)}">
    <label class="field">${t('Home Assistant-account')}
      <select disabled data-login-choice data-i18n-skip aria-label="${t('Home Assistant-account')} · ${h(this.name(id))}"><option>${t('Laden…')}</option></select>
    </label>
    <small class="muted" role="status">${f.family_managers?.includes(id)?(this.panel.locale==='nl'?'Gezinsbeheer met eigen beheercode':'Family management with an administrator code'):t('Alleen toegang tot dit profiel, zonder beheerrechten.')}</small>
    <button class="btn small" type="button" data-login-save ${linked?'':'disabled'}>${t(linked?'Ontkoppelen':'Koppelen')}</button>
  </div>`;
 }
 wireLogin(block){
  const p=this.panel,member=block.dataset.loginFor,linked=this.family.ha_users[member];
  const select=block.querySelector('select'),save=block.querySelector('[data-login-save]');
  const status=block.querySelector('[role=status]'),details=block.closest('details.profile-manage');
  let loading=false;
  const load=async()=>{
   if(!details.open||loading||!this.admin)return;
   loading=true;
   try{
    const {accounts}=await p._hass.callWS({type:'noorhub/profile_accounts'});
    if(!block.isConnected||!this.admin)return;
    const label=(id,name)=>Object.entries(accounts).some(([key,other])=>key!==id&&name===other)?name+' · '+id.slice(-6):name;
    if(linked){
     select.replaceChildren(new Option(label(linked,accounts[linked])||this.t('niet beschikbaar'),linked));
    }else{
     const used=new Set(Object.values(this.family.ha_users));
     const choices=Object.entries(accounts).filter(([id])=>!used.has(id));
     select.replaceChildren(new Option(this.t('Niet toegewezen'),''),...choices.map(([id,name])=>
       new Option(label(id,name),id)));
     select.disabled=!choices.length;
     save.disabled=true;
     if(!choices.length)status.textContent=this.t('Geen beschikbare Home Assistant-accounts.');
    }
   }catch{status.textContent=this.t('Geen toegang');}
   finally{loading=false;}
  };
  details.addEventListener('toggle',load);
  select.onchange=()=>{save.disabled=!select.value;};
  save.onclick=async()=>{
   if(p.busy||!this.admin||(!linked&&!select.value))return;
   const label=select.selectedOptions[0]?.textContent;
   if(!window.confirm(this.t(linked?'Ontkoppelen':'Koppelen')+' · '+this.name(member)+'\n'+label))return;
   const ok=await p.change('profile_manage',{member,ha_user:linked?'':select.value});
   if(!ok)return;
   const row=Array.from(p.shadowRoot.querySelectorAll('[data-family-row]')).find(el=>el.dataset.familyRow===member);
   row?.querySelector('details.profile-manage')?.setAttribute('open','');
  };
 }
 managers(){
  const family=this.family,h=this.esc,t=k=>h(this.t(k));
  if(family.family_admin)return `<fieldset class="vstack" data-family-management><legend>${t('Gezinsprofielen')}</legend>
    ${Object.keys(family.managed_profiles).map(id=>`<div data-family-row="${h(id)}"><strong data-i18n-skip>${h(this.name(id))}</strong>${this.manage(id)}</div>`).join('')}</fieldset>`;
  if(!this.admin||!family.pin_set)return '';
  const eligible=Object.keys(family.members).filter(id=>id!=='self'&&!family.ha_users?.[id]);
  const linked=Object.keys(family.members).filter(id=>!!family.ha_users?.[id]);
  const delegates=family.family_managers||[];
  const nl=this.panel.locale==='nl';
  const admins=family.admins||['self'];
  const pin=(name,title)=>`<label class="field">${t(title)}<input type="password" name="${name}" inputmode="numeric" autocomplete="new-password" pattern="[0-9]{4,12}" required maxlength="12"></label>`;
  return `<fieldset class="vstack" data-managers><legend>${t('Beheerders')}</legend>
   ${admins.map(id=>`<div class="row">${this.avatar(id)}<strong data-i18n-skip dir="auto">${h(this.name(id))}</strong>
    ${id==='self'?`<small>${t('Hoofdprofiel')}</small>`:`
    ${family.pin_admins?.includes(id)?'':`<small>${t('Beheercode instellen')}</small>`}
    <button class="btn small" type="button" data-revoke-admin="${h(id)}">${t('Beheer intrekken')}</button>`}</div>`).join('')}
   ${linked.length?`<details data-editor="family-managers"><summary>${nl?'Gezinsbeheer met Home Assistant-account':'Family management with a Home Assistant login'}</summary>
    <p>${nl?'Deze beheerder kan wekspeakers van gewone gezinsprofielen aanpassen. Systeembeheer, opzeggen en beheercodes blijven afgeschermd.':'Manage wake speakers for regular family profiles. System settings, subscription cancellation and administrator codes stay protected.'}</p>
    ${delegates.map(id=>`<div class="row"><bdi data-i18n-skip>${h(this.name(id))}</bdi>
     <button type="button" class="btn small" data-revoke-admin="${h(id)}" data-delegate>${t('Beheer intrekken')}</button></div>`).join('')}
    <form class="vstack" data-delegate-assign>
     <label class="field">${t('Gezinsprofiel')}<select name="member" required><option value="">${t('Kies een profiel')}</option>
     ${linked.map(id=>`<option value="${h(id)}" data-i18n-skip>${h(this.name(id))}</option>`).join('')}</select></label>
     ${pin('pin','Beheercode')}${pin('repeat','Herhaal beheercode')}
     <p role="alert"></p><button class="btn primary" type="submit">${t('Opslaan')}</button>
    </form></details>`:''}
   ${eligible.length?`<details data-editor="managers"><summary>${t('Beheerder aanwijzen of pincode wijzigen')}</summary>
    <form class="vstack" data-admin-assign>
     <label class="field">${t('Gezinsprofiel')}<select name="member" required><option value="">${t('Kies een profiel')}</option>
      ${eligible.map(id=>`<option value="${h(id)}" data-i18n-skip>${h(this.name(id))}${admins.includes(id)?' · '+t('Beheerder'):''}</option>`).join('')}</select></label>
     <small>${t('Deze beheerder kan gezinsinstellingen wijzigen en andere beheerders aanwijzen.')}</small>
     ${this.panel.demo?t('Gebruik in de demo alleen verzonnen codes.'):`
       <small>${t('Gebruik 4 tot 12 cijfers')}</small>
       ${pin('pin','Beheercode')}${pin('repeat','Herhaal beheercode')}`}
     <p role="alert"></p><button class="btn primary" type="submit">${t('Opslaan')}</button>
    </form></details>`:''}
   </fieldset>`;
 }
 startButton(id){
  const state=this.family.pin_states?.[id];
  if(id==='self'||!this.admin||!state)return '';
  if(state==='ready')return `<small data-pin-ready>${this.esc(this.t('Persoonlijke pincode ingesteld'))}</small>`;
  return this.panel.button(this.t(state==='pending'?'Startcode vervangen':'Startcode toewijzen'),'assign_start',id,'small');
 }
 manage(id){
  if(!this.admin&&!this.family.managed_profiles?.[id])return '';
  const family=this.family,assigned=family.wake_speakers?.[id]||'',h=this.esc;
  const name=h(this.name(id));
  const options=this.speakers.map(row=>`<option value="${h(row.id)}" ${row.id===assigned?'selected':''}>${h(row.name)} · ${h(row.id)}</option>`).join('');
  return `<details class="profile-manage"><summary>Profiel beheren</summary>
   <div class="vstack">${this.startButton(id)}<label class="field">Persoonlijke wekspeaker<select aria-label="${h(this.t('Persoonlijke wekspeaker'))} · ${name}" data-wake-for="${h(id)}">
   <option value="">Niet toegewezen</option>${options}</select></label>
   ${assigned&&!this.speakers.some(r=>r.id===assigned)?'<small>'+h(assigned)+' · '+h(this.t('Niet beschikbaar'))+'</small>':''}
   ${this.accountField(id)}
   ${this.admin&&id!==family.active?this.panel.button('Automatiseringen inrichten','profile_edit',id,'small'):''}</div></details>`;
 }
 tools(){
  const family=this.family;
  if(!family)return '';
  if((this.admin||family.family_admin)&&family.pin_set)return this.panel.button('Beheer vergrendelen','profile_lock','','small');
  if(family.can_unlock&&family.house_active!==false)
   return this.panel.button(family.pin_set?'Beheer ontgrendelen':'Beheercode instellen','profile_unlock','','small');
  return '';
 }
 competitionResetButton(){
  if(this.panel.page!=='settings'||!this.panel.managementOpen||!this.panel.data?.household?.competition||!this.admin||!this.panel.enabled(25))return '';
  return `<button type="button" class="btn small danger" data-action="family_competition_reset" aria-haspopup="dialog">${this.esc(this.t('Gezinscompetitie resetten'))}</button>`;
 }
 resetCompetition(){
  if(!this.competitionResetButton()||this.panel.busy)return;
  this.close();
  const p=this.panel,owner=this.family.active,round=this.family.competition_round??0;
  const dialog=this.dialog=document.createElement('dialog'),h=k=>this.esc(this.t(k));
  dialog.className='profile-dialog competition-reset';
  dialog.setAttribute('aria-labelledby','reset-title');
  dialog.setAttribute('aria-describedby','reset-warning reset-keep');
  dialog.innerHTML=`<h2 id="reset-title">${h('Gezinscompetitie resetten')}</h2>
   <p id="reset-warning">${h('Je wist definitief de competitiepunten en activiteiten van alle gezinsleden. Dit geldt voor de dag-, week-, maand- en totaalstand.')}</p>
   <p id="reset-keep">${h('Profielen, persoonlijke voortgang, doelen en de aparte quizstand blijven behouden.')}</p>
   <footer><button type="button" class="btn" data-cancel autofocus>${h('Annuleren')}</button>
    <button type="button" class="btn" data-confirm>${h('Punten wissen')}</button></footer>`;
  dialog.oncancel=e=>{e.preventDefault();this.close();};
  dialog.querySelector('[data-cancel]').onclick=()=>this.close();
  dialog.querySelector('[data-confirm]').onclick=async()=>{
   if(p.busy||this.dialog!==dialog)return;
   this.close();
   if(!this.competitionResetButton()||owner!==this.family.active)return p.toast('Alleen een beheerder kan dit aanpassen',true);
   if(round!==(this.family.competition_round??0))return p.toast('De gezinscompetitie is opnieuw gestart. Vernieuw het scherm.',true);
   p.cancelRead?.();
   if(await p.change('family_competition_reset',{confirm:true,round}))p.toast('De gezinscompetitie is opnieuw gestart. Iedereen staat op nul.');
  };
  p.shadowRoot.append(dialog);dialog.showModal();
 }
 recoveryButton(){
  const state=this.family?.pin_recovery;
  if(this.panel.demo||!state||this.family.active!=='self')return '';
  return this.panel.button(this.t(state==='ready'?'Nieuwe beheercode instellen':'Beheercode vergeten?'),'profile_recovery','','small');
 }
 recovery(){
  const p=this.panel,state=this.family?.pin_recovery;
  if(!this.recoveryButton())return;
  this.close();
  const dialog=this.dialog=document.createElement('dialog'),h=k=>this.esc(this.t(k));
  const ready=state==='ready',waiting=state==='waiting';
  const url=location.origin+location.pathname;
  dialog.className='profile-dialog recovery';
  dialog.setAttribute('aria-labelledby','recovery-title');
  dialog.innerHTML=`<header><h2 id="recovery-title">${h(ready?'Nieuwe beheercode instellen':'Beheercode vergeten?')}</h2>
    <button type="button" class="close" aria-label="${h('Sluiten')}">×</button></header>
   <form autocomplete="off">
    ${ready?`<p>${h('Gebruik 4 tot 12 cijfers')} · ${h('Na het opslaan wordt het beheer op alle apparaten vergrendeld.')}</p>
      <label class="field">${h('Nieuwe beheercode')}<input type="password" name="pin" inputmode="numeric" pattern="[0-9]{4,12}" maxlength="12" required autocomplete="new-password"></label>
      <label class="field">${h('Herhaal beheercode')}<input type="password" name="repeat" inputmode="numeric" pattern="[0-9]{4,12}" maxlength="12" required autocomplete="new-password"></label>`
     :waiting?`<p>${h('Open dit adres in een nieuw privévenster en meld je binnen 10 minuten aan met de gebruikersnaam en het wachtwoord van de Home Assistant-eigenaar.')}</p>
      <code class="recovery-url" dir="ltr">${this.esc(url)}</code>
      <p>${h('Kies in dat venster het hoofdprofiel en ga naar Instellingen → Beheer → Nieuwe beheercode instellen.')}</p>`
     :`<p>${h('Alleen de eigenaar van Home Assistant kan na een nieuwe aanmelding de beheercode vervangen. De huidige code blijft geldig totdat je de nieuwe opslaat.')}</p>`}
    <p role="alert"></p>
    <footer><button type="button" class="btn" data-cancel>${h(state==='start'?'Annuleren':'Herstel annuleren')}</button>
     <button type="submit" class="btn primary">${h(ready?'Opslaan':waiting?'Sluiten':'Herstel starten')}</button></footer>
   </form>`;
  const close=()=>this.close(),form=dialog.querySelector('form');
  const send=async value=>{
   if(p.busy||this.dialog!==dialog)return;
   if(this.family.pin_recovery!==state){close();p.toast('Herstel niet beschikbaar. Start opnieuw via Beheercode vergeten.',true);return;}
   const ok=await p.change('profile_recovery',value);
   if(this.dialog!==dialog)return;
   if(!ok){dialog.querySelector('[role=alert]').textContent=p.shadowRoot.querySelector('#toast').textContent;return;}
   close();
   if(value.op==='begin')this.recovery();
   if(value.op==='replace')p.toast('Beheercode gewijzigd. Ontgrendel het beheer met je nieuwe code.');
  };
  dialog.querySelector('.close').onclick=close;
  dialog.oncancel=event=>{event.preventDefault();close();};
  dialog.querySelector('[data-cancel]').onclick=()=>state==='start'?close():send({op:'cancel'});
  form.onsubmit=event=>{
   event.preventDefault();
   if(waiting){close();return;}
   if(!ready){send({op:'begin'});return;}
   const {pin,repeat}=form.elements;
   if(pin.value!==repeat.value){
    dialog.querySelector('[role=alert]').textContent=this.t('De codes verschillen');
    repeat.value='';repeat.focus();return;
   }
   const code=pin.value;
   form.reset();
   send({op:'replace',code});
  };
  p.shadowRoot.append(dialog);dialog.showModal();
  form.elements.pin?.focus();
 }
 unlock(target=null,forceCode=false){
  const p=this.panel,family=this.family;
  if(p.demo)return p.change('profile_unlock',null);
  if(target===null&&family.pin_set&&family.device_passkey?.admin&&this.canUseKey('admin')&&!forceCode){
   if(p.busy||this.keyPending)return;
   const page=p.page;
   const retry=()=>{if(this.family?.active===family.active&&p.page===page&&!document.hidden)this.unlock(null,true);};
   return this.deviceKey('admin').then(code=>{
    if(p.page!==page)return;
    return p.change('profile_unlock',code).then(ok=>{if(!ok)retry();return ok;});
   }).catch(retry);
  }
  if(target===null&&family.pin_set&&family.device_trust?.admin&&!family.device_shared&&!forceCode){
   if(p.busy)return;
   return p.change('profile_unlock',{device:true}).then(ok=>{
    if(!ok&&this.family?.active===family.active)this.unlock(null,true);
    return ok;
   });
  }
  const assign=target!==null,required=!!family.initial_pin_required,create=assign||!family.pin_set;
  if(assign&&(target==='self'||!this.admin||!['pending','missing'].includes(family.pin_states?.[target])))return;
  if(required&&this.dialog?.hasAttribute('data-initial-pin'))return;
  this.close();
  const dialog=this.dialog=document.createElement('dialog'),h=k=>this.esc(this.t(k));
  dialog.className='profile-dialog';
  if(required)dialog.setAttribute('data-initial-pin','');
  dialog.setAttribute('aria-labelledby','pin-title');
  const title=assign?(family.pin_states[target]==='pending'?'Startcode vervangen':'Startcode toewijzen'):create?'Beheercode instellen':'Beheer ontgrendelen';
  const field=(name,label)=>`<label class="field">${h(label)}<input type="password" inputmode="numeric" name="${name}" autocomplete="off" required pattern="[0-9]{4,12}" maxlength="12"></label>`;
  dialog.innerHTML=`<form><h2 id="pin-title">${h(title)}</h2>
   ${required?`<p><bdi>${this.esc(this.name('self'))}</bdi> · ${h('Je bent de eerste beheerder van NoorHub. Stel een beheercode in om verder te gaan.')}</p>`:''}
   ${assign?`<p><bdi>${this.esc(this.name(target))}</bdi> · ${h('Geef de startcode alleen aan dit gezinslid. Na het kiezen van een eigen pincode vervalt de startcode.')}</p>`:''}
   <p>${h('Gebruik 4 tot 12 cijfers')}${assign?'':' · '+h('Beheer vergrendelt na 10 minuten zonder activiteit of bij een profielwissel.')}</p>
   ${field('pin',assign?'Startcode':'Beheercode')}
   ${!create&&this.canUseKey('admin')&&!family.device_passkey.admin?`<label class="row" data-i18n-skip><input type="checkbox" name="key">${this.esc(p.menus.t('keySetup'))}</label>`:''}
   ${create?field('repeat',assign?'Herhaal startcode':'Herhaal beheercode'):''}
   <p role="alert"></p><footer>${required?'':`<button type="button" class="btn">${h('Annuleren')}</button>`}<button type="submit" class="btn primary">${h(create?'Opslaan':'Beheer ontgrendelen')}</button></footer></form>
   ${create?'':this.recoveryButton()}`;
  if(!required)dialog.querySelector('footer button').onclick=()=>this.close();
  dialog.oncancel=event=>{event.preventDefault();if(!required)this.close();};
  dialog.querySelector('form').onsubmit=async e=>{
   e.preventDefault();if(p.busy)return;
   const f=e.target.elements,code=f.pin.value;
   if(create&&code!==f.repeat.value){dialog.querySelector('[role=alert]').textContent=this.t('De codes verschillen');return;}
   const enrol=f.key?.checked;
   e.target.reset();
   if(enrol){
    try{await this.deviceKey('admin',code);}
    catch{if(this.dialog===dialog)dialog.querySelector('[role=alert]').textContent=p.menus.t('keyError');return;}
    if(this.dialog!==dialog)return;
   }
   const ok=assign?await p.change('profile_manage',{member:target,start_pin:code}):await p.change('profile_unlock',code);
   if(this.dialog!==dialog)return;
   if(ok){
    this.close();
    if(assign)p.toast(this.t('Startcode opgeslagen'));
   }else dialog.querySelector('[role=alert]').textContent=p.shadowRoot.querySelector('#toast').textContent;
  };
  p.shadowRoot.append(dialog);dialog.showModal();
 }
 wakeLabel(){
  const id=this.family?.wake_speaker,row=this.speakers.find(s=>s.id===id);
  return row?`<p class="note"><strong>${this.esc(this.t('Persoonlijke wekspeaker'))}</strong> · <bdi>${this.esc(row.name)}</bdi></p>`:
   `<p class="note">${this.esc(this.t(id?'De toegewezen speaker is niet beschikbaar.':'Laat een beheerder eerst een persoonlijke speaker toewijzen'))}</p>`;
 }
 wakeControls(kind){
  const row=this.speakers.find(s=>s.id===this.family?.wake_speaker);
  return this.wakeLabel()+(row?`<span data-speaker-route="${kind}" data-personal-speaker>${this.panel.button('Testgeluid afspelen','module_speaker_test',row.id,'small')}</span>`:'');
 }
 verseAlarm(){
  return this.family?.preferences?.verse_alarm||{time:'06:30',days:[0,1,2,3,4,5,6],verse:'1:1',end_verse:7,
   reciter:'Alafasy_128kbps',volume:15,peak:40,ramp:45,seconds:90,rise:false,enabled:false};
 }
 verseCard(edit,chapters,sounds,kind='verse_alarm',dates=''){
  const p=this.panel,d=p.data,t=key=>this.esc(p.menus.t(key==='Wekgeluid'?'wake':key));
  const special=kind!=='verse_alarm',fast=kind==='fast_alarm',night=kind==='tahajjud',ramadan=kind==='suhoor';
  const config=fast?{fast_alarm_url:'alarm:03',fast_alarm_minutes:45,fast_alarm_volume:25,...this.family?.preferences?.alarm}:d.settings;
  const program=config[kind+'_program']||{};
  const nightPlan=night&&config.tahajjud_plan?.days?config.tahajjud_plan:null;
  const key=night?'tahajjud_offset':kind+'_minutes',offset=config[key]??0;
  const base={time:night?'04:00':special?'05:00':'06:30',days:[0,1,2,3,4,5,6],verse:'1:1',reciter:'Alafasy_128kbps',volume:15,peak:40,ramp:45,seconds:90,rise:false,enabled:false};
  const url=config[kind+'_url']||'alarm:01';
  const isVerse=/^https:\/\/everyayah\.com\/data\/[^/]+\/\d{6}\.mp3$/.test(url)&&program.verse;
  const row=special?{...base,...program,volume:config[kind+'_volume']||base.volume,
   enabled:fast?!!config.fast_alarm_dates?.some(day=>day>=p.localDay(p.now()))&&program.enabled!==false:!!config[kind+'_enabled'],
   sound:isVerse?'':url.startsWith('media-source://media_source/local/noorhub-voice/')?'own':url}:this.verseAlarm();
  const relative=special&&program.relative!==false;
  const offsetText=night?'Minuten na start laatste derde':'Minuten vóór Fajr';
  const schedule=nightPlan?t('Weekritme'):relative?offset+' min '+p.menus.t(night?'na start laatste derde':'vóór Fajr'):row.time;
  const destination=special&&!night&&!this.limited?'':special&&edit?this.wakeControls(kind):this.wakeLabel();
  const missing=night&&!this.speakers.some(r=>r.id===this.family?.wake_speaker);
  if(missing)row.enabled=false;
  const [chapter,verse]=row.verse.split(':').map(Number);
  const sound=row.sound||'',mode=!sound?'verse':sound==='own'?'own':sound.startsWith('alarm:')?'tone':'url';
  const soundTitle=mode==='tone'?sounds.find(x=>'alarm:'+x.number===sound)?.title:mode==='own'?'Eigen wekgeluid':'Audio-URL';
  const days=Array.from({length:7},(_,i)=>new Intl.DateTimeFormat(p.locale,{weekday:'short',timeZone:'UTC'}).format(Date.UTC(2024,0,1+i)));
  const stop=!special&&d.verse_ringing?p.button('Stop','verse_alarm_stop','','primary'):'';
  const last=row.end_verse??verse;
  const range=last>verse?t('Vers')+' '+verse+' '+t('t/m')+' '+last:row.verse;
  const actions=edit||special?'':stop+`<button type="button" class="btn wake-open" role="switch" aria-label="${t('Koranwekker')}" aria-checked="${row.enabled}" data-verse-toggle>
   ${t('Koranwekker')} · ${t(row.enabled?'Aan':'Uit')}<span aria-hidden="true"></span></button>`;
  const summary=!edit?`<div class="verse-wake"><div class="row split"><div class="big wake-at${relative?' wake-relative':''}">${this.esc(schedule)}</div>${special?`<span class="pill">${t(row.enabled?'Ingeschakeld':'Uit')}</span>`:''}</div>
   <div class="muted">${ramadan?t('Elke dag van Ramadan'):(nightPlan?.days||row.days).map(i=>days[i]).join(' · ')}</div>
   ${nightPlan?`<p>${t('Werkdagen')} · ${this.esc(nightPlan.weekday)} · ${t('Weekend')} · ${this.esc(nightPlan.weekend)}</p>
    <details><summary>${t('Weekritme verwijderen')}</summary><p>${t('Hiermee gaat ook de wekker uit.')}</p>${p.button('Weekritme verwijderen','night_reset','','small')}</details>`:''}
   ${mode==='verse'?`<h3>${chapters[chapter-1]} · ${range}</h3><span>${this.esc(d.verse_reciters?.[row.reciter])}</span>`:`<h3>${t(soundTitle)}</h3>`}
   ${special?`<div class="wake-curve"><svg viewBox="0 0 90 32" aria-hidden="true">${Array.from({length:15},(_,i)=>{const level=row.rise?row.volume+(row.peak-row.volume)*Math.min(1,i/14*row.seconds/row.ramp):row.volume;const height=4+level*.28;return `<rect x="${i*6}" y="${32-height}" rx="2" width="4" height="${height}" fill="currentColor" opacity="${.52+i*.033}"/>`;}).join('')}</svg>
   <span>${row.seconds} s · ${row.volume}% ${row.rise?'↗ '+row.peak+'% · '+row.ramp+' s':''}</span></div>`:''}
   ${actions}</div>`:'';
  if(!edit)return summary;
  const option=(value,label,current)=>`<option value="${this.esc(value)}" ${value===current?'selected':''}>${this.esc(label)}</option>`;
  const number=(name,label,min,max)=>`<label class="field">${t(label)}<input type="number" name="${name}" min="${min}" max="${max}" step="1" value="${row[name]}" required></label>`;
  const step=(minutes,label)=>`<button class="btn" type="button" data-time-step="${minutes}" aria-label="${minutes>0?'+':'−'} ${Math.abs(minutes)} min">${label}</button>`;
  const window=night&&d.tahajjud_window;
  const firstDay=fast&&(config.fast_alarm_dates||[]).filter(day=>day>=p.localDay(p.now())&&!this.family?.preferences?.paused_alarm_dates?.includes(day)&&row.days.includes((new Date(day+'T12:00Z').getUTCDay()+6)%7)).sort()[0];
  const next=window?.wake||(fast&&firstDay&&d.fast_wake&&p.localDay(d.fast_wake)===firstDay?d.fast_wake:null);
  const moment=next?p.time(next):schedule;
  const dateLabel=fast?firstDay||p.menus.t('noDate'):next?p.date(new Date(next)):ramadan?this.t('Elke dag van Ramadan'):'';
  const nightRange=window?`<dl class="wake-window" data-night-window>${[
    [p.menus.t('lastThird'),window.start],['Fajr',window.fajr],['Wekmoment',window.wake]
   ].map(([label,at])=>`<div><dt>${t(label)}</dt><dd>${this.esc(p.time(at))}</dd></div>`).join('')}</dl>`:night?p.nightPreview(true):'';
  const header=`${night?`<div class="tj wake-cover" dir="${['ar','ur'].includes(p.locale)?'rtl':'ltr'}">`:''}<div class="wake-head${night?' tj-room':''}"><div><strong data-wake-at>${this.esc(moment)}</strong>
   <small>${this.esc(dateLabel)}</small><small data-wake-caption></small></div>
   <label><input type="checkbox" name="enabled" ${missing?'disabled':''} ${row.enabled?'checked':''}> ${t('Ingeschakeld')}</label>${night?p.nightPlanner.alarmArt()+'</div>':''}</div>`;
  const timing=`${nightPlan?`<p>${t('Werkdagen')} · ${this.esc(nightPlan.weekday)} · ${t('Weekend')} · ${this.esc(nightPlan.weekend)}</p>
    <details><summary>${t('Weekritme verwijderen')}</summary><p>${t('Hiermee gaat ook de wekker uit.')}</p>${p.button('Weekritme verwijderen','night_reset','','small')}</details>`:''}

   ${nightPlan?'<div hidden>':''}
   ${special?`<label class="field">${t('Wekmoment')}<select name="timing">${option('relative',this.t(offsetText),relative?'relative':'fixed')}${option('fixed',p.menus.t('Vaste tijd'),relative?'relative':'fixed')}</select></label>
   <small>${t(night?'Alleen in het laatste derde van de nacht, vóór Fajr.':fast?'Alleen op gekozen vastendagen vóór Fajr, buiten Ramadan.':'Alleen tijdens Ramadan, vóór Fajr.')}</small>`:''}
   <fieldset class="wake-time"><legend>${t('Tijdstip')}</legend>
   ${special?`<div data-offset-picker class="wake-time-grid" dir="ltr" ${relative?'':'hidden'}>
   <div class="wake-steps">${step(-1,'−1')}</div>
   <label class="field">${t(offsetText)}<input type="number" id="f-${key}" name="offset" value="${offset}" min="${night?0:1}" ${night?'':'max="180"'} required></label>
   <div class="wake-steps">${step(1,'+1')}</div></div>`:''}
   <div data-fixed-picker dir="ltr" ${relative?'hidden':''}>
    <noorhub-time><input type="time" aria-label="${t('Tijdstip')}" required name="time" step="60" value="${row.time}"></noorhub-time>
   </div>
   ${special?`<div class="wake-shortcuts" dir="ltr">${[-15,-5,5,15].map(n=>step(n,(n>0?'+':'−')+Math.abs(n)+' min')).join('')}</div>`:''}
   <output aria-live="polite" dir="ltr"></output></fieldset>
   ${nightPlan?'</div>':''}

   ${ramadan||nightPlan?'':`<fieldset><legend>${t('Weekdagen')}</legend><div class="row">${days.map((day,i)=>`<label class="day-tag"><input type="checkbox" name="day" value="${i}" ${row.days.includes(i)?'checked':''}> ${day}</label>`).join('')}</div></fieldset>`}
   `;
  const source=`
   <label class="field">${t('Audiobron')}<select name="source">${[['verse','Koranvers'],['tone','Wekgeluiden'],['url','Audio-URL'],['own','Eigen wekgeluid']].map(([key,title])=>option(key,p.menus.t(title),mode)).join('')}</select></label>
   <div data-wake-mode="tone"><label class="field">${t('Wekgeluid')}<select name="tone">${sounds.map(x=>option('alarm:'+x.number,x.title,sound)).join('')}</select></label></div>
   <div data-wake-mode="url"><label class="field">${t('Eigen audio-URL')}<input type="url" name="audioUrl" maxlength="2048" placeholder="https://…/audio.mp3" value="${mode==='url'?this.esc(sound):''}"></label></div>
   <div data-wake-mode="own"><noorhub-suhoor-voice data-kind="${kind}"></noorhub-suhoor-voice><small>${t('Sla de opname op en kies daarna Opslaan voor de wekker.')}</small></div>
   <div data-wake-mode="verse" class="grid"><label class="field">${t('Soera')}<select name="chapter">${chapters.map((n,i)=>option(i+1,(i+1)+'. '+n,chapter)).join('')}</select></label>
    ${special?'':'<div class="verse-range">'}<label class="field">${t(special?'Vers':'Eerste vers')}<input name="verse" type="number" required min="1" max="${d.verse_counts[chapter-1]}" value="${verse}"></label>
    ${special?'':`<span>${t('t/m')}</span><label class="field">${t('Laatste vers')}<input name="endVerse" type="number" min="${verse}" max="${d.verse_counts[chapter-1]}" required value="${last}"></label></div>`}</div>
   <label data-wake-mode="verse" class="field">${t('Reciteur')}<select name="reciter">${Object.entries(d.verse_reciters).map(([id,name])=>option(id,name,row.reciter)).join('')}</select></label>

   <div data-preview-controls>
    ${this.panel.audioPlayer.strip('<button type="button" data-wake-listen data-transport="play"></button>',
      `<progress value="0" max="1" aria-label="${t('Wekgeluid')}"></progress>`)}
    <span role="status" data-demo-alarm-status></span>
   </div>
   <small data-wake-mode="verse">${t(special?'Het vers wordt herhaald tot de speelduur voorbij is.':'Het versbereik wordt op volgorde herhaald tot de speelduur voorbij is.')}</small>`;
  const volume=`   <div class="grid">${number('seconds','Speelduur (seconden)',5,3600)}${number('volume','Beginvolume (%)',1,100)}</div>
   <label><input type="checkbox" name="rise" ${row.rise?'checked':''}> ${t('Volume geleidelijk verhogen')}</label>
   <div class="grid" data-rise ${row.rise?'':'hidden'}>${number('peak','Eindvolume (%)',1,100)}${number('ramp','Opbouwtijd (seconden)',1,3600)}</div>
   `;
  const targets=destination?'':p.speakerIds(kind).map(id=>this.speakers.find(s=>s.id===id)?.name||id).join(', ');
  const device=destination||`<p class="note"><strong>${t('Speakers')}</strong> · ${this.esc(targets||this.t('Kies eerst speakers.'))}</p>`;
  return `${stop}<form class="vstack" data-verse-alarm data-wake-kind="${kind}" ${nightPlan?'data-week-plan':''}>
   ${header}${nightRange}
   ${dates?p.menus.fold(kind+'-dates','dates',dateLabel,dates,'sun'):''}
   ${p.menus.fold(kind+'-time',nightPlan?'Weekritme':ramadan?'suhoor':fast?'preFajr':'timeDays',schedule,timing,'moon')}
   ${p.menus.fold(kind+'-source',special?'wake':'reading','',source,'music')}
   ${p.menus.fold(kind+'-volume','audio','',device+volume,'sound')}
   <p role="alert"></p><button class="btn primary" type="submit">${t('Opslaan')}</button></form>`;

 }
 wire(){
  const p=this.panel,root=p.shadowRoot;
  for(const block of root.querySelectorAll('[data-login-for]'))this.wireLogin(block);
  for(const form of root.querySelectorAll('[data-admin-assign],[data-delegate-assign]')){
   form.closest('details').ontoggle=event=>{if(!event.target.open)form.reset();};
   form.onsubmit=async event=>{
    event.preventDefault();
    if(p.busy)return;
    const fields=form.elements,member=fields.member.value,pin=fields.pin?.value;
    if(!p.demo&&pin!==fields.repeat.value){
     form.querySelector('[role=alert]').textContent=this.t('De codes verschillen');return;
    }
    form.reset();
    form.querySelector('[role=alert]').textContent='';
    await p.change('profile_manage',form.hasAttribute('data-delegate-assign')?{member,family_manager:true,pin}:{member,admin:true,pin});
   };
  }
  for(const button of root.querySelectorAll('[data-revoke-admin]')){
   button.onclick=async()=>{
    const member=button.dataset.revokeAdmin;
    if(!p.busy&&window.confirm(this.t('Beheer intrekken')+' · '+this.name(member)+'?'))
     await p.change('profile_manage',button.hasAttribute('data-delegate')?{member,family_manager:false}:{member,admin:false});
   };
  }
  for(const field of root.querySelectorAll('[data-wake-for]')){
   field.onchange=async e=>{
    e.stopPropagation();
    const target=field.dataset.wakeFor;
    if(!await p.change('profile_manage',{member:target,speaker:field.value}))p.render();
    Array.from(root.querySelectorAll('[data-family-row]')).find(row=>row.dataset.familyRow===target)?.querySelector('details.profile-manage')?.setAttribute('open','');
   };
  }
  for(const toggle of root.querySelectorAll('[data-verse-toggle]')){
   toggle.onclick=async()=>{
    if(p.busy)return;
    const row=this.verseAlarm();
    if(!row.enabled&&!this.speakers.some(r=>r.id===this.family?.wake_speaker)){
     p.toast('Laat een beheerder eerst een persoonlijke speaker toewijzen',true);return;
    }
    await p.change('verse_alarm',{...row,enabled:!row.enabled});
    root.querySelector('[data-verse-toggle]')?.focus({preventScroll:true});
   };
  }
  const form=root.querySelector('[data-verse-alarm]');
  if(!form)return;
  const f=form.elements,kind=form.dataset.wakeKind;
  // Date, speaker and week-plan commands are independent of saving this form.
  for(const button of form.querySelectorAll('button[data-action]'))button.type='button';
  const relative=()=>f.timing?.value==='relative';
  const listen=form.querySelector('[data-wake-listen]'),progress=form.querySelector('progress'),status=form.querySelector('[data-demo-alarm-status]');
  const bar=listen.closest('.nh-strip');
  p.audioPlayer.transport(listen,'play',this.t('Beluisteren'));
  const stop=()=>{
   p.stopDemoAlarm();
   listen.dataset.transport='play';p.audioPlayer.transport(listen,'play',this.t('Beluisteren'));progress.value=0;
   p.audioPlayer.meter(bar,null,false);bar.style.setProperty('--at','0%');
  };
  const verseURL=(num=f.verse.value)=> 'https://everyayah.com/data/'+f.reciter.value+'/'+f.chapter.value.padStart(3,'0')+String(num).padStart(3,'0')+'.mp3';
  const validURL=()=>{
   try{const u=new URL(f.audioUrl.value);return u.protocol==='https:'&&!u.username&&!u.password&&!u.hash&&!/\s/.test(f.audioUrl.value);}catch{return false;}
  };
  const showSource=()=>{
   const mode=f.source.value;
   for(const node of form.querySelectorAll('[data-wake-mode]'))node.hidden=node.dataset.wakeMode!==mode;
   f.verse.disabled=mode!=='verse';
   if(f.endVerse)f.endVerse.disabled=mode!=='verse';
   f.audioUrl.disabled=mode!=='url';f.audioUrl.required=mode==='url';
   stop();status.textContent='';
   if(mode==='own')form.querySelector('noorhub-suhoor-voice')?.shadowRoot?.querySelector('details')?.setAttribute('open','');
  };
  listen.onclick=async()=>{
   if(listen.dataset.transport==='stop'){stop();return;}
   const source=f.source.value,tone=f.tone.value;
   if(source==='url'&&!validURL()){status.textContent=this.t('Gebruik een geldige HTTPS-audio-URL');return;}
   if(source==='verse'&&(!f.verse.reportValidity()||f.endVerse&&!f.endVerse.reportValidity()))return;
   let current=Number(f.verse.value);
   p.stopDemoAlarm();
   const player=new Audio();
   p.demoAlarmPlayer=player;
   listen.dataset.transport='stop';p.audioPlayer.transport(listen,'stop',this.t('Stop'));status.textContent='';
   p.audioPlayer.follow(bar,player);
   const failed=()=>{
    if(p.demoAlarmPlayer!==player)return;
    stop();status.textContent=this.t('Dit wekgeluid kan niet worden afgespeeld.');
   };
   try{
    if(source==='own'){
     const res=kind==='suhoor'?await p.request('suhoor_voice_read'):await p.request('alarm_voice',{kind,op:'read'});
     if(p.demoAlarmPlayer!==player)return;
     if(!res.audio){stop();status.textContent=this.t('Sla eerst een eigen wekgeluid op');return;}
     player.src='data:audio/wav;base64,'+res.audio;
    }else if(source==='url')player.src=f.audioUrl.value;
    else if(source!=='verse')player.src=p.demo?window.NOORHUB_DEMO_ALARMS[tone]:'/noorhub-ui-'+p.data.version+'/alarms/'+tone.slice(6)+'.mp3';
    const speaker=kind!=='verse_alarm'&&p.data.catalog.speakers.find(r=>p.speakerIds(kind).includes(r.id));
    const level=speaker?p.speakerLevel(kind,speaker).value:null;
    player.volume=Math.max(0,Math.min(1,(level??Number(f.volume.value))/100));
    player.ontimeupdate=()=>{if(p.demoAlarmPlayer===player&&player.duration)progress.value=player.currentTime/player.duration;};
    player.onended=()=>{
     if(p.demoAlarmPlayer!==player)return;
     if(source==='verse'&&f.endVerse&&current<Number(f.endVerse.value)){
      p.audioPlayer.play(player,verseURL(++current)).catch(failed);
     }else stop();
    };player.onerror=failed;
    if(source==='verse')await p.audioPlayer.play(player,verseURL());
    else await player.play();
   }catch{failed();}
  };
  showSource();
  f.peak.disabled=f.ramp.disabled=!f.rise.checked;
  const speaker=form.querySelector('[data-editor="'+kind+'-volume"] .note');
  const label=speaker?.querySelector('bdi')?.textContent||speaker?.textContent.split(' · ').pop()||'';
  const preview=()=>{
   const selected=[...form.querySelectorAll('[name=day]:checked')].map(el=>el.parentElement.textContent.trim());
   form.querySelector('[data-fixed-picker]').hidden=relative();
   if(f.offset){form.querySelector('.wake-shortcuts').hidden=!relative();f.offset.disabled=!relative();form.querySelector('[data-offset-picker]').hidden=!relative();}
   f.time.disabled=relative();
   const week=form.hasAttribute('data-week-plan');
   const timing=relative()?f.offset.value+' min '+p.menus.t(kind==='tahajjud'?'na start laatste derde':'vóór Fajr'):f.time.value;
   const hint=(slot,text)=>{form.querySelector('[data-editor="'+kind+'-'+slot+'"] [data-hint]').textContent=text;};
   const days=week?p.data.settings.tahajjud_plan.days.map(i=>new Intl.DateTimeFormat(p.locale,{weekday:'short',timeZone:'UTC'}).format(Date.UTC(2024,0,1+i))):selected;
   hint('time',[week?this.t('Weekritme'):timing,...days].join(' · '));
   const range=f.verse.value+(f.endVerse&&f.endVerse.value!==f.verse.value?'–'+f.endVerse.value:'');
   const title=f.source.value==='verse'?[f.chapter.selectedOptions[0]?.textContent,range,f.reciter.selectedOptions[0]?.textContent].join(' · '):
    (f.source.value==='tone'?f.tone:f.source).selectedOptions[0]?.textContent;
   hint('source',title||'');
   hint('volume',(label?label+' · ':'')+f.volume.value+'%'+(f.rise.checked?' ↗ '+f.peak.value+'%':'')+' · '+f.seconds.value+' s');
   const at=form.querySelector('[data-wake-at]');
   if(!week&&!(kind==='fast_alarm'&&p.data.fast_wake&&relative()&&f.offset.value===f.offset.defaultValue)){
    const window=kind==='tahajjud'&&p.data.tahajjud_window;
    const time=window&&relative()?Date.parse(window.start)+Number(f.offset.value)*60000:NaN;
    at.textContent=Number.isFinite(time)?p.time(new Date(time)):timing;
   }
   const current=form.querySelector('[data-night-window]>div:nth-child(3) dd');
   if(current&&!week)current.textContent=at.textContent;
   form.querySelector('[data-wake-caption]').textContent=kind==='verse_alarm'?title:'';
   form.querySelector('.wake-time output').textContent=timing;
  };
  const adjust=minutes=>{
   if(!relative())return;
   const next=Math.max(Number(f.offset.min),Number(f.offset.value)+minutes);
   f.offset.value=f.offset.max?Math.min(Number(f.offset.max),next):next;
   preview();
  };
  for(const button of form.querySelectorAll('[data-time-step]')){
   button.onclick=()=>adjust(Number(button.dataset.timeStep));
  }
  f.volume.oninput=()=>{if(p.demoAlarmPlayer&&listen.dataset.transport==='stop')p.demoAlarmPlayer.volume=Math.max(0,Math.min(1,Number(f.volume.value)/100));};
  form.addEventListener('input',preview);
  form.addEventListener('invalid',e=>{const box=e.target.closest('details');if(box)box.open=true;},true);
  preview();
  form.onchange=e=>{
   if([f.source,f.tone,f.audioUrl,f.chapter,f.verse,f.endVerse,f.reciter].includes(e.target))showSource();
   preview();
   e.stopPropagation();
   if(e.target===f.chapter){
    f.verse.max=p.data.verse_counts[Number(f.chapter.value)-1];f.verse.value='1';
    if(f.endVerse){f.endVerse.min='1';f.endVerse.max=f.verse.max;f.endVerse.value=f.verse.max;}
   }
   if(f.endVerse&&e.target===f.verse){
    f.endVerse.min=f.verse.value;
    if(Number(f.endVerse.value)<Number(f.verse.value))f.endVerse.value=f.verse.value;
   }
   form.querySelector('[data-rise]').hidden=!f.rise.checked;
   f.peak.disabled=f.ramp.disabled=!f.rise.checked;
   preview();
  };
  form.onsubmit=async e=>{
   e.preventDefault();if(p.busy)return;
   const row={time:f.time.value,days:kind==='suhoor'?[0,1,2,3,4,5,6]:new FormData(form).getAll('day').map(Number),verse:f.chapter.value+':'+f.verse.value,reciter:f.reciter.value,enabled:f.enabled.checked,rise:f.rise.checked};
   for(const k of ['seconds','volume','peak','ramp'])row[k]=Number(f[k].value);
   if(kind==='tahajjud'&&p.data.settings.tahajjud_plan?.days)row.days=p.data.settings.tahajjud_program?.days||[0,1,2,3,4,5,6];
   const alert=form.querySelector('[role=alert]');
   if(f.source.value==='own'){
    if(!(kind==='suhoor'?p.data.suhoor_voice:p.data.alarm_recordings?.[kind])?.url){alert.textContent=this.t('Sla eerst een eigen wekgeluid op');return;}
    row.sound='own';
   }else if(f.source.value==='tone')row.sound=f.tone.value;
   else if(f.source.value==='url'){
    if(!validURL()){alert.textContent=this.t('Gebruik een geldige HTTPS-audio-URL');return;}
    row.sound=f.audioUrl.value;
   }
   if(f.endVerse&&f.source.value==='verse')row.end_verse=Number(f.endVerse.value);
   if(!row.days.length){alert.textContent=this.t('Kies weekdagen, tijd, vers en reciteur.');return;}
   if(row.rise&&(row.peak<=row.volume||row.ramp>row.seconds)){alert.textContent=this.t('Kies een hoger eindvolume en een opbouwtijd binnen de speelduur');return;}
   if(kind!=='verse_alarm'){
    const fast=kind==='fast_alarm',night=kind==='tahajjud';
    const targets=(night||this.limited)?this.speakers.filter(r=>r.id===this.family.wake_speaker):p.speakerIds(kind);
    if(row.enabled&&!targets.length){alert.textContent=this.t('Kies eerst speakers.');return;}
    if(fast&&row.enabled&&!this.family.preferences?.alarm?.fast_alarm_dates?.some(day=>day>=p.localDay(p.now()))){
     alert.textContent=this.t('Voeg eerst een wekdatum toe.');return;
    }
    const {sound,...program}=row;
    const patch={[kind+'_program']:{...program,relative:relative()},[kind+'_volume']:row.volume,
      [night?'tahajjud_offset':kind+'_minutes']:Number(f.offset.value)};
    if(!fast)patch[kind+'_enabled']=row.enabled;
    if(sound!=='own')patch[kind+'_url']=sound||verseURL();
    else patch[kind+'_url']=(kind==='suhoor'?p.data.suhoor_voice:p.data.alarm_recordings[kind]).url;
    if(!await p.alarmChange(kind,patch))alert.textContent=root.querySelector('#toast').textContent;
    return;
   }
   if(row.enabled&&!this.speakers.some(r=>r.id===this.family.wake_speaker)){alert.textContent=this.t('Laat een beheerder eerst een persoonlijke speaker toewijzen');return;}
   if(!await p.change('verse_alarm',row))alert.textContent=root.querySelector('#toast').textContent;
  };
 }
 get overviewHeaderOptions(){
  return {hero:this.panel.enabled(1)?'Volgend gebed, klok en datum':'Klok en datum',
   modules:'Modules ingeschakeld',audio:'Audio-uitgangen',focus:'TV-gebedsrust'};
 }
 get overviewHeader(){return this.family?.preferences?.overview_header??Object.keys(this.overviewHeaderOptions);}
 get overview(){return this.family?.preferences?.overview??[1,2,3,4,5,10,14,19];}
 available(){
  const p=this.panel;
  return [...p.data.modules.filter(([id])=>p.enabled(id)&&![17,25].includes(id)),['live','NoorHub Live']];
 }
 get overviewOrder(){
  const allowed=new Set(this.available().map(([id])=>id));
  return this.overview.filter(id=>allowed.has(id));
 }
 editOverview(dialog,text){
  const options=new Map(this.available());
  const selected=this.overviewOrder,header=this.overviewHeader;
  const row=(id,checked)=>{
   const name=text(options.get(id));
   const arrow=(delta,label)=>`<button type="button" data-step="${delta}" aria-label="${text(label)} · ${name}" title="${text(label)}">
     <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${delta<0?'M5 12.5 10 7.5 15 12.5':'M5 7.5 10 12.5 15 7.5'}"/></svg></button>`;
   return `<li><span data-grip aria-hidden="true"><svg width="18" height="22" viewBox="0 0 18 22" fill="currentColor">
     ${[5,11,17].map(y=>dot('currentColor',6,y,1.8)+dot('currentColor',12,y,1.8)).join('')}</svg></span>
     <label><input type="checkbox" data-overview="${id}" ${checked?'checked':''}>${name}</label>
     ${arrow(-1,'Omhoog')}${arrow(1,'Omlaag')}</li>`;
  };
  dialog.classList.add('overview-editor');
  dialog.insertAdjacentHTML('beforeend',`
   <div class="overview-scroll">
    <p><bdi>${this.esc(this.name(this.family.active))}</bdi></p>
    <h3 id="overview-top">${text('Bovenaan je overzicht')}</h3>
    <div class="overview-highlights" role="group" aria-labelledby="overview-top">
     ${Object.entries(this.overviewHeaderOptions).map(([key,label])=>`<label>
      <input type="checkbox" data-overview-header="${key}" ${header.includes(key)?'checked':''}>${text(label)}</label>`).join('')}
    </div>
    <h3 id="overview-current">${text('Modules')} <span data-count></span></h3>
    <p>${text('Sleep de kaarten aan de stippen of gebruik de pijlen. Automatiseringen blijven ongewijzigd.')}</p>
    <ol aria-labelledby="overview-current">${selected.map(id=>row(id,true)).join('')}</ol>
    <details data-add-cards><summary id="overview-other">${this.esc(this.panel.menus.t('add'))}</summary>
    <input type="search" data-card-search placeholder="${this.esc(this.panel.menus.t('search'))}" aria-label="${this.esc(this.panel.menus.t('search'))}">
    <ul aria-labelledby="overview-other">${Array.from(options.keys()).filter(id=>!selected.includes(id)).map(id=>row(id,false)).join('')}</ul><small hidden data-no-cards>${this.esc(this.panel.menus.t('empty'))}</small></details>
    <span role="status" aria-live="polite"></span>
   </div>
   <footer><button type="button" class="btn" data-cancel>${text('Annuleren')}</button><button type="button" class="btn primary" data-save>${text('Opslaan')}</button></footer>`);
  const list=dialog.querySelector('ol'),other=dialog.querySelector('ul');
  const scroll=dialog.querySelector('.overview-scroll');
  const search=dialog.querySelector('[data-card-search]');
  search.oninput=()=>{
   const q=search.value.toLowerCase().trim();
   for(const li of other.children)li.hidden=!li.textContent.toLowerCase().includes(q);
   dialog.querySelector('[data-no-cards]').hidden=!!other.querySelector('li:not([hidden])');
  };
  const refresh=moved=>{
   const rows=Array.from(list.children);
   dialog.querySelector('[data-count]').textContent=rows.length;
   dialog.querySelector('[data-add-cards]').hidden=!other.childElementCount;search.oninput();
   rows.forEach((item,index)=>{
    item.querySelector('[data-step="-1"]').disabled=index===0;
    item.querySelector('[data-step="1"]').disabled=index===rows.length-1;
   });
   if(moved&&list.contains(moved))dialog.querySelector('[role=status]').textContent=
    moved.querySelector('label').textContent+' · '+(rows.indexOf(moved)+1)+' / '+rows.length;
  };
  refresh();
  this.cancelSort=enableOverviewDrag(list,scroll,refresh);
  scroll.onchange=e=>{
   const input=e.target.closest('[data-overview]');
   if(!input)return;
   const item=input.closest('li');
   if(input.checked)list.append(item);else{other.prepend(item);search.value='';other.closest('details').open=true;}
   refresh(item);
   input.focus({preventScroll:true});
  };
  list.onclick=e=>{
   const button=e.target.closest('[data-step]');
   if(!button||button.disabled)return;
   const item=button.closest('li');
   if(button.dataset.step==='-1')list.insertBefore(item,item.previousElementSibling);
   else list.insertBefore(item,item.nextElementSibling.nextSibling);
   refresh(item);
   (button.disabled?item.querySelector('[data-step]:enabled'):button)?.focus({preventScroll:true});
   item.scrollIntoView({block:'nearest'});
  };
  dialog.querySelector('[data-cancel]').onclick=()=>this.close();
  dialog.querySelector('[data-save]').onclick=async()=>{
   if(this.panel.busy)return;
   const order=Array.from(list.querySelectorAll('[data-overview]'),input=>
    input.dataset.overview==='live'?'live':Number(input.dataset.overview));
   const header=Array.from(dialog.querySelectorAll('[data-overview-header]:checked'),input=>input.dataset.overviewHeader);
   if(await this.panel.change('family_overview',{order,header}))this.close();
  };
 }
 gear(){
  const label=this.esc(this.t('Overzicht aanpassen'));
  return `<button type="button" class="module-gear overview-gear" data-action="profile_overview" aria-label="${label}" title="${label}" aria-haspopup="dialog"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M10 2h4l.7 2.6 2 .9 2.4-1.1 2.6 3.8-2 2v3.6l2 2-2.6 3.8-2.4-1.1-2 .9L14 22h-4l-.7-2.6-2-.9-2.4 1.1-2.6-3.8 2-2v-3.6l-2-2 2.6-3.8 2.4 1.1 2-.9Z"/><circle cx="12" cy="12" r="3.3"/></svg></button>`;
 }
 close(){
  this.keyPending?.abort();
  this.endPrivate?.();this.endPrivate=null;
  this.cancelSort?.();this.cancelSort=null;
  this.dialog?.close();this.dialog?.remove();this.dialog=null;
 }
 show(kind,id,source){
  this.close();
  const panel=this.panel,family=this.family;
  if(!family)return;
  const creating=kind==='profile_new_avatar';
  const form=creating?source?.closest('.family-create')?.querySelector('[data-family-add]'):null;
  if(creating&&(!form||!this.admin||!family.pin_set))return;
  if(kind==='profile_avatar'&&(!Object.hasOwn(family.members,id)||(!this.admin&&id!==family.active)))return;
  const dialog=this.dialog=document.createElement('dialog');
  dialog.className='profile-dialog';
  dialog.setAttribute('aria-labelledby','profile-dialog-title');
  const title={personal_pin:family.active==='self'?'Beheercode':'Persoonlijke pincode',profile_status:'Mijn status',profile_relief:'Privé',profile_status_read:'Status',profile_avatar:'Profielicoon kiezen',profile_new_avatar:'Profielicoon kiezen',profile_switch:'Profiel wisselen',profile_overview:'Overzicht aanpassen'}[kind];
  const text=key=>this.esc(this.t(key));
  dialog.innerHTML=`<header><h2 id="profile-dialog-title">${text(title)}</h2><button class="close" type="button" aria-label="${text('Sluiten')}">×</button></header>`;
  dialog.querySelector('.close').onclick=()=>this.close();
  dialog.oncancel=event=>{event.preventDefault();this.close();};
  const add=html=>dialog.insertAdjacentHTML('beforeend',html);
  if(kind==='personal_pin'){
   if(!family.pin_set||(family.active==='self'&&id!=='erase')||!Object.hasOwn(family,'private_pin_set')||panel.page!=='settings')return this.close();
   this.privateDialog(dialog,add,text,true,id==='erase'&&family.private_pin_set);
  }else if(['profile_status','profile_status_read','profile_relief'].includes(kind)){
   if(kind==='profile_status_read'&&Object.hasOwn(family.members,id))dialog.querySelector('h2').textContent=this.name(id);
   this.statusDialog(dialog,kind,id,add,text);
  }else if(kind==='profile_switch'){
   add(`<p>${text('Tik op de foto voor de status en op de naam om van profiel te wisselen.')}</p>
   <button class="btn small" type="button" data-own-status>${text('Mijn status')}</button>
   <div class="profile-list">${Object.keys(family.members).map(key=>{
    const active=key===family.active&&family.house_active!==false;
    const label=this.esc(this.statusLabel(key));
    const pick=`<button type="button" data-pick="${this.esc(key)}" aria-pressed="${active}"><bdi>${this.esc(this.name(key))}</bdi>${active?'✓':''}</button>`;
    return `<div class="profile-choice">${pick}<button type="button" data-status-read="${this.esc(key)}" aria-label="${this.esc(this.name(key))} · ${label}" title="${label}">${this.statusAvatar(key)}</button></div>`;
   }).join('')}</div>
   <footer><button class="btn" type="button" data-manage>${text('Gezinsprofielen')}</button>
   <button class="btn small" type="button" data-edit-avatar>${text('Profielicoon kiezen')}</button></footer>`);
   dialog.querySelector('[data-own-status]').onclick=()=>this.show('profile_status');
   for(const button of dialog.querySelectorAll('[data-status-read]'))button.onclick=()=>this.show('profile_status_read',button.dataset.statusRead);
   for(const btn of dialog.querySelectorAll('[data-pick]'))btn.onclick=async()=>{
    if(btn.getAttribute('aria-pressed')==='true'){this.close();return;}
    if(panel.busy||panel.loading)return;
    this.close();await panel.selectMember(btn.dataset.pick);
    panel.shadowRoot.querySelector('.profile-switch')?.focus({preventScroll:true});
   };
   dialog.querySelector('[data-manage]').onclick=()=>{
    this.close();panel.openFamilySettings();
   };
   dialog.querySelector('[data-edit-avatar]').onclick=()=>this.show('profile_avatar',family.active);
  }else if(kind==='profile_avatar'||creating){
   dialog.classList.add('avatar-picker');
   const taken=Object.entries(family.avatars||{}).filter(([key])=>creating||key!==id).map(([,n])=>n);
   const current=creating?Number(form.dataset.newIcon??this.nextIcon()):family.avatars?.[id];
   const name=creating?form.elements.name.value.trim()||this.t('Nieuw gezinslid'):this.name(id);
   add(`<p><bdi>${this.esc(name)}</bdi></p><div class="profile-icons">${symbols.map(([label],n)=>`<button type="button" data-icon="${n}" aria-pressed="${current===n}" aria-label="${text(label)}" title="${text(label)}" ${taken.includes(n)?'disabled':''}>${this.icon(n)}</button>`).join('')}</div>`);
   for(const button of dialog.querySelectorAll('[data-icon]'))button.onclick=async()=>{
    if(panel.busy||button.disabled)return;
    if(creating){
     if(!form.isConnected)return this.close();
     form.dataset.newIcon=button.dataset.icon;
     source.querySelector('[data-icon-preview]').innerHTML=this.icon(Number(button.dataset.icon));
     this.close();form.elements.name.focus({preventScroll:true});return;
    }
    if(await panel.change('family_avatar',{member:id,icon:Number(button.dataset.icon)}))this.close();
   };
  }else{
   this.editOverview(dialog,text);
  }
  panel.shadowRoot.append(dialog);
  dialog.showModal();
 }
}
