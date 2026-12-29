// Cache only public, bundled UI files. Authentication, API replies, QR codes and streams never enter Cache Storage.
const prefix='nh-shell-', base=self.registration.scope;
const index=prefix+'index';
const pointer=base+'current-shell';
const pin=base+'shell-for/';
const read=async key=>{const r=await (await caches.open(index)).match(key);return r&&r.text();};
const current=()=>read(pointer);

// A tab listening to audio can outlive an update. Its lazy imports must still
// come from the same complete release until the next document navigation.
async function openWindows(){
  return (await self.clients.matchAll({type:'window',includeUncontrolled:true}))
    .filter(client=>client.url.startsWith(base));
}
async function prune(name){
  const meta=await caches.open(index);
  const clients=new Set((await openWindows()).map(c=>pin+c.id));
  const keep=new Set([name,index]);
  for(const key of await meta.keys()){
    if(!key.url.startsWith(pin))continue;
    if(clients.has(key.url))keep.add(await read(key));
    else await meta.delete(key);
  }
  for(const key of await caches.keys()){
    if(key.startsWith(prefix)&&!keep.has(key))await caches.delete(key);
  }
}
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
let loading;
async function sync(){
  const response=await fetch('/api/noorhub/app/inventory',{cache:'no-store',credentials:'omit'});
  if(!response.ok)throw Error('LAN');
  const {version,files}=await response.json();
  if(!version||typeof version!=='string'||prefix+version===index)throw Error('version');
  if(!files.includes('app.html')||!files.includes('hub.js')||!files.includes('panel.js'))throw Error('inventory');
  const old=await current(),name=prefix+version;
  if(old===name&&await caches.has(name))return name;
  const existing=await caches.has(name);
  const store=await caches.open(name);
  try{
    const paths=files.map(file=>{
      const url=new URL(file,base);
      if(!url.href.startsWith(base)||url.search||url.hash)throw Error('asset');
      return new Request(url,{credentials:'omit',cache:'reload',redirect:'error'});
    });
    for(let i=0;i<paths.length;i+=6)await store.addAll(paths.slice(i,i+6));
    // Never switch if HA restarted into another version during the download.
    const check=await fetch('/api/noorhub/app/inventory',{cache:'no-store',credentials:'omit'});
    if(!check.ok||(await check.json()).version!==version)throw Error('version changed');
    const meta=await caches.open(index);
    if(old&&old!==name){
      for(const client of await openWindows()){
        const key=pin+client.id;
        if(!await meta.match(key))await meta.put(key,new Response(old));
      }
    }
    await meta.put(pointer,new Response(name));
  }catch(error){
    // A rollback may target a release still in use in another window.
    if(old!==name&&!existing)await caches.delete(name);
    throw error;
  }
  return name;
}
self.addEventListener('message',event=>{
  if(!['prepare','check'].includes(event.data)||!event.ports[0]||!event.source?.url?.startsWith(base))return;
  loading??=sync().then(async name=>{
    await prune(name).catch(()=>{});
    return name;
  }).finally(()=>{loading=null;});
  event.waitUntil(loading.then(async name=>{
    const previous=await read(pin+event.source.id);
    event.ports[0].postMessage(event.data==='prepare'?true:{reload:!!previous&&previous!==name});
  }).catch(()=>event.ports[0].postMessage(false)));
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!req.url.startsWith(base)||req.headers.has('range'))return;
  event.respondWith((async()=>{
    const client=req.mode==='navigate'?'':event.clientId;
    const active=(client&&await read(pin+client))||await current();
    if(active){
      const cached=await (await caches.open(active)).match(req,{ignoreSearch:true});
      // A shared release cache must never bake one profile's colour into the manifest.
      if(cached&&req.url.startsWith(base+'app.webmanifest?')){
        const color=new URL(req.url).searchParams.get('bar');
        if(/^[a-f0-9]{6}$/i.test(color)){
          const manifest=await cached.json();
          manifest.theme_color='#'+color;
          return new Response(JSON.stringify(manifest),{headers:{'Content-Type':'application/manifest+json','Cache-Control':'no-store'}});
        }
      }
      // Preserve the request's version query in import.meta.url for custom element names.
      if(cached)return new Response(cached.body,{headers:cached.headers,status:cached.status});
    }
    return fetch(req);
  })());
});

importScripts('./notify-worker.js');
