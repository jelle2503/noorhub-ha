// Shared by the local app shell and the Connect laptop, which must not cache
// a household UI or intercept fetches. Its only responsibility is Web Push.
(()=>{
const base=self.registration.scope;
// 96px monochrome NoorHub arches. Embed so Connect needs no extra asset route.
const statusIcon='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAQAAABIkb+zAAADGklEQVR4nO2aW5HrMAyGCyEQAiEQAqEQAiEQlkEgBEIhBEIgBEIg6Ex2TneyjX9dfM3OWHrqTGvrs2VZkvugx9/W4gbcD6CnkSZaaKGzHJ8nGqm/L0BHE62kkZUm6u4E0NJEm8r0s2w0UVseoKeX2fSzvEKdKuTH3Yef+8oS4lC+P2xojmL8W2ZqcgI8aY9q/iE7PfMAxF77s3jsg9X8VhkqfWW1Riab+V0C1/mU3Xak72a+GeF+5hsRUph/pAoD9SdvbqmnQZ1qmBB05rdK81cahUPY0qjE2HXHWWN+o5pyNiQFvSoUr5qgqplOnmzxyGh6RSIyxwB4CpPsNJqNf+souqZ4O0tTNMIUa2Bm3wnuuUtuJE3Au4/KS8Ul4hEEN5LWJ2Bog/LLxO4xPzB3zNZo5h/K7cLiC9Cz5oc7z1l5R2JiHDcoLhaNCZdKubv+5QPQMiviHzg5HZkZ4a2Mh5vgYKxPBik+c5MdADdKojenfhSfus0KgANovODpUhxQwalDA2EHSrf+D3YPgBOhgVBQixv9I8yMhkGSJv6cFcciAwDeyAjdTEFx+HY6r20V0jvQg3Ei5+67h0BHGEbjqGqa3T0EulAGOGn7XbQvp9tj+37SGDycbgCzOy9QG4DLCxuxTD9KfUvqh06gAQDJ52q2NCv7FTvN6r3AxzgY4Pe3voytrp2+lAgZAKRaFomuhk4OMAS0GXcmFGQCQFFCLxJCUoBw82WEhABxzJcQkgHEbLFzdXUygLjPSzizSgYQW9C9UAjg+PNA/z9paKhX/AEBvQEUANjAoRwECHeFnR2Ae9/l35Xd3efMAHKfgkNwlSlZAXRtFozgikUZATZlpt8wZ+F6kDMCyInZW/Edfh0jGwBs+DkV7cG11s0GYCvyUbF+LRWzAdjajKjWve5jNgDbK02jNiwbgMV8i2EVoAJUgGIA7zbjGpSkFQL4fKy+PobfHOBaMX9mmrcGcD+KjF6GFQFwdyxWL8OKAMT6TgWoABWgAlSAClABKkAFqAAVoAJUgApQEuAPaXEDKkBpAypAaQMqQGkDQvUfTfbpM9BlApAAAAAASUVORK5CYII=';

function notificationText(data){
  const brand='NoorHub';
  const subject=data.title.trim();
  const details=data.body?.trim();
  // Older senders use the brand as filler. Private pushes already use it as title.
  if(!details||details===brand)return {title:brand,body:subject===brand?'':subject};
  const title=subject&&subject!==brand?brand+' · '+subject:brand;
  return {title,body:details};
}
const openWindows=async()=> (await self.clients.matchAll({type:'window',includeUncontrolled:true}))
  .filter(c=>c.url.startsWith(base));
if(self.location?.origin==='https://connect.noorhubhome.com'){
  self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
  self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
}
// No content or subscription is cached. Check the current pairing before showing
// or following a notification, including after a replacement factory pairing.
async function pairedPush(data){
  if(!data||typeof data.device!=='string'||!Number.isFinite(data.expires)||data.expires*1000<=Date.now())return false;
  const id=await new Promise(resolve=>{
    const db=indexedDB.open('noorhub-connect',1);
    db.onerror=db.onblocked=()=>resolve(null);
    db.onupgradeneeded=()=>db.transaction.abort();
    db.onsuccess=()=>{
      const store=db.result;
      try{
        const read=store.transaction('device').objectStore('device').get(1);
        read.onsuccess=()=>resolve(read.result?.id);read.onerror=()=>resolve(null);
      }catch{resolve(null);}finally{store.close();}
    };
  });
  if(!id)return false;
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(id));
  return data.device===Array.from(new Uint8Array(hash).slice(0,13),v=>v.toString(16).padStart(2,'0')).join('');
}
self.addEventListener('push',event=>event.waitUntil((async()=>{
  let data;
  try{data=event.data.json();}catch{return;}
  if(!await pairedPush(data))return;
  const {target,device,expires}=data;
  const {title,body}=notificationText(data);
  await self.registration.showNotification(title,{body,lang:data.lang,badge:statusIcon,
    dir:['ar','ur'].includes(data.lang)?'rtl':'ltr',icon:base+'noorhub-mark.png',
    tag:'noorhub-'+data.id,data:{target,device,expires}});
  if(data.badge)try{await self.navigator.setAppBadge?.();}catch{}
})()));
self.addEventListener('notificationclick',event=>{
  const data=event.notification.data;
  event.notification.close();
  event.waitUntil((async()=>{
    if(!await pairedPush(data)||!/^(?:[1-9][0-9]?|settings|push|inbox)$/.test(data.target))return;
    const url=new URL('app.html',base);
    const client=(await openWindows()).find(c=>new URL(c.url).pathname===url.pathname);
    if(client){
      try{await client.focus();client.postMessage({type:'noorhub-notify',target:data.target});return;}catch{}
    }
    url.hash='notify/'+data.target;
    await self.clients.openWindow(url.href);
  })());
});
})();
