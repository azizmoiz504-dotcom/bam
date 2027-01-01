/* Al Quoz Stock: screens. Counts live in this browser; they travel only inside the WhatsApp message the person sends. */
(function(){'use strict';
var $=function(i){return document.getElementById(i)},E=X.esc,app=$('app'),LS=localStorage;
function get(k,d){try{var v=JSON.parse(LS.getItem('aqs-'+k));return v==null?d:v}catch(e){return d}}
function put(k,v){try{LS.setItem('aqs-'+k,JSON.stringify(v))}catch(e){toast('This phone is full or private. Counts are not being saved!',1)}}
var K='',D=null,A=null,IT={},C=get('C',{}),ADD=get('add',{}),me=get('me',0),SENT=get('sent',{}),T=Object.assign({date:'',god:'Main Location',exp:{},test:0},get('tally',{}));
var V={p:'home'},ed=null,F={f:'all',q:''};
var fmt=function(n){return n==null?'':String(X.r2(n))},sg=function(n){n=X.r2(n);return n>0?'+'+n:n<0?'−'+(-n):'0'};
function toast(t,bad){var e=$('toast');e.textContent=t;e.className='on'+(bad?' bad':'');clearTimeout(toast.t);toast.t=setTimeout(function(){e.className=''},bad?6000:3200)}
function when(t){return t?new Date(t).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit',hour12:true}):''}
function pic(i,c){return '<span class="pic '+(c||'')+'">'+(i.ph?'<img src="img/'+i.ph+'.webp" alt="" loading="lazy">':draw(i.sh,i.col))+'</span>'}
function sub(i){return [i.b,i.c].filter(Boolean).join(' · ')}
function label(i){return i.p+(i.s?' '+i.s:'')+(sub(i)?' · '+sub(i):'')}

/* ---------- start ---------- */
async function start(){
 var h=location.hash,m=/[#&]k=([A-Za-z0-9_-]{22})/.exec(h),rs=X.links(h);
 K=m?m[1]:get('k','');
 if(!K)return lock('Open this page with the link you were sent on WhatsApp.');
 try{var r=await fetch('data/items.bin',{cache:'no-cache'});if(!r.ok)throw 0;var b=await r.arrayBuffer()}catch(e){return lock('No internet. Connect once and open the link again.')}
 try{D=await X.open(X.unb(K),b,'items.bin')}catch(e){return lock('This link is not complete. Open the full link from WhatsApp again.')}
 put('k',K);
 D.items=D.items.map(function(a){var i={id:a[0],n:a[1],p:a[2],s:a[3],b:a[4],c:a[5],g:a[6],sh:a[7],col:a[8],ph:a[9],u:a[10],fl:a[11]};i.h=X.norm([i.n,i.p,i.s,i.b,i.c].join(' '));return IT[i.id]=i});
 if(rs.length)receive(rs);
 history.replaceState({p:'home'},'','#k='+K);
 if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
 var ss=null;try{ss=sessionStorage.getItem('aqs-ak')}catch(e){}
 if(me===4){if(ss)try{await loadAdmin(X.unb(ss))}catch(e){A=null}if(!A)me=0}
 draw1();
}
function lock(t){app.innerHTML='<main class="who"><h1>Al Quoz Stock</h1><p class="mut">'+E(t)+'</p></main>'}
function receive(rs){var n=0,bad=0,who={};rs.forEach(function(s){try{var m=X.unpack(s);n+=X.merge(C,m.recs);m.recs.forEach(function(x){who[x.p]=1});m.adds.forEach(function(a){ADD[a.id]={n:a.n,s:a.s,u:a.u}})}catch(e){bad++}});
 put('C',C);put('add',ADD);var w=Object.keys(who).map(function(p){return X.PEOPLE[p]}).join(', ');
 V.msg=bad?'A count link was cut off and could not be read. Ask for it to be sent again.':n?n+' new '+(n===1?'count':'counts')+' received from '+w+'.':w?'These counts from '+w+' were already here.':'No count link found.';V.bad=!!bad}
async function loadAdmin(key){var r=await fetch('data/admin.bin',{cache:'no-cache'});if(!r.ok)throw Error('net');A=await X.open(key,await r.arrayBuffer(),'admin.bin')}
function go(v,rep){ed=null;V=v;history[rep?'replaceState':'pushState'](v,'','#k='+K);draw1();scrollTo(0,0)}
addEventListener('popstate',function(e){if(!D)return;closeSheet();ed=null;V=e.state||{p:'home'};draw1()});
addEventListener('hashchange',function(){var rs=X.links(location.hash);if(D&&rs.length){receive(rs);history.replaceState(V,'','#k='+K);draw1()}});
function draw1(){document.body.className=me===4&&A?'admin':'';app.innerHTML=!me?who():me===4?admin():V.p==='g'?group():V.p==='p'?product():V.p==='left'||V.p==='again'||V.p==='mine'?lists():home();after()}
function banner(){if(!V.msg)return '';var m='<div class="note'+(V.bad?' bad':'')+'">'+E(V.msg)+'</div>';return m}

/* ---------- who ---------- */
function who(){var c=['','#2563eb','#0f766e','#b45309'];return '<main class="who"><h1>Al Quoz Stock</h1><p class="mut">Who is counting?</p>'+banner()+'<div class="people">'+[1,2,3].map(function(p){return '<button data-a="me" data-v="'+p+'"><i style="background:'+c[p]+'">'+X.PEOPLE[p][0]+'</i>'+X.PEOPLE[p]+'</button>'}).join('')+
 '<button data-a="pw" class="ad"><i>'+LOCK+'</i>Admin<small>Password</small></button></div>'+(V.pw?'<form id="pwf" class="pw"><label for="pwi">Admin password</label><div><input id="pwi" type="password" inputmode="numeric" autocomplete="current-password" autofocus><button class="main">Open</button></div><p id="pwm" class="err"></p></form>':'')+'</main>'}
var LOCK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>',BACK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* ---------- staff ---------- */
function mine(i){var c=C[i.id];return c&&c[me]&&c[me].q!=null?c[me]:null}
function others(i){var c=C[i.id]||{};return [1,2,3].filter(function(p){return p!==me&&c[p]&&c[p].q!=null})}
function done(i){return mine(i)||others(i).length||(i.fl&1&&!(i.fl&2))}
function allItems(){return D.items.concat(Object.keys(ADD).map(function(k){return addItem(+k)}))}
function addItem(k){var a=ADD[k];return{id:k,n:a.n,p:a.n,s:a.s,b:'',c:'',g:-1,sh:'box',col:'steel',ph:'',u:a.u,fl:0,add:1,h:X.norm(a.n+' '+a.s)}}
function unsent(){var o=[];Object.keys(C).forEach(function(k){var r=C[k][me];if(r&&!(SENT[me+':'+k]>=r.t))o.push({p:me,id:+k,q:r.q,t:r.t})});return o}
function head(t,s,back){return '<header>'+(back?'<button class="ic" data-a="back" aria-label="Back">'+BACK+'</button>':'')+'<div><h1>'+E(t)+'</h1>'+(s?'<p>'+s+'</p>':'')+'</div>'+(back?'':'<button class="chip" data-a="switch">'+E(X.PEOPLE[me])+' ▾</button>')+'</header>'}
function searchBox(){return '<div class="search"><input id="q" type="search" placeholder="Search, like: elbow 1 1/2" autocomplete="off" autocorrect="off" spellcheck="false" value="'+E(F.q)+'" aria-label="Search products"></div>'}
function sendbar(){var n=unsent().length;return n?'<div class="send"><button data-a="send">Send '+n+' '+(n===1?'count':'counts')+' to Admin</button></div>':''}
function home(){var left=D.items.filter(function(i){return !done(i)}).length,ag=D.items.filter(function(i){return i.fl&2&&!mine(i)&&!others(i).length}).length,my=allItems().filter(mine).length,n=D.items.length;
 return '<main>'+head('Al Quoz Stock')+banner()+searchBox()+'<div id="res">'+(F.q?results():'')+'</div><div id="hm" '+(F.q?'hidden':'')+'>'+
 '<div class="prog"><div><b>'+(n-left)+'</b> of '+n+' counted</div><span><i style="width:'+((n-left)/n*100).toFixed(1)+'%"></i></span></div>'+
 '<div class="three"><button data-a="open" data-v="left"><b>'+left+'</b>Not counted</button><button data-a="open" data-v="again" class="'+(ag?'warn':'')+'"><b>'+ag+'</b>Count again</button><button data-a="open" data-v="mine"><b>'+my+'</b>My counts</button></div>'+
 '<div class="groups">'+D.groups.map(function(g,x){var l=D.items.filter(function(i){return i.g===x}),f=l.find(function(i){return i.ph})||l[Math.floor(l.length/3)],r=l.filter(function(i){return !done(i)}).length;return '<button data-a="group" data-v="'+x+'">'+pic(f)+'<b>'+E(g)+'</b><small>'+(r?r+' left':'Done')+'</small></button>'}).join('')+'</div>'+
 '<button class="wide" data-a="addp">+ Add a product that is not in the list</button></div></main>'+sendbar()}
function results(){var l=allItems().filter(function(i){return X.find(i.h,F.q)});return l.length?'<div class="list">'+l.slice(0,60).map(function(i){return row(i,1)}).join('')+'</div>'+(l.length>60?'<p class="mut c">'+(l.length-60)+' more. Type the size too.</p>':''):'<p class="mut c">Nothing found.</p><button class="wide" data-a="addp">+ Add it as a new product</button>'}
function group(){var m={},o=[];D.items.forEach(function(i){if(i.g===V.g){if(!m[i.p]){m[i.p]=[];o.push(i.p)}m[i.p].push(i)}});
 return '<main>'+head(D.groups[V.g],'',1)+'<div class="list">'+o.map(function(p){var l=m[p],r=l.filter(function(i){return !done(i)}).length;return l.length===1?row(l[0],1):'<button class="prod" data-a="prod" data-v="'+E(p)+'">'+pic(l.find(function(i){return i.ph})||l[0])+'<span><b>'+E(p)+'</b><small>'+l.length+' sizes</small></span><em class="'+(r?'':'ok')+'">'+(r?r+' left':'Done')+'</em></button>'}).join('')+'</div></main>'+sendbar()}
function product(){var l=D.items.filter(function(i){return i.g===V.g&&i.p===V.n});return '<main>'+head(V.n,'Type the number next to each size',1)+'<div class="bigpic">'+pic(l[0])+(l[0].ph?'':'<small>Drawing, no photo yet</small>')+'</div><div class="list sizes">'+l.map(function(i){return row(i)}).join('')+'</div></main>'+sendbar()}
function lists(){var t={left:'Not counted',again:'Count again',mine:'My counts'}[V.p],l=allItems().filter(V.p==='left'?function(i){return !i.add&&!done(i)}:V.p==='again'?function(i){return i.fl&2}:mine);
 if(V.p==='mine')l.sort(function(a,b){return mine(b).t-mine(a).t});var g=-9;
 return '<main>'+head(t,V.p==='again'?'The count book is not clear for these. Count them on the shelf.':l.length+' products',1)+(l.length?'<div class="list">'+l.map(function(i){var h=V.p!=='mine'&&i.g!==g?'<h2>'+E(D.groups[g=i.g])+'</h2>':'';return h+row(i,1)}).join('')+'</div>':'<p class="mut c">Nothing here.</p>')+(V.p==='mine'&&l.length?'<button class="wide" data-a="resend">Send all my counts again</button>':'')+'</main>'+sendbar()}
function state(i){var m=mine(i),o=others(i);return m?'<em class="ok">'+(SENT[me+':'+i.id]>=m.t?'Sent':'Saved')+'</em>':o.length?'<em class="ok">'+E(X.PEOPLE[o[0]])+': '+fmt(C[i.id][o[0]].q)+'</em>':i.fl&2?'<em class="wn">Count again</em>':i.fl&1?'<em>In the count book</em>':i.add?'<em>New product</em>':''}
function row(i,full){var m=mine(i),s=sub(i);return '<div class="row'+(m?' has':'')+'" data-id="'+i.id+'">'+(full?pic(i):'')+'<label for="n'+i.id+'"><b>'+E(full?i.p:i.s||i.p)+'</b>'+(full&&i.s?'<strong>'+E(i.s)+'</strong>':'')+(s?'<small>'+E(s)+'</small>':'')+'<span class="st">'+state(i)+'</span></label><span class="num"><input id="n'+i.id+'" data-n inputmode="decimal" enterkeyhint="next" autocomplete="off" value="'+(m?fmt(m.q):'')+'" aria-label="'+E(label(i))+', number in '+E(i.u)+'"><small>'+E(i.u)+'</small></span><div class="strip" hidden></div></div>'}
// open the helper strip under the row in use: unit, pack size, add more
function strip(r,i){var m=mine(i);if(!ed||ed.id!==i.id){ed={id:i.id,base:0,mult:1,kind:'one'}}
 var s=r.querySelector('.strip'),pc=i.u==='pcs'||i.u==='pairs',tot='';if(ed.kind!=='one'||ed.base){var v=X.num(r.querySelector('[data-n]').value),q=m?m.q:null;tot='<p>'+(ed.base?fmt(ed.base)+' + ':'')+(v==null?'…':fmt(v))+(ed.kind!=='one'?' × '+(ed.mult||'?'):'')+' = <b>'+(v==null||!ed.mult?'…':fmt(ed.base+v*ed.mult)+' '+E(i.u))+'</b></p>'}
 function b(k,t){return '<button data-a="unit" data-v="'+k+'" class="'+(ed.kind===k?'on':'')+'">'+t+'</button>'}
 s.innerHTML='<div>'+b('one',i.u==='pcs'?'Pieces':'In '+E(i.u))+(pc?b('dz','Dozen'):'')+b('box',i.u==='m'?'Roll of':'Box of')+(ed.kind==='box'?'<input id="pk" inputmode="decimal" placeholder="?" aria-label="How many in one" value="'+(ed.mult||'')+'">':'')+(m&&!ed.base?'<button data-a="more" class="mo">+ Add more</button>':'')+'</div>'+tot;s.hidden=false}
function write(i,q){var c=C[i.id]||(C[i.id]={}),o=c[me];if(q==null&&!o)return;if(o&&o.q===q)return;c[me]={q:q,t:Math.max(Date.now(),o?o.t+1000:0)};put('C',C)}
function typed(r){var i=IT[+r.dataset.id]||addItem(+r.dataset.id),n=r.querySelector('[data-n]'),v=X.num(n.value),bad=n.value.trim()!==''&&v==null;n.classList.toggle('bad',bad);if(bad)return;
 if(ed&&ed.id===i.id&&!ed.mult)v=null;else if(v!=null&&ed&&ed.id===i.id)v=X.r2(ed.base+v*ed.mult);else if(v==null&&ed&&ed.base)v=ed.base;
 write(i,v);r.classList.toggle('has',!!mine(i));r.querySelector('.st').innerHTML=state(i);
 var p=r.querySelector('.strip p'),act=document.activeElement;if(ed&&(ed.kind!=='one'||ed.base)){strip(r,i);if(act&&act.id==='pk'){var k=$('pk');k.focus();k.setSelectionRange(k.value.length,k.value.length)}}else if(!r.querySelector('.mo')&&mine(i)&&p)p.remove();bar()}
function bar(){var o=app.querySelector('.send'),h=sendbar();if(o)o.remove();if(h)app.insertAdjacentHTML('beforeend',h)}
function closeStrip(){if(!ed)return;var r=app.querySelector('.row[data-id="'+ed.id+'"]');if(r){var i=IT[ed.id]||(ADD[ed.id]&&addItem(ed.id));r.querySelector('.strip').hidden=true;var m=i&&mine(i);r.querySelector('[data-n]').value=m?fmt(m.q):''}ed=null}
function messages(recs,adds,intro){var o=[],n=Math.ceil(recs.length/150)||1;for(var x=0;x<n;x++){var p=recs.slice(x*150,x*150+150),ad=adds.filter(function(a){return p.some(function(z){return z.id===a.id})});o.push((n>1?'Part '+(x+1)+' of '+n+': ':'')+location.origin+location.pathname+'#k='+K+'&r='+X.pack(p,ad))}
 return intro+'\n'+(n>1?'Open every part:':'Open to add them:')+'\n\n'+o.join('\n\n')}
function sendSheet(recs,title,text,ok){V.out={text:text,recs:recs,ok:ok};sheet('<h2>'+E(title)+'</h2><p class="mut">WhatsApp opens with the message ready. Pick the person and press send.</p><button class="main big" data-a="wa">Open WhatsApp</button><button class="wide" data-a="copy">Copy the message instead</button>')}
function sent(){var o=V.out;if(o&&o.ok){o.recs.forEach(function(r){SENT[r.p+':'+r.id]=r.t});put('sent',SENT)}}
function sheet(h){closeSheet();var d=document.createElement('div');d.id='sheet';d.innerHTML='<div class="bg" data-a="close"></div><div class="sh" role="dialog" aria-modal="true"><button class="x" data-a="close" aria-label="Close">✕</button>'+h+'</div>';document.body.appendChild(d)}
function closeSheet(){var s=$('sheet');if(s)s.remove()}

/* ---------- admin ---------- */
function calc(){var R={},open=[];
 D.items.forEach(function(i){var r=X.pick(C[i.id],A.book[i.id]),t=A.tally[i.id]||0;R[i.id]={i:i,t:t,r:r,q:r?r.q:null,d:r&&r.q!=null?X.r2(r.q-t):null,note:A.note[i.id]||''}});
 function book(id){return !R[id].r||R[id].r.src==='book'}
 A.q.forEach(function(q,x){
  if(q.t==='one'){if(book(q.id)){open.push({q:q,x:x});var r=R[q.id];r.dbt=1;if(q.opts.length>1){r.q=r.d=null;r.txt=q.opts.join(' or ')+'?'}else if(r.q==null){r.q=q.opts[0];r.d=X.r2(r.q-r.t)}}}
  else if(q.t==='pair'){var a=R[q.id],b=R[q.b],ba=book(q.id),bb=book(q.b);if(ba||bb){open.push({q:q,x:x});if(ba&&bb){a.dbt=b.dbt=1;a.q=q.total;a.d=X.r2(q.total-a.t-b.t);a.txt=q.total+' both';a.note='Plain and Cosmoplast counted together: '+q.total+'. Tally has '+a.t+' + '+b.t+'.';b.q=null;b.d=null;b.txt='with plain';b.cnt=1}else{var z=ba?a:b;z.dbt=1;z.q=z.d=null;z.txt='?'}}}
  else{var ids=Object.keys(q.opts[0].set);if(ids.some(book)){open.push({q:q,x:x});ids.forEach(function(k){if(book(k))R[k].dbt=1})}}});
 A.eq.forEach(function(e){if(book(e[0])&&book(e[1])){[e[0],e[1]].forEach(function(k){var r=R[k];r.q=r.t;r.d=0;r.eq=1;r.note='Plain and Cosmoplast counted together: '+e[2]+', the same as both Tally lines.'})}});
 D.items.forEach(function(i){var r=R[i.id];if(r.r&&r.r.clash){r.dbt=1;open.unshift({clash:r.r.clash,i:i})}});
 return{R:R,l:D.items.map(function(i){return R[i.id]}),open:open}}
function isCounted(r){return r.q!=null||!!r.txt}
var CC=null;
function admin(){CC=calc();var t=V.t||'list',n=CC.open.length;
 return '<main class="wide"><header><div><h1>Al Quoz Stock</h1><p>Admin</p></div><button class="chip" data-a="menu">More ▾</button></header>'+banner()+'<nav>'+[['list','List'],['doubts','Doubts'+(n?' <i>'+n+'</i>':'')],['extra','Not in Tally'],['tally','Put in Tally']].map(function(x){return '<button data-a="tab" data-v="'+x[0]+'" class="'+(t===x[0]?'on':'')+'">'+x[1]+'</button>'}).join('')+'</nav>'+(t==='doubts'?doubts():t==='extra'?extra():t==='tally'?tally():list())+'</main>'}
var FL={all:['All',function(){return 1}],cnt:['Counted',isCounted],same:['Same',function(r){return r.d===0}],more:['More than Tally',function(r){return r.d>0}],less:['Less than Tally',function(r){return r.d<0}],none:['Not counted',function(r){return !isCounted(r)}]};
function list(){return '<div class="tiles">'+Object.keys(FL).map(function(k){return '<button data-a="flt" data-v="'+k+'" class="'+k+(F.f===k?' on':'')+'"><b>'+CC.l.filter(FL[k][1]).length+'</b>'+FL[k][0]+'</button>'}).join('')+'</div>'+searchBox()+'<p class="pr">Al Quoz stock, '+new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})+'. '+FL[F.f][0]+'.</p><div id="tb">'+table()+'</div>'}
function table(){var g=-1,l=CC.l.filter(FL[F.f][1]).filter(function(r){return !F.q||X.find(r.i.h,F.q)});if(!l.length)return '<p class="mut c">Nothing found.</p>';
 return '<table><thead><tr><th>Product</th><th class="s">Size</th><th class="n">Tally</th><th class="n">Counted</th><th class="n">Diff<span class="lg">erence</span></th></tr></thead><tbody>'+l.map(function(r){var i=r.i,h='';if(i.g!==g){g=i.g;h='<tr class="g"><td colspan="5">'+E(D.groups[g])+'</td></tr>'}
  return h+'<tr data-a="item" data-v="'+i.id+'" tabindex="0"><td>'+pic(i,'sm')+'<span><b>'+E(i.p)+'</b><strong class="ms">'+E(i.s)+'</strong>'+(sub(i)?'<small>'+E(sub(i))+'</small>':'')+(r.dbt?'<em class="wn">Not sure</em>':'')+'</span></td><td class="s">'+E(i.s)+'</td><td class="n">'+fmt(r.t)+'<small>'+E(i.u)+'</small></td><td class="n">'+(r.txt?'<span class="tx">'+E(r.txt)+'</span>':r.q==null?'<span class="mut">–</span>':fmt(r.q))+'</td><td class="n d '+(r.d>0?'up':r.d<0?'dn':'')+'">'+(r.d==null?'':sg(r.d))+'</td></tr>'}).join('')+'</tbody></table>'}
function item(id){var r=CC.R[id],i=r.i,c=C[id]||{},b=A.book[id];
 sheet('<div class="ih">'+pic(i)+'<div><h2>'+E(i.p)+' '+E(i.s)+'</h2><small>In Tally: '+E(A.exact[id]||i.n)+'</small></div></div><table class="mini"><tr><td>Tally</td><td class="n">'+fmt(r.t)+' '+E(i.u)+'</td></tr>'+(b!==undefined&&b!==null?'<tr><td>Count book</td><td class="n">'+fmt(b)+'</td></tr>':'')+[1,2,3,4].filter(function(p){return c[p]&&c[p].q!=null}).map(function(p){return '<tr><td>'+X.PEOPLE[p]+' <small>'+when(c[p].t)+'</small></td><td class="n">'+fmt(c[p].q)+'</td></tr>'}).join('')+'</table>'+(r.note?'<p class="mut">'+E(r.note)+'</p>':'')+
 '<form id="fin" data-id="'+id+'"><label for="fi">Right number, if it needs changing</label><div><input id="fi" inputmode="decimal" autocomplete="off" value="'+(c[4]&&c[4].q!=null?fmt(c[4].q):'')+'"><button class="main">Save</button></div></form>')}
function decide(id,q){var c=C[id]||(C[id]={}),s=[1,2,3,4].map(function(p){return c[p]?c[p].t+1000:0});c[4]={q:q,t:Math.max.apply(null,[Date.now()].concat(s))};put('C',C)}
function doubts(){if(!CC.open.length)return '<p class="mut c">No doubts left.</p>';
 return '<p class="lead">'+CC.open.length+' products need a yes or a number. The same products are on the staff screen under "Count again", so a new count from them also settles it.</p><div class="cards">'+CC.open.map(function(o,x){
  if(o.clash){var s=o.clash,tot=X.r2(s.reduce(function(a,b){return a+b.q},0));return '<section data-x="'+x+'"><h3>'+E(label(o.i))+'</h3><p>'+s.map(function(z){return X.PEOPLE[z.p]+' counted <b>'+fmt(z.q)+'</b>'}).join(', ')+'.</p><div>'+s.map(function(z){return '<button data-a="ans" data-v="'+z.q+'">'+fmt(z.q)+' is right</button>'}).join('')+'<button data-a="ans" data-v="'+tot+'">Two places, add them: '+fmt(tot)+'</button></div>'+other()+'</section>'}
  var q=o.q,i=IT[q.id],im='<div class="bk"><img class="book" src="'+q.img+'" alt="The line in the count book"></div>';
  if(q.t==='one')return '<section data-x="'+x+'"><h3>'+E(label(i))+'</h3><p>Tally <b>'+fmt(A.tally[q.id]||0)+'</b>. The book looks like <b>'+q.opts.join(' or ')+'</b>. '+E(q.why)+'</p>'+im+'<div>'+q.opts.map(function(v){return '<button data-a="ans" data-v="'+v+'">'+v+' is right</button>'}).join('')+'</div>'+other()+'</section>';
  if(q.t==='pick')return '<section data-x="'+x+'"><h3>'+E(q.title)+'</h3><p>'+E(q.why)+'</p>'+im+'<div>'+q.opts.map(function(v,j){return '<button data-a="ans" data-v="'+j+'">'+E(v.l)+'</button>'}).join('')+'</div></section>';
  return '<section data-x="'+x+'"><h3>'+E(i.p+' '+i.s)+'</h3><p>The book has one number, <b>'+q.total+'</b>, but Tally has two lines: plain <b>'+fmt(A.tally[q.id]||0)+'</b> and Cosmoplast <b>'+fmt(A.tally[q.b]||0)+'</b>. '+E(q.why)+'</p>'+im+'<form class="oth two"><label>Plain<input inputmode="decimal" autocomplete="off"></label><label>Cosmoplast<input inputmode="decimal" autocomplete="off"></label><button class="main">Save</button></form></section>'}).join('')+'</div>'}
function other(){return '<form class="oth"><label>Other number<input inputmode="decimal" autocomplete="off"></label><button>Save</button></form>'}
function answer(x,v,w){var o=CC.open[x],q=o.q;if(o.clash)decide(o.i.id,v);else if(q.t==='pick'){var s=q.opts[v].set;Object.keys(s).forEach(function(k){decide(k,s[k])})}else if(q.t==='pair'){decide(q.id,v);decide(q.b,w)}else decide(q.id,v);V.msg='';draw1();toast('Saved. '+(CC.open.length?CC.open.length+' left.':'All doubts settled.'))}
function addRows(){return Object.keys(ADD).map(function(k){var r=X.pick(C[k],null);return r?[ADD[k].n,ADD[k].s,fmt(r.q)+' '+ADD[k].u,X.PEOPLE[r.by],+k]:null}).filter(Boolean)}
function extra(){var a=addRows();return '<p class="lead">Counted in the shop, but not in the Tally list you sent. They cannot go into Tally until the item exists there. Send the big product list and these get matched.</p><table><thead><tr><th>Product</th><th>Size</th><th class="n">Counted</th></tr></thead><tbody>'+a.concat(A.extra).map(function(r){return '<tr><td><b>'+E(r[0])+'</b><small>'+E(r[4]?'Added by '+r[3]:r[3])+'</small></td><td>'+E(r[1])+'</td><td class="n">'+E(r[2])+'</td></tr>'}).join('')+'</tbody></table>'}
/* what goes to Tally: every settled number. Book numbers equal to Tally are left out; staff counts always go in. */
function ready(){var o=[],same=0,miss=0;CC.l.forEach(function(r){if(r.dbt){miss++;return}if(r.eq){same++;return}if(!r.r||r.q==null)return;var c=C[r.i.id]||{},st=[1,2,3].filter(function(p){return c[p]&&c[p].q!=null}).map(function(p){return c[p].t}),inBook=A.book[r.i.id]!==undefined;
  var d=st.length?X.day(Math.max.apply(null,st)):r.r.src==='admin'&&!inBook&&!bookDoubt(r.i.id)?X.day(r.r.t):T.date;if(!st.length&&r.d===0){same++;return}
  var x={id:r.i.id,name:A.exact[r.i.id]||r.i.n,unit:A.unit[r.i.id],q:r.q,d:d,t:r.t};x.done=T.exp[x.id]===x.q+'|'+x.d;o.push(x)});return{l:o,same:same,miss:miss}}
function bookDoubt(id){return A.q.some(function(q){return q.id===id||q.b===id||(q.opts&&q.opts[0].set&&q.opts.some(function(o){return o.set[id]!==undefined}))})}
function tally(){var r=ready(),todo=r.l.filter(function(x){return !x.done}),te=r.l.find(function(x){return x.id===A.test})||todo[0],rest=todo.filter(function(x){return !te||T.test||x.id!==te.id}),ok=T.date&&T.god.trim(),g=todo.filter(function(x){return A.guess.indexOf(x.id)>=0}).length,dn=r.l.length-todo.length;
 return '<p class="lead">Tally can read all the numbers from one file, so nobody types them. Do this on the computer that has Tally.</p><ol class="steps">'+
 '<li><h3>Fill these two</h3><label>Day the count book was written<input type="date" id="td" value="'+E(T.date)+'"></label><label>Godown name in Tally<input id="tg" value="'+E(T.god)+'" autocomplete="off"></label><small>Keep "Main Location" if the shop does not use godowns.</small></li>'+
 '<li class="'+(ok?'':'off')+'"><h3>Try one product first</h3>'+(T.test?'<p class="good">Done, the test worked.</p>':te?'<p>Back up the company in Tally. Then download the test file, and in Tally press <b>Alt+O</b>, <b>Transactions</b>, and choose it.</p><button class="main" data-a="dt" '+(ok?'':'disabled')+'>Download test file</button><p>Now look at <b>'+E(te.name)+'</b> in Tally. It was '+fmt(te.t)+' and should be <b>'+fmt(te.q)+'</b>, plus or minus anything bought or sold after the count day.</p><button data-a="tok" '+(ok?'':'disabled')+'>Yes, it changed</button>':'<p>Nothing to test yet.</p>')+'</li>'+
 '<li class="'+(ok&&T.test?'':'off')+'"><h3>Put in the rest</h3><p><b>'+rest.length+'</b> products in this file.'+(r.miss?' '+r.miss+' doubtful lines are left out until they are settled.':'')+' '+r.same+' already match and do not need it.'+(dn?' '+dn+(dn===1?' is':' are')+' already in Tally.':'')+'</p>'+(g?'<p class="mut">Tally showed no stock for '+g+' of these, so their unit is my guess. If Tally refuses one, its name is in the Tally.imp file.</p>':'')+'<button class="main" data-a="df" '+(ok&&T.test&&rest.length?'':'disabled')+'>Download the full file</button><p>Import it the same way, once. Then press:</p><button data-a="fok" '+(T.last?'':'disabled')+'>It is in Tally now</button><small>After this, the next file has only new counts.</small></li></ol>'+(Object.keys(T.exp).length?'<button class="wide" data-a="texp">Start the Tally files again from zero</button>':'')}
function save(n,t,ty){var a=document.createElement('a');a.href=URL.createObjectURL(t instanceof Blob?t:new Blob([t],{type:ty}));a.download=n;document.body.appendChild(a);a.click();a.remove()}
function file(test){var r=ready().l.filter(function(x){return !x.done}),te=r.find(function(x){return x.id===A.test})||r[0];r=test?[te]:r;T[test?'tl':'last']=r.map(function(x){return[x.id,x.q+'|'+x.d]});put('tally',T);save(test?'tally-TEST-one-item.xml':'tally-stock-count.xml',X.xml(r,T.god,test?'Stock count test, one item':'Al Quoz stock count'),'application/xml')}
function excel(){var h=['Product','Size','Brand / code','Name in Tally','Unit','Tally','Counted','Difference','Counted by','Note'];save('Al-Quoz-stock-'+X.day(Date.now())+'.xlsx',AQ_XLSX.make([{name:'Stock',widths:[34,18,18,44,9,10,12,12,14,50],rows:[h].concat(CC.l.map(function(r){return[r.i.p,r.i.s,sub(r.i),A.exact[r.i.id]||r.i.n,r.i.u,r.t,r.txt||(r.q==null?'':r.q),r.d==null?'':r.d,r.r&&isCounted(r)?X.PEOPLE[r.r.by]:'',(r.dbt?'Not sure. ':'')+r.note]}))},{name:'Not in Tally',widths:[40,20,14,40],rows:[['Product','Size','Counted','Note']].concat(addRows().map(function(a){return[a[0],a[1],a[2],'Added by '+a[3]]}),A.extra)}]))}

/* ---------- actions ---------- */
var ACT={
 me:function(v){me=+v;put('me',me);F.q='';go({p:'home',msg:V.msg,bad:V.bad},1)},
 pw:function(){V.pw=1;draw1();$('pwi').focus()},
 'switch':function(){me=0;put('me',0);F.q='';go({p:'home'},1)},
 back:function(){if(history.state&&V.p!=='home')history.back();else go({p:'home'},1)},
 group:function(v){go({p:'g',g:+v})},prod:function(v){go({p:'p',g:V.g,n:v})},open:function(v){go({p:v})},
 close:closeSheet,
 unit:function(v,b){var r=b.closest('.row');ed.kind=v;ed.mult=v==='one'?1:v==='dz'?12:0;strip(r,IT[ed.id]||addItem(ed.id));if(v==='box')$('pk').focus();else r.querySelector('[data-n]').focus();typed(r)},
 more:function(v,b){var r=b.closest('.row'),i=IT[ed.id]||addItem(ed.id);ed.base=mine(i).q;ed.kind='one';ed.mult=1;var n=r.querySelector('[data-n]');n.value='';n.focus();strip(r,i)},
 send:function(){var u=unsent();sendOut(u)},
 resend:function(){var u=[];Object.keys(C).forEach(function(k){var r=C[k][me];if(r)u.push({p:me,id:+k,q:r.q,t:r.t})});sendOut(u)},
 wa:function(){window.open('https://wa.me/?text='+encodeURIComponent(V.out.text),'_blank','noopener');sent();closeSheet();draw1()},
 copy:function(){var t=V.out.text;function ok(){sent();closeSheet();draw1();toast('Copied. Paste it in WhatsApp.')}function old(){var x=document.createElement('textarea');x.value=t;document.body.appendChild(x);x.select();var k=document.execCommand('copy');x.remove();k?ok():toast('Could not copy. Use Open WhatsApp.',1)}navigator.clipboard?navigator.clipboard.writeText(t).then(ok,old):old()},
 addp:function(){var q=F.q;sheet('<h2>Add a product</h2><form id="addf"><label>Name<input id="an" maxlength="60" autocomplete="off" value="'+E(q)+'"></label><label>Size<input id="as" maxlength="30" autocomplete="off" placeholder="Leave empty if none"></label><div class="two"><label>Number<input id="aq" inputmode="decimal" autocomplete="off"></label><label>Unit<select id="au"><option>pcs</option><option>dozen</option><option>boxes</option><option>packets</option><option>pairs</option><option>m</option><option>rolls</option><option>sets</option><option>kg</option></select></label></div><p class="err" id="am"></p><button class="main big">Add</button></form>')},
 tab:function(v){go({p:'home',t:v},1);F.q=''; draw1()},flt:function(v){F.f=v;draw1()},item:function(v){item(+v)},
 ans:function(v,b){answer(+b.closest('section').dataset.x,+v)},
 menu:function(){sheet('<h2>More</h2><button class="wide" data-a="xl">Download Excel</button><button class="wide" data-a="pdf">Print or save as PDF</button><button class="wide" data-a="paste">Paste counts from WhatsApp</button><button class="wide" data-a="move">Open all this on another device</button><button class="wide" data-a="logout">Lock admin</button>')},
 xl:function(){closeSheet();excel()},pdf:function(){closeSheet();V.t='list';draw1();setTimeout(function(){print()},150)},
 paste:function(){sheet('<h2>Paste counts</h2><p class="mut">Copy the whole WhatsApp message from the staff and paste it here. Tapping the link in it does the same.</p><form id="pasf"><textarea id="pas" rows="5" aria-label="WhatsApp message"></textarea><button class="main big">Add the counts</button></form>')},
 move:function(){var u=[];Object.keys(C).forEach(function(k){[1,2,3,4].forEach(function(p){var r=C[k][p];if(r)u.push({p:p,id:+k,q:r.q,t:r.t})})});if(!u.length)return toast('No counts received yet. Just open the same link there.');sendSheet(u,'Open on another device',messages(u,adds(),'All counts and answers so far ('+u.length+').'),0)},
 logout:function(){try{sessionStorage.removeItem('aqs-ak')}catch(e){}A=null;closeSheet();ACT['switch']()},
 dt:function(){file(1)},df:function(){file(0);draw1()},
 tok:function(){var l=T.tl||[];if(!l.length)return toast('Download the test file first.',1);l.forEach(function(x){T.exp[x[0]]=x[1]});T.test=1;put('tally',T);draw1()},
 fok:function(){(T.last||[]).forEach(function(x){T.exp[x[0]]=x[1]});T.last=null;put('tally',T);draw1();toast('Saved. The next file has only new counts.')},
 texp:function(){T.exp={};T.test=0;T.last=T.tl=null;put('tally',T);draw1()}
};
function adds(){return Object.keys(ADD).map(function(k){return{id:+k,n:ADD[k].n,s:ADD[k].s,u:ADD[k].u}})}
function sendOut(u){sendSheet(u,'Send '+u.length+' '+(u.length===1?'count':'counts'),messages(u,adds(),'Al Quoz stock count from '+X.PEOPLE[me]+': '+u.length+' '+(u.length===1?'product':'products')+', '+when(Date.now())+'.'),1)}
document.addEventListener('click',function(e){var b=e.target.closest('[data-a]');if(b&&!b.disabled){e.preventDefault();ACT[b.dataset.a](b.dataset.v,b)}});
document.addEventListener('focusin',function(e){var r=e.target.closest&&e.target.closest('.row');if(!r){if(e.target.id==='q')closeStrip();return}if(!e.target.matches('[data-n]'))return;var id=+r.dataset.id;if(ed&&ed.id!==id)closeStrip();if(!ed){strip(r,IT[id]||addItem(id));e.target.select()}});
document.addEventListener('input',function(e){var t=e.target;if(t.matches('[data-n]'))return typed(t.closest('.row'));
 if(t.id==='pk'){ed.mult=X.num(t.value)||0;return typed(t.closest('.row'))}
 if(t.id==='q'){F.q=t.value;if(me===4)$('tb').innerHTML=table();else{$('res').innerHTML=F.q.trim()?results():'';$('hm').hidden=!!F.q.trim()}}
 if(t.id==='tg'||t.id==='td'){T[t.id==='tg'?'god':'date']=t.value;put('tally',T)}});
document.addEventListener('change',function(e){if(e.target.id==='td'||e.target.id==='tg')draw1()});
document.addEventListener('keydown',function(e){if(e.key==='Escape')closeSheet();if(e.key!=='Enter')return;if(e.target.matches('tr[data-a]'))return item(+e.target.dataset.v);if(!e.target.matches('[data-n],#pk'))return;e.preventDefault();var l=[].slice.call(app.querySelectorAll('[data-n]')),n=l[l.indexOf(e.target.closest('.row').querySelector('[data-n]'))+1];if(n){n.focus();n.closest('.row').scrollIntoView({block:'center',behavior:'smooth'})}else e.target.blur()});
document.addEventListener('submit',async function(e){e.preventDefault();var f=e.target;
 if(f.id==='pwf'){var m=$('pwm'),b=f.querySelector('button');if(b.disabled)return;b.disabled=true;m.textContent='Checking…';try{var k=await X.adminKey($('pwi').value.trim(),X.unb(K));await loadAdmin(k);try{sessionStorage.setItem('aqs-ak',X.b64(k))}catch(x){}me=4;put('me',4);F={f:'all',q:''};go({p:'home',msg:V.msg,bad:V.bad},1)}catch(x){b.disabled=false;m.textContent=x.message==='net'||x instanceof TypeError?'No internet. Try again.':'Wrong password.';$('pwi').select()}return}
 if(f.id==='addf'){var n=$('an').value.trim(),s=$('as').value.trim(),q=X.num($('aq').value);if(!n||q==null){$('am').textContent=!n?'Write the name.':'Write the number.';return}var u=$('au').value;if(u==='dozen'){q=X.r2(q*12);u='pcs'}var id=X.fid('+'+X.norm(n)+'|'+X.norm(s)+'|'+u);ADD[id]={n:n,s:s,u:u};put('add',ADD);write({id:id},q);closeSheet();F.q='';draw1();toast('Added: '+n+', '+fmt(q)+' '+u);return}
 if(f.id==='pasf'){var l=X.links($('pas').value);closeSheet();receive(l);draw1();return}
 if(f.id==='fin'){var v=X.num($('fi').value),d=+f.dataset.id;if($('fi').value.trim()===''){if(C[d]&&C[d][4]){C[d][4]={q:null,t:Date.now()};put('C',C)}}else if(v==null)return toast('Write a number.',1);else decide(d,v);closeSheet();draw1();return}
 if(f.classList.contains('oth')){var z=[].map.call(f.querySelectorAll('input'),function(i){return X.num(i.value)});if(z.some(function(i){return i==null}))return toast(z.length>1?'Write both numbers. Use 0 if there is none.':'Write a number.',1);answer(+f.closest('section').dataset.x,z[0],z[1])}
});
function after(){var s=window.AFTER;if(s)s()}
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(function(){});
start();
})();
