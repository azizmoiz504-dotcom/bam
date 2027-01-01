/* Shared logic with no screen parts: keys, count messages, which number wins, the Tally file. Tested in tools/core.test.cjs */
(function(r){'use strict';
var X={};
X.PEOPLE=['Book','Muffadal','Aziz','Hussain','Admin'];
X.fid=function(s){var h=2166136261,b=new TextEncoder().encode(s);for(var i=0;i<b.length;i++)h=Math.imul(h^b[i],16777619)>>>0;return h};
X.b64=function(u){var s='';for(var i=0;i<u.length;i++)s+=String.fromCharCode(u[i]);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
X.unb=function(s){var b=atob(s.replace(/-/g,'+').replace(/_/g,'/')),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
X.open=async function(raw,buf,name){var k=await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);buf=new Uint8Array(buf);
 return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(0,12),additionalData:new TextEncoder().encode(name)},k,buf.slice(12))))};
X.adminKey=async function(pw,k){var e=new TextEncoder(),a=e.encode('aq-admin:'),s=new Uint8Array(a.length+k.length);s.set(a);s.set(k,a.length);
 var m=await crypto.subtle.importKey('raw',e.encode(pw),'PBKDF2',false,['deriveBits']);return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:s,iterations:600000},m,256))};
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
X.esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]})};
X.day=function(t){var d=new Date(t);return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)};
// lines=[{name,unit,q,d:'yyyy-mm-dd'}] -> Tally XML, one Physical Stock voucher per day
X.xml=function(lines,god,note){var e=X.esc,by={},g=e(god.trim());lines.forEach(function(l){(by[l.d]=by[l.d]||[]).push(l)});
 return '<ENVELOPE>\r\n<HEADER><VERSION>1</VERSION><TALLYREQUEST>Import</TALLYREQUEST><TYPE>Data</TYPE><ID>Vouchers</ID></HEADER>\r\n<BODY><DESC></DESC><DATA>\r\n'+Object.keys(by).sort().map(function(d){var y=d.replace(/-/g,'');
 return '<TALLYMESSAGE xmlns:UDF="TallyUDF">\r\n<VOUCHER VCHTYPE="Physical Stock" ACTION="Create" OBJVIEW="Inventory Voucher View">\r\n<DATE>'+y+'</DATE><EFFECTIVEDATE>'+y+'</EFFECTIVEDATE><VOUCHERTYPENAME>Physical Stock</VOUCHERTYPENAME><PERSISTEDVIEW>Inventory Voucher View</PERSISTEDVIEW><NARRATION>'+e(note)+'</NARRATION>\r\n'+
 by[d].map(function(l){var k=' '+l.q+' '+e(l.unit);return '<ALLINVENTORYENTRIES.LIST><STOCKITEMNAME>'+e(l.name)+'</STOCKITEMNAME><ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE><ACTUALQTY>'+k+'</ACTUALQTY><BILLEDQTY>'+k+'</BILLEDQTY><BATCHALLOCATIONS.LIST><GODOWNNAME>'+g+'</GODOWNNAME><BATCHNAME>Primary Batch</BATCHNAME><ACTUALQTY>'+k+'</ACTUALQTY><BILLEDQTY>'+k+'</BILLEDQTY></BATCHALLOCATIONS.LIST></ALLINVENTORYENTRIES.LIST>'}).join('\r\n')+'\r\n</VOUCHER>\r\n</TALLYMESSAGE>'}).join('\r\n')+'\r\n</DATA></BODY>\r\n</ENVELOPE>\r\n'};
// search: every word must be in the text. 1 1/2, 1-1/2 and 1½ are the same
X.norm=function(s){return String(s).toLowerCase().replace(/''/g,'"').replace(/(\d)[ -](?=\d\/\d)/g,'$1').replace(/1\/2/g,'½').replace(/1\/4/g,'¼').replace(/3\/4/g,'¾').replace(/3\/8/g,'⅜').replace(/5\/8/g,'⅝').replace(/[^a-z0-9½¼¾⅜⅝⅛°.\/]+/g,' ').trim()};
X.find=function(hay,q){var w=X.norm(q).split(' ').filter(Boolean),h=' '+hay+' ';return w.every(function(x){return /^[\d½¼¾⅜⅝⅛]+$/.test(x)?h.indexOf(' '+x+' ')>=0||h.indexOf(' '+x+'°')>=0:h.indexOf(x)>=0})};
r.X=X;if(typeof module!=='undefined')module.exports=X;
})(typeof window==='undefined'?globalThis:window);
