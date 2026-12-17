'use strict';
/* ===== PENGATURAN: edit di sini ===== */
const CFG={
  name:'Destro Dwi Evaliano',
  first:'Destro',
  alias:'DIMAS DWI PANGESTU',            // kosongkan ('') untuk menyembunyikan baris "a.k.a"
  bm:12,bd:18,by:2011,            // bulan, tanggal, tahun lahir
  api:'https://winter-shadow-3d17.dedisurakhman234.workers.dev/api/greetings', // alamat worker lo
  note:''
};
const DEMO=[
  {id:'d1',name:'Contoh',text:'Ini contoh ucapan. Ucapan asli akan muncul sebagai balon di sini.',t:Date.now()},
  {id:'d2',name:'Contoh',text:'Kirim ucapanmu lewat tombol di atas. Maksimal 140 karakter.',t:Date.now()}
];
/* ===================================== */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],rnd=(a,b)=>a+Math.random()*(b-a);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const root=document.documentElement,isLight=()=>root.dataset.theme==='light';
root.dataset.theme=store.get('theme')||'dark';
const metaTheme=$('meta[name=theme-color]');
const syncTheme=()=>metaTheme.content=isLight()?'#6fa7e6':'#02061a';
$('#theme').onclick=()=>{root.dataset.theme=isLight()?'dark':'light';store.set('theme',root.dataset.theme);syncTheme()};syncTheme();

/* ---- teks, umur, hitung mundur ---- */
document.title='Selamat Ulang Tahun, '+CFG.first;
$$('[data-t]').forEach(e=>e.dataset.t=e.dataset.t.replaceAll('{first}',CFG.first));
$('#nameH').setAttribute('aria-label',CFG.name);
$('#name').textContent=CFG.name;
CFG.alias?$('#alias').textContent='web.dev. '+CFG.alias:$('#alias').remove();
/* umur dihitung otomatis dari tanggal hari ini. Ulang tahun terdekat yang dipakai:
   sampai 7 hari setelah tanggal lahir masih menampilkan umur yang baru saja tercapai,
   setelah itu otomatis lompat ke ulang tahun tahun depan (ke-16, ke-17, dst). */
const BDAY=(()=>{const n=new Date(),t0=new Date(n.getFullYear(),n.getMonth(),n.getDate());
  let y=n.getFullYear(),dd=Math.round((new Date(y,CFG.bm-1,CFG.bd)-t0)/864e5);
  if(dd<-7){y++;dd=Math.round((new Date(y,CFG.bm-1,CFG.bd)-t0)/864e5)}
  return{age:y-CFG.by,year:y,dd}})();
(()=>{const{age,year,dd}=BDAY,bln=['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'][CFG.bm-1];
  $('#age').textContent=age;$('#mk').textContent=age;$('#mk2').textContent=age;$('#ed').textContent=age;$('#ed2').textContent=age;
  $('#span').textContent=`${CFG.bd} ${bln} ${CFG.by} → ${CFG.bd} ${bln} ${year}`;
  $('#count').textContent=dd>1?dd+' hari lagi':dd===1?'besok':dd===0?'hari ini':Math.abs(dd)+' hari lalu';
  CFG.note=`${age} tahun. Tulis ucapanmu di bawah, nanti tampil sebagai balon di langit. Ketuk balon untuk membaca isinya.`;
  $('#note').textContent=CFG.note})();

/* ---- pecah teks per huruf (pengganti library Splitting) ---- */
function split(el){const t=el.textContent;el.textContent='';let k=0;
  t.split(' ').forEach((w,i,A)=>{const ws=document.createElement('span');ws.className='word';ws.setAttribute('aria-hidden','true');
    [...w].forEach(c=>{const s=document.createElement('span');s.className='char';s.textContent=c;s.style.setProperty('--i',k++);ws.append(s)});
    el.append(ws);if(i<A.length-1)el.append(' ')});
  return k}
const nameEl=$('#name');
split(nameEl);split($('#t1'));$$('.sec').forEach(e=>{e.setAttribute('aria-label',e.textContent);split(e)});
[...$('.hero-inner').children].forEach((c,i)=>c.style.setProperty('--i',i));
/* teks yang muncul huruf demi huruf (intro, dialog): hanya fade, tanpa pergeseran */
function chars(el,txt,gap=.035,k=0){el.textContent='';
  txt.split(' ').forEach((w,wi,A)=>{const ws=document.createElement('span');ws.className='wd';
    [...w].forEach(c=>{const s=document.createElement('span');s.textContent=c;s.className='ch';s.style.animationDelay=(k++*gap)+'s';ws.append(s)});
    el.append(ws);if(wi<A.length-1)el.append(' ')})}

