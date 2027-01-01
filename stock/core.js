/* Shared logic with no screen parts: keys, count messages, which number wins, the Tally file. Tested in tools/core.test.cjs */
(function(r){'use strict';
var X={};
X.PEOPLE=['Book','Muffadal','Aziz','Hussain','Admin'];
X.fid=function(s){var h=2166136261,b=new TextEncoder().encode(s);for(var i=0;i<b.length;i++)h=Math.imul(h^b[i],16777619)>>>0;return h};
X.b64=function(u){var s='';for(var i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
X.unb=function(s){var b=atob(s.replace(/-/g,'+').replace(/_/g,'/')),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
X.open=async function(raw,buf,name){var k=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);buf=new Uint8Array(buf);
 return JSON.parse(new TextDecoder().decode(X.inflate(new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12),additionalData:new TextEncoder().encode(name)},k,buf.slice(12))))))};
// unpack raw deflate (RFC 1951). Own code, because older iPhones have no DecompressionStream
X.inflate=function(s){var o=new Uint8Array(s.length*6),n=0,i=0,bb=0,bn=0,last,t,LB=[3,4,5,6,7,8,9,10,11,13,15,17,19,23,27,31,35,43,51,59,67,83,99,115,131,163,195,227,258],LE=[0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0],DB=[1,2,3,4,5,7,9,13,17,25,33,49,65,97,129,193,257,385,513,769,1025,1537,2049,3073,4097,6145,8193,12289,16385,24577],DE=[0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13];
 function bits(k){while(bn<k){if(i>=s.length)throw Error('damaged');bb|=s[i++]<<bn;bn+=8}var v=bb&(1<<k)-1;bb>>>=k;bn-=k;return v}
 function room(k){if(n+k>o.length){var z=new Uint8Array(Math.max(o.length*2,n+k));z.set(o);o=z}}
 function tree(L){var c=new Uint16Array(16),f=new Uint16Array(16),y=new Uint16Array(L.length),j;for(j=0;j<L.length;j++)c[L[j]]++;c[0]=0;for(j=1;j<16;j++)f[j]=f[j-1]+c[j-1];for(j=0;j<L.length;j++)if(L[j])y[f[L[j]]++]=j;return{c:c,y:y}}
 function sym(h){var code=0,first=0,ix=0;for(var l=1;l<16;l++){code|=bits(1);var c=h.c[l];if(code-c<first)return h.y[ix+code-first];ix+=c;first=first+c<<1;code<<=1}throw Error('damaged')}
 do{last=bits(1);t=bits(2);if(t===0){bb=bn=0;var len=s[i]|s[i+1]<<8;i+=4;room(len);o.set(s.subarray(i,i+len),n);n+=len;i+=len;continue}
  var lt,dt,j,L=[];if(t===1){for(j=0;j<288;j++)L[j]=j<144?8:j<256?9:j<280?7:8;lt=tree(L);L=[];for(j=0;j<30;j++)L[j]=5;dt=tree(L)}else if(t===2){var a=bits(5)+257,d=bits(5)+1,h=bits(4)+4,O=[16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15];for(j=0;j<19;j++)L[j]=0;for(j=0;j<h;j++)L[O[j]]=bits(3);var ct=tree(L);L=[];while(L.length<a+d){var q=sym(ct);if(q<16)L.push(q);else{var v=q===16?L[L.length-1]:0,r=q===16?3+bits(2):q===17?3+bits(3):11+bits(7);while(r--)L.push(v)}}lt=tree(L.slice(0,a));dt=tree(L.slice(a))}else throw Error('damaged');
  for(;;){var y=sym(lt);if(y<256){room(1);o[n++]=y}else if(y===256)break;else{y-=257;var ln=LB[y]+bits(LE[y]),ds=sym(dt),di=DB[ds]+bits(DE[ds]);if(di>n)throw Error('damaged');room(ln);while(ln--){o[n]=o[n-di];n++}}}
 }while(!last);return o.subarray(0,n)};
X.adminKey=async function(pw,k){var e=new TextEncoder(),a=e.encode('aq-admin:'),s=new Uint8Array(a.length+k.length);s.set(a);s.set(k,a.length);
 var m=await crypto.subtle.importKey('raw',e.encode(pw),'PBKDF2',false,['deriveBits']);return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:s,iterations:600000},m,256))};
