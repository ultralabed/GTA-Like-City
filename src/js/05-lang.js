/* ---------- language: 中文 / 中文＋注音 / English ---------- */
// Three ways to read the game (the 🌐 button on the top bar goes round them, and the choice is remembered):
//   zh  Chinese, as written
//   zy  Chinese with zhuyin (bopomofo) beside every character: a font that carries the zhuyin inside each glyph, so nothing in the game has to change
//   en  English: every piece of Chinese text the game writes is looked up in EN_DICT (04-en-dict.js). The game still thinks in Chinese;
//       only what lands on the page is swapped, and reading the text back gives the Chinese again, so no game logic notices.
// Text painted onto pictures inside the 3D world (shop signs, the TV) has no zhuyin; in English mode it is painted in English (see the fillText wrapper below).
const LANG_KEY='sunsetLang',LANG_NAMES={zh:'🌐 中文',zy:'🌐 注音',en:'🌐 English'};let LANG='zh';
const CJK_RE=/[\u3400-\u9fff]/,trCache=new Map(),zhOf=new WeakMap();let enIdx=null,langPatched=false,langSeen=null;
const EN_PUNC={'，':', ','。':'. ','！':'! ','？':'? ','：':': ','；':'; ','、':', ','（':' (','）':') ','「':'“','」':'” ','『':'‘','』':'’ ','～':'~','　':' ','／':'/','－':'-','＋':'+','％':'%','＝':'=','〔':'[','〕':'] ','【':'[','】':'] ','《':'“','》':'” ','‧':'·','・':'·'};
let tplIdx=null;
// Whole sentence patterns (04-en-tpl.js): the fixed pieces of one glued sentence, in order, with holes between them, and one English sentence with the same holes.
// So 「你把⟦1⟧載到⟦2⟧了。」 becomes “You drove ⟦1⟧ to ⟦2⟧.” as a whole, instead of piece by piece. What is in a hole (a name, a number, another sentence) is translated on its own.
function tplAt(s,i){const L=tplIdx.get(s[i]);if(!L)return null;let best=null;
  for(const t of L){if(!s.startsWith(t.l[0],i))continue;let p=i+t.l[0].length,ok=true,hl=0;const H=[];
    for(let k=1;k<t.l.length;k++){const j=s.indexOf(t.l[k],p);if(j<0||j-p>t.max){ok=false;break;}H.push(s.slice(p,j));hl+=j-p;p=j+t.l[k].length;}
    if(!ok)continue;const sc=t.len-.05*hl;if(!best||sc>best.sc)best={t,H,end:p,sc};}
  return best;}
// a place dropped into a sentence after "to", "at", "near"… reads better with "the": "to the park", not "to Park"
const EN_PLACE=/^(park|pier|lighthouse|ferris wheel|beach|cash machine|skate park|school|kiosk|night market|flea market|gas station|clinic|shop|bus stop|bus shelter|island|playground|bank|sea|side street|alley|market|car wash|garage|hoop|basketball hoop)\b/i,EN_PREP=/\b(to|at|in|near|from|by|past|toward|towards|into|behind|of|on|for)\s$/i;
function tplOut(m){   // (EN_DAYS is further down: a day of the week glued on after 週)
  return m.t.e.replace(/⟦(\d+)⟧/g,(x,k,off)=>{const h=m.H[k-1]||'';if(EN_DAYS[h]&&/(?:週|星期|禮拜)$/.test(m.t.l[k-1]))return EN_DAYS[h];let v=CJK_RE.test(h)?trText(h).trim():(EN_PUNC[h]||h).trim();
    if(EN_PLACE.test(v)&&EN_PREP.test(m.t.e.slice(Math.max(0,off-9),off)))v='the '+v[0].toLowerCase()+v.slice(1);return v;});}
function enIndex(){tplIdx=new Map();if(typeof EN_TPL!=='undefined')for(const [l,e] of EN_TPL){const c=l[0][0],t={l,e,len:l.join('').length,max:l.join('').replace(/[^\u3400-\u9fff]/g,'').length<=3?14:90};let Q=tplIdx.get(c);if(!Q)tplIdx.set(c,Q=[]);Q.push(t);}
  enIdx=new Map();for(const k in EN_DICT){const c=k[0];let L=enIdx.get(c);if(!L)enIdx.set(c,L=[]);L.push(k);}for(const L of enIdx.values())L.sort((a,b)=>b.length-a.length);}