/* ---- benda langit: bulan (malam) dan matahari (siang) ---- */
(function(){
  const NS='http://www.w3.org/2000/svg',c=document.createElementNS(NS,'svg');
  c.id='cel';c.setAttribute('viewBox','0 0 240 240');c.setAttribute('aria-hidden','true');
  const maria=[[104,104,15,11,-20],[132,96,10,8,0],[118,132,17,9,25],[98,128,8,7,0],[140,128,9,7,0]].map(m=>`<ellipse cx="${m[0]}" cy="${m[1]}" rx="${m[2]}" ry="${m[3]}" transform="rotate(${m[4]} ${m[0]} ${m[1]})"/>`).join('');
  const crat=[[92,90,4],[146,110,5],[124,150,3.5],[110,76,3],[84,118,3],[150,86,3]].map(m=>`<circle cx="${m[0]}" cy="${m[1]}" r="${m[2]}"/>`).join('');
  c.innerHTML=`<defs>
   <radialGradient id="mh"><stop offset="0" stop-color="#cfe6ff" stop-opacity=".5"/><stop offset=".45" stop-color="#9cc4ff" stop-opacity=".14"/><stop offset="1" stop-color="#9cc4ff" stop-opacity="0"/></radialGradient>
   <radialGradient id="mg" cx=".4" cy=".38" r=".7"><stop offset="0" stop-color="#fffdf3"/><stop offset=".65" stop-color="#e6e3d3"/><stop offset="1" stop-color="#b3b6b3"/></radialGradient>
   <radialGradient id="ml" cx=".5" cy=".5" r=".5"><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#1a2030" stop-opacity=".45"/></radialGradient>
   <radialGradient id="sh"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".12" stop-color="#fff6c8" stop-opacity=".95"/><stop offset=".3" stop-color="#ffd58a" stop-opacity=".45"/><stop offset=".65" stop-color="#ffb868" stop-opacity=".12"/><stop offset="1" stop-color="#ffb868" stop-opacity="0"/></radialGradient>
   <filter id="b3" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter>
   <filter id="b5" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>
   <clipPath id="mc"><circle cx="120" cy="120" r="50"/></clipPath>
   <mask id="mm" maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="240"><rect width="240" height="240" fill="#fff"/><circle cx="166" cy="104" r="44" fill="#000" filter="url(#b3)"/></mask></defs>
   <g class="moon"><circle class="halo" cx="120" cy="120" r="118" fill="url(#mh)"/>
    <g class="disc"><g mask="url(#mm)"><g clip-path="url(#mc)"><circle cx="120" cy="120" r="50" fill="url(#mg)"/>
     <g fill="#7f8590" opacity=".34" filter="url(#b3)">${maria}</g><g fill="#8a8f98" opacity=".3">${crat}</g>
     <circle cx="120" cy="120" r="50" fill="url(#ml)"/></g></g></g></g>
   <g class="sun"><circle class="halo" cx="120" cy="120" r="119" fill="url(#sh)"/><circle cx="120" cy="120" r="24" fill="#fffdf0" filter="url(#b3)"/></g>`;
  $('.hero').prepend(c);
})();

/* ---- ucapan & balon ---- */
const COLORS=['#2f8bff','#38bdf8','#6366f1','#22d3ee','#8b5cf6','#60a5fa','#f5b83d','#ff6fa5'];
const layer=$('#balloons'),modal=$('#modal'),els=new Map();let items=[];
const hash=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
function show(g){$('#mFrom').textContent=g.name;chars($('#mMsg'),g.text,.016);
  $('#mWhen').textContent=new Date(g.t).toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'});modal.showModal()}
modal.onclick=e=>{if(e.target===modal||e.target.classList.contains('x'))modal.close()};
function balloon(g,fresh){
  if(els.has(g.id))return;
  const h=hash(g.id),el=document.createElement('button');
  el.type='button';el.className='balloon';el.setAttribute('aria-label','Ucapan dari '+g.name);
  el.style.cssText=`--c:${COLORS[g.c!=null?g.c:h%COLORS.length]};--x:${(h%860)/10+3}%;--dur:${22+h%9}s;--delay:${fresh?0:-(h%240)/10}s;--dx:${(h%81)-40}px`;
  const b=document.createElement('i');b.className='bl';b.textContent=g.name.split(' ')[0].slice(0,8);
  el.append(b,document.createElement('u'));
  el.onclick=()=>{const r=el.getBoundingClientRect();burst(r.left+32,r.top+38,1);pop();show(g)};
  layer.append(el);els.set(g.id,el);
}
function sync(){
  if(items.length)for(const [id,e] of els)if(id[0]==='d'){e.remove();els.delete(id)}
  (items.length?items:DEMO).slice(0,40).forEach(g=>balloon(g));
}
async function load(){
  try{const r=await fetch(CFG.api,{cache:'no-store'});if(!r.ok)throw 0;items=(await r.json()).items||[]}
  catch{try{items=JSON.parse(store.get('wishes')||'[]')}catch{items=[]}}
  sync();
}
load();setInterval(()=>{if(!document.hidden)load()},45000);
new ResizeObserver(()=>layer.style.setProperty('--rise',($('.hero').offsetHeight+260)+'px')).observe($('.hero'));

/* ---- audio (WebAudio, tanpa file mp3) ---- */
let AC,M,NB,RV,sndOn=false;
function audio(){if(AC){AC.state==='suspended'&&AC.resume();return}
  AC=new(window.AudioContext||window.webkitAudioContext)();M=AC.createGain();const c=AC.createDynamicsCompressor();M.connect(c);c.connect(AC.destination);
  let n=AC.sampleRate*3|0;NB=AC.createBuffer(1,n,AC.sampleRate);let a=NB.getChannelData(0);for(let i=0;i<n;i++)a[i]=Math.random()*2-1;
  n=AC.sampleRate*1.8|0;const ir=AC.createBuffer(2,n,AC.sampleRate);for(let k=0;k<2;k++){a=ir.getChannelData(k);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.5)}
  RV=AC.createConvolver();RV.buffer=ir;const rg=AC.createGain();rg.gain.value=.4;RV.connect(rg);rg.connect(M);setVol()}
