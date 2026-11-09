'use strict';
self.addEventListener('push',event=>{
 let data;try{data=event.data?.json();}catch{return;}
 if(!data||typeof data.url!=='string')return;
 const url=new URL(data.url,self.location.origin);
 if(url.origin!==self.location.origin||url.pathname!=='/cliente/saas')return;
 event.waitUntil(self.registration.showNotification('OpenPage',{body:typeof data.body==='string'?data.body.slice(0,200):'OpenPage',tag:typeof data.tag==='string'?data.tag:undefined,data:{url:url.toString()}}));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();const url=new URL(event.notification.data?.url||'/cliente/saas',self.location.origin);
 if(url.origin!==self.location.origin||url.pathname!=='/cliente/saas')return;
 event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async windows=>{const existing=windows.find(client=>new URL(client.url).pathname==='/cliente/saas');if(existing){await existing.navigate(url.toString());return existing.focus();}return self.clients.openWindow(url.toString());}));
});