// Chinese in, English out. A whole string the dictionary knows is swapped in one go; otherwise the string is read left to right and at each
// place the longest known piece is taken (the game builds its sentences by gluing pieces and names together, and every piece is in the dictionary).
const EN_DAYS={'日':'Sun','天':'Sun','一':'Mon','二':'Tue','三':'Wed','四':'Thu','五':'Fri','六':'Sat'};
function trText(s0){let hit=trCache.get(s0);if(hit!==undefined)return hit;if(!enIdx)enIndex();let s=s0;
  if(EN_DICT[s]!==undefined)hit=EN_DICT[s];
  else if(s.includes('下雪了')||s.includes('躲雪'))hit=trText(s.replace(/下雪了/g,'下雨了').replace(/躲雪/g,'躲雨')).replace(/\b(R|r)ain/g,(m,r)=>(r==='R'?'S':'s')+'now');   // in winter the game swaps 下雨了 for 下雪了 in what people say
  else{let out='',i=0,wasTr=false;const n=s.length,AN=/[A-Za-z0-9’”)]$/,AN0=/^[A-Za-z0-9“(]/;
    while(i<n){const L=enIdx.get(s[i]);let m=null;if(L)for(const k of L)if(s.startsWith(k,i)){m=k;break;}
      if(m!==null&&m.length<=2&&!CJK_RE.test(s[i])&&i+1<n){const L2=enIdx.get(s[i+1]);if(L2)for(const k of L2)if(s.startsWith(k,i+1)){if(k.length>=m.length+2)m=null;break;}
        if(m!==null){const t2=tplAt(s,i+1);if(t2&&t2.t.len>=m.length+2)m=null;}}   // a tiny piece that starts with a space or a comma must not eat the first character of a longer piece (" 下" before 下雨了)
      let tm=tplAt(s,i);
      if(!CJK_RE.test(s[i])&&i+1<n&&(m!==null||tm)){const lead=Math.max(m?m.length:0,tm?tm.t.l[0].length:0),L2=enIdx.get(s[i+1]);let k2=0;if(L2)for(const k of L2)if(s.startsWith(k,i+1)){k2=k.length;break;}
        if(k2>=lead){m=null;tm=null;}}   // a piece or pattern that begins with a comma or a space gives way when a piece at least as long begins right after it (「、釣到 」 must not break up 「釣到 2 條魚」)
      if(tm&&(m===null||tm.t.len>=m.length)){const e=tplOut(tm);if(out&&AN.test(out)&&AN0.test(e))out+=' ';out+=e;i=tm.end;wasTr=true;continue;}
      const dm=/^(?:週|星期|禮拜)([日天一二三四五六])/.exec(s.substr(i,3));   // 週五 → Fri, unless the dictionary knows a longer piece that starts here
      if(s[i]==='到'&&i>0&&EN_DAYS[s[i-1]]&&/^(?:週|星期|禮拜)?[日天一二三四五六]/.test(s.substr(i+1,3))&&/[週期拜]/.test(s.slice(Math.max(0,i-3),i))){out+=' to ';i++;wasTr=false;}   // 週一到週五 → Mon to Fri
      else if(dm&&(m===null||m.length<dm[0].length)){const e=EN_DAYS[dm[1]];if(out&&AN.test(out))out+=' ';out+=e;i+=dm[0].length;wasTr=true;}
      else if(m!==null){const e=EN_DICT[m];if(out&&AN.test(out)&&AN0.test(e))out+=' ';out+=e;i+=m.length;wasTr=true;}
      else{let c=EN_PUNC[s[i]]||s[i];const d=EN_DAYS[s[i]];
        if(d&&i>0&&'週期拜、到'.includes(s[i-1])&&(s[i-1]!=='到'&&s[i-1]!=='、'||/[週期拜]/.test(s.slice(Math.max(0,i-6),i))))c=d;   // a bare day of the week left over after 週 / 星期 (the game glues the day on from a list)
        else if((s[i]==='週'||s[i]==='拜')&&EN_DAYS[s[i+1]]){i++;continue;}else if(s.startsWith('星期',i)&&EN_DAYS[s[i+2]]){i+=2;continue;}else if(s.startsWith('禮拜',i)&&EN_DAYS[s[i+2]]){i+=2;continue;}if(wasTr&&AN.test(out)&&AN0.test(c))out+=' ';out+=c;i++;wasTr=false;}}
    hit=out.replace(/ {2,}/g,' ').replace(/ ([,.!?;:)\]”’])/g,'$1').replace(/([(\[“]) /g,'$1').replace(/([.!?,;:])([A-Za-z“])/g,'$1 $2').replace(/([a-z)”]{2}[.!?]) ([a-z])(?=[a-z ])/g,(x,a,b)=>/No\.$/.test(a)?x:a+' '+b.toUpperCase()).replace(/\b1 people\b/g,'1 person').replace(/\b1 times\b/g,'1 time').replace(/\b1 (win|puff|drawing)s\b/g,'1 $1');}
  if(trCache.size>4000)trCache.clear();trCache.set(s0,hit);return hit;}