const setVol=()=>{if(M)M.gain.value=sndOn?.9:0};
function nz(d,type,f,v,t=0,q=1){if(!AC)return;t+=AC.currentTime;const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();s.buffer=NB;fl.type=type;fl.frequency.value=f;fl.Q.value=q;
  g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl);fl.connect(g);g.connect(M);s.start(t,d>1.5?0:rnd(0,1.4),d)}
function tn(f,d,v,t=0,type='sine',f2,rv){if(!AC)return;t+=AC.currentTime;const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(M);if(rv)g.connect(RV);o.start(t);o.stop(t+d+.05)}
const thud=()=>{tn(120,.25,.5,0,'sine',36);nz(.1,'lowpass',500,.5)};
function crackle(n=rnd(8,16)){let t=0;for(let i=0;i<n;i++){t+=rnd(.02,.085);nz(.055,'highpass',rnd(1800,4500),rnd(.3,.8),t)}}
function bang(){nz(.5,'lowpass',1100,.9);tn(150,.4,.8,0,'sine',40);nz(.04,'highpass',3000,.6);setTimeout(crackle,120)}
function thunder(d=0){nz(.16,'highpass',1300,1,d);nz(.5,'bandpass',700,.9,d+.02);nz(2.8,'lowpass',250,1.3,d+.12);nz(2,'lowpass',130,1,d+.6)}
const pop=()=>{tn(700,.12,.2,0,'triangle',200);nz(.05,'highpass',2500,.4)};
const F={C4:262,D4:294,E4:330,F4:349,G4:392,A4:440,B4:494,C5:523,D5:587,E5:659,F5:698,G5:784};
const SONG='G4 .75,G4 .25,A4 1,G4 1,C5 1,B4 2,G4 .75,G4 .25,A4 1,G4 1,D5 1,C5 2,G4 .75,G4 .25,G5 1,E5 1,C5 1,B4 1,A4 1,F5 .75,F5 .25,E5 1,C5 1,D5 1,C5 2.5'.split(',');
function song(){if(!AC)return;let t=.1;const B=.5;
  SONG.forEach(s=>{const[n,b]=s.trim().split(' '),d=b*B;tn(F[n],d*2,.22,t,'triangle',0,1);tn(F[n]*2,d*1.3,.06,t,'sine',0,1);t+=d});
  [131,196,131,196,131,196,175,131].forEach((f,i)=>tn(f,1.3,.2,.1+i*3*B,'sine',0,1));
  for(let i=0;i<7;i++)setTimeout(launch,i*1400+300);return t}
const sndBtn=$('#snd');
function setSnd(on){sndOn=on;setVol();sndBtn.setAttribute('aria-pressed',on);sndBtn.setAttribute('aria-label',on?'Matikan suara':'Nyalakan suara')}
sndBtn.onclick=()=>{audio();setSnd(!sndOn)};

