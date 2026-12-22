// HA applies this setting to the whole frontend in the current browser.
// Share one request across the hub and any mounted reader or wall display.
const clients=new Set();
let restore=false,leaving=false,frozen=false;
let socket,visibilityWait;

// HA separately defers reconnects until the tab is visible, even with its
// inactivity timer off. On transport loss let HA run its normal authenticated
// retry loop. Leave actual page suspension, navigation and logout alone.
function disconnected(connection){
  if(connection!==socket||leaving||frozen||!document.hidden||!connection.suspendReconnectPromise)return;
  visibilityWait=connection.suspendReconnectPromise;
  connection.suspendReconnectUntil(Promise.resolve());
}

function ready(connection){
  if(connection!==socket)return;
  // HA consumes the wait on each disconnect. Put it back for a later freeze
  // if the tab is still hidden and HA hasn't installed a new one itself.
  if(visibilityWait&&document.hidden&&!connection.suspendReconnectPromise)
    connection.suspendReconnectUntil(visibilityWait);
  visibilityWait=undefined;
}

function watch(connection){
  if(connection===socket)return;
  socket?.removeEventListener('disconnected',disconnected);
  socket?.removeEventListener('ready',ready);
  socket=visibilityWait=undefined;
  if(!connection?.suspendReconnectUntil||!connection.addEventListener||!connection.removeEventListener)return;
  socket=connection;
  socket.addEventListener('disconnected',disconnected);
  socket.addEventListener('ready',ready);
}

function freeze(){frozen=true;}
function resume(){frozen=false;}

function preference(target,suspend){
  target?.dispatchEvent(new CustomEvent('hass-suspend-when-hidden',{
    detail:{suspend},bubbles:true,composed:true
  }));
}

function release(){
  if(!restore)return;
  restore=false;
  // A removed custom panel can no longer bubble an event to the HA root.
  preference(document.querySelector('home-assistant'),true);
}

function pageHide(){
  leaving=true;
  release();
}

function pageShow(){
  leaving=frozen=false;
  for(const client of clients)keepConnected(client);
}

export function keepConnected(client){
  if(!client.isConnected||client.demo)return;
  if(!clients.size){
    leaving=frozen=false;
    window.addEventListener('pagehide',pageHide);
    window.addEventListener('pageshow',pageShow);
    document.addEventListener('freeze',freeze,true);
    document.addEventListener('resume',resume,true);
  }
  clients.add(client);
  watch(client._hass?.user?client._hass.connection:undefined);
  if(leaving||!client._hass?.user||client._hass.suspendWhenHidden!==true)return;
  restore=true;
  preference(client,false);
}

export function leaveNoorHub(client){
  if(!clients.delete(client)||clients.size)return;
  watch(undefined);
  window.removeEventListener('pagehide',pageHide);
  window.removeEventListener('pageshow',pageShow);
  document.removeEventListener('freeze',freeze,true);
  document.removeEventListener('resume',resume,true);
  release();
}