// keep the admin key on this device, locked with the password, so the admin can open it when the shop PC is off
X.seal=async function(pw,k,key){var s=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),c=await crypto.subtle.encrypt({name:'AES-GCM',iv:iv},await sealKey(pw,s,k,'encrypt'),key);return[X.b64(s),X.b64(iv),X.b64(new Uint8Array(c))]};
X.unseal=async function(pw,k,z){return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:X.unb(z[1])},await sealKey(pw,X.unb(z[0]),k,'decrypt'),X.unb(z[2])))};
async function sealKey(pw,s,k,use){var a=new Uint8Array(s.length+k.length);a.set(s);a.set(k,s.length);return crypto.subtle.importKey('raw',await X.adminKey(pw,a),'AES-GCM',false,[use])}
// numbers: digits only, up to 2 decimals
X.num=function(v){v=String(v==null?'':v).trim().replace(',','.');if(!/^\d{1,6}(\.\d{1,2})?$/.test(v))return null;return Number(v)};
X.r2=function(n){return Math.round(n*100)/100};
/* count message: version 1, then records. rec={p:person,id,q:number|null(removed),t:ms}; add={id,n,s,u} a product that is not in the list */
X.pack=function(recs,adds){var o=[1],te=new TextEncoder();
 function v(n){n=Math.floor(n);while(n>127){o.push(n%128|128);n=Math.floor(n/128)}o.push(n)}
 function id(n){o.push(n>>>24&255,n>>>16&255,n>>>8&255,n&255)}
 function str(s){var b=te.encode(String(s).slice(0,80));v(b.length);b.forEach(function(x){o.push(x)})}
 var t0=recs.length?Math.floor(Math.min.apply(null,recs.map(function(x){return x.t}))/1000):0;v(t0);v(recs.length);
 recs.forEach(function(x){o.push(x.p);id(x.id);v(x.q==null?0:Math.round(x.q*100)+1);v(Math.floor(x.t/1000)-t0)});
 v(adds.length);adds.forEach(function(a){id(a.id);str(a.n);str(a.s);str(a.u)});
 var c=X.sum(o);o.push(c>>>8&255,c&255);return X.b64(new Uint8Array(o))};
X.sum=function(o){var h=2166136261;for(var i=0;i<o.length;i++)h=Math.imul(h^o[i],16777619)>>>0;return (h^h>>>16)&65535};
X.unpack=function(s){var u=X.unb(s),i=0,td=new TextDecoder(),n=u.length-2;if(n<4||u[0]!==1||X.sum(u.slice(0,n))!==(u[n]<<8|u[n+1]))throw Error('damaged');
 function b(){if(i>=n)throw Error('damaged');return u[i++]}
 function v(){var x=0,m=1,c;do{c=b();x+=(c&127)*m;m*=128}while(c&128);return x}
 function id(){return ((b()<<24|b()<<16|b()<<8|b())>>>0)}
 function str(){var l=v(),a=i;i+=l;if(i>n)throw Error('damaged');return td.decode(u.slice(a,i))}
 b();var t0=v(),c=v(),recs=[],adds=[];while(c--){var p=b(),d=id(),q=v(),t=v();if(p<1||p>4)throw Error('damaged');recs.push({p:p,id:d,q:q?(q-1)/100:null,t:(t0+t)*1000})}
 c=v();while(c--)adds.push({id:id(),n:str(),s:str(),u:str()});return{recs:recs,adds:adds}};