/* ---- langit (canvas): bintang, kembang api, petir ---- */
const cv=$('#sky'),cx=cv.getContext('2d'),fxc=$('#fx'),cf=fxc.getContext('2d'),land=$('#land');
const WIDE=matchMedia('(orientation:landscape) and (min-width:560px)');
let W,H,stars=[],milky=null,P=[],R=[],rings=[],BL=[],flash=0,live=false,next=1.5,nextBolt=14;
function makeMilky(d){
  const o=document.createElement('canvas');o.width=W*d;o.height=H*d;const g=o.getContext('2d');g.scale(d,d);
  const ang=-.5,cs=Math.cos(ang),sn=Math.sin(ang),cxm=W*.45,cym=H*.32;
  g.save();g.translate(cxm,cym);g.rotate(ang);
  for(const [w,a] of [[H*.2,.05],[H*.11,.06],[H*.05,.07]]){const gr=g.createLinearGradient(0,-w,0,w);gr.addColorStop(0,'rgba(150,175,255,0)');gr.addColorStop(.5,`rgba(185,200,255,${a})`);gr.addColorStop(1,'rgba(150,175,255,0)');g.fillStyle=gr;g.fillRect(-W,-w,W*2,w*2)}
  g.restore();
  const n=Math.round(W*H/320);for(let i=0;i<n;i++){const u=rnd(-W*.8,W*.8),v=(Math.random()+Math.random()+Math.random()-1.5)*H*.1;
    g.fillStyle=`rgba(${215+rnd(0,40)|0},${220+rnd(0,35)|0},255,${rnd(.15,.6)})`;g.fillRect(cxm+u*cs-v*sn,cym+u*sn+v*cs,rnd(.5,1.1),rnd(.5,1.1))}
  return o}
function fit(){const d=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);fxc.width=W*d;fxc.height=H*d;cf.setTransform(d,0,0,d,0,0);
  const tints=['#ffffff','#ffffff','#dfeaff','#ffeccc','#cfe0ff'];
  stars=Array.from({length:Math.round(W*H/(W<700?8000:5000))},()=>({x:rnd(0,W),y:rnd(0,H),r:Math.random()<.07?rnd(1.2,1.8):rnd(.35,1.1),p:rnd(0,6.3),s:rnd(.4,1.6),c:tints[Math.floor(rnd(0,tints.length))]}));
  milky=makeMilky(d)}
let lw=0,lh=0;addEventListener('resize',()=>{if(innerWidth!==lw||Math.abs(innerHeight-lh)>140){lw=innerWidth;lh=innerHeight;fit()}});fit();lw=innerWidth;lh=innerHeight;
const HUES=[[330,100,72],[48,100,64],[160,90,60],[205,100,66],[280,90,76],[18,100,66],[0,0,96]];
const pick=()=>HUES[Math.floor(rnd(0,HUES.length))];
function launch(){const x=rnd(W*.1,W*.9),ty=WIDE.matches?rnd(H*.12,H*.36):rnd(H*.14,H*.42);R.push({x,y:H+8,ty,v:(H-ty)/rnd(1.1,1.6),dx:rnd(-14,14)});tn(rnd(500,700),.9,.04,0,'sine',1800)}
function boom(x,y){
  const a=pick(),b=pick(),n=Math.round(rnd(70,110)*(W<700?.6:1)),ring=Math.random()<.4;
  for(let i=0;i<n;i++){const an=i/n*6.283+rnd(-.04,.04),v=ring?150:rnd(40,200);
    P.push({x,y,vx:Math.cos(an)*v,vy:Math.sin(an)*v,life:0,max:rnd(1.2,2),c:Math.random()<.3?b:a,w:rnd(1.2,2.4),g:80,d:1.1})}
  rings.push({x,y,r:6,l:0});flash=Math.min(.12,flash+.05);bang()}
/* percikan warna untuk klik balon, foto, dan tombol */
function burst(x,y,big){if(RM)return;const n=big?34:16;
  for(let i=0;i<n;i++){const an=rnd(0,6.283),v=rnd(40,big?260:150),h=pick();
    P.push({x,y,vx:Math.cos(an)*v,vy:Math.sin(an)*v-30,life:0,max:rnd(.5,1.1),c:h,w:rnd(1.4,2.6),g:120,d:1.6})}
  rings.push({x,y,r:4,l:0})}
/* petir: midpoint displacement + cabang + kedip ulang */
function bolt(tx,ty){
  const x0=tx??rnd(W*.15,W*.85),y1=ty??rnd(H*.4,H*.75),segs=[];
  (function gen(ax,ay,bx,by,d,w){if(!d){segs.push([ax,ay,bx,by,w]);return}
    const L=Math.hypot(bx-ax,by-ay),mx=(ax+bx)/2+rnd(-.2,.2)*L,my=(ay+by)/2+rnd(-.06,.06)*L;
    gen(ax,ay,mx,my,d-1,w);gen(mx,my,bx,by,d-1,w);
    if(d>2&&Math.random()<.25)gen(mx,my,mx+rnd(-1,1)*H*.2,my+rnd(.06,.28)*H,d-2,w*.5)})(x0+rnd(-60,60),-10,x0,y1,7,1);
  BL.push({segs,l:0,life:rnd(.7,1),x:x0,y:y1,re:0});flash=.75;thunder(Math.max(0,(H-y1)/H*.9));
  for(let i=0;i<22;i++)P.push({x:x0,y:y1,vx:rnd(-160,160),vy:rnd(-200,20),life:0,max:rnd(.4,.9),c:[195,100,78],w:1.5,g:260,d:1})}