// Text painted on the map (a canvas, so the page cannot swap it): the map asks for its words and its font here each time it draws
const CV_EN={'北':'N'};function cvT(s){return LANG==='en'?(CV_EN[s]||trText(s)):LANG==='zy'?zyFix(s):s;}
function cvFam(){return LANG==='zy'?'"Bpmf Huninn",system-ui,sans-serif':'system-ui,sans-serif';}
// Words painted onto pictures inside the 3D world (shop signs, the bus timetable, the TV, the dashboard): in English mode the English is painted instead,
// squeezed to the width the Chinese would have taken so it still fits its board. A sign is painted once, when the world is built, so signs follow the
// language the game was opened in; things that are repainted as you play (the TV, today's-special board) follow the language at once.
{const P=CanvasRenderingContext2D.prototype,F=P.fillText,K=P.strokeText,en=(g,t,mw)=>[trText(t).trim(),mw!==undefined?mw:Math.max(g.measureText(t).width,40)];
  P.fillText=function(t,x,y,mw){if(LANG==='en'&&typeof t==='string'&&CJK_RE.test(t)){const [e,w]=en(this,t,mw);return F.call(this,e,x,y,w);}return mw===undefined?F.call(this,t,x,y):F.call(this,t,x,y,mw);};
  P.strokeText=function(t,x,y,mw){if(LANG==='en'&&typeof t==='string'&&CJK_RE.test(t)){const [e,w]=en(this,t,mw);return K.call(this,e,x,y,w);}return mw===undefined?K.call(this,t,x,y):K.call(this,t,x,y,mw);};}
// From the first time English is chosen: writing text into an element swaps it for English, and reading it back gives the Chinese that was written
const langFn=()=>LANG==='en'?trText:LANG==='zy'?zyFix:null;   // what is done to Chinese text on its way to the page: English, or zhuyin readings picked by context (04-zhuyin.js)
function langPatch(){if(langPatched)return;langPatched=true;const D=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');
  const rd=n=>{if(n.nodeType===3){const z=zhOf.get(n);return z===undefined?n.nodeValue:z;}let s='';for(let c=n.firstChild;c;c=c.nextSibling)if(c.nodeType===3||c.nodeType===1)s+=rd(c);return s;};
  Object.defineProperty(HTMLElement.prototype,'textContent',{configurable:true,get(){return rd(this);},
    set(v){v=v==null?'':String(v);D.set.call(this,v);const f=langFn();if(f&&v&&CJK_RE.test(v)){const t=this.firstChild,e=f(v);if(t&&e!==v){zhOf.set(t,v);t.nodeValue=e;}}}});
  langSeen=new MutationObserver(L=>{const f=langFn();if(!f)return;for(const m of L)for(const a of m.addedNodes)langWalk(a,f);});   // text that arrives some other way (a string appended, a piece of HTML)
  langSeen.observe(document.body,{childList:true,subtree:true});}
function langWalk(root,en){const enA=en===trText;const one=t=>{const p=t.parentNode;if(p&&(p.nodeName==='SCRIPT'||p.nodeName==='STYLE'))return;
    if(en){if(zhOf.has(t))return;const z=t.nodeValue;if(z&&CJK_RE.test(z)){const e=en(z);if(e!==z){zhOf.set(t,z);t.nodeValue=e;}}}
    else{const z=zhOf.get(t);if(z!==undefined){t.nodeValue=z;zhOf.delete(t);}}};
  if(root.nodeType===3){one(root);return;}if(root.nodeType!==1)return;
  const W=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const all=[];for(let t=W.nextNode();t;t=W.nextNode())all.push(t);all.forEach(one);
  for(const el of root.querySelectorAll?[root,...root.querySelectorAll('[aria-label],[title]')]:[])for(const a of['aria-label','title']){if(!el.hasAttribute||!el.hasAttribute(a))continue;const k='zh'+(a==='title'?'Title':'Aria');
    if(enA){const z=el.dataset[k]||el.getAttribute(a);if(CJK_RE.test(z)){el.dataset[k]=z;el.setAttribute(a,trText(z));}}else if(!en&&el.dataset[k]){el.setAttribute(a,el.dataset[k]);delete el.dataset[k];}}}
