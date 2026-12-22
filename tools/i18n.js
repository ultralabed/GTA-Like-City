// Lists the pieces of Chinese text in the game that have no English line yet in src/js/04-en-dict.js.
//   npm i acorn            (once, anywhere node can find it)
//   node tools/i18n.js     prints  "piece"  lines, in source order, ready to be given an English half and pasted into the dictionary
// ⟨+ / +⟩ in the comment after a piece mean something (a name, a number, another piece) is glued on before / after it.
const fs=require('fs'),path=require('path');let acorn;try{acorn=require('acorn');}catch(e){console.error('needs acorn: npm i acorn');process.exit(1);}
const repo=path.join(__dirname,'..'),CJK=/[\u3400-\u9fff]/,list=[],seen=new Map();
function add(v,pre,post){if(!CJK.test(v))return;let e=seen.get(v);if(!e){e={zh:v,pre:false,post:false};seen.set(v,e);list.push(e);}e.pre=e.pre||pre;e.post=e.post||post;}
{const html=fs.readFileSync(path.join(repo,'src/page.html'),'utf8').replace(/<style[\s\S]*?<\/style>/g,'').replace(/<script[\s\S]*?<\/script>/g,'');
 for(const m of html.matchAll(/>([^<>]+)</g)){const t=m[1].trim();if(t)add(t,false,false);}
 for(const m of html.matchAll(/(?:aria-label|title|alt|placeholder)="([^"]+)"/g))add(m[1],false,false);}
const dir=path.join(repo,'src/js');let dictSrc='';
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.js')).sort()){const src=fs.readFileSync(path.join(dir,f),'utf8');if(/en-dict/.test(f)){dictSrc=src;continue;}if(/05-lang|en-tpl|04-zhuyin/.test(f))continue;   // the language module's own labels stay as they are
  const T=[...acorn.tokenizer(src,{ecmaVersion:'latest'})];
  for(let i=0;i<T.length;i++){const t=T[i],lab=t.type.label,p=T[i-1]&&T[i-1].type.label,q=T[i+1]&&T[i+1].type.label;
    if(lab==='string')add(t.value,p==='+/-',q==='+/-');else if(lab==='template'&&typeof t.value==='string')add(t.value,p==='}',q==='${');}}
const have=new Set();for(const t of acorn.tokenizer(dictSrc,{ecmaVersion:'latest'}))if(t.type.label==='string')have.add(t.value);
const miss=list.filter(e=>!have.has(e.zh));
for(const e of miss)console.log(JSON.stringify(e.zh)+':"",'+(e.pre||e.post?'   // '+(e.pre?'⟨+ ':'')+(e.post?'+⟩':''):''));
console.error(list.length+' pieces of Chinese text, '+miss.length+' without English');

// ---- whole glued sentences (src/js/04-en-tpl.js) ----
// A sentence the game glues together ('你把'+name+'載到'+place+'了。') is listed as its fixed pieces with ⟦1⟧ ⟦2⟧ … where the holes are.
// Missing ones are printed as  [["piece","piece"],""],   // what goes in each hole    — give it one English sentence with the same holes.
{const T=new Map();
 const flat=(n,src,out)=>{if(n.type==='BinaryExpression'&&n.operator==='+'){flat(n.left,src,out);flat(n.right,src,out);}
   else if(n.type==='Literal'&&typeof n.value==='string')out.push({lit:n.value});
   else if(n.type==='TemplateLiteral')n.quasis.forEach((q,i)=>{out.push({lit:q.value.cooked});if(n.expressions[i])out.push({hole:src.slice(n.expressions[i].start,n.expressions[i].end),node:n.expressions[i]});});
   else out.push({hole:src.slice(n.start,n.end),node:n});};
 const take=(n,src)=>{const parts=[];flat(n,src,parts);const m=[];
   for(const p of parts){const l=m[m.length-1];if(p.lit!==undefined){if(p.lit==='')continue;if(l&&l.lit!==undefined)l.lit+=p.lit;else m.push({lit:p.lit});}else{if(l&&l.hole!==undefined)l.hole+=' + '+p.hole;else m.push({hole:p.hole});}}
   while(m.length&&m[0].hole!==undefined)m.shift();while(m.length&&m[m.length-1].hole!==undefined)m.pop();
   const lits=m.filter(p=>p.lit!==undefined).map(p=>p.lit);
   if(lits.length>1&&lits.some(l=>CJK.test(l))){const key=JSON.stringify(lits);if(!T.has(key))T.set(key,m.filter(p=>p.hole!==undefined).map(p=>p.hole.replace(/\s+/g,' ').slice(0,50)));}
   return parts;};
 const walk=(n,src)=>{if(!n||typeof n.type!=='string')return;
   if((n.type==='BinaryExpression'&&n.operator==='+')||n.type==='TemplateLiteral'){for(const p of take(n,src))if(p.node)walk(p.node,src);return;}
   for(const k in n){if(k==='type'||k==='start'||k==='end')continue;const v=n[k];if(Array.isArray(v))v.forEach(c=>c&&walk(c,src));else if(v&&typeof v.type==='string')walk(v,src);}};
 let tplSrc='';
 for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.js')).sort()){const src=fs.readFileSync(path.join(dir,f),'utf8');if(/en-tpl/.test(f)){tplSrc=src;continue;}if(/en-dict|05-lang|04-zhuyin/.test(f))continue;
   walk(acorn.parse(src,{ecmaVersion:'latest',allowReturnOutsideFunction:true}),src);}
 const haveT=new Set((tplSrc?new Function(tplSrc+';return EN_TPL')():[]).map(t=>JSON.stringify(t[0])));
 let missT=0;for(const [k,h] of T)if(!haveT.has(k)){missT++;console.log('['+k+',""],   // '+h.map((x,i)=>(i+1)+'='+x).join(' ; '));}
 console.error(T.size+' glued sentences, '+missT+' without English');}