function spark(x,y,n){for(let i=0;i<n;i++)P.push({x,y,vx:rnd(-90,90),vy:rnd(-100,50),life:0,max:rnd(.3,.7),c:[195,100,72],w:1.4,g:170,d:1})}
let lp=0;const orb=$('#orb');
addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;orb.classList.add('on');orb.style.transform=`translate(${e.clientX}px,${e.clientY}px)`;
  const t=performance.now();if(RM||t-lp<60)return;lp=t;spark(e.clientX,e.clientY,1)});
addEventListener('pointerdown',e=>{if(!RM)spark(e.clientX,e.clientY,10)});
let last=0,lastFl=-1;
function tick(ms){
  const t=ms/1000,dt=Math.min(.05,t-(last||t));last=t;const L=isLight();
  cx.globalCompositeOperation='source-over';cx.clearRect(0,0,W,H);
  if(!L){
    cx.globalAlpha=.9;cx.drawImage(milky,0,0,W,H);
    for(const s of stars){cx.globalAlpha=Math.min(1,(.4+.6*Math.abs(Math.sin(t*s.s+s.p))));cx.fillStyle=s.c;cx.beginPath();cx.arc(s.x,s.y,s.r,0,6.283);cx.fill()}
  }
  cf.globalCompositeOperation='source-over';cf.clearRect(0,0,W,H);
  if(live&&t>next){launch();if(Math.random()<.35)setTimeout(launch,rnd(400,800));next=t+rnd(2.4,4)*(RM?2:1)}
  if(live&&!RM&&t>nextBolt){if(Math.random()<.6)bolt();else{flash=.35;thunder(rnd(.6,1.8))}nextBolt=t+rnd(14,24)}
  for(let i=R.length-1;i>=0;i--){const r=R[i];r.y-=r.v*dt;r.x+=r.dx*dt;
    P.push({x:r.x,y:r.y,vx:rnd(-12,12),vy:rnd(10,40),life:0,max:.5,c:[40,100,70],w:1.6,g:0,d:1});
    cf.globalAlpha=1;cf.fillStyle=L?'#0a5fd0':'#fff';cf.beginPath();cf.arc(r.x,r.y,2,0,6.283);cf.fill();
    if(r.y<=r.ty){boom(r.x,r.y);R.splice(i,1)}}
  cf.globalCompositeOperation=L?'source-over':'lighter';cf.lineCap='round';
  for(let i=P.length-1;i>=0;i--){const p=P[i];p.life+=dt;if(p.life>=p.max){P.splice(i,1);continue}
    p.vx*=1-p.d*dt;p.vy=p.vy*(1-p.d*dt)+p.g*dt;const ox=p.x,oy=p.y;p.x+=p.vx*dt;p.y+=p.vy*dt;
    const a=1-p.life/p.max;cf.globalAlpha=1;cf.strokeStyle=`hsla(${p.c[0]},${p.c[1]}%,${L?p.c[2]-24:p.c[2]}%,${a*a})`;cf.lineWidth=p.w;
    cf.beginPath();cf.moveTo(ox-p.vx*.02,oy-p.vy*.02);cf.lineTo(p.x,p.y);cf.stroke()}
  for(let i=rings.length-1;i>=0;i--){const g=rings[i];g.l+=dt;g.r+=260*dt;if(g.l>.45){rings.splice(i,1);continue}
    cf.strokeStyle=`rgba(${L?'10,110,220':'190,230,255'},${(1-g.l/.45)*.5})`;cf.lineWidth=2;cf.beginPath();cf.arc(g.x,g.y,g.r,0,6.283);cf.stroke()}
  for(let i=BL.length-1;i>=0;i--){const b=BL[i];b.l+=dt;if(b.l>b.life){BL.splice(i,1);continue}
    const k=1-b.l/b.life,fl=(b.l%.16<.08?1:.4)*k;
    if(b.re<2&&b.l>.13+b.re*.14){b.re++;flash=Math.max(flash,.45)}
    const core=L?'20,80,230,':'255,255,255,';
    for(const [w,c,a] of [[16,'70,150,255,',.09],[6,'140,205,255,',.3],[2.2,core,1]]){
      cf.strokeStyle=`rgba(${c}${a*fl})`;for(const s of b.segs){cf.lineWidth=w*s[4];cf.beginPath();cf.moveTo(s[0],s[1]);cf.lineTo(s[2],s[3]);cf.stroke()}}
    const g=cf.createRadialGradient(b.x,b.y,0,b.x,b.y,140);g.addColorStop(0,`rgba(190,225,255,${.6*fl})`);g.addColorStop(1,'rgba(190,225,255,0)');cf.fillStyle=g;cf.fillRect(b.x-140,b.y-140,280,280)}
  cf.globalCompositeOperation='source-over';
  if(flash>.004){const g=cf.createLinearGradient(0,0,0,H);g.addColorStop(0,L?`rgba(255,255,255,${flash*.6})`:`rgba(170,205,255,${flash*.55})`);g.addColorStop(.7,`rgba(120,170,255,${flash*.16})`);g.addColorStop(1,'rgba(120,170,255,0)');
    cf.globalAlpha=1;cf.fillStyle=g;cf.fillRect(0,0,W,H);flash*=.9}
  /* kilatan petir ikut menerangi foto gunung */
  const f=flash>.004?+flash.toFixed(3):0;if(f!==lastFl){land.style.setProperty('--fl',f);lastFl=f}
  cx.globalAlpha=1;cf.globalAlpha=1;requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

/* ---- toast, hover, urutan pembuka ---- */
const hero=$('.hero');
function toast(m){const e=$('#toast');e.textContent=m;e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('show'),3600)}
addEventListener('pointerover',e=>{if(e.pointerType!=='touch'&&e.target.closest&&e.target.closest('.btn,.ib,.balloon,.sw button,.chip'))tn(900,.07,.03,0,'triangle')});

