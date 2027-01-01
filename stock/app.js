/* Al Quoz Stock: screens. Every number is saved on this phone first and sync.js shares it with everybody at once. */
(function(){'use strict';
var $=function(i){return document.getElementById(i)},E=X.esc,app=$('app'),LS=localStorage;
function get(k,d){try{var v=JSON.parse(LS.getItem('aqs-'+k));return v==null?d:v}catch(e){return d}}
function put(k,v){try{LS.setItem('aqs-'+k,JSON.stringify(v))}catch(e){toast('This phone is full or private. Counts are not being saved!',1)}}
var K='',D=null,A=null,IT={},C=get('C',{}),ADD=get('add',{}),DEC=get('dec',{}),me=get('me',0),T=Object.assign({date:'',god:'Main Location',exp:{},test:0,et:{},rs:0,t:0},get('tally',{})),SY=window.SYNC,AK=null;
var V={p:'home'},ed=null,F={f:'all',q:''};
var fmt=function(n){return n==null?'':String(X.r2(n))},sg=function(n){n=X.r2(n);return n>0?'+'+n:n<0?'−'+(-n):'0'};
function toast(t,bad){var e=$('toast');e.textContent=t;e.className='on'+(bad?' bad':'');clearTimeout(toast.t);toast.t=setTimeout(function(){e.className=''},bad?6000:3200)}
function when(t){return t?new Date(t).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit',hour12:true}):''}
function pic(i,c){return '<span class="pic '+(c||'')+'">'+(i.ph?'<img src="img/'+i.ph+'.webp" alt="" loading="lazy">':draw(i.sh,i.col))+'</span>'}
function big(n){return String(n).replace(/\B(?=(\d{3})+$)/g,',')}
function sub(i){return [i.b,i.c].filter(Boolean).join(' · ')}
function H(i){return i.h||(i.h=X.norm([i.n,i.p,i.s,i.b,i.c].join(' ')))}
function label(i){return i.p+(i.s?' '+i.s:'')+(sub(i)?' · '+sub(i):'')}

/* ---------- start ---------- */
async function start(){
 var h=location.hash,m=/[#&]k=([A-Za-z0-9_-]{22})/.exec(h),rs=X.links(h);
 K=m?m[1]:get('k','');
 if(!K)return lock('Open this page with the link you were sent on WhatsApp.');
 try{var r=await fetch('data/items.bin',{cache:'no-cache'});if(!r.ok)throw 0;var b=await r.arrayBuffer()}catch(e){return lock('No internet. Connect once and open the link again.')}
 try{D=await X.open(X.unb(K),b,'items.bin')}catch(e){return lock('This link is not complete. Open the full link from WhatsApp again.')}
 put('k',K);
 await SY.start(D.sync,X.unb(K),HOOK);
 D.items=D.items.map(function(a){var q=D.prods[a[1]],i={id:X.fid(a[0]),n:a[0],p:q[0],s:a[2],b:a[3],c:a[4],g:q[1],sh:q[2],col:q[3],ph:a[7]||q[4],tg:a[8],u:a[5],fl:a[6],px:a[1],h:''};(q.l||(q.l=[])).push(i);return IT[i.id]=i});
 D.gp=D.groups.map(function(){return[]});D.prods.forEach(function(q,x){D.gp[q[1]].push(x)});var z=0;D.gd=[];D.depts=D.depts.map(function(d,x){var l=[];for(var j=0;j<d[1];j++){D.gd[z]=x;l.push(z++)}return{n:d[0],l:l}});
 if(rs.length)receive(rs);
 history.replaceState({p:'home'},'','#k='+K);
 if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
 var ss=null;try{ss=sessionStorage.getItem('aqs-ak')}catch(e){}
 if(me===4){if(ss)try{await loadAdmin(X.unb(ss))}catch(e){A=null}if(!A)me=0}
 draw1();
}
function lock(t){app.innerHTML='<main class="who"><h1>Al Quoz Stock</h1><p class="mut">'+E(t)+'</p></main>'}
function receive(rs){var n=0,bad=0,who={};rs.forEach(function(s){try{var m=X.unpack(s);m.recs=m.recs.filter(function(x){return x.p<4});m.recs.forEach(function(x){x.t=Math.min(x.t,SY.now())});n+=X.merge(C,m.recs);m.recs.forEach(function(x){who[x.p]=1});m.adds.forEach(function(a){if(!ADD[a.id])ADD[a.id]={n:a.n,s:a.s,u:a.u,t:1}})}catch(e){bad++}});
 put('C',C);put('add',ADD);var w=Object.keys(who).map(function(p){return X.PEOPLE[p]}).join(', ');
 V.msg=bad?'A count link was cut off and could not be read. Ask for it to be sent again.':n?n+' new '+(n===1?'count':'counts')+' received from '+w+'.':w?'These counts from '+w+' were already here.':'No count link found.';V.bad=!!bad;SY.soon()}
async function loadAdmin(key,old){var r=await fetch('data/admin.bin',{cache:'no-cache'});if(!r.ok)throw Error('net');A=await X.open(key,await r.arrayBuffer(),'admin.bin');AK=key;await SY.admin(key,old)}
function keep(){var v=Object.assign({},V,{q:F.q,y:scrollY});delete v.out;history.replaceState(v,'','#k='+K)}
function go(v,rep){ed=null;if(!rep){closeStrip();keep()}V=v;F.q='';history[rep?'replaceState':'pushState'](v,'','#k='+K);draw1();scrollTo(0,0)}
if('scrollRestoration' in history)history.scrollRestoration='manual';
addEventListener('popstate',function(e){if(!D)return;closeSheet();ed=null;V=e.state||{p:'home'};F.q=V.q||'';draw1();scrollTo(0,V.y||0)});
addEventListener('hashchange',function(){var rs=X.links(location.hash);if(D&&rs.length){receive(rs);history.replaceState(V,'','#k='+K);draw1()}});
function draw1(){document.body.className=me===4&&A?'admin':'';app.innerHTML=!me?who():me===4?admin():V.p==='d'?dept():V.p==='g'?group():V.p==='p'?product():['again','mine','all','adds'].indexOf(V.p)>=0?lists():home();after()}
function banner(){if(!V.msg)return '';var m='<div class="note'+(V.bad?' bad':'')+'">'+E(V.msg)+'</div>';return m}

/* ---------- who ---------- */
function who(){var c=['','#2563eb','#0f766e','#b45309'];return '<main class="who"><h1>Al Quoz Stock</h1><p class="mut">Who is counting?</p>'+banner()+'<div class="people">'+[1,2,3].map(function(p){return '<button data-a="me" data-v="'+p+'"><i style="background:'+c[p]+'">'+X.PEOPLE[p][0]+'</i>'+X.PEOPLE[p]+'</button>'}).join('')+
 '<button data-a="pw" class="ad"><i>'+LOCK+'</i>Admin<small>Password</small></button></div>'+(V.pw?'<form id="pwf" class="pw"><label for="pwi">Admin password</label><div><input id="pwi" type="password" inputmode="numeric" autocomplete="current-password" autofocus><button class="main">Open</button></div><p id="pwm" class="err"></p></form>':'')+'</main>'}
var LOCK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',BACK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* ---------- staff ---------- */
function mine(i){var c=C[i.id];return c&&c[me]&&c[me].q!=null?c[me]:null}
function others(i){var c=C[i.id]||{};return [1,2,3].filter(function(p){return p!==me&&c[p]&&c[p].q!=null})}
// all numbers of one product: staff, and what the admin decided (staff phones get that as a plain number, see 'd:' rows)
function nums(id){var c=C[id],d=DEC[id];return me===4||!d?c:Object.assign({},c,{4:d})}
function closed(id){return D.alt.some(function(q){return q.some(function(o){return o.indexOf(id)>=0})&&q.some(function(o){return o.every(function(k){return !!X.pick(nums(k),null)})})})}
function st(i){return X.status(nums(i.id),i.fl,!!(i.fl&2)&&closed(i.id))}
function done(i){return st(i)==='cnt'}
function left(l){var o={r:0,ag:0,y:0};l.forEach(function(i){var s=st(i);if(s==='none')o.r++;else if(s==='again')o.ag++;else if(s==='cnt')o.y++});return o}
function leftTx(o){return [o.r?big(o.r)+' to count':'',o.ag?o.ag+' count again':''].filter(Boolean).join(', ')||(o.y?'Done':'None in Tally')}
function gi(g){var l=[];D.gp[g].forEach(function(x){l=l.concat(D.prods[x].l)});return l}
function face(x){var q=D.prods[x];return{ph:q[4],sh:q[2],col:q[3]}}
function gface(g){var l=D.gp[g],x=l.find(function(x){return D.prods[x][4]});if(x===undefined)x=l.find(function(x){return D.prods[x][2]!=='box'&&D.prods[x][2]!=='sheet'});return face(x===undefined?l[Math.floor(l.length/3)]:x)}
function addIds(){return Object.keys(ADD).filter(function(k){return !ADD[k].x})}
function allItems(){return D.items.concat(addIds().map(function(k){return addItem(+k)}))}
function addItem(k){var a=ADD[k];return{id:k,n:a.n,p:a.n,s:a.s,b:'',c:'',g:-1,sh:'box',col:'steel',ph:'',u:a.u,fl:0,add:1,h:X.norm(a.n+' '+a.s)}}
function lv(){var n=SY.pending().length,c=SY.ok&&!n?'on':SY.ok===false?'no':'';return '<p class="lv '+c+'">'+(c==='on'?'Live. Saved for everyone':c==='no'?(n?'No connection. '+n+(n===1?' count waits':' counts wait')+' on this phone':'No connection right now'):n?'Saving for everyone…':'Connecting…')+'</p>'}
function head(t,s,back){return '<header>'+(back?'<button class="ic" data-a="back" aria-label="Back">'+BACK+'</button>':'')+'<div><h1>'+E(t)+'</h1>'+(s?'<p>'+s+'</p>':'')+lv()+'</div>'+(back?'':'<button class="chip" data-a="switch">'+E(X.PEOPLE[me])+' ▾</button>')+'</header>'}
function searchBox(t){return '<div class="search"><input id="q" type="search" placeholder="'+E(t||'Search, like: elbow 1 1/2')+'" autocomplete="off" autocorrect="off" spellcheck="false" value="'+E(F.q)+'" aria-label="Search products"></div>'}
function tiles(l){return '<div class="groups">'+l.map(function(t){return '<button data-a="'+t.a+'" data-v="'+t.v+'">'+pic(t.f)+'<b>'+E(t.n)+'</b><small class="'+(t.o.r||t.o.ag||!t.o.y?'':'ok')+'">'+leftTx(t.o)+'</small></button>'}).join('')+'</div>'}
function body(h,t){return searchBox(t)+'<div id="res">'+(F.q.trim()?results():'')+'</div><div id="hm" '+(F.q.trim()?'hidden':'')+'>'+h+'</div>'}
function home(){var o={cnt:0,again:0,none:0,zero:0};D.items.forEach(function(i){o[st(i)]++});var my=allItems().filter(mine).length,ag=o.again;
 return '<main>'+head('Al Quoz Stock')+banner()+body('<div class="prog"><div><b>'+big(o.cnt)+'</b> counted</div><div><b>'+big(o.none)+'</b> still to count</div><span><i style="width:'+(o.cnt/(o.cnt+ag+o.none)*100).toFixed(1)+'%"></i></span><small>'+big(ag)+' more to count again. The other '+big(o.zero)+' show 0 stock.</small></div>'+
 '<div class="three"><button data-a="open" data-v="again" class="'+(ag?'warn':'')+'"><b>'+ag+'</b>Count again</button><button data-a="open" data-v="mine"><b>'+my+'</b>My counts</button>'+('<button data-a="open" data-v="all"><b>'+big(allItems().filter(anyone).length)+'</b>Everyone</button>')+'</div>'+
 tiles(D.depts.map(function(d,x){return{a:d.l.length>1?'dept':'group',v:d.l.length>1?x:d.l[0],n:d.n,f:gface(d.l.find(function(g){return gface(g).ph})||d.l[0]),o:left(d.l.reduce(function(a,g){return a.concat(gi(g))},[]))}}))+(addIds().length?'<button class="wide" data-a="open" data-v="adds">Added products ('+addIds().length+')</button>':'')+
 '<button class="wide" data-a="addp">+ Add a product that is not in the list</button>')+'</main>'}
function gname(g){var d=D.depts[D.gd[g]];return D.groups[g]===d.n?d.n:d.n+': '+D.groups[g]}
function intal(i){return i.tg===undefined?'':'In Tally under '+D.depts[i.tg].n}
function dept(){var d=D.depts[V.d];return '<main>'+head(d.n,'',1)+body(tiles(d.l.map(function(g){return{a:'group',v:g,n:D.groups[g],f:gface(g),o:left(gi(g))}})),'Search in '+d.n)+'</main>'}
function pbtn(x,n){var q=D.prods[x],o=left(q.l);return '<button class="prod" data-a="prod" data-v="'+x+'">'+pic(face(x))+'<span><b>'+E(q[0])+'</b><small>'+(n&&n<q.l.length?n+' of ':'')+q.l.length+' sizes</small></span><em class="'+(o.r||o.ag||!o.y?'':'ok')+'">'+leftTx(o)+'</em></button>'}
function results(){var w=X.words(F.q),l=allItems().filter(function(i){return(V.p==='home'||!i.add&&(V.p==='g'?i.g===V.g:D.gd[i.g]===V.d))&&X.find(H(i),w)});
 if(!l.length)return '<p class="mut c">Nothing found'+(V.p==='home'?'':' here')+'.</p>'+(V.p==='home'?'<button class="wide" data-a="addp">+ Add it as a new product</button>':'');
 // whole words first: tape before taper
 var wx=w.filter(function(x){return /^[a-z]{3,}$/.test(x)}),wh=function(i){var h=' '+H(i)+' ';return wx.every(function(x){return h.indexOf(' '+x+' ')>=0||h.indexOf(' '+x+'s ')>=0||/s$/.test(x)&&h.indexOf(' '+x.slice(0,-1)+' ')>=0})};if(wx.length)l=l.filter(wh).concat(l.filter(function(i){return !wh(i)}));
 if(l.length<=25)return '<div class="list">'+l.map(function(i){return row(i,1)}).join('')+'</div>';
 var m={},o=[];l.forEach(function(i){var k=i.add?'a'+i.id:i.px;if(!m[k]){m[k]=[];o.push(k)}m[k].push(i)});
 return '<div class="list">'+o.slice(0,60).map(function(k){return m[k].length===1?row(m[k][0],1):pbtn(k,m[k].length)}).join('')+'</div>'+(o.length>60?'<p class="mut c">'+(o.length-60)+' more. Type the size too.</p>':'')}
function group(){return '<main>'+head(D.groups[V.g],'',1)+body('<div class="list">'+D.gp[V.g].map(function(x){var l=D.prods[x].l;return l.length===1?row(l[0],1):pbtn(x)}).join('')+'</div>','Search in '+D.groups[V.g])+'</main>'}
/* sizes of one product under headings: by brand or colour when there is one, else a long list of bolts by M6, M8, ... */
function parts(l){var v={},n=0;l.forEach(function(i){if(!v[i.b]){v[i.b]=1;n++}});
 var byB=n>1&&l.length/n>=1.5,f=function(i){return /^(#?M?[\d.½¼¾⅜⅝⅛⅞]+(?:"| mm)?) x /.exec(i.s)},byS=!byB&&l.length>20&&l.filter(f).length>l.length*.8,o=[],m={};
 l.forEach(function(i){var k=byB?i.b||(l.some(function(z){return z.b==='Cosmoplast'})?'Plain':'No name'):byS?(f(i)||['','Other'])[1]:'';if(!m[k]){m[k]=[];o.push(k)}m[k].push(i)});
 return{by:byB?'b':byS?'s':'',l:o.map(function(k){return[k,m[k]]})}}
function product(){var q=D.prods[V.n],l=q.l,P=parts(l),h=P.l.length>1;return '<main>'+head(q[0],'Type the number next to each size',1)+'<div class="bigpic">'+pic(face(V.n))+(q[4]?'':'<small>Drawing, no photo yet</small>')+'</div>'+
 (h&&l.length>12?'<div class="jump">'+P.l.map(function(p,x){return '<button data-a="jump" data-v="'+x+'">'+E(p[0])+'</button>'}).join('')+'</div>':'')+
 '<div class="list sizes">'+P.l.map(function(p,x){return(h?'<h2 id="h'+x+'">'+E(p[0])+'</h2>':'')+p[1].map(function(i){return row(i,0,P.by==='b')}).join('')}).join('')+'</div></main>'}
function anyone(i){var c=C[i.id];return !!c&&[1,2,3].some(function(p){return c[p]&&c[p].q!=null})}
function last(i){var c=C[i.id]||{};return Math.max.apply(null,[0].concat([1,2,3].map(function(p){return c[p]&&c[p].q!=null?c[p].t:0})))}
function lists(){var t={again:'Count again',mine:'My counts',all:'Everyone\'s counts',adds:'Added products'}[V.p],l=V.p==='adds'?addIds().map(function(k){return addItem(+k)}):allItems().filter(V.p==='again'?function(i){return st(i)==='again'||i.fl&2&&mine(i)}:V.p==='all'?anyone:mine);
 if(V.p==='mine')l.sort(function(a,b){return mine(b).t-mine(a).t});if(V.p==='all')l.sort(function(a,b){return last(b)-last(a)});var g=-9;
 return '<main>'+head(t,V.p==='again'?'The count book is not clear for these, or two people wrote different numbers. Count them on the shelf.':l.length+(l.length===1?' product':' products'),1)+(l.length?'<div class="list">'+l.slice(0,300).map(function(i){var h=V.p==='again'&&i.g!==g?'<h2>'+E(D.groups[g=i.g])+'</h2>':'';return h+row(i,1)}).join('')+'</div>'+(l.length>300?'<p class="mut c">The newest 300 are shown.</p>':''):'<p class="mut c">Nothing here.</p>')+(V.p==='adds'?'<button class="wide" data-a="addp">+ Add a product that is not in the list</button>':'')+''+'</main>'}
function state(i){var m=mine(i),o=others(i).map(function(p){return X.PEOPLE[p]+': '+fmt(C[i.id][p].q)}),d=nums(i.id),w=d?X.pick(d,null):null,ad=w&&w.src==='admin',s=st(i);if(ad)o.push('Admin: '+fmt(w.q));
 var t=m?o.length?'You: '+fmt(m.q)+' · '+o.join(' · '):SY.sent('c:'+me+':'+i.id,m.t)?'Saved for everyone':'Saved on this phone':o.join(' · ');
 if(w&&s==='again')return '<em class="wn">'+E(t)+'. Count again</em>';if(t)return '<em class="ok">'+E(t)+'</em>';
 return s==='again'?'<em class="wn">Count again</em>':s==='cnt'?'<em class="ok">Count book'+(D.book[i.id]==null?'':': '+fmt(D.book[i.id]))+'</em>':i.add?'<em>New product</em>':s==='none'?'<em>To count</em>':''}
function row(i,full,inB){var m=mine(i),z=[i.s,i.c,inB?'':i.b].filter(Boolean),t=z.length?z.shift():inB&&i.b||i.p,s=full?sub(i):z.join(' · ');return '<div class="row'+(m?' has':'')+'" data-id="'+i.id+'">'+(full?pic(i):'')+'<label for="n'+i.id+'"><b class="'+(!full&&t.length>14?'sm':'')+'">'+E(full?i.p:t)+'</b>'+(full&&i.s?'<strong>'+E(i.s)+'</strong>':'')+(s?'<small>'+E(s)+'</small>':'')+(i.fl&8?'<small class="nm">'+E(i.n)+'</small>':'')+(intal(i)?'<small>'+E(intal(i))+'</small>':'')+'<span class="st">'+state(i)+'</span></label><span class="num"><input id="n'+i.id+'" data-n inputmode="decimal" enterkeyhint="next" autocomplete="off" value="'+(m?fmt(m.q):'')+'" aria-label="'+E(label(i))+', number in '+E(i.u)+'"><small>'+E(i.u)+'</small></span><div class="strip" hidden></div></div>'}
// open the helper strip under the row in use: unit, pack size, add more
function strip(r,i){var m=mine(i);if(!ed||ed.id!==i.id){ed={id:i.id,base:0,mult:1,kind:'one'}}
 var s=r.querySelector('.strip'),pc=i.u==='pcs'||i.u==='pairs',tot='';if(ed.kind!=='one'||ed.base){var v=X.num(r.querySelector('[data-n]').value),q=m?m.q:null;tot='<p>'+(ed.base?fmt(ed.base)+' + ':'')+(v==null?'…':fmt(v))+(ed.kind!=='one'?' × '+(ed.mult||'?'):'')+' = <b>'+(v==null||!ed.mult?'…':fmt(ed.base+v*ed.mult)+' '+E(i.u))+'</b></p>'}
 function b(k,t){return '<button data-a="unit" data-v="'+k+'" class="'+(ed.kind===k?'on':'')+'">'+t+'</button>'}
 s.innerHTML='<div>'+b('one',i.u==='pcs'?'Pieces':'In '+E(i.u))+(pc?b('dz','Dozen'):'')+b('box',i.u==='m'?'Roll of':'Box of')+(ed.kind==='box'?'<input id="pk" inputmode="decimal" placeholder="?" aria-label="How many in one" value="'+(ed.mult||'')+'">':'')+(m&&!ed.base?'<button data-a="more" class="mo">+ Add more</button>':'')+'</div>'+tot+(i.add||i.fl&8?'':'<small class="nm">'+E(i.n)+'</small>');s.hidden=false}
function write(i,q){var c=C[i.id]||(C[i.id]={}),o=c[me];if(q==null&&!o)return;if(o&&o.q===q)return;c[me]={q:q,t:Math.max(SY.now(),o?o.t+1:0)};put('C',C);SY.soon()}
function typed(r){var i=IT[+r.dataset.id]||addItem(+r.dataset.id),n=r.querySelector('[data-n]'),v=X.num(n.value),bad=n.value.trim()!==''&&v==null;n.classList.toggle('bad',bad);if(bad)return;
 var wait=ed&&ed.id===i.id&&(v==null?ed.kind!=='one'&&(!ed.w||ed.pk):!ed.mult);if(wait){strip(r,i);var pk=$('pk');if(ed.pk&&pk){pk.focus();pk.setSelectionRange(pk.value.length,pk.value.length)}return}
 if(v!=null&&ed&&ed.id===i.id)v=X.r2(ed.base+v*ed.mult);else if(v==null&&ed&&ed.base)v=ed.base;
 if(ed&&ed.id===i.id)ed.w=1;write(i,v);r.classList.toggle('has',!!mine(i));r.querySelector('.st').innerHTML=state(i);
 var p=r.querySelector('.strip p'),act=document.activeElement;if(ed&&(ed.kind!=='one'||ed.base)){strip(r,i);if(act&&act.id==='pk'){var k=$('pk');k.focus();k.setSelectionRange(k.value.length,k.value.length)}}else if(!r.querySelector('.mo')&&mine(i)&&p)p.remove();clearTimeout(typed.t);typed.t=setTimeout(HOOK.state,300)}
function closeStrip(){if(!ed)return;var r=app.querySelector('.row[data-id="'+ed.id+'"]');if(r){var i=IT[ed.id]||(ADD[ed.id]&&addItem(ed.id));r.querySelector('.strip').hidden=true;var m=i&&mine(i);r.querySelector('[data-n]').value=m?fmt(m.q):''}ed=null}
function sheet(h){closeSheet();var d=document.createElement('div');d.id='sheet';d.innerHTML='<div class="bg" data-a="close"></div><div class="sh" role="dialog" aria-modal="true"><button class="x" data-a="close" aria-label="Close">✕</button>'+h+'</div>';document.body.appendChild(d)}
function closeSheet(){var s=$('sheet');if(s)s.remove()}

/* ---------- admin ---------- */
function calc(){var R={},open=[];
 D.items.forEach(function(i){var r=X.pick(C[i.id],A.book[i.id]),t=A.tally[i.id]||0;R[i.id]={i:i,t:t,r:r,q:r?r.q:null,d:r&&r.q!=null?X.r2(r.q-t):null,note:A.note[i.id]||''}});
 function book(id){return !R[id].r||R[id].r.src==='book'}
 A.q.forEach(function(q,x){
  if(q.t==='one'){if(book(q.id)){open.push({q:q,x:x});var r=R[q.id];r.dbt=1;if(q.opts.length>1){r.q=r.d=null;r.txt=q.opts.join(' or ')+'?'}else if(r.q==null){r.q=q.opts[0];r.d=X.r2(r.q-r.t)}}}
  else if(q.t==='pair'){var a=R[q.id],b=R[q.b],ba=book(q.id),bb=book(q.b);if(ba||bb){open.push({q:q,x:x});if(ba&&bb){a.dbt=b.dbt=1;a.q=q.total;a.d=X.r2(q.total-a.t-b.t);a.txt=q.total+' both';a.note=(q.la||'Plain')+' and '+(q.lb||'Cosmoplast').toLowerCase()+' counted together: '+q.total+'. Tally has '+a.t+' + '+b.t+'.';b.q=null;b.d=null;b.txt='with '+(q.la||'plain').toLowerCase();b.cnt=1}else{var z=ba?a:b;z.dbt=1;z.q=z.d=null;z.txt='?'}}}
  else{var ids=[];q.opts.forEach(function(o){Object.keys(o.set).forEach(function(k){if(ids.indexOf(k)<0)ids.push(k)})});if(!q.opts.some(function(o){return Object.keys(o.set).every(function(k){return !book(k)})})){open.push({q:q,x:x});ids.forEach(function(k){if(book(k))R[k].dbt=1})}}});
 A.eq.forEach(function(e){if(book(e[0])&&book(e[1])){[e[0],e[1]].forEach(function(k){var r=R[k];r.q=r.t;r.d=0;r.eq=1;r.note='Plain and Cosmoplast counted together: '+e[2]+', the same as both Tally lines.'})}});
 D.items.forEach(function(i){var r=R[i.id];if(r.r&&r.r.clash){r.dbt=1;open.unshift({clash:r.r.clash,i:i})}});
 D.items.forEach(function(i){R[i.id].dbt=st(i)==='again'?1:0});
 return{R:R,l:D.items.map(function(i){return R[i.id]}),open:open}}
function isCounted(r){return st(r.i)==='cnt'}
var CC=null;
function admin(){CC=calc();var t=V.t||'list',n=CC.open.length;
 return '<main class="wide"><header><div><h1>Al Quoz Stock</h1><p>Admin</p>'+lv()+'</div><button class="chip" data-a="menu">More ▾</button></header>'+banner()+'<nav>'+[['list','List'],['doubts','Doubts'+(n?' <i>'+n+'</i>':'')],['extra','Not in Tally'],['tally','Put in Tally']].map(function(x){return '<button data-a="tab" data-v="'+x[0]+'" class="'+(t===x[0]?'on':'')+'">'+x[1]+'</button>'}).join('')+'</nav>'+(t==='doubts'?doubts():t==='extra'?extra():t==='tally'?tally():list())+'</main>'}
var FL={all:['All',function(){return 1}],cnt:['Counted',isCounted],again:['Count again',function(r){return st(r.i)==='again'}],none:['Still to count',function(r){return st(r.i)==='none'}],zero:['Tally shows 0',function(r){return st(r.i)==='zero'}],same:['Same as Tally',function(r){return isCounted(r)&&r.d===0}],more:['More than Tally',function(r){return isCounted(r)&&r.d>0}],less:['Less than Tally',function(r){return isCounted(r)&&r.d<0}]};
function tile(k){return '<button data-a="flt" data-v="'+k+'" class="'+k+(F.f===k?' on':'')+'"><b>'+big(CC.l.filter(FL[k][1]).length)+'</b>'+FL[k][0]+'</button>'}
function got(){var n=[1,2,3].map(function(p){return Object.keys(C).filter(function(k){return C[k][p]&&C[k][p].q!=null}).length}),bk=CC.l.filter(function(r){return isCounted(r)&&(!r.r||r.r.src==='book')}).length,ad=CC.l.filter(function(r){return r.r&&r.r.src==='admin'}).length;
 return '<div class="got"><b>Where the counts came from</b><p><span>Count book <i>'+big(bk)+'</i></span>'+[1,2,3].map(function(p){return '<span class="'+(n[p-1]?'':'z')+'">'+X.PEOPLE[p]+' <i>'+big(n[p-1])+'</i></span>'}).join('')+(ad?'<span>Admin <i>'+big(ad)+'</i></span>':'')+'</p>'+'<small>New counts come in by themselves while it says Live at the top.</small>'+(A.extra.length?'<small>'+A.extra.length+' more lines in the count book are not in any Tally list. They are under "Not in Tally".</small>':'')+'</div>'}
function list(){return '<div class="sum"><div class="tiles t5">'+['all','cnt','again','none','zero'].map(tile).join('')+'</div><p class="of">The '+big(CC.l.filter(isCounted).length)+' counted:</p><div class="tiles t3">'+['same','more','less'].map(tile).join('')+'</div></div>'+got()+searchBox()+'<p class="pr">Al Quoz stock, '+new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})+'. '+FL[F.f][0]+'.</p><div id="tb">'+table()+'</div>'}
function table(all){var w=X.words(F.q),l=CC.l.filter(FL[F.f][1]),b='';if(w.length)l=l.filter(function(r){return X.find(H(r.i),w)});
 if(!l.length)return '<p class="mut c">Nothing found.</p>';
 if(V.ag!=null&&!w.length&&!all){l=l.filter(function(r){return r.i.g===V.ag});b='<button class="bk1" data-a="ag">'+BACK+'All groups</button><h2 class="gh">'+E(gname(V.ag))+'</h2>';if(!l.length)return b+'<p class="mut c">Nothing here.</p>'}
 else if(l.length>700&&!all)return index(l);
 var g=-1,px=-1,cnt={};l.forEach(function(r){cnt[r.i.px]=(cnt[r.i.px]||0)+1});
 return b+'<table><thead><tr><th>Product and size</th><th class="n">Tally</th><th class="n">Counted</th><th class="n">Diff<span class="lg">erence</span></th></tr></thead><tbody>'+l.map(function(r){var i=r.i,h='',one=cnt[i.px]===1;
  if(i.g!==g){g=i.g;if(!b)h+='<tr class="g"><td colspan="4">'+E(gname(g))+'</td></tr>'}
  if(!one&&i.px!==px)h+='<tr class="p"><td colspan="4"><div>'+pic(face(i.px),'sm')+'<b>'+E(i.p)+'</b></div></td></tr>';px=i.px;
  var z=[i.s,i.b,i.c].filter(Boolean),t=z.shift();
  return h+'<tr data-a="item" data-v="'+i.id+'" tabindex="0" class="'+(one?'':'sz')+'"><td>'+(one?pic(i,'sm')+'<span><b>'+E(i.p)+'</b>'+(i.s?'<strong>'+E(i.s)+'</strong>':'')+(sub(i)?'<small>'+E(sub(i))+'</small>':''):'<span><b>'+E(t||i.n)+'</b>'+(z.length?'<small>'+E(z.join(' · '))+'</small>':''))+(i.fl&8?'<small>Twice in Tally: '+E(i.n)+'</small>':'')+(intal(i)?'<small>'+E(intal(i))+'</small>':'')+(r.dbt?'<em class="wn">Not sure</em>':'')+'</span></td><td class="n">'+fmt(r.t)+'<small>'+E(i.u)+'</small></td><td class="n">'+(r.txt?'<span class="tx">'+E(r.txt)+'</span>':r.q==null?'<span class="mut">–</span>':fmt(r.q)+(r.r&&r.r.src==='staff'?'<small>'+X.PEOPLE[r.r.by]+'</small>':''))+'</td><td class="n d '+(r.d>0?'up':r.d<0?'dn':'')+'">'+(r.d==null?'':sg(r.d))+'</td></tr>'}).join('')+'</tbody></table>'}
// too many lines for one page: show the groups, tap one to open it
function index(l){var m={};l.forEach(function(r){var x=m[r.i.g]||(m[r.i.g]=[0,0]);x[0]++;if(isCounted(r))x[1]++});
 return D.depts.map(function(d){var o=d.l.filter(function(g){return m[g]});return o.length?'<div class="list ix"><h2>'+E(d.n)+'</h2>'+o.map(function(g){return '<button class="prod" data-a="ag" data-v="'+g+'">'+pic(gface(g),'sm')+'<span><b>'+E(D.groups[g])+'</b></span><em>'+(F.f==='all'?m[g][1]+' of ':'')+m[g][0]+'</em></button>'}).join('')+'</div>':''}).join('')}
function item(id){var r=CC.R[id],i=r.i,c=C[id]||{},b=A.book[id];
 sheet('<div class="ih">'+pic(i)+'<div><h2>'+E(i.p)+' '+E(i.s||sub(i))+'</h2><small>In Tally: '+E(A.exact[id]||i.n)+'</small></div></div><table class="mini"><tr><td>Tally</td><td class="n">'+fmt(r.t)+' '+E(i.u)+'</td></tr>'+(b!==undefined&&b!==null?'<tr><td>Count book</td><td class="n">'+fmt(b)+'</td></tr>':'')+[1,2,3,4].filter(function(p){return c[p]&&c[p].q!=null}).map(function(p){return '<tr><td>'+X.PEOPLE[p]+' <small>'+when(c[p].t)+'</small></td><td class="n">'+fmt(c[p].q)+'</td></tr>'}).join('')+'</table>'+(r.note?'<p class="mut">'+E(r.note)+'</p>':'')+
 '<form id="fin" data-id="'+id+'"><label for="fi">Right number, if it needs changing</label><div><input id="fi" inputmode="decimal" autocomplete="off" value="'+(c[4]&&c[4].q!=null?fmt(c[4].q):'')+'"><button class="main">Save</button></div></form>')}
function decide(id,q){var c=C[id]||(C[id]={}),s=[1,2,3,4].map(function(p){return c[p]?c[p].t+1:0});c[4]={q:q,t:Math.max.apply(null,[SY.now()].concat(s))};put('C',C);SY.soon()}
function doubts(){if(!CC.open.length)return '<p class="mut c">No doubts left.</p>';
 return '<p class="lead">'+CC.open.length+(CC.open.length===1?' question':' questions')+' about the '+CC.l.filter(FL.again[1]).length+' products under "Count again". Answer here, or let the staff count them again: that settles it too.</p><div class="cards">'+CC.open.map(function(o,x){
  if(o.clash){var s=o.clash,tot=X.r2(s.reduce(function(a,b){return a+b.q},0));return '<section data-x="'+x+'"><h3>'+E(label(o.i))+'</h3><p>'+s.map(function(z){return X.PEOPLE[z.p]+' counted <b>'+fmt(z.q)+'</b>'}).join(', ')+'.</p><div>'+s.map(function(z){return '<button data-a="ans" data-v="'+z.q+'">'+fmt(z.q)+' is right</button>'}).join('')+'<button data-a="ans" data-v="'+tot+'">Two places, add them: '+fmt(tot)+'</button></div>'+other()+'</section>'}
  var q=o.q,i=IT[q.id],im='<div class="bk"><img class="book" src="'+q.img+'" alt="The line in the count book"></div>';
  if(q.t==='one')return '<section data-x="'+x+'"><h3>'+E(label(i))+'</h3><p>Tally <b>'+fmt(A.tally[q.id]||0)+'</b>. The book looks like <b>'+q.opts.join(' or ')+'</b>. '+E(q.why)+'</p>'+im+'<div>'+q.opts.map(function(v){return '<button data-a="ans" data-v="'+v+'">'+v+' is right</button>'}).join('')+'</div>'+other()+'</section>';
  if(q.t==='pick')return '<section data-x="'+x+'"><h3>'+E(q.title)+'</h3><p>'+E(q.why)+'</p>'+im+'<div>'+q.opts.map(function(v,j){return '<button data-a="ans" data-v="'+j+'">'+E(v.l)+'</button>'}).join('')+'</div></section>';
  return '<section data-x="'+x+'"><h3>'+E(i.p+' '+i.s)+'</h3><p>The book has one number, <b>'+q.total+'</b>, but Tally has two lines: '+E((q.la||'plain').toLowerCase())+' <b>'+fmt(A.tally[q.id]||0)+'</b> and '+E(q.lb||'Cosmoplast')+' <b>'+fmt(A.tally[q.b]||0)+'</b>. '+E(q.why)+'</p>'+im+'<form class="oth two"><label>'+E(q.la||'Plain')+'<input inputmode="decimal" autocomplete="off"></label><label>'+E(q.lb||'Cosmoplast')+'<input inputmode="decimal" autocomplete="off"></label><button class="main">Save</button></form></section>'}).join('')+'</div>'}
function other(){return '<form class="oth"><label>Other number<input inputmode="decimal" autocomplete="off"></label><button>Save</button></form>'}
function answer(x,v,w){var o=CC.open[x],q=o.q;if(o.clash)decide(o.i.id,v);else if(q.t==='pick'){var s=q.opts[v].set;Object.keys(s).forEach(function(k){decide(k,s[k])})}else if(q.t==='pair'){decide(q.id,v);decide(q.b,w)}else decide(q.id,v);V.msg='';draw1();toast('Saved. '+(CC.open.length?CC.open.length+' left.':'All doubts settled.'))}
function addRows(){return addIds().map(function(k){var r=X.pick(C[k],null);return[ADD[k].n,ADD[k].s,r?fmt(r.q)+' '+ADD[k].u:'–',r?r.clash?r.clash.map(function(z){return X.PEOPLE[z.p]+' '+fmt(z.q)}).join(', '):X.PEOPLE[r.by]:'nobody yet',+k]})}
function extra(){var a=addRows();return '<p class="lead">Counted in the shop, but not in any of the Tally lists. Make the item in Tally first, then they can go in.</p><table><thead><tr><th>Product</th><th>Size</th><th class="n">Counted</th></tr></thead><tbody>'+a.concat(A.extra).map(function(r){return '<tr><td><b>'+E(r[0])+'</b><small>'+E(r[4]?'Added in the app. Counted by '+r[3]:r[3])+'</small>'+(r[4]?'<button class="rm" data-a="rma" data-v="'+r[4]+'">Remove</button>':'')+'</td><td>'+E(r[1])+'</td><td class="n">'+E(r[2])+'</td></tr>'}).join('')+'</tbody></table><button class="wide" data-a="addp">+ Add a product</button>'}
/* what goes to Tally: every settled number. Book numbers equal to Tally are left out; staff counts always go in. */
function ready(){var o=[],same=0,miss=0;CC.l.forEach(function(r){if(r.dbt){miss++;return}if(r.eq){same++;return}if(!r.r||r.q==null)return;var c=C[r.i.id]||{},st=[1,2,3].filter(function(p){return c[p]&&c[p].q!=null}).map(function(p){return c[p].t}),inBook=A.book[r.i.id]!==undefined;
  var d=st.length?X.day(Math.max.apply(null,st)):r.r.src==='admin'&&!inBook&&!bookDoubt(r.i.id)?X.day(r.r.t):T.date;if(!st.length&&r.d===0){same++;return}
  var x={id:r.i.id,name:A.exact[r.i.id]||r.i.n,unit:A.unit[r.i.id],q:r.q,d:d,t:r.t};x.done=T.exp[x.id]===x.q+'|'+x.d;o.push(x)});return{l:o,same:same,miss:miss}}
function bookDoubt(id){return A.q.some(function(q){return q.id===id||q.b===id||(q.opts&&q.opts[0].set&&q.opts.some(function(o){return o.set[id]!==undefined}))})}
function tally(){var r=ready(),todo=r.l.filter(function(x){return !x.done}),te=r.l.find(function(x){return x.id===A.test})||todo[0],rest=todo.filter(function(x){return !te||T.test||x.id!==te.id}),ok=T.date&&T.god.trim(),g=todo.filter(function(x){return A.guess.indexOf(x.id)>=0}).length,dn=r.l.length-todo.length;
 return '<p class="lead">Tally can read all the numbers from one file, so nobody types them. Do this on the computer that has Tally.</p><ol class="steps">'+
 '<li><h3>Fill these two</h3><label>Day the count book was written<input type="date" id="td" value="'+E(T.date)+'"></label><label>Godown name in Tally<input id="tg" value="'+E(T.god)+'" autocomplete="off"></label><small>Keep "Main Location" if the shop does not use godowns.</small></li>'+
 '<li class="'+(ok?'':'off')+'"><h3>Try one product first</h3>'+(T.test?'<p class="good">Done, the test worked.</p>':te?'<p>Back up the company in Tally. Download the test file and put it in <b>D:\\Tallyprime_export</b> with the Tallyprime_export button next to Tally. In Tally press <b>Alt+O</b>, <b>Transactions</b>. At File Format press the <b>down arrow 2 times to XML</b>, then Enter. Do not paste anything there. Press Enter at File Path, and pick the file from the list. At Backup Data Path choose <b>Specify Path</b> and type D:\\Tallyprime_export, so it does not ask for a login.</p><button class="main" data-a="dt" '+(ok?'':'disabled')+'>Download test file</button><p>Now look at <b>'+E(te.name)+'</b> in Tally. It was '+fmt(te.t)+' and should be <b>'+fmt(te.q)+'</b>, plus or minus anything bought or sold after the count day.</p><button data-a="tok" '+(ok?'':'disabled')+'>Yes, it changed</button>':'<p>Nothing to test yet.</p>')+'</li>'+
 '<li class="'+(ok&&T.test?'':'off')+'"><h3>Put in the rest</h3><p><b>'+rest.length+'</b> products in this file.'+(r.miss?' '+r.miss+' doubtful lines are left out until they are settled.':'')+' '+r.same+' already match and do not need it.'+(dn?' '+dn+(dn===1?' is':' are')+' already in Tally.':'')+'</p>'+(g?'<p class="mut">Tally showed no stock for '+g+' of these, so their unit is my guess. If Tally refuses one, its name is in the Tally.imp file.</p>':'')+'<button class="main" data-a="df" '+(ok&&T.test&&rest.length?'':'disabled')+'>Download the full file</button><p>Import it the same way, once. Then press:</p><button data-a="fok" '+(T.last?'':'disabled')+'>It is in Tally now</button><small>After this, the next file has only new counts.</small></li></ol>'+(Object.keys(T.exp).length?'<button class="wide" data-a="texp">Start the Tally files again from zero</button>':'')}
function save(n,t,ty){var a=document.createElement('a');a.href=URL.createObjectURL(t instanceof Blob?t:new Blob([t],{type:ty}));a.download=n;document.body.appendChild(a);a.click();a.remove()}
function file(test){var r=ready().l.filter(function(x){return !x.done}),te=r.find(function(x){return x.id===A.test})||r[0];r=test?[te]:r;T[test?'tl':'last']=r.map(function(x){return[x.id,x.q+'|'+x.d]});put('tally',T);save(test?'tally-TEST-one-item.xml':'tally-stock-count.xml',X.xml(r,T.god,test?'Stock count test, one item':'Al Quoz stock count'),'application/xml')}
function excel(){var h=['Product','Size','Brand / code','Name in Tally','Unit','Tally','Counted','Difference','Counted by','Note'];save('Al-Quoz-stock-'+X.day(Date.now())+'.xlsx',AQ_XLSX.make([{name:'Stock',widths:[34,18,18,44,9,10,12,12,14,50],rows:[h].concat(CC.l.map(function(r){return[r.i.p,r.i.s,sub(r.i),A.exact[r.i.id]||r.i.n,r.i.u,r.t,r.txt||(r.q==null?'':r.q),r.d==null?'':r.d,r.r&&isCounted(r)?X.PEOPLE[r.r.by]:'',(r.dbt?'Not sure. ':'')+r.note]}))},{name:'Not in Tally',widths:[40,20,14,40],rows:[['Product','Size','Counted','Note']].concat(addRows().map(function(a){return[a[0],a[1],a[2],'Added in the app. Counted by '+a[3]]}),A.extra)}]))}

/* ---------- actions ---------- */
var ACT={
 me:function(v){me=+v;put('me',me);go({p:'home',msg:V.msg,bad:V.bad},1)},
 pw:function(){V.pw=1;draw1();$('pwi').focus()},
 'switch':function(){me=0;put('me',0);go({p:'home'},1)},
 back:function(){if(history.state&&V.p!=='home')history.back();else go({p:'home'},1)},
 dept:function(v){go({p:'d',d:+v})},group:function(v){go({p:'g',g:+v})},prod:function(v){go({p:'p',n:+v})},
 jump:function(v){var e=$('h'+v);scrollTo({top:e.getBoundingClientRect().top+scrollY-8,behavior:'smooth'})},
 ag:function(v){if(v===undefined){if(V.pu)history.back();else{V.ag=null;draw1()}}else go({p:'home',t:'list',ag:+v,pu:1})},open:function(v){go({p:v})},
 close:closeSheet,
 unit:function(v,b){var r=b.closest('.row');var i=IT[ed.id]||addItem(ed.id),n=r.querySelector('[data-n]'),m=mine(i);ed.kind=v;ed.mult=v==='one'?1:v==='dz'?12:0;ed.pk=0;ed.w=0;
  // a number saved earlier stays as it is: a dozen or a box starts with an empty field, and only a new full number replaces it
  if(!ed.typed&&!ed.base)n.value=v==='one'&&m?fmt(m.q):'';strip(r,i);if(v==='box')$('pk').focus();else n.focus();if(ed.typed)typed(r)},
 more:function(v,b){var r=b.closest('.row'),i=IT[ed.id]||addItem(ed.id);ed.base=mine(i).q;ed.kind='one';ed.mult=1;var n=r.querySelector('[data-n]');n.value='';n.focus();strip(r,i)},
 addp:function(){var q=F.q;sheet('<h2>Add a product</h2><form id="addf"><label>Name<input id="an" maxlength="60" autocomplete="off" value="'+E(q)+'"></label><label>Size<input id="as" maxlength="30" autocomplete="off" placeholder="Leave empty if none"></label><div class="two"><label>Number<input id="aq" inputmode="decimal" autocomplete="off"></label><label>Unit<select id="au"><option>pcs</option><option>dozen</option><option>boxes</option><option>packets</option><option>pairs</option><option>m</option><option>rolls</option><option>sets</option><option>kg</option></select></label></div><p class="err" id="am"></p><button class="main big">Add</button></form>')},
 tab:function(v){go({p:'home',t:v},1)},flt:function(v){F.f=v;draw1()},item:function(v){item(+v)},
 ans:function(v,b){answer(+b.closest('section').dataset.x,+v)},
 menu:function(){sheet('<h2>More</h2><button class="wide" data-a="xl">Download Excel</button><button class="wide" data-a="pdf">Print or save as PDF</button><button class="wide" data-a="bsave">Save a backup of all counts</button><button class="wide" data-a="bopen">Open a backup</button><button class="wide" data-a="logout">Lock admin</button>')},
 xl:function(){closeSheet();excel()},pdf:function(){closeSheet();V.t='list';if(F.f==='all')F.f='cnt';draw1();$('tb').innerHTML=table(1);setTimeout(function(){print()},400)},
 bsave:function(){closeSheet();save('Al-Quoz-counts-backup-'+X.day(Date.now())+'.json',JSON.stringify({aq:1,C:C,ADD:ADD,T:T}),'application/json')},
 bopen:function(){closeSheet();var f=document.createElement('input');f.type='file';f.accept='.json,application/json';f.onchange=async function(){try{var o=JSON.parse(await f.files[0].text());if(o.aq!==1||!o.C)throw 0;var r=[];Object.keys(o.C).forEach(function(k){[1,2,3,4].forEach(function(p){var c=o.C[k][p];if(c&&typeof c.t==='number'&&(c.q===null||typeof c.q==='number'))r.push({p:p,id:+k,q:c.q,t:c.t})})});Object.keys(o.ADD||{}).forEach(function(k){var a=o.ADD[k];if(!ADD[k])ADD[k]={n:String(a.n),s:String(a.s),u:String(a.u),t:a.t>0?a.t:1}});var n=X.merge(C,r);if(o.T&&!Object.keys(T.exp).length){T=Object.assign(T,o.T);put('tally',T)}put('C',C);put('add',ADD);SY.soon();draw1();toast(n?n+' counts added.':'These counts were already here.')}catch(e){toast('This is not a stock backup file.',1)}};f.click()},
 rma:function(v){var a=ADD[v];if(!a)return;sheet('<h2>Remove '+E(a.n+' '+a.s)+'?</h2><p class="mut">It disappears for everybody. Use this only for a mistake.</p><button class="main big" data-a="rmy" data-v="'+E(v)+'">Yes, remove it</button><button class="wide" data-a="close">No, keep it</button>')},
 rmy:function(v){var a=ADD[v];closeSheet();if(!a)return;a.x=1;a.t=Math.max(SY.now(),(a.t||1)+1);put('add',ADD);SY.soon();draw1();toast('Removed.')},
 logout:function(){AK=null;SY.admin(null);try{sessionStorage.removeItem('aqs-ak');LS.removeItem('aqs-ak')}catch(e){}A=null;closeSheet();ACT['switch']()},
 dt:function(){file(1)},df:function(){file(0);draw1()},
 tok:function(){var l=T.tl||[];if(!l.length)return toast('Download the test file first.',1);l.forEach(inTally);T.test=1;keepT();draw1()},
 fok:function(){(T.last||[]).forEach(inTally);T.last=null;keepT();draw1();toast('Saved. The next file has only new counts.')},
 texp:function(){T.exp={};T.et={};T.rs=SY.now();T.test=0;T.last=T.tl=null;keepT();draw1()}
};
function keepT(){T.t=Math.max(SY.now(),T.t+1);put('tally',T);SY.soon()}
function inTally(x){T.exp[x[0]]=x[1];T.et[x[0]]=Math.max(SY.now(),(T.et[x[0]]||0)+1)}
document.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(b&&!b.disabled){e.preventDefault();ACT[b.dataset.a](b.dataset.v,b)}});
document.addEventListener('focusin',function(e){var r=e.target.closest&&e.target.closest('.row');if(!r){if(e.target.id==='q')closeStrip();return}if(!e.target.matches('[data-n]'))return;var id=+r.dataset.id;if(ed&&ed.id!==id)closeStrip();if(!ed){strip(r,IT[id]||addItem(id));e.target.select()}});
document.addEventListener('input',function(e){var t=e.target;if(t.matches('[data-n]')){if(ed){ed.typed=1;ed.pk=0}return typed(t.closest('.row'))}
 if(t.id==='pk'){ed.mult=X.num(t.value)||0;ed.pk=1;return typed(t.closest('.row'))}
 if(t.id==='q'){F.q=t.value;clearTimeout(F.t);F.t=setTimeout(function(){if(!$('q'))return;if(me===4)$('tb').innerHTML=table();else{$('res').innerHTML=F.q.trim()?results():'';$('hm').hidden=!!F.q.trim();if(!F.q.trim())around()}},D.items.length>2000?140:0);return}
 if(t.id==='tg'||t.id==='td'){T[t.id==='tg'?'god':'date']=t.value;keepT()}});
document.addEventListener('change',function(e){if(e.target.id==='td'||e.target.id==='tg')draw1()});
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeSheet();if(e.key!=='Enter')return;if(e.target.matches('tr[data-a]'))return item(+e.target.dataset.v);if(!e.target.matches('[data-n],#pk'))return;e.preventDefault();var l=[].slice.call(app.querySelectorAll('[data-n]')),n=l[l.indexOf(e.target.closest('.row').querySelector('[data-n]'))+1];if(n){n.focus();n.closest('.row').scrollIntoView({block:'center',behavior:'smooth'})}else e.target.blur()});
document.addEventListener('submit',async function(e){e.preventDefault();var f=e.target;
 if(f.id==='pwf'){var m=$('pwm'),b=f.querySelector('button');if(b.disabled)return;b.disabled=true;m.textContent='Checking…';var pw=$('pwi').value.trim(),k0=X.unb(K),z=get('ak',null),g=pw?await SY.login(pw):{wrong:1},k=g.key,t='';
  if(!k&&!g.wrong){if(z)try{k=await X.unseal(pw,k0,z)}catch(x){t='Wrong password.'}else t=g.wait?'Too many wrong tries. Wait 15 minutes.':'No connection to the shop PC. Try again in a minute.'}else if(g.wrong)t='Wrong password.';
  try{if(!k)throw Error(t);try{await loadAdmin(k,g.key&&!get('mv',0)?await X.adminKey(pw,k0):null)}catch(x){if(x.message!=='net'&&!(x instanceof TypeError)){t='The app was updated. Close this page and open it again.';newer(1)}throw x}if(g.key){put('ak',await X.seal(pw,k0,k));put('mv',1)}try{sessionStorage.setItem('aqs-ak',X.b64(k))}catch(x){}me=4;put('me',4);F={f:'all',q:''};go({p:'home',msg:V.msg,bad:V.bad},1)}catch(x){b.disabled=false;m.textContent=t||'No internet. Try again.';$('pwi').select()}return}
 if(f.id==='addf'){var n=$('an').value.trim(),s=$('as').value.trim(),q=X.num($('aq').value);if(!n||q==null){$('am').textContent=!n?'Write the name.':'Write the number.';return}var u=$('au').value;if(u==='dozen'){q=X.r2(q*12);u='pcs'}var id,tr=0;do{id=X.fid('+'+X.norm(n)+'|'+X.norm(s)+'|'+u+(tr?'#'+tr:''));tr++}while(ADD[id]&&ADD[id].x);var oa=ADD[id];if(!oa||oa.x){ADD[id]={n:n,s:s,u:u,t:Math.max(SY.now(),oa?(oa.t||1)+1:0)};put('add',ADD)}write({id:id},q);closeSheet();F.q='';draw1();toast('Added: '+n+', '+fmt(q)+' '+u);return}
 if(f.id==='fin'){var v=X.num($('fi').value),d=+f.dataset.id;if($('fi').value.trim()===''){if(C[d]&&C[d][4])decide(d,null)}else if(v==null)return toast('Write a number.',1);else decide(d,v);closeSheet();draw1();return}
 if(f.classList.contains('oth')){var z=[].map.call(f.querySelectorAll('input'),function(i){return X.num(i.value)});if(z.some(function(i){return i==null}))return toast(z.length>1?'Write both numbers. Use 0 if there is none.':'Write a number.',1);answer(+f.closest('section').dataset.x,z[0],z[1])}
});
/* ---------- shared with everybody (sync.js) ---------- */
var HOOK={get:get,put:put,
 list:function(){var o=[];Object.keys(C).forEach(function(k){var c=C[k];[1,2,3,4].forEach(function(p){var r=c[p];if(r&&r.t>0)o.push({n:'c:'+p+':'+k,t:r.t,o:{p:p,i:+k,q:r.q},z:p===4?'A':'S'});if(r&&r.t>0&&p===4)o.push({n:'D:'+k,t:r.t,o:{d:+k,q:r.q},z:'B'})})});
  Object.keys(ADD).forEach(function(k){var a=ADD[k];o.push({n:'a:'+k,t:a.t||1,o:{a:+k,n:a.n,s:a.s,u:a.u,x:a.x?1:0},z:a.x?'B':'S'})});
  if(T.t)o.push({n:'g',t:T.t,o:{g:1,god:T.god,date:T.date,test:T.test,rs:T.rs},z:'A'});Object.keys(T.exp).forEach(function(k){o.push({n:'e:'+k,t:T.et[k]||1,o:{e:+k,v:T.exp[k]},z:'A'})});return o},
 stamp:function(n,t){var a=n.split(':');t=Math.round(t);if(a[0]==='D')return;if(a[0]==='c'){C[a[2]][a[1]].t=t;put('C',C)}else if(a[0]==='a'){ADD[a[1]].t=t;put('add',ADD)}else{if(a[0]==='g')T.t=t;else T.et[a[1]]=t;put('tally',T)}},
 // rows from the others; the newest wins, and on a tie the shared one, so all phones end the same
 apply:function(l){var n=0,c=0,ad=0,ta=0,de=0;l.forEach(function(r){var o=r.o,t=r.t;if(!o||!(t>0))return;
   if(o.p){var id=o.i;if([1,2,3,4].indexOf(o.p)<0||(o.p===4)!==r.adm||!(id>=0)||!(o.q===null||typeof o.q==='number'&&o.q>=0&&o.q<1e8)||r.n!=='c:'+o.p+':'+id)return;var z=C[id]||(C[id]={}),y=z[o.p];if(y&&(y.t>t||y.t===t&&y.q===o.q))return;z[o.p]={q:o.q,t:t};c++}
   else if(o.d>=0){if(r.z!=='B'||r.n!=='D:'+o.d||!(o.q===null||typeof o.q==='number'&&o.q>=0))return;var e=DEC[o.d];if(e&&(e.t>t||e.t===t&&e.q===o.q))return;DEC[o.d]={q:o.q,t:t};de++}
   else if(o.a!==undefined){if(!(o.a>=0)||r.n!=='a:'+o.a||!o.n||o.x&&r.z!=='B'&&t>1798845499542)return;var b=ADD[o.a];if(b&&((b.t||1)>t||(b.t||1)===t&&!!b.x===!!o.x))return;ADD[o.a]={n:String(o.n).slice(0,80),s:String(o.s||'').slice(0,80),u:String(o.u||'pcs').slice(0,20),t:t};if(o.x)ADD[o.a].x=1;ad++}
   else if(r.adm&&o.g){if(T.t>t)return;if(T.t===t&&T.god===o.god&&T.date===o.date&&T.test===o.test)return;T.god=String(o.god);T.date=String(o.date);T.test=o.test?1:0;T.rs=+o.rs||0;T.t=t;ta++}
   else if(r.adm&&o.e>=0){if((T.et[o.e]||0)>t||T.exp[o.e]===o.v)return;T.exp[o.e]=String(o.v);T.et[o.e]=t;ta++}});
  if(ta)Object.keys(T.exp).forEach(function(k){if((T.et[k]||1)<=T.rs){delete T.exp[k];delete T.et[k]}});
  if(c)put('C',C);if(ad)put('add',ADD);if(ta)put('tally',T);if(de)put('dec',DEC);return c+ad+ta+de},
 changed:function(){refresh()},state:function(){var e=app.querySelector('.lv');if(e){var h=lv();if(h!==e.outerHTML)e.outerHTML=h}if(me!==4)app.querySelectorAll('.row.has').forEach(function(r){var i=IT[+r.dataset.id]||(ADD[r.dataset.id]&&addItem(+r.dataset.id)),x=r.querySelector('.st'),t=i&&state(i);if(t&&x.innerHTML!==t)x.innerHTML=t})}};