function setLang(l,quiet){if(!LANG_NAMES[l])l='zh';const was=LANG;LANG=l;const H=document.documentElement;
  if(l==='zy'&&!document.getElementById('zyFont')){const k=document.createElement('link');k.id='zyFont';k.rel='stylesheet';k.href='https://fonts.googleapis.com/css2?family=Bpmf+Huninn&display=swap';document.head.appendChild(k);
    const st=document.createElement('style');st.textContent='html.zy{--body:"Bpmf Huninn","PingFang TC","Microsoft JhengHei","Noto Sans TC",system-ui,sans-serif;--display:"Bpmf Huninn","PingFang TC","Microsoft JhengHei",system-ui,sans-serif}html.zy .phys,html.zy .talk,html.zy .hint{line-height:1.7}html.zy .bar button,html.zy .panel button,html.zy .acts button,html.zy .talk button{line-height:1.35}';document.head.appendChild(st);}
  H.classList.toggle('zy',l==='zy');H.lang=l==='en'?'en':'zh-Hant';
  if(l==='en'||was==='en'){const h=$('hint');if(h)h.innerHTML=l==='en'&&EN_DICT[HINT_HTML]||HINT_HTML;}   // the opening hint is one piece of HTML (bold key names inside it)
  if(was!==l&&(was==='en'||was==='zy'))langWalk(document.body,null);if(l==='en'||l==='zy'){langPatch();langWalk(document.body,langFn());}
  const b=$('bLang');if(b)b.textContent=LANG_NAMES[l];
  try{localStorage.setItem(LANG_KEY,l);}catch(e){}
  if(!quiet&&typeof say==='function')say(l==='en'?'🌐 English mode. Shop signs turn English the next time you open the game.':l==='zy'?'🌐 注音模式：每個字旁邊都有注音。':'🌐 中文模式。');
  try{actKey='';}catch(e){}}   // (at page load the action buttons do not exist yet)
function nextLang(){setLang(LANG==='zh'?'zy':LANG==='zy'?'en':'zh');}
{const b=$('bLang');if(b)b.onclick=()=>{nextLang();canvas.focus({preventScroll:true});};
  let saved=null;try{saved=localStorage.getItem(LANG_KEY);}catch(e){}if(saved&&saved!=='zh'&&LANG_NAMES[saved])setLang(saved,true);}

/* ---------- read aloud ---------- */
// For a child who cannot read every word yet: with 「唸出來」 on (in Settings), each note the game shows, and what a neighbour says when you talk to them,
// is spoken by the browser's own voice in the language chosen with 🌐. Emoji are left out of what is spoken; a new note cuts off the one being read.
const READ_KEY='sunsetRead';let readOn=false,readLast='',readAt=0,readN=0;
function readAloud(txt,soft){if(!readOn||!window.speechSynthesis||!txt)return;const now=performance.now();if(txt===readLast&&now-readAt<4000)return;
  if(soft&&speechSynthesis.speaking)return;readLast=txt;readAt=now;                            // quick little updates (points ticking up) do not cut in
  let t=LANG==='en'?trText(txt):txt;t=t.replace(/\p{Extended_Pictographic}|[\u200d\ufe0f♥♪～~|｜·]/gu,' ').replace(/\$(\d+)/g,LANG==='en'?'$$$1':'$1 元').replace(/\s+/g,' ').trim();if(!t)return;
  try{const u=new SpeechSynthesisUtterance(t);u.lang=LANG==='en'?'en-US':'zh-TW';u.rate=.9;speechSynthesis.cancel();speechSynthesis.speak(u);readN++;}catch(e){}}
function setRead(on,quiet){const can=!!window.speechSynthesis;readOn=!!on&&can;const b=$('bRead');if(b)b.textContent='唸出來：'+(readOn?'開':'關');
  try{localStorage.setItem(READ_KEY,readOn?'1':'0');}catch(e){}if(!readOn&&can)speechSynthesis.cancel();
  if(!quiet&&typeof say==='function')say(!can?(LANG==='en'?'This browser cannot read text aloud.':'這個瀏覽器不會唸字。'):readOn?(LANG==='en'?'🔊 I will read the words on the screen to you.':'🔊 我會把畫面上的話唸給你聽。'):(LANG==='en'?'🔇 Reading aloud is off.':'🔇 不唸了。'));}
{const b=$('bRead');if(b)b.onclick=()=>{setRead(!readOn);canvas.focus({preventScroll:true});};let on=null;try{on=localStorage.getItem(READ_KEY);}catch(e){}if(on==='1')setRead(true,true);}