async function strike(){
  const r=nameEl.getBoundingClientRect();
  if(RM){hero.classList.add('slam','rest');live=true;return}
  bolt(r.left+r.width/2,r.top+r.height*.55);hero.classList.add('slam');
  const cs=$$('.char',nameEl);
  cs.forEach((c,i)=>setTimeout(()=>{const b=c.getBoundingClientRect();spark(b.left+b.width/2,b.top+b.height*.7,10);thud()},i*70+350));
  await sleep(cs.length*70+1000);
  burst(r.left+r.width/2,r.top+r.height/2,1);flash=.35;bang();hero.classList.add('rest');live=true;song();
}
setInterval(()=>{if(!live||RM||document.hidden)return;const cs=$$('.char',nameEl);if(!cs.length)return;
  const b=cs[Math.floor(rnd(0,cs.length))].getBoundingClientRect();spark(b.left+b.width/2,b.top+b.height*.3,6)},1600);

$('#go').onclick=async()=>{
  audio();setSnd(true);
  const gate=$('#gate'),box=$('#intro');gate.classList.add('go');nz(3,'lowpass',110,.7);
  const age=BDAY.age,dd=BDAY.dd;
  const l3=dd===0?'Hari ini ada yang genap '+age+' tahun.':dd>0?'Sebentar lagi ada yang genap '+age+' tahun.':'Baru saja ada yang genap '+age+' tahun.';
  for(const t of ['Menyiapkan langit…','Sebentar lagi.',l3]){chars(box,t,.04);await sleep(2300)}
  box.classList.add('out');await sleep(600);gate.classList.add('off');await sleep(900);strike();
};
$('#song').onclick=()=>{audio();setSnd(true);song();burst(innerWidth/2,innerHeight/2,1);launch()};

/* ---- muncul saat di-scroll (fade, tanpa geser) ---- */
const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&(e.target.classList.add('in'),io.unobserve(e.target))),{threshold:.15});
$$('.rv').forEach(e=>io.observe(e));

/* ---- buku 3D ---- */
(function(){
  const book=$('#book'),leaves=$$('.leaf',book),N=leaves.length,pn=$('#prev'),nx=$('#next');let s=0;
  const z=()=>leaves.forEach((l,i)=>l.style.zIndex=i<s?i+1:N-i);
  function go(to){
    const moving=to>s?leaves[s]:leaves[to];s=to;
    leaves.forEach((l,i)=>{l.classList.toggle('flipped',i<s);l.style.zIndex=l===moving?20:(i<s?i+1:N-i)});
    setTimeout(z,700);
    book.classList.toggle('open',s>0);nz(.28,'bandpass',1700,.3);
    if(s===N){const r=book.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,1);song()}
    pn.disabled=s===0;nx.textContent=s===0?'Buka ›':s===N?'Tutup ↺':'Lanjut ›';
  }
  const fwd=()=>go(s===N?0:s+1),back=()=>go(Math.max(0,s-1));
  z();pn.disabled=true;nx.onclick=fwd;pn.onclick=back;book.onclick=fwd;
  book.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='Enter'){e.preventDefault();fwd()}if(e.key==='ArrowLeft'){e.preventDefault();back()}};
})();

