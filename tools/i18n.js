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
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.js')).sort()){const src=fs.readFileSync(path.join(dir,f),'utf8');if(/en-dict/.test(f)){dictSrc=src;continue;}if(/05-lang/.test(f))continue;   // the language module's own labels stay as they are
  const T=[...acorn.tokenizer(src,{ecmaVersion:'latest'})];
  for(let i=0;i<T.length;i++){const t=T[i],lab=t.type.label,p=T[i-1]&&T[i-1].type.label,q=T[i+1]&&T[i+1].type.label;
    if(lab==='string')add(t.value,p==='+/-',q==='+/-');else if(lab==='template'&&typeof t.value==='string')add(t.value,p==='}',q==='${');}}
const have=new Set();for(const t of acorn.tokenizer(dictSrc,{ecmaVersion:'latest'}))if(t.type.label==='string')have.add(t.value);
const miss=list.filter(e=>!have.has(e.zh));
for(const e of miss)console.log(JSON.stringify(e.zh)+':"",'+(e.pre||e.post?'   // '+(e.pre?'⟨+ ':'')+(e.post?'+⟩':''):''));
console.error(list.length+' pieces of Chinese text, '+miss.length+' without English');