// a pasted text can hold several links
X.links=function(t){var o=[],m,re=/[#&]r=([A-Za-z0-9_-]+)/g;while(m=re.exec(t))o.push(m[1]);return o};
// keep the newest number per person and product. C={id:{person:{q,t}}}
X.merge=function(C,recs){var n=0;recs.forEach(function(x){var a=C[x.id]||(C[x.id]={}),o=a[x.p];if(!o||x.t>o.t){a[x.p]={q:x.q,t:x.t};n++}});return n};
/* which number is used: admin's own number unless a staff member counted after it; then staff; then the count book.
   {q,by,t,src:'admin'|'staff'|'book', clash:[...]} or null. clash = 2+ staff with different numbers. */
X.pick=function(c,book){c=c||{};var s=[1,2,3].filter(function(p){return c[p]&&c[p].q!=null}).map(function(p){return{p:p,q:c[p].q,t:c[p].t}}).sort(function(a,b){return b.t-a.t}),a=c[4];
 if(a&&a.q!=null&&(!s.length||a.t>=s[0].t))return{q:a.q,by:4,t:a.t,src:'admin'};
 if(s.length){var w={q:s[0].q,by:s[0].p,t:s[0].t,src:'staff'};if(s.some(function(x){return x.q!==s[0].q}))w.clash=s;return w}
 return book==null?null:{q:book,by:0,t:0,src:'book'}};
/* ONE rule for every screen. Each product is exactly one of: cnt (counted, clear), again (count again: the book is not clear, or two
   people have different numbers), none (still to count), zero (not counted, 0 in Tally). fl: 1 in the count book, 2 book not clear,
   4 has stock in Tally. closed: another product was chosen for that line of the book */
X.status=function(c,fl,closed){var w=c?X.pick(c,null):null;if(w)return w.clash?'again':'cnt';if(fl&2&&!closed)return 'again';return fl&1&&!(fl&2)?'cnt':fl&4?'none':'zero'};
X.esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]})};
X.day=function(t){var d=new Date(t);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)};
// lines=[{name,unit,q,d:'yyyy-mm-dd'}] -> Tally XML, one Physical Stock voucher per day, 300 lines at most in each
X.xml=function(lines,god,note){var e=X.esc,by={},g=e(god.trim()),nn={};lines.forEach(function(l){var k=nn[l.d]=(nn[l.d]||0)+1,v=l.d+'#'+('000'+Math.floor((k-1)/300)).slice(-3);(by[v]=by[v]||[]).push(l)});
 return '<ENVELOPE>\r\n<HEADER><VERSION>1</VERSION><TALLYREQUEST>Import</TALLYREQUEST><TYPE>Data</TYPE><ID>Vouchers</ID></HEADER>\r\n<BODY><DESC><STATICVARIABLES><SVVCHIMPORTFORMAT>XML</SVVCHIMPORTFORMAT></STATICVARIABLES></DESC><DATA>\r\n'+Object.keys(by).sort().map(function(d){var y=d.slice(0,10).replace(/-/g,'');
 return '<TALLYMESSAGE xmlns:UDF="TallyUDF">\r\n<VOUCHER VCHTYPE="Physical Stock" ACTION="Create">\r\n<DATE>'+y+'</DATE><VOUCHERTYPENAME>Physical Stock</VOUCHERTYPENAME><NARRATION>'+e(note)+'</NARRATION>\r\n'+
 by[d].map(function(l){var k=' '+l.q+' '+e(l.unit);return '<ALLINVENTORYENTRIES.LIST><STOCKITEMNAME>'+e(l.name)+'</STOCKITEMNAME><ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE><ACTUALQTY>'+k+'</ACTUALQTY><BILLEDQTY>'+k+'</BILLEDQTY><BATCHALLOCATIONS.LIST><GODOWNNAME>'+g+'</GODOWNNAME><BATCHNAME>Primary Batch</BATCHNAME><ACTUALQTY>'+k+'</ACTUALQTY><BILLEDQTY>'+k+'</BILLEDQTY></BATCHALLOCATIONS.LIST></ALLINVENTORYENTRIES.LIST>'}).join('\r\n')+'\r\n</VOUCHER>\r\n</TALLYMESSAGE>'}).join('\r\n')+'\r\n</DATA></BODY>\r\n</ENVELOPE>\r\n'};
// search: every word must be in the text. 1 1/2, 1-1/2 and 1½ are the same; M6x20, M06X020 and M6 x 20 are the same
X.norm=function(s){return String(s).toLowerCase().replace(/''/g,'"').replace(/([\d½¼¾⅜⅝⅛⅞]) ?-?inch(es)?\b/g,'$1"').replace(/(\d)[ -](?=\d\/\d)/g,'$1').replace(/1\/2/g,'½').replace(/1\/4/g,'¼').replace(/3\/4/g,'¾').replace(/3\/8/g,'⅜').replace(/5\/8/g,'⅝').replace(/7\/8/g,'⅞').replace(/1\/8/g,'⅛').replace(/(^|[^\d.])0+(?=\d)/g,'$1').replace(/([\d½¼¾⅜⅝⅛⅞"m]) ?[x*] ?(?=m?[\d½¼¾⅜⅝⅛⅞])/g,'$1 x ').replace(/grey/g,'gray').replace(/[^a-z0-9½¼¾⅜⅝⅛⅞°.\/]+/g,' ').trim()};
X.find=function(hay,q){var w=Array.isArray(q)?q:X.words(q),h=' '+hay+' ';return w.every(function(x){return has(h,x)||x.length>3&&/s$/.test(x)&&has(h,x.slice(0,-1))})};
X.words=function(q){return X.norm(q).split(' ').filter(function(x){return x&&x!=='x'&&x!=='.'&&x!=='/'})};
// a number is found only as a whole number: 20 finds "20 mm" and "M8 x 20", not 120 or 20½
function has(h,x){var a=/^[\d½¼¾⅜⅝⅛⅞]/.test(x),z=/[\d½¼¾⅜⅝⅛⅞]$/.test(x);if(!a&&!z)return h.indexOf(x)>=0;for(var i=h.indexOf(x);i>=0;i=h.indexOf(x,i+1)){if(a&&/[a-z\d½¼¾⅜⅝⅛⅞.\/]/.test(h[i-1]))continue;if(z&&/[\d½¼¾⅜⅝⅛⅞.\/]/.test(h[i+x.length]))continue;return true}return false}
r.X=X;if(typeof module!=='undefined')module.exports=X;
})(typeof window==='undefined'?globalThis:window);