/* ---- dialog ucapan ---- */
(function(){
  const wiz=$('#wiz'),S=$$('.st',wiz),inp=$('#wn'),ta=$('#wt'),st=$('#status'),sw=$('#sw');let col=0;
  COLORS.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.style.setProperty('--c',c);b.setAttribute('aria-label','Warna balon '+(i+1));
    b.onclick=()=>{col=i;[...sw.children].forEach((x,j)=>x.classList.toggle('on',j===i));tn(520+i*60,.15,.08,0,'triangle')};sw.append(b)});sw.children[0].classList.add('on');
  const go=n=>{S.forEach((s,i)=>s.classList.toggle('on',i===n));const q=$('.q',S[n]);
    chars(q,q.dataset.t.replace('{n}',inp.value.trim().split(' ')[0]),.025);setTimeout(()=>$('input,textarea',S[n]).focus(),300)};
  const nx=()=>{if(inp.value.trim()){go(1);pop()}else{inp.focus();inp.setAttribute('aria-invalid','true');st.textContent=''}};
  $('#open').onclick=e=>{audio();wiz.showModal();go(0);burst(e.clientX,e.clientY)};
  $('#nx').onclick=nx;inp.oninput=()=>inp.removeAttribute('aria-invalid');inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();nx()}};
  $$('.chip',wiz).forEach(c=>c.onclick=()=>{ta.value=c.dataset.t;ta.oninput();ta.focus()});
  $('.x',wiz).onclick=()=>wiz.close();wiz.onclick=e=>{if(e.target===wiz)wiz.close()};
  ta.oninput=()=>$('#cnt').textContent=ta.value.length+'/140';
  $('#send').onclick=async()=>{
    const name=inp.value.trim(),text=ta.value.trim(),btn=$('#send');if(!name||!text){st.textContent='Tulis ucapannya dulu.';return}
    btn.disabled=true;st.textContent='Mengirim…';let g,r;
    try{r=await fetch(CFG.api,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name,text,c:col})})}catch{r=null}
    if(r&&r.ok){g=(await r.json()).item}
    else if(r&&r.status!==404&&r.status!==405){let m='Gagal mengirim, coba lagi.';try{m=(await r.json()).error||m}catch{}st.textContent=m;btn.disabled=false;return}
    else{g={id:'l:'+Date.now(),name,text,t:Date.now()};try{const l=JSON.parse(store.get('wishes')||'[]');l.unshift({...g,c:col});store.set('wishes',JSON.stringify(l.slice(0,40)))}catch{}}
    g.c=col;items.unshift(g);sync();balloon(g,true);wiz.close();inp.value=ta.value='';ta.oninput();st.textContent='';btn.disabled=false;
    const b=$('#open').getBoundingClientRect();burst(b.left+b.width/2,b.top,1);launch();toast('Ucapan terkirim. Balonnya muncul di atas.');
  };
})();

/* ---- foto: klik menghasilkan percikan ---- */
$$('.ph').forEach(p=>p.addEventListener('click',e=>{burst(e.clientX,e.clientY,1);pop()}));


/* ================= photobooth ulang tahun ================= */
/* ---- konfeti: kanvas #cf di atas semua, hanya berjalan selama ada partikel ---- */
const cfv=$('#cf'),cc=cfv.getContext('2d'),CP=[];let cRun=false,cw=0,ch=0;
const CCOL=['#ff6fa5','#f5b83d','#2f8bff','#38bdf8','#8b5cf6','#22d3ee','#ffffff','#ff8a3d','#5ee69a'];
function cfit(){const d=Math.min(devicePixelRatio||1,2);cw=innerWidth;ch=innerHeight;cfv.width=cw*d;cfv.height=ch*d;cc.setTransform(d,0,0,d,0,0)}
cfit();addEventListener('resize',cfit);
function confetti(x,y,n=90,spread=1,ang=-Math.PI/2){
  if(RM)return;
  for(let i=0;i<n;i++){const a=ang+rnd(-1,1)*spread*.9,v=rnd(280,820);
    CP.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,w:rnd(6,11),h:rnd(3,6),r:rnd(0,6.3),vr:rnd(-10,10),fl:rnd(0,6.3),c:CCOL[Math.floor(rnd(0,CCOL.length))],life:0,max:rnd(2.6,4.4),o:Math.random()<.22})}
  if(!cRun)cLoop()}
function rain(ms=2200){if(RM)return;const end=performance.now()+ms;
  (function f(){for(let i=0;i<3;i++)CP.push({x:rnd(0,cw),y:-12,vx:rnd(-40,40),vy:rnd(40,160),w:rnd(6,10),h:rnd(3,6),r:rnd(0,6.3),vr:rnd(-8,8),fl:rnd(0,6.3),c:CCOL[Math.floor(rnd(0,CCOL.length))],life:0,max:rnd(3,4.6),o:Math.random()<.2});
    if(!cRun)cLoop();if(performance.now()<end)setTimeout(f,60)})()}