// new numbers arrived: never disturb somebody who is typing, only update the small texts; redraw when they are finished
var stale=false;
function typing(){var a=document.activeElement;return $('sheet')||ed||a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||[].some.call(app.querySelectorAll('form.oth input'),function(i){return i.value})}
// the cursor is in the search box: change everything around it, not the box itself
function around(){var q=$('q');if(!q||document.activeElement!==q||$('sheet')||ed||q.value!==F.q)return false;var t=document.createElement('div');t.innerHTML=me===4?admin():V.p==='d'?dept():V.p==='g'?group():home();
 ['#res','#hm','.sum','.got','#tb','nav'].forEach(function(s){var o=app.querySelector(s),n=t.querySelector(s);if(o&&n)o.innerHTML=n.innerHTML});return true}
function refresh(){if(!me||me===4&&!A)return;if(around())return;if(typing()){stale=true;if(me!==4)app.querySelectorAll('.row').forEach(function(r){var i=IT[+r.dataset.id]||(ADD[r.dataset.id]&&addItem(+r.dataset.id));if(!i)return;r.querySelector('.st').innerHTML=state(i);if(ed&&ed.id===i.id)return;var m=mine(i),n=r.querySelector('[data-n]');if(n!==document.activeElement){n.value=m?fmt(m.q):'';r.classList.toggle('has',!!m)}});return}
 stale=false;var y=scrollY;draw1();scrollTo(0,y)}
