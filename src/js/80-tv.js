/* ---------- TV programme: an endless neon road ---------- */
// four channels: click the screen to change (after the last one it switches off). People watching have a favourite and mind if you change away from it
const TVCH=['夕陽音樂台','夕陽新聞台','卡通台','氣象台'];
const tvFav=n=>{let h=3;for(const ch of n.o.name)h=(h*31+ch.charCodeAt(0))%97;return h%4;};
let tvNews='',tvNewsAt=-99;
function drawTV(d,t,ch){
  if(ch===1)return drawNews(d,t);if(ch===2)return drawToon(d,t);if(ch===3)return drawWx(d,t);
  const g=d.g,W=256,H=144,hz=78;
  let gr=g.createLinearGradient(0,0,0,hz);gr.addColorStop(0,'#1a0b3d');gr.addColorStop(1,'#ff4f9a');g.fillStyle=gr;g.fillRect(0,0,W,hz);
  g.fillStyle='#ffd36a';g.beginPath();g.arc(128,hz,34,Math.PI,0);g.fill();
  g.fillStyle='#ff4f9a';for(let i=0;i<4;i++)g.fillRect(90,hz-8-i*7,76,2+i*.5);
  g.fillStyle='#0a0420';g.fillRect(0,hz,W,H-hz);
  g.strokeStyle='#35e6ff';g.lineWidth=1;
  for(let i=-10;i<=10;i++){g.beginPath();g.moveTo(128+i*6,hz);g.lineTo(128+i*60,H);g.stroke();}
  for(let i=0;i<8;i++){const u=((i+t*.9)%8)/8,y=hz+u*u*(H-hz);g.globalAlpha=.3+u*.7;g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke();}
  g.globalAlpha=1;d.tex.needsUpdate=true;
}

function tvLabel(g,txt,t){g.fillStyle='rgba(0,0,0,.45)';g.fillRect(6,6,74,14);g.fillStyle='#fff';g.font='bold 10px system-ui,sans-serif';g.textAlign='left';g.textBaseline='middle';g.fillText(txt,10,13);}
function drawNews(d,t){const g=d.g,W=256,H=144;g.fillStyle='#14305a';g.fillRect(0,0,W,H);
  g.fillStyle='#1f4a85';for(let i=0;i<6;i++)g.fillRect(i*46-((t*8)%46),20,30,60);                     // the studio wall
  g.fillStyle='#e0b48e';g.beginPath();g.arc(128,58,14,0,7);g.fill();g.fillStyle='#2b2b33';g.fillRect(106,72,44,30);g.fillStyle='#fff';g.fillRect(124,74,8,10);   // the presenter
  g.fillStyle='#6b4a2f';g.fillRect(70,96,116,14);
  if(performance.now()/1000-tvNewsAt>20){tvNewsAt=performance.now()/1000;try{tvNews=newsLines().join('　　');}catch(e){tvNews='夕陽街新聞';}}
  g.fillStyle='#c8102e';g.fillRect(0,116,W,28);g.fillStyle='#fff';g.font='bold 13px system-ui,sans-serif';g.textBaseline='middle';g.textAlign='left';
  const w=g.measureText(tvNews).width+60,x=W-((t*40)%(w+W));g.fillText(tvNews,x,130);tvLabel(g,'夕陽新聞台');d.tex.needsUpdate=true;}
function drawToon(d,t){const g=d.g,W=256,H=144;g.fillStyle='#8fd4ff';g.fillRect(0,0,W,H);g.fillStyle='#6cc46a';g.fillRect(0,104,W,40);
  g.fillStyle='#fff';[[40,30],[170,22]].forEach(([x,y],i)=>{const cx=(x+t*12*(i+1))%300-30;g.beginPath();g.arc(cx,y,12,0,7);g.arc(cx+14,y-4,14,0,7);g.arc(cx+28,y,11,0,7);g.fill();});
  const jx=60+((t*50)%140),jy=104-Math.abs(Math.sin(t*3.2))*46;g.fillStyle='#f09a3e';g.beginPath();g.arc(jx,jy-14,14,0,7);g.fill();   // a little orange cat bounding along
  g.beginPath();g.moveTo(jx-12,jy-24);g.lineTo(jx-8,jy-36);g.lineTo(jx-2,jy-26);g.moveTo(jx+2,jy-26);g.lineTo(jx+8,jy-36);g.lineTo(jx+12,jy-24);g.fill();
  g.fillStyle='#222';g.fillRect(jx-6,jy-17,3,3);g.fillRect(jx+4,jy-17,3,3);g.fillStyle='#f6d743';g.beginPath();g.arc(200,104-Math.abs(Math.sin(t*2.1+1))*30,8,0,7);g.fill();
  tvLabel(g,'卡通台');d.tex.needsUpdate=true;}
function drawWx(d,t){const g=d.g,W=256,H=144;g.fillStyle='#2a6fb0';g.fillRect(0,0,W,H);g.fillStyle='#69b36a';g.beginPath();g.ellipse(90,80,62,34,-.2,0,7);g.fill();
  g.fillStyle='#4f9a52';g.beginPath();g.arc(60,64,6,0,7);g.fill();
  const k=typeof wx==='string'?wx:'sun',ix=190,iy=56;
  if(k==='sun'){g.fillStyle='#ffd23f';g.beginPath();g.arc(ix,iy,18,0,7);g.fill();g.strokeStyle='#ffd23f';g.lineWidth=3;for(let i=0;i<8;i++){const a=i/8*6.28+t*.5;g.beginPath();g.moveTo(ix+Math.cos(a)*24,iy+Math.sin(a)*24);g.lineTo(ix+Math.cos(a)*31,iy+Math.sin(a)*31);g.stroke();}}
  else{g.fillStyle=k==='fog'?'#cfd6dd':'#e8eef4';g.beginPath();g.arc(ix-12,iy,14,0,7);g.arc(ix+4,iy-6,17,0,7);g.arc(ix+18,iy,13,0,7);g.fill();
    if(k!=='fog'){g.strokeStyle='#9fd2ff';g.lineWidth=2;for(let i=0;i<5;i++){const y=iy+16+((t*40+i*9)%22);g.beginPath();g.moveTo(ix-16+i*8,y);g.lineTo(ix-19+i*8,y+6);g.stroke();}}
    if(k==='storm'){g.fillStyle='#ffe066';g.beginPath();g.moveTo(ix+2,iy+8);g.lineTo(ix-6,iy+24);g.lineTo(ix+1,iy+24);g.lineTo(ix-4,iy+38);g.lineTo(ix+10,iy+18);g.lineTo(ix+3,iy+18);g.fill();}}
  g.fillStyle='#fff';g.font='bold 14px system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';
  let line='';try{line=(typhoonNow()?'颱風警報':WX[k])+'　風力 '+Math.round(windS);}catch(e){line='天氣';}g.fillText(line,128,124);tvLabel(g,'氣象台');d.tex.needsUpdate=true;}
