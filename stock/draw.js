/* Simple drawings, used only when there is no photo. draw(shape, color) -> svg text */
(function(r){'use strict';
var C={grey:['#3f4752','#77818f','#a9b2bd'],white:['#9aa5b3','#eef1f5','#ffffff'],sand:['#6d7680','#c3cad1','#e6eaee'],green:['#1c6b45','#3fa673','#86d0a9'],brass:['#8a6414','#d9a73a','#f4d98b'],blue:['#1d4b91','#3f7fd6','#9cc1f1'],steel:['#5b6674','#b9c2cd','#eef1f4']};
function P(c,d,w){w=w||17;return '<g fill="none" stroke-linejoin="round"><path d="'+d+'" stroke="'+c[0]+'" stroke-width="'+(w+3)+'"/><path d="'+d+'" stroke="'+c[1]+'" stroke-width="'+w+'"/><path d="'+d+'" stroke="'+c[2]+'" stroke-width="'+Math.max(2,w*.2)+'" opacity=".85"/></g>'}
function R(c,x,y,w,h,q,f){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(q==null?2:q)+'" fill="'+(f||c[1])+'" stroke="'+c[0]+'" stroke-width="1.5"/>'}
function O(c,x,y,a,f){return '<circle cx="'+x+'" cy="'+y+'" r="'+a+'" fill="'+(f||c[1])+'" stroke="'+c[0]+'" stroke-width="1.5"/>'}
function L(c,d,w){return '<path d="'+d+'" fill="none" stroke="'+c[0]+'" stroke-width="'+(w||2)+'" stroke-linecap="round" stroke-linejoin="round"/>'}
var S={
 elbow90:function(c){return P(c,'M8 21H33Q43 21 43 31V56')+P(c,'M7 21H17',22)+P(c,'M43 57V47',22)},
 elbow45:function(c){return P(c,'M8 23H30L50 43')+P(c,'M7 23H17',22)+P(c,'M43 36L51 44',22)},
 tee:function(c){return P(c,'M32 24V56')+P(c,'M7 24H57')+P(c,'M6 24H16',22)+P(c,'M48 24H58',22)+P(c,'M32 57V47',22)},
 ytee:function(c){return P(c,'M28 34L50 12',15)+P(c,'M24 6V58',16)+P(c,'M24 5V14',21)+P(c,'M24 59V50',21)+P(c,'M44 18L51 11',20)},
 socket:function(c){return P(c,'M9 32H55',28)+L(c,'M32 18V46',1.5)+L(c,'M14 18V46M50 18V46',1.5)},
 adaptor:function(c){return P(c,'M8 32H34',30)+P(c,'M34 32H57',20)+L(c,'M40 22V42M45 22V42M50 22V42M55 22V42',1.5)},
 bush:function(c){return P(c,'M8 32H30',34)+P(c,'M30 32H56',20)},
 union:function(c){return P(c,'M6 32H58',19)+R(c,22,15,20,34,3)+L(c,'M27 16V48M32 16V48M37 16V48',1.3)},
 cap:function(c){return R(c,16,14,32,36,7)+R(c,13,38,38,13,3)+L(c,'M22 21V33',3)},
 plug:function(c){return R(c,13,14,38,12,3)+R(c,19,26,26,26,3)+L(c,'M20 32H44M20 38H44M20 44H44',1.5)},
 flange:function(c){return O(c,32,32,26)+O(c,32,32,12,'#fff')+[0,1,2,3].map(function(i){var a=Math.PI/4+i*Math.PI/2;return O(c,(32+19*Math.cos(a)).toFixed(1),(32+19*Math.sin(a)).toFixed(1),3,'#fff')}).join('')},
 pipe:function(c){return P(c,'M6 50L46 10',13)+P(c,'M18 58L58 18',13)},
 clip:function(c){return R(c,12,46,40,9,2)+'<path d="M20 46V30a12 12 0 0 1 24 0V46" fill="none" stroke="'+c[0]+'" stroke-width="9"/><path d="M20 46V30a12 12 0 0 1 24 0V46" fill="none" stroke="'+c[1]+'" stroke-width="6"/>'},
 cowl:function(c){return P(c,'M32 58V34',20)+R(c,14,20,36,14,2)+'<path d="M10 20Q32 2 54 20Z" fill="'+c[1]+'" stroke="'+c[0]+'" stroke-width="1.5"/>'+L(c,'M20 21V33M26 21V33M32 21V33M38 21V33M44 21V33',1.5)},
 trap:function(c){return P(c,'M14 8V34Q14 50 27 50T40 36Q40 26 56 26',13)},
 btrap:function(c){return P(c,'M28 6V22',9)+R(c,18,22,20,32,6)+P(c,'M38 30H58',8)+L(c,'M18 42H38',1.5)},
 ballvalve:function(c){return P(c,'M6 40H58',18)+R(c,21,26,22,28,5)+R(c,29,17,6,10,1)+R(c,14,10,36,8,4,'#d64545')},
 gatevalve:function(c){return P(c,'M6 44H58',17)+R(c,23,28,18,27,4)+R(c,29,16,6,13,1)+'<ellipse cx="32" cy="13" rx="17" ry="5.5" fill="#d64545" stroke="#7f1d1d" stroke-width="1.5"/>'},
 anglevalve:function(c){return P(c,'M32 58V34',13)+P(c,'M32 34H56',13)+O(c,32,34,11)+R(c,8,27,14,14,5)},
 float:function(c){return O(c,18,40,13)+L(c,'M29 33L46 24',3)+P(c,'M44 24H58',11)},
 tap:function(c){return P(c,'M22 57V26Q22 15 33 15T46 27V33',9)+R(c,14,53,20,6,2)+R(c,8,24,12,7,3)},
 shower:function(c){return L(c,'M14 58V20Q14 9 26 9T38 18',4)+'<path d="M24 28Q38 12 52 28Z" fill="'+c[1]+'" stroke="'+c[0]+'" stroke-width="1.5"/>'+L(c,'M29 34V39M38 34V39M47 34V39M29 45V50M38 45V50M47 45V50',2)},
 shattaf:function(c){return '<path d="M12 14L30 8L36 20L18 28Z" fill="'+c[1]+'" stroke="'+c[0]+'" stroke-width="1.5"/>'+P(c,'M28 20L38 42',9)+L(c,'M40 46Q48 62 54 46T58 34',3)},
 flex:function(c){return P(c,'M10 54Q10 14 30 32T54 10',9)+R(c,4,50,12,9,2)+R(c,48,5,12,9,2)},
 hose:function(c){return '<g fill="none"><circle cx="32" cy="30" r="20" stroke="'+c[0]+'" stroke-width="10"/><circle cx="32" cy="30" r="20" stroke="'+c[1]+'" stroke-width="7.5"/><circle cx="32" cy="30" r="20" stroke="'+c[0]+'" stroke-width="1"/></g>'+P(c,'M14 42Q16 56 40 56H56',6)},
 wc:function(c){return R(c,12,8,14,26,3,'#fff')+'<path d="M14 34H54Q54 50 38 52V58H20V50Q14 46 14 34Z" fill="#fff" stroke="'+c[0]+'" stroke-width="2"/>'+R(c,24,30,32,5,2)},
 basin:function(c){return '<path d="M6 26H58Q56 46 40 47H24Q8 46 6 26Z" fill="#fff" stroke="'+c[0]+'" stroke-width="2"/>'+P(c,'M32 24V14Q32 10 40 12',4)+O(c,32,38,2.5)},
 grate:function(c){return R(c,10,10,44,44,4)+O(c,32,32,16,'#fff')+L(c,'M20 26H44M17 32H47M20 38H44',2.5)},
 waste:function(c){return '<ellipse cx="32" cy="14" rx="20" ry="6" fill="'+c[1]+'" stroke="'+c[0]+'" stroke-width="1.5"/>'+R(c,22,22,20,10,2)+P(c,'M32 32V57',13)},
 bottle:function(c){return R(c,27,5,10,9,2)+R(c,18,14,28,45,7)+R(c,18,28,28,17,0,'#fff')},
 cross:function(c){return P(c,'M32 8V56',9)+P(c,'M8 32H56',9)+P(c,'M30 32H34',9)},
 bar:function(c){return P(c,'M6 32H58',9)+R(c,8,20,8,24,2)+R(c,48,20,8,24,2)},
 ring:function(c){return O(c,32,32,24)+O(c,32,32,12,'#fff')},
 tool:function(c){return P(c,'M8 52L34 28',8)+P(c,'M20 58L40 34',8)+O(c,42,22,13)+O(c,46,18,6,'#fff')},
 box:function(c){return '<path d="M8 20L32 9L56 20V46L32 57L8 46Z" fill="'+c[1]+'" stroke="'+c[0]+'" stroke-width="1.5" stroke-linejoin="round"/>'+L(c,'M8 20L32 31L56 20M32 31V57',1.5)}
};
r.draw=function(s,c){return '<svg viewBox="0 0 64 64" aria-hidden="true">'+(S[s]||S.box)(C[c]||C.steel)+'</svg>'};
})(typeof window==='undefined'?globalThis:window);