document.addEventListener('focusout',function(){if(stale)setTimeout(function(){if(stale&&!typing())refresh()},400)});
// the same app open twice on one phone (Chrome and the home screen icon): join both, never let one overwrite the other
function rejoin(){var c=get('C',{}),a=get('add',{}),r=[];Object.keys(c).forEach(function(k){[1,2,3,4].forEach(function(p){var z=c[k][p];if(z)r.push({p:p,id:+k,q:z.q,t:z.t})})});var n=X.merge(C,r);Object.keys(a).forEach(function(k){if(!ADD[k]||(a[k].t||1)>(ADD[k].t||1)){ADD[k]=a[k];n++}});if(n){put('C',C);put('add',ADD);if(D)refresh()}}
addEventListener('storage',function(e){if(e.key==='aqs-C'||e.key==='aqs-add')rejoin()});document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')rejoin()});
function after(){var s=window.AFTER;if(s)s()}
// An iPhone home screen icon opens the address it was saved from, key included; a manifest would drop the key there.
if(!/iPhone|iPad|iPod/.test(navigator.userAgent)&&!(navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform))){var mf=document.createElement('link');mf.rel='manifest';mf.href='app.webmanifest';document.head.appendChild(mf)}
// a page left open must not stay on an old version: look now and then, and load the new one when nobody is typing
var VER=(document.querySelector('script[src*="app.js"]')||{src:''}).src.split('v=')[1],seenV=Date.now();
async function newer(now){if(!now&&(Date.now()-seenV<6e5||document.visibilityState!=='visible'))return;seenV=Date.now();try{var h=await(await fetch('./',{cache:'no-store'})).text(),m=/app\.js\?v=(\d+)/.exec(h);if(m&&m[1]!==VER&&(now||!typing()))location.reload()}catch(e){}}
document.addEventListener('visibilitychange',function(){newer()});setInterval(function(){newer()},6e4);
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(function(){});
start();
})();
