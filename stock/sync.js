/* One shared count for every phone. Everything is saved on the phone first; this sends what the shared place does not have yet
   and brings what the others did. Rows are locked with the link's key (admin rows with the admin key), so the server only holds
   coded text. Newest wins, sending twice changes nothing. The app gives: list(), apply(rows), stamp(name,t), changed(), state() */
(function(w){'use strict';
var X=w.X,te=new TextEncoder(),td=new TextDecoder(),S={on:false,ok:null,wait:0,off:0},H,url='',keys={},names={},tok='',atok='',ack,seq,db,full,seen=null,busy=null,again=false,timer=0,fails=0,lastOk=0,firstFail=0,lastUse=Date.now();
async function mac(raw){return crypto.subtle.importKey('raw',raw,{name:'HMAC',hash:'SHA-256'},false,['sign'])}
async function der(raw,s){return new Uint8Array(await crypto.subtle.sign('HMAC',await mac(raw),te.encode(s)))}
function gcm(raw){return crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt'])}
S.derive=async function(raw){return{tok:X.b64(await der(raw,'aq-sync-token')),mac:await mac(await der(raw,'aq-sync-name')),S:await gcm(await der(raw,'aq-sync-box'))}};
S.start=async function(u,raw,h){H=h;url=u;var d=await S.derive(raw);keys.mac=d.mac;keys.S=d.S;tok=d.tok;ack=H.get('ack',{});seq=H.get('seq',0);db=H.get('db','');full=H.get('full',0);S.off=H.get('off',null);S.known=S.off!=null;S.off=S.off||0;S.on=true;
 document.addEventListener('visibilitychange',function(){S.soon(0)});addEventListener('online',function(){S.soon(0)});addEventListener('pageshow',function(){S.soon(0)});['pointerdown','keydown'].forEach(function(e){addEventListener(e,function(){var idle=Date.now()-lastUse>12e4;lastUse=Date.now();if(idle)S.soon(0)},{passive:true})});S.soon(0)};
// the admin key opens the admin's own rows; read everything once more, now that they can be read
S.admin=async function(raw,old){if(!S.on)return;if(!raw){delete keys.A;delete keys.O;atok='';return}var d=await S.derive(raw);atok=d.tok;keys.A=d.S;if(old)keys.O=(await S.derive(old)).S;seen=null;full=0;S.soon(0)};
/* the admin password is checked by the shop PC, which then hands over the admin key. {key} or {wrong|wait|net} */
S.login=async function(pw){try{var r=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({login:pw}),cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'}),j=await r.json();return r.ok&&j.key?{key:X.unb(j.key)}:r.status===403?{wrong:1}:r.status===429?{wait:1}:{net:1}}catch(e){return{net:1}}};
S.now=function(){return Date.now()+S.off};
function pend(){return H.list().filter(function(r){return !(ack[r.n]>=r.t)&&(r.z==='S'||keys.A)})}
S.pending=function(){return S.on?pend():[]};S.sent=function(n,t){return !!ack&&ack[n]>=t};
async function nm(n){return names[n]||(names[n]=X.b64(new Uint8Array(await crypto.subtle.sign('HMAC',keys.mac,te.encode(n))).slice(0,16)))}
async function lock(r){var k=await nm(r.n),iv=crypto.getRandomValues(new Uint8Array(12)),z=r.z,c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:iv,additionalData:te.encode(z+k+r.t)},keys[z==='A'?'A':'S'],te.encode(JSON.stringify([r.n,r.o])))),u=new Uint8Array(12+c.length);u.set(iv);u.set(c,12);return{k:k,t:r.t,b:z+X.b64(u)}}
async function unlock(r){var z=r.b[0];var ky=keys[z==='A'?'A':'S'];return !ky?null:await un(r,z,ky)||(z==='A'&&keys.O?un(r,z,keys.O,1):null)}
// rows locked with the first admin key are saved once more with the new one
async function un(r,z,key,old){try{var u=X.unb(r.b.slice(1)),j=JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12),additionalData:te.encode(z+r.k+r.t)},key,u.slice(12))));return{n:String(j[0]),o:j[1],t:r.t,adm:z==='A',z:z,old:old}}catch(e){return null}}
async function once(){
 var start=!seen&&(!full||S.now()-full>864e5||S.now()<full);if(start){seen={};seq=0}
 // a phone with a wrong clock must not win for ever: nothing may be later than now
 var p=pend();if(S.known)p.forEach(function(r){if(r.t>S.now()+6e4)H.stamp(r.n,S.now())});p=pend().slice(0,200);
 var put=await Promise.all(p.map(lock)),ctl=new AbortController(),to=setTimeout(function(){ctl.abort()},25e3),t0=Date.now(),res,j;
 try{res=await fetch(url,{method:'POST',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({since:seq,db:db,put:put,adm:atok||undefined}),signal:ctl.signal,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});if(!res.ok)throw Error('http '+res.status);j=await res.json()}finally{clearTimeout(to)}
 if(!j||!Array.isArray(j.rows)||typeof j.top!=='number'||typeof j.now!=='number')throw Error('answer');
 var d=Math.round(j.now-(t0+Date.now())/2);if(!S.known||Math.abs(d-S.off)>2000){var first=!S.known;S.off=d;S.known=true;H.put('off',d);
  // counts made before the first contact on a phone with a wrong clock: move them to the right time
  if(first&&Math.abs(d)>12e4){p.forEach(function(r){H.stamp(r.n,Math.min(S.now(),r.t+d))});return true}}
 if(j.reset){seen={};ack={}}
 db=j.db;H.put('db',db);var bad={};(j.bad||[]).forEach(function(k){bad[k]=1});
 if(!j.reset)p.forEach(function(r,i){if(!bad[put[i].k]&&!(ack[r.n]>=r.t))ack[r.n]=r.t});
 var l=(await Promise.all(j.rows.map(unlock))).filter(Boolean),n=H.apply(l);l.forEach(function(r){if(!(ack[r.n]>=r.t))ack[r.n]=r.t;if(seen)seen[r.n]=r.t;if(r.old)H.stamp(r.n,r.t+1)});
 seq=j.top;
 if(seen){p.forEach(function(r,i){if(!j.reset&&!bad[put[i].k]&&!(seen[r.n]>=r.t))seen[r.n]=r.t});if(!j.more){ack=seen;seen=null;full=S.now();H.put('full',full)}}
 if(!seen)H.put('seq',seq);if(p.length||l.length||j.reset)H.put('ack',ack);
 if(n)H.changed();
 return !!j.more||(p.length>put.filter(function(r){return bad[r.k]}).length&&pend().length>0)}
async function run(){var g=0;while(await once()&&g++<400);}
S.sync=function(){if(!S.on)return Promise.resolve();if(busy){again=true;return busy}
 busy=run().then(function(){fails=0;firstFail=0;lastOk=Date.now();S.ok=true},function(e){fails++;firstFail=firstFail||Date.now();S.ok=false;S.err=e.message;seen=null}).then(function(){busy=null;S.late=firstFail&&Date.now()-firstFail>45e3;H.state();next()});return busy};
function next(){clearTimeout(timer);var hid=document.visibilityState==='hidden';if(again){again=false;timer=setTimeout(S.sync,S.ok?300:4000);return}if(hid)return;
 timer=setTimeout(S.sync,S.ok?(Date.now()-lastUse>6e5?3e4:4000):Math.min(3e4,4000*fails))}
S.soon=function(ms){if(!S.on)return;if(busy){again=true;return}clearTimeout(timer);timer=setTimeout(S.sync,ms==null?1200:ms)};
w.SYNC=S;
})(window);