function cLoop(){cRun=true;let last=performance.now();
  (function f(now){const dt=Math.min(.05,(now-last)/1000);last=now;cc.clearRect(0,0,cw,ch);
    for(let i=CP.length-1;i>=0;i--){const p=CP[i];p.life+=dt;if(p.life>p.max||p.y>ch+24){CP.splice(i,1);continue}
      p.vx*=1-1.5*dt;p.vy=p.vy*(1-1.2*dt)+420*dt;p.x+=p.vx*dt+Math.sin(p.life*5+p.fl)*18*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;p.fl+=dt*9;
      cc.globalAlpha=Math.min(1,(p.max-p.life)*2.2);cc.fillStyle=p.c;cc.save();cc.translate(p.x,p.y);cc.rotate(p.r);cc.scale(1,Math.cos(p.fl));
      if(p.o){cc.beginPath();cc.arc(0,0,p.h*.9,0,6.283);cc.fill()}else cc.fillRect(-p.w/2,-p.h/2,p.w,p.h);cc.restore()}
    cc.globalAlpha=1;
    if(CP.length)requestAnimationFrame(f);else{cRun=false;cc.clearRect(0,0,cw,ch)}})(last)}
const horn=()=>{tn(392,.14,.13,0,'sawtooth',520);tn(523,.4,.13,.13,'sawtooth',680);nz(.2,'highpass',3000,.25,.1)};

/* ---- bunting "HAPPY BIRTHDAY" ---- */
(function(){
  const b=$('#bunting'),T='HAPPYBIRTHDAY',n=T.length,S=18,col=['#2f8bff','#ff6fa5','#f5b83d','#38bdf8','#8b5cf6','#ff8a3d'];
  let h='<svg viewBox="0 0 100 '+S+'" preserveAspectRatio="none"><path d="M0 0Q50 '+S*2+' 100 0"/></svg>';
  for(let i=0;i<n;i++){const x=(i+.5)/n,y=S*(1-Math.pow(2*x-1,2));
    h+=`<i style="left:${(x*100).toFixed(2)}%;top:${y.toFixed(1)}px;--c:${col[i%col.length]};--a:${(-(2*x-1)*6).toFixed(1)}deg;--d:${(-i*.37).toFixed(2)}s"><b>${T[i]}</b></i>`}
  b.innerHTML=h;
})();
/* ---- konfeti statis di kertas papan ---- */
(function(){
  const el=$('#cbg'),shapes=['','o','t'];let h='';
  for(let i=0;i<70;i++){const s=rnd(5,11).toFixed(1),sh=shapes[i%3];
    h+=`<i class="${sh}" style="--x:${rnd(1,98).toFixed(1)}%;--y:${rnd(1,98).toFixed(1)}%;--s:${s}px;--r:${rnd(.35,.6).toFixed(2)};--a:${Math.floor(rnd(0,180))}deg;--c:${CCOL[Math.floor(rnd(0,CCOL.length-2))]}"></i>`}
  el.innerHTML=h;
})();
/* ---- lilin: tiup untuk membuat permintaan ---- */
(function(){
  const w=$('#wish'),btn=$('#blow');let out=false;
  function blow(){
    audio();out=!out;w.classList.toggle('out',out);
    if(out){
      nz(.7,'bandpass',900,.45);btn.textContent='Nyalakan lagi';
      setTimeout(()=>{const r=w.getBoundingClientRect(),x=r.left+r.width*.3,y=r.top+r.height*.35;
        confetti(x,y,110,1.5);rain(2400);horn();burst(x,y,1);toast('Semoga permintaanmu terkabul!')},420);
    }else{btn.textContent='Tiup lilin';tn(880,.12,.07,0,'triangle');}
  }
  btn.onclick=blow;$('.cake',w).onclick=blow;
})();
/* ---- photobooth: lampu kilat satu per satu saat papan terlihat ---- */
(function(){
  const bd=$('#board');bd.classList.add('armed');
  const go=()=>{bd.classList.add('snap');
    $$('.ph',bd).forEach((p,i)=>setTimeout(()=>{const r=p.getBoundingClientRect();
      if(sndOn){nz(.04,'highpass',3500,.5);nz(.1,'bandpass',1700,.3,.07)}
      if(r.bottom>0&&r.top<innerHeight)burst(r.left+r.width/2,r.top+r.height/2)},i*600+260));
    setTimeout(()=>{if(innerWidth>0){confetti(-8,innerHeight*.95,70,.45,-Math.PI/2+.75);confetti(innerWidth+8,innerHeight*.95,70,.45,-Math.PI/2-.75);if(sndOn)horn()}},4*600+300)};
  if(RM||!('IntersectionObserver' in window)){go();return}
  new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){go();o.disconnect()}}),{threshold:.3}).observe(bd);
})();
