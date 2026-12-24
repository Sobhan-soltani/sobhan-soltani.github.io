'use strict';
const projects=window.sobhanProjects;
const workTotal=String(projects.length).padStart(2,'0'), persianTotal=projects.length.toLocaleString('fa-IR');
document.getElementById('workCount').textContent=workTotal;
function asText(v){let el=document.createElement('span');el.textContent=v;return el.innerHTML}


(()=>{const $=s=>document.querySelector(s), art=$('#art'),stage=$('.stage'),ctx=art.getContext('2d'),dlg=$('dialog');
const PI=Math.PI,TAU=PI*2,clamp=(n,a,b)=>Math.max(a,Math.min(n,b)),mix=(a,b,t)=>a+(b-a)*t,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const still=matchMedia('(prefers-reduced-motion: reduce)');
let en=false,drawing=false,custom=null,paused=still.matches,phase=0,pen=null,stroke=[],ready=false,focus=0,page='',pointer={x:0,y:0},aim={x:0,y:0},speed=0,dirty=true;
const say=(fa,eng)=>en?eng:fa,idx=i=>String(i+1).padStart(2,'0');
function localize(){
 document.documentElement.lang=en?'en':'fa';
 document.querySelectorAll('[data-fa]').forEach(n=>n.textContent=en?n.dataset.en:n.dataset.fa);
 $('#lang').textContent=say('EN','فارسی');$('#lang').ariaLabel=say('English','فارسی');
 $('#intro').dir=en?'ltr':'rtl';
 $('#intro').textContent=drawing?say('توی کادر با یک حرکت خط بکش و رها کن.\nبهتره از تمام کادر استفاده کنی.','Draw one continuous line in the frame.\nUse the whole space, then let go.'):custom?say('این خط حالا از ' + persianTotal + ' پروژه ساخته شده.\nنوار رو جابه‌جا کن و قاب دلخواهت رو بگیر.','' + projects.length + ' projects, shaped by your line.\nDrag to frame your own poster.'):say('این «S» از ' + persianTotal + ' پروژه‌ام ساخته شده.\nیه خط بکش تا شکل خط تو رو بگیره.','' + projects.length + ' projects make up this S. Draw a line to bend the film into your own shape.');
 $('#draw span').textContent=drawing?say('انصراف','Cancel'):custom?say('یه خط دیگه','Draw again'):say('خط خودت رو بکش','Draw your line');
 $('#print').hidden=drawing;$('#reset').hidden=drawing||!custom;
 $('#stamp').textContent=custom?'FIG. 02 / YOUR CUT':'FIG. 01 / S';
 $('#guide').hidden=!drawing||!!pen; $('#guide').textContent=say('اینجا خط بکش','Draw here');
 stage.classList.toggle('drawing',drawing);
 $('#motion').innerHTML='<svg viewBox="0 0 16 16" fill="currentColor"><path d="'+(paused?'M4 2L14 8 4 14Z':'M3 2h3.5v12H3zm6.5 0H13v12H9.5Z')+'"/></svg>';
 $('#motion').ariaLabel=$('#motion').title=paused?say('پخش','Play'):say('مکث','Pause');
 art.ariaLabel=drawing?say('محل رسم مسیر','Draw a path'):say('نوار فیلم، برای جابه‌جایی از کلیدهای جهت استفاده کن','Film strip, use arrow keys to scrub');
 dirty=true;
}
$('#lang').onclick=()=>{en=!en;localize()};
$('#motion').onclick=()=>{paused=!paused;speed=0;localize()};
$('#draw').onclick=()=>{drawing=!drawing;pen=null;stroke=[];speed=0;localize();if(drawing){art.focus({preventScroll:true});if(innerWidth<=850)stage.scrollIntoView({block:'center',behavior:still.matches?'instant':'smooth'})}};
$('#reset').onclick=()=>{custom=null;phase=0;speed=0;localize()};
for(let i=0;i<projects.length;i++){
 const p=projects[i];p.image=new Image();p.image.src=p.pic;
 if(!p.info?.[1])p.info=[p.info?.[0]||p.name,p.info?.[0]||p.name];
 for(const id of ['#works','#list']){
  const b=document.createElement('button');b.className='work';b.innerHTML='<div class="thumb"><img alt=""></div><div><span class="num">'+idx(i)+' / '+asText(p.type)+'</span><strong>'+asText(p.name)+'</strong></div><svg viewBox="0 0 24 24"><use href="#arrow"/></svg>';
  const img=b.querySelector('img');img.src=p.pic;if(i===1)img.style.objectPosition='92% center';
  b.onclick=()=>openWork(i);$(id).append(b);
 }
}
function emptyFrame(){let v=$('#frame video');if(v){v.pause();v.removeAttribute('src');v.load()}$('#frame').replaceChildren()}
function show(key,title){
 page=key;emptyFrame();
 for(const id of ['list','posterBox','viewer','steps'])$('#'+id).hidden=id!==key&&!(id==='steps'&&key==='viewer');
 $('#dLabel').textContent=title;
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;$('#close').focus({preventScroll:true})
}
function openWork(i){
 focus=(i+projects.length)%projects.length;const p=projects[focus];show('viewer','SOBHAN / SELECTED WORKS    +    '+idx(focus)+' OF '+workTotal);
 const frame=$('#frame'),m=document.createElement(p.movie?'video':'img');$('#kind').textContent=p.type+' / '+(p.movie?'Silent preview':'Still');
 if(p.movie){m.muted=true;m.loop=true;m.playsInline=true;m.controls=true;m.poster=p.pic;m.src=p.movie;m.autoplay=!still.matches;m.onerror=()=>{if(!m.getAttribute('src'))return;frame.replaceChildren(p.image);$('#kind').textContent=p.type+' / Still'}}else{m.src=p.pic;m.alt=p.name}
 frame.append(m);$('h2').textContent=p.name;$('#desc').dir=en?'ltr':'rtl';$('#desc').textContent=p.info[+en];
}
$('#close').onclick=()=>dlg.close();dlg.onclose=()=>{page='';emptyFrame();dirty=true};
$('#prev').onclick=()=>openWork(focus-1);$('#next').onclick=()=>openWork(focus+1);$('#index').onclick=$('#back').onclick=()=>show('list','SOBHAN / WORK INDEX   +   '+workTotal);
window.addEventListener('keydown',e=>{
 if(!window.reelActive)return;if(e.key==='Escape'&&drawing&&!dlg.open){drawing=false;pen=null;localize()}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  let d=e.key==='ArrowRight'?1:-1;
  if(page==='viewer'&&e.target.tagName!=='VIDEO')openWork(focus+d);
  else if(!dlg.open&&!drawing){phase+=d*.24;dirty=true}
 }
});
const tex=document.createElement('canvas'),TW=480,TH=320,loop=TW*projects.length;
tex.width=loop;tex.height=TH;
function makeTexture(){
 let c=tex.getContext('2d');
 c.fillStyle='#141310';c.fillRect(0,0,loop,TH);
 for(let i=0;i<projects.length;i++){
  const p=projects[i],img=p.image;
  let x=i*TW,dx=x+6,dy=35,dw=TW-12,dh=TH-70;
  let scale=Math.max(dw/img.width,dh/img.height)*(i===1?2.05:1),sw=dw/scale,sh=dh/scale;
  c.imageSmoothingEnabled=i!==0;
  c.drawImage(img,(img.width-sw)*(i===1?.916:.5),(img.height-sh)*(i===1?.66:.5),sw,sh,dx,dy,dw,dh);
  c.fillStyle='#ed9635';c.font='bold 10px monospace';
  c.fillText('S  /  '+idx(i)+'    +    '+p.name.toUpperCase(),x+8,31,TW-16);
  c.fillText('▶ '+idx(i)+'A',x+TW-45,TH-24);
  for(let k=0;k<12;k++)for(let y of [5,TH-18]){
   c.save();c.globalCompositeOperation='destination-out';c.beginPath();c.roundRect(x+10+k*40,y,20,13,3);c.fill();c.restore();
  }
 }
 c.strokeStyle='#6b5b40';c.strokeRect(.5,.5,loop-1,TH-1);
  texture=c.getImageData(0,0,loop,TH).data;
}
Promise.all(projects.map(p=>p.image.decode().catch(()=>{p.image=projects[0].image}))).then(()=>{makeTexture();ready=dirty=true});
function resize(){
 const s=Math.min(2,Math.max(1.4,devicePixelRatio||1),1580/stage.clientWidth),w=stage.clientWidth,h=stage.clientHeight;
 art.width=Math.round(w*s);art.height=Math.round(h*s);dirty=true;
}
new ResizeObserver(resize).observe(stage);resize();
function resample(points,count){
 let lengths=[0];for(let i=1;i<points.length;i++)lengths[i]=lengths[i-1]+dist(points[i-1],points[i]);
 const len=lengths.at(-1),result=[];let k=1;
 for(let j=0;j<=count;j++){
  const s=len*j/count;while(k<points.length-1&&lengths[k]<s)k++;
  let f=(s-lengths[k-1])/(lengths[k]-lengths[k-1]||1);
  result.push({x:mix(points[k-1].x,points[k].x,f),y:mix(points[k-1].y,points[k].y,f)});
 }
 return [result,len];
}
function smooth(points){
 let [a,len]=resample(points,Math.floor(clamp(points.reduce((sum,p,i)=>i?sum+dist(p,points[i-1]):0,0)/.018,45,250)));
 for(let j=0;j<6;j++)a=a.map((p,i)=>!i||i===a.length-1?p:{x:(2*p.x+a[i-1].x+a[i+1].x)/4,y:(2*p.y+a[i-1].y+a[i+1].y)/4});
 let minX=Math.min(...a.map(p=>p.x)),minY=Math.min(...a.map(p=>p.y)),maxX=Math.max(...a.map(p=>p.x)),maxY=Math.max(...a.map(p=>p.y)),scale=.78/Math.max(maxX-minX,maxY-minY,.01);
 return a.map(p=>({x:(p.x-(minX+maxX)/2)*scale,y:(p.y-(minY+maxY)/2)*scale}));
}
function coordinates(e){let r=art.getBoundingClientRect(),s=Math.min(r.width,r.height);return {x:(e.clientX-r.left-r.width/2)/s,y:(e.clientY-r.top-r.height/2)/s}}
art.onpointerdown=e=>{
 if(pen||!ready||e.button!==0)return;
 art.setPointerCapture(e.pointerId);let p=coordinates(e);pen={id:e.pointerId,p,start:p,moved:false,time:e.timeStamp};speed=0;
 if(drawing){stroke=[p];$('#guide').hidden=true}dirty=true;
};
art.onpointermove=e=>{
 const p=coordinates(e);
 if(!still.matches&&!paused){aim.x=clamp(p.x*2,-1,1);aim.y=clamp(p.y*2,-1,1)}
 if(!pen||pen.id!==e.pointerId)return;
 if(dist(p,pen.start)>.012)pen.moved=true;
 if(drawing){if(dist(stroke.at(-1),p)>.003)stroke.push(p)}
 else{let d=(pen.p.x-p.x)*1.12+(pen.p.y-p.y)*.18;phase+=d;speed=clamp(d*1000/Math.max(14,e.timeStamp-pen.time),-1.6,1.6)}
 pen.p=p;pen.time=e.timeStamp;dirty=true;
};
function release(e){
 if(!pen||e.pointerId!==pen.id)return;
 if(!drawing&&!pen.moved&&e.type==='pointerup'&&pick){
   const b=art.getBoundingClientRect(),x=Math.floor((e.clientX-b.left)*art.width/b.width),y=Math.floor((e.clientY-b.top)*art.height/b.height),which=pick[y*art.width+x];
   if(which)openWork(which-1);
 }
 pen=null;
 if(drawing){
  if(e.type==='pointerup'&&stroke.length>1&&stroke.some(p=>dist(p,stroke[0])>.065)){
   window.unlock("ink");custom=smooth(stroke);drawing=false;phase=0;localize();
  }else{$('#guide').hidden=false;$('#guide').textContent=say('یه خط بلندتر بکش','Try a longer stroke')}
  stroke=[];
 }
 dirty=true;
}
art.onpointerup=art.onpointercancel=art.onlostpointercapture=release;
art.onpointerleave=()=>{aim.x=aim.y=0};
function shadow(c,x,y,rx,ry,opacity){
 c.save();c.translate(x,y);c.scale(rx,ry);
 let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(39,29,17,'+opacity+')');g.addColorStop(1,'rgba(39,29,17,0)');
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
let texture,pick,buffer;
const screen=document.createElement('canvas'),ink=screen.getContext('2d');
function render(c,w,h,offset,poster=false){
 c.save();c.translate(w/2,h/2);
 const s=Math.min(h,w/1.09),mx=pointer.x,my=pointer.y;
 const n=poster?700:Math.floor(clamp(s*.5,190,500));
 if(drawing&&!poster){
  if(stroke.length){c.lineWidth=5;c.lineCap='round';c.lineJoin='round';c.strokeStyle='#fc4c1b';c.beginPath();for(let p of stroke)c.lineTo(p.x*Math.min(w,h),p.y*Math.min(w,h));c.stroke()}
  c.restore();return;
 }
 if(!ready){c.restore();return}
 let path=[],len=0,unit=.262;
 if(custom){
  let [pts,length]=resample(custom,n);
  unit=clamp(length/6,.075,.178);
  for(let i=0;i<=n;i++){
   let t=i/n,a=pts[Math.max(0,i-Math.round(n*.012))],b=pts[Math.min(n,i+Math.round(n*.012))],p=pts[i],ds=dist(a,b)||1;
   let r=Math.sin(t*TAU*1.7),d=unit*(.94+.14*r),z=.22*t+.08*r;
   path.push({x:p.x+.05*mx*r,y:p.y+.035*my*r,u:-(b.y-a.y)/ds*d,v:(b.x-a.x)/ds*d,z,light:Math.cos(t*TAU*1.7),f:t*Math.max(loop,length/unit*TH)});
  }
 }else{
  for(let i=0;i<=n;i++){
   const t=i/n,a=(t-.5)*8.84+PI,co=Math.cos(a),si=Math.sin(a),z=-co*.265,depth=1+z*.32;
   let x=-.402*si+.036*(.5-t)+mx*z*.19,y=.695*(t-.5)-.055*Math.sin(2*TAU*t)+my*z*.13;
   let tilt=-.20*Math.cos(TAU*t)+.06+mx*.08;
   let d=unit*depth*(1-.09*si);
   if(i)len+=Math.hypot(x-path[i-1].x,y-path[i-1].y,z-path[i-1].z);
   path.push({x,y,z,u:d*tilt,v:d*Math.sqrt(1-tilt*tilt),light:si,f:len/unit*TH});
  }
 }
 shadow(c,s*.005,s*.466,s*.425,s*.031,.16);
 shadow(c,-s*.05,s*.467,s*.28,s*.013,.12);
 const parts=[];
 for(let i=0;i<n;i++){
  let a=path[i],b=path[i+1],dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
  let side=(dx*a.v-dy*a.u)/unit,front=Math.abs(side)/(Math.hypot(side,dz)||1);
  parts.push({a,b,z:(a.z+b.z)/2,front,side});
 }
 parts.sort((a,b)=>a.z-b.z);

 const out=poster?document.createElement('canvas'):screen;
 if(out.width!==w||out.height!==h){out.width=w;out.height=h}
 const g=poster?out.getContext('2d'):ink;
 let raster;
 if(poster)raster=g.createImageData(w,h);
 else{if(!buffer||buffer.width!==w||buffer.height!==h){buffer=g.createImageData(w,h);pick=new Uint8Array(w*h)}
 raster=buffer;raster.data.fill(0);pick.fill(0)}
 const pix=raster.data;
 function tri(A,B,C,brightness,glow){
   if(A.y>B.y){let j=A;A=B;B=j}
   if(A.y>C.y){let j=A;A=C;C=j}
   if(B.y>C.y){let j=B;B=C;C=j}
   const ac=C.y-A.y;if(ac<.001)return;
   let y0=Math.max(0,Math.ceil(A.y)),y1=Math.min(h,Math.ceil(C.y));
   for(let y=y0;y<y1;y++){
    let L=y<B.y?A:B,R=y<B.y?B:C,t=(y-L.y)/(R.y-L.y),k=(y-A.y)/ac;
    let x1=A.x+(C.x-A.x)*k,x2=L.x+(R.x-L.x)*t,x0=Math.max(0,Math.ceil(Math.min(x1,x2))),xn=Math.min(w,Math.ceil(Math.max(x1,x2)));
    if(xn<=x0)continue;
    let u=A.u+(C.u-A.u)*k,v=A.v+(C.v-A.v)*k,du=(L.u+(R.u-L.u)*t-u)/(x2-x1),dv=(L.v+(R.v-L.v)*t-v)/(x2-x1);
    u+=du*(x0-x1);v+=dv*(x0-x1);
    for(let x=x0;x<xn;x++,u+=du,v+=dv){
     let tx=(u|0)%loop,ty=Math.min(TH-1,Math.max(0,v|0)),j=(ty*loop+tx)*4,l=y*w+x,o=l*4;
     if(texture[j+3]<120)continue;
     pix[o]=texture[j]*brightness+glow;pix[o+1]=texture[j+1]*brightness+glow*.976;pix[o+2]=texture[j+2]*brightness+glow*.945;pix[o+3]=255;
     if(!poster)pick[l]=1+Math.floor(tx/TW);
    }
   }
 }
 const shift=((offset%1+1)%1)*loop;
 for(const p of path){
   p.top={x:w*.5+(p.x-p.u*.5)*s,y:h*.5+(p.y-p.v*.5)*s,u:p.f+shift,v:0};
   p.bottom={x:w*.5+(p.x+p.u*.5)*s,y:h*.5+(p.y+p.v*.5)*s,u:p.f+shift,v:TH};
 }
 for(let {a,b,z,front} of parts){
  let dark=clamp(Math.pow(1-front,1.5)*.8+(custom?0:.26*(.27-z)),0,.9);
  let sheen=custom?.29*Math.pow(Math.max(0,a.light),10):.28*Math.exp(-Math.pow((a.light-.83-mx*.045)/.112,2))+.12*Math.pow(Math.max(0,-a.light),12);
  let brightness=(1-dark)*(1-sheen),glow=255*sheen+dark*9;
  tri(a.top,b.top,b.bottom,brightness,glow);tri(a.top,a.bottom,b.bottom,brightness,glow);
 }
 g.putImageData(raster,0,0);c.drawImage(out,-w/2,-h/2);
 c.restore();
}
let last=0;
function tick(now){
 requestAnimationFrame(tick);
 if(!window.reelActive||dlg.open||document.hidden){last=now;return}
 if(!dirty&&(drawing||paused||!ready||now-last<32))return;
 let dt=clamp((now-last)*.001,.001,.055);last=now;
 if(!pen&&!paused&&!drawing){phase+=dt*(.013+speed);speed*=Math.exp(-dt*5)}
 pointer.x=mix(pointer.x,aim.x,.11);pointer.y=mix(pointer.y,aim.y,.11);
 ctx.clearRect(0,0,art.width,art.height);render(ctx,art.width,art.height,phase);dirty=false;
}
requestAnimationFrame(tick);
$('#print').onclick=()=>{
 if(!ready)return;
 let sheet=document.createElement('canvas');sheet.width=1600;sheet.height=2000;
 let c=sheet.getContext('2d');c.fillStyle='#f5f4ee';c.fillRect(0,0,1600,2000);
 c.fillStyle='#1a1917';c.font='bold 46px Arial';c.fillText('SOBHAN',90,127);
 c.font='bold 23px monospace';c.textAlign='right';c.fillText(custom?'FIG. 02   /   YOUR CUT':'FIG. 01   /   S',1510,122);
 c.fillRect(90,166,1420,2);c.fillRect(90,1788,1420,2);
 c.save();c.translate(0,195);render(c,1600,1420,phase,true);c.restore();
 c.textAlign='left';c.font='bold 116px Arial';c.fillText('Your line.',90,1746);c.font='italic 127px Georgia';c.fillText('My reel',632,1746);
 c.fillStyle='#fc4c1b';c.beginPath();c.arc(642+c.measureText('My reel').width,1735,12,0,TAU);c.fill();
 c.fillStyle='#1a1917';c.font='bold 23px monospace';
 c.fillText(projects.map(p=>p.name.toUpperCase()).join('   /   '),90,1860,1200);
 let serial=Math.abs(Math.round(phase*1e4)+(custom||[]).reduce((a,p)=>a+Math.round(1000*(p.x+p.y)),0))%100000;
 c.textAlign='right';c.fillText('CUT '+String(serial).padStart(5,'0'),1510,1860);
 $('#proof').src=$('#download').href=sheet.toDataURL();$('#download').download='Sobhan-Cut-'+serial+'.png';
 show('posterBox','SOBHAN / ART PRINT   +   1600 × 2000');
};
function paperEdition(){
 const print=$('#paper');
 print.replaceChildren();
 let strip=document.createElement('canvas');strip.width=1000;strip.height=970;
 render(strip.getContext('2d'),1000,970,phase,true);
 const cover=document.createElement('div');cover.className='cover';
 cover.innerHTML='<div><b>SOBHAN</b><div class="mono">SELECTED WORKS / '+workTotal+'</div><em>Your line.<br>My reel.</em></div>';
 cover.append(strip);print.append(cover);
 for(let i=0;i<projects.length;i++){
   const p=projects[i],item=document.createElement('article');
   item.innerHTML='<img alt=""><div><span class="mono">'+idx(i)+' / '+asText(p.type)+'</span><h3>'+asText(p.name)+'</h3><p dir="'+(en?'ltr':'rtl')+'">'+asText(p.info[+en])+'</p></div>';
   item.querySelector('img').src=p.pic;print.append(item);
 }
}
window.addEventListener('beforeprint',paperEdition);
localize();

window.reel={openWork,resize, showList:()=>show("list","SOBHAN / WORK INDEX  +  "+workTotal), sync:english=>{en=english;localize();resize()}};})();
const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],board=q('#world'),screenCtx=board.getContext('2d',{alpha:false}),PI=Math.PI,TAU=PI*2,{sin,cos,abs,min,max,floor,round,hypot,sqrt}=Math;
const clamp=(x,a,b)=>max(a,min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,rand=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
let seed=17;function r(n=1){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296*n}
function ri(a,b){return a+floor(r(b-a+1))}
function layer(w=1080,h=680){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
let g=screenCtx;
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
function grad(x,y,w,h,...cols){let v=g.createLinearGradient(0,y,0,y+h);cols.forEach((c,i)=>v.addColorStop(i/(cols.length-1),c));box(x,y,w,h,v)}
function poly(c,...p){g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(round(p[i]),round(p[i+1]));g.closePath();g.fill()}
function ln(x,y,X,Y,c,w=1){let n=max(1,abs(round(X-x)),abs(round(Y-y)));g.fillStyle=c;for(let i=0;i<=n;i++)g.fillRect(round(x+(X-x)*i/n),round(y+(Y-y)*i/n),w,w)}
function disc(x,y,a,b,c){g.fillStyle=c;for(let i=-floor(b);i<=b;i++){let l=round(a*sqrt(1-i*i/b/b));g.fillRect(round(x)-l,round(y)+i,l*2+1,1)}}
function glow(x,y,w,h,c,p=.5){g.save();g.translate(x,y);g.scale(w,h);g.globalCompositeOperation='lighter';g.globalAlpha=p;let v=g.createRadialGradient(0,0,0,0,0,1);v.addColorStop(0,c);v.addColorStop(1,c+'00');box(-1,-1,2,2,v);g.restore()}
function cable(x,y,X,Y,s,c,w=1){let n=abs(X-x);for(let i=0;i<n;i++){let t=i/n;box(lerp(x,X,t),lerp(y,Y,t)+t*(1-t)*4*s,w,w,c)}}
function pix(x,y,rows,colors,k=1){rows.forEach((row,j)=>[...row].forEach((a,i)=>{if(colors[a])box(x+k*i,y+k*j,k,k,colors[a])}))}
const letters={A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',I:'1f04040404041f',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191515131111',O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'111111110a0a04',W:'1111111515150a',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f','.':'00000000000606','!':'04040404040004','0':'0e11131519110e','1':'040c040404040e','2':'0e11010204081f','3':'1e01010e01011e','4':'02060a121f0202','5':'1f10101e01011e','6':'0e10101e11110e','7':'1f010204080808','8':'0e11110e11110e','9':'0e11110f01010e','/':'01010204081010','+':'0004041f040400',':':'00040400040400','-':'0000001f000000'};
function txt(t,x,y,size,c,weight=0){for(let a of t.toUpperCase()){let arr=letters[a];if(arr)for(let i=0;i<7;i++)for(let j=0;j<5;j++)if(parseInt(arr.slice(i*2,i*2+2),16)&(16>>j))box(x+j*size,y+i*size,size+weight,size,c);x+=size*6+weight}}
const ink='#100e20',abyss='#090918',coral='#ff6948',cream='#ffebb9',aqua='#77ffe1';
const sky=layer(),room=layer();
function begin(a){g=a.getContext('2d');g.imageSmoothingEnabled=false;g.setTransform(1,0,0,1,220,160);g.clearRect(-220,-160,1080,680)}
function skyline(){
 begin(sky);seed=182;
 grad(-220,-160,1080,450,'#090927','#1d1b50','#734381','#fd7274','#ffcb79','#602855');
 grad(-220,-20,1080,223,'#3b306a','#cb5184','#ff8961','#ffbc66','#f46a54');
 for(let i=0;i<410;i++)box(ri(-220,450),ri(-160,54),1,1,'#ffbfc0a0');
 for(let i=0;i<36;i++){let x=ri(-200,430),y=ri(-30,132),l=ri(12,66);for(let j=0;j<10;j++){let v=ri(-l,l);box(x+v,y-ri(0,5),r(l),ri(1,4),j===9?'#ffac80a8':y>50?'#f26670a3':'#69377088')}}
 glow(133,105,124,111,'#ff542b',.68);disc(133,107,39,39,'#fff2b0');
 for(let i=0;i<7;i++)box(91,106+i*6,85,1+floor(i*.51),'#ff9b61');
 for(let m=0;m<3;m++){
  let h=0;
  for(let x=-220;x<420;x++){
   h=h*.94+r(3)-1.5;
   let y=round(135+sin(x*.039+m*3)*11+sin(x*.019+2)*12+m*15+h);box(x,y,1,250-y,['#ed6a66','#bc4969','#8b3e67'][m])
  }
 }
 for(let m=0;m<4;m++){
  let x=-225;
  while(x<400){
   let w=ri(7,18)+m*4,y=ri(126,165)+m*17-ri(0,32),c=['#c25467','#8b3d64','#512c55','#211e42'][m];
   if(m===2&&x>18&&x<80)y-=ri(35,65);
   box(x,y,w,249-y,c);box(x+w-2,y,2,247-y,'#ff977533');
   box(x+3,y-ri(2,7),w*.43,9,c);if(r()<.59){let p=ri(8,28);box(x+3,y-p,1,p,c);box(x+3,y-p,1,1,'#ffd678')}
   for(let j=y+3;j<218;j+=4)for(let k=x+2;k<x+w-3;k+=4)if(r()<.46)box(k,j,ri(1,3),ri(1,2),r()<.65?'#ffad6899':'#361f513f');
   x+=w+ri(0,3)
  }
 }
 for(let [x,y] of [[32,72],[184,105],[208,53],[246,82],[-60,82]]){
  box(x,y,19,155,'#352346');box(x+4,y-8,11,11,'#382442');box(x+7,y-42,1,39,'#452946');box(x+7,y-42,1,2,'#ff895a');box(x+17,y,2,95,'#fb725a');for(let i=0;i<14;i++){box(x+1,y+3+i*5,14,2,i%4?'#6a3353':'#ff935a');box(x+6,y+i*5,3,5,'#352346')}
 }
 glow(128,140,119,96,'#ff5b24',.32);
}
function fern(x,y,s,light=false){
 let colors=light?['#131528','#226064','#3b9172','#e1b26c']:['#121023','#201a35','#483051','#cf6558'];
 for(let i=0;i<22;i++){
  let side=i%2?1:-1,l=s*(.38+r(.7)),a=x+side*r(l*.68),b=y-l*(1-abs(x-a)/l*.68);
  ln(x,y,a,b,colors[1],2);
  for(let j=0;j<16;j++){let t=j/15,u=lerp(a,x,t*.59)+sin(t*PI)*side*l*.07,v=b+(y-b)*t*.55,w=sin(t*PI)*l*.1;
   box(u-w,v,2*w+1,3,colors[0]);box(u-w,v,w+1,2,colors[i%3===0?2:1]);if(j<7)box(u-w,v,1,2,colors[3])}
 }
}
function vine(x,y,n){
 for(let j=0;j<n;j++){
 let a=x+sin(j*.8)*4,b=y+j*5;
 ln(a,b,x+sin((j+1)*.8)*4,b+5,'#23152c');
 let s=j%2?1:-1;
 poly('#181428',a,b,a+s*6,b-3,a+s*9,b+5,a+s*6,b+9,a,b+3);
 ln(a,b,a+s*5,b+4,'#432338');ln(a+s*6,b-3,a+s*9,b+4,'#85394a');
 }
}
function wall(){
 begin(room);seed=155;
 grad(373,-160,490,485,'#09091b','#17112b','#35203c','#522844');
 for(let i=0;i<48;i++){box(390+i*11,-100,1,350,'#190f2344')}
 box(-215,216,650,80,'#160f24');
 box(-220,213,660,3,'#ea6b52');box(-220,219,660,4,'#582d45');
 for(let x of [-156,5,275,367]){
 box(x,-160,14,375,ink);box(x+14,-160,2,374,'#984156');box(x-2,-160,2,374,'#5e2943');box(x+3,-160,1,374,'#37203a')}
 for(let j=0;j<7;j++){
 let y=-27+j*10;poly('#160f294f',-220,y,370,y-5,370,y+1,-220,y+5);ln(-220,y+5,370,y+1,'#29132e')
 }
 for(let x of [65,331]){ln(x,-75,x,38,'#20122a');box(x-1,36,3,7,ink)}
 for(let i=0;i<4;i++)cable(-61,55+i*6,278,67+i*3,34+i*6,'#291732',1);
 for(let i=0;i<3;i++)cable(-15,118+i*6,301,191,27+i*3,'#251631',1);
 box(69,113,5,100,'#18142a');box(53,118,36,3,ink);box(58,113,3,6,ink);box(81,113,3,6,ink);ln(56,121,68,132,ink,2);ln(85,121,73,132,ink,2);
 for(let x of [9,20,300,311,327,353,381,392])vine(x,-4,ri(8,21));
 for(let x of [391,574,742]){box(x,-160,5,410,'#130d20');box(x,-160,1,410,'#593146')}
 for(let y of [63,148,220]){
   let x=566;
   while(x<855){
    let h=ri(26,54),w=ri(6,15),c=['#442137','#312142','#633247','#24304a','#442942'][ri(0,4)];
    box(x,y-h,w,h,c);box(x+1,y-h,1,h,'#97505b');box(x+2,y-h+5,w-4,2,'#130f27');box(x+2,y-9,w-4,1,'#de7658');if(r()<.5)box(x+3,y-h+10,1,9,'#bc674e');x+=w+1;
   }
   box(551,y,309,9,ink);box(551,y,309,2,'#70354b');box(551,y+9,309,4,'#120d22ac')
 }
 for(let x of [543,557,630,649,696])vine(x,-17,ri(15,27));
 cable(380,9,572,26,29,ink,2);
 for(let i=0;i<9;i++){
 let t=(i+.5)/9,x=380+192*t,y=9+17*t+116*t*(1-t);box(x,y,3,5,ink);disc(x+1,y+6,2,3,'#ffbf6a');glow(x,y+6,13,16,'#ff7220',.5)
 }
 for(let i=0;i<3;i++){
  g.save();g.translate(423+i*42,[63,78,67][i]);g.rotate([-.14,.13,-.09][i]);
  box(2,2,39,45,ink); box(0,0,39,45,'#ebb994');g.drawImage(projects[[0,3,1][i]].image,3,3,33,34);
  box(12,-2,15,5,'#ec9364ca');box(18,1,3,3,'#c53038');g.restore()
 }
 for(let x of [-130,-50,21,99,623,713])fern(x,236,x===21?121:ri(51,99));
 for(let x of [-130,-50,21,99,623,713]){box(x-24,231,48,5,'#27172d');box(x-21,236,42,16,'#3f2438');box(x-21,236,7,16,'#713644')}
 grad(-220,251,1080,115,'#643449','#aa5151','#48273c','#110d20');
 for(let y of [255,266,281,300,327,353]){box(-220,y,1080,1,'#36172e');box(-220,y+1,1080,1,'#f9925b80')}
 for(let k=0;k<1100;k++){let x=ri(-220,834),y=ri(251,352);box(x,y,r(45),1,r()>.5?'#220e282f':'#ff9c6a22')}
 box(-220,339,1080,204,'#0e0b1a');box(-220,340,1080,3,'#51253c');
 glow(128,259,155,37,'#ff5d21',.65);
 for(let j=0;j<15;j++)box(ri(37,149),ri(252,285),ri(18,81),1,'#ffa56b78');
 for(let i=0;i<4;i++){let x=7+i*2,y=257-i*10;box(x,y,74,10,ink);box(x+3,y+1,66,7,['#af4b4d','#804155','#31425b','#85384a'][i]);box(x+9,y+2,29,2,'#ce7057');box(x+57,y+1,2,6,'#ffa766')}
 fern(31,225,65);
 for(let i=0;i<3;i++)cable(160+i*8,253,496,255,36+i*3,ink,3)
}

function bevel(x,y,w,h,t,a,b,c){
 box(x+3,y,w-6,h,c);box(x,y+3,w,h-6,c);box(x+1,y+1,w-2,h-2,c);
 box(x+3,y,w-6,t,a);box(x,y+3,t,h-6,a);box(x+3,y+h-t,w-6,t,b);box(x+w-t,y+3,t,h-6,b)
}
function computer(){
 disc(320,270,147,15,'#2a142bab');
 bevel(195,241,250,32,3,'#f8af73','#25192f','#774354');
 box(198,246,244,20,'#a57778');box(200,265,239,2,'#d98564');
 bevel(208,248,58,14,2,'#3b2945','#f2aa80','#714857');
 for(let i=0;i<12;i++)box(211+4*i,251,2,8,'#251d36');
 box(360,248,74,14,'#291c33');box(364,250,68,10,'#61465a');box(368,252,58,3,ink);box(414,257,9,2,ink);box(351,253,5,3,aqua);
 for(let i=0;i<2;i++){bevel(278+16*i,252,11,7,1,'#e1ac84','#28182c','#75576b')}
 box(234,235,172,8,'#301a31');box(252,236,136,4,'#a57067');
 bevel(207,66,226,172,5,'#301830','#120f22','#5c3850');
 bevel(209,65,221,167,5,'#ffc68b','#51354d','#b5827d');
 grad(214,70,211,155,'#e6b38d','#c49788','#997586');box(210,73,3,150,'#ffe19f');
 box(217,68,202,2,'#ffe5ac');box(428,73,3,154,'#553448');
 poly('#ff986b73',210,72,329,72,211,153);
 bevel(220,77,199,137,4,'#7c535a','#efb795','#492f48');
 bevel(223,79,193,131,5,'#3b253d','#3a2a3c','#16142a');
 box(229,85,181,119,'#082337');
 let x=233,y=87;
 grad(x,y,174,115,'#0d263b','#12516a','#25a7a3','#fead78');
 seed=861;
 for(let j=0;j<90;j++)box(ri(x,x+173),ri(y,151),1,1,r()<.5?'#abeacb':'#48849a');
 for(let j=0;j<4;j++)for(let i=0;i<174;i++){
 let h=floor(165+j*9+10*sin(i*.065+j*3)+cos(i*.18)*3+r(3));box(x+i,h,1,202-h,['#24627a','#183556','#142e45','#0d192e'][j])
 }
 for(let z=0;z<80;z++){
 let x=ri(233,405),h=floor(5+r(20)*(abs(x-320)/80));for(let i=0;i<h;i++)box(x-i*.19,199-h+i,1+i*.36,1,'#0c2032')
 }
 for(let i=0;i<4;i++){let x=i%2?406:233,y=i>=2?201:87;for(let j=0;j<6;j++)box(x-(i%2?(5-j):0),y+(i>=2?-j:j),6-j,1,'#102135')}
 txt('SOBHAN',249,112,4,'#142d45',1);txt('SOBHAN',249,109,4,'#d5ffc9',1);
 txt('.EXE',297,144,2,'#ffd57f');
 for(let i=0;i<114;i+=2)box(230,87+i,179,1,'#01062125');
 poly('#7fcec617',236,87,330,87,230,154,230,92);box(236,85,163,1,'#44727b');
 glow(320,133,126,87,'#0c8e86',.18);
 box(219,219,33,8,'#442738');txt('S-01',223,220,1,'#e5be8c');
 for(let i=0;i<17;i++)box(277+i*4,218,2,9,'#694054');
 box(383,221,6,3,'#a4ff99');glow(385,221,8,7,'#3afa47',.45);bevel(397,218,20,9,1,'#ffe797','#5e3141','#e7784b');
 g.save();g.translate(394,59);g.rotate(.13);box(0,0,20,11,'#eb976b');box(3,2,5,5,'#e55641');box(9,3,8,1,'#39243b');box(9,6,6,1,'#39243b');g.restore();
 for(let side of [-1,1]){
 let x=side<0?159:442;
 bevel(x-2,185,42,78,3,'#402840',ink,'#2f1e36');bevel(x,184,37,74,2,'#ef9267','#3a243f','#694252');
 for(let [y,a] of [[204,9],[233,15]]){
 disc(x+18,y+1,a,a,'#9b615f');disc(x+18,y,a,a,ink);disc(x+18,y,a-3,a-3,'#493149');disc(x+18,y,a-5,a-5,'#211f36');disc(x+18,y,3,3,'#7f4e62');box(x+16,y-2,2,1,'#f89d66')}
 }
 poly('#241328c0',227,280,416,280,441,318,195,318);
 poly('#46263e',229,277,412,277,436,310,436,314,204,314,204,310);
 poly('#cc8b75',229,276,412,276,436,310,204,310);
 for(let j=0;j<5;j++)for(let i=0;i<15;i++){
 if(j===4&&i>3&&i<10)continue;
 let x=231-j*5+i*(12+j*.62),y=278+j*6,w=j===4&&i===3?98:10+j*.6;
 box(x,y,w,6,ink);box(x+1,y,w-1,4,(i===0&&!j||i===13&&j===2)?'#ff744a':i<2||i>11?'#674056':'#c38681');box(x+1,y,w-2,1,'#ffb989');box(x+4,y+2,2,1,'#7c4c58')
 }
 cable(458,262,501,252,27,ink,2);disc(464,294,16,12,ink);disc(464,292,15,11,'#906680');disc(462,290,13,9,'#c38b80');box(462,281,1,8,'#422a45');
}
function lamp(){
 disc(548,266,37,8,ink);disc(547,263,31,7,'#b44b40');disc(547,261,29,6,'#ed7951');disc(551,260,17,5,'#962f39');
 for(let xo of [0,7]){ln(543+xo,253,571+xo,178,ink,5);ln(572+xo,177,513+xo,131,ink,5);ln(544+xo,254,573+xo,178,'#ec6842',2);ln(572+xo,176,515+xo,131,'#e8563d',2)}
 for(let [x,y] of [[549,253],[576,179],[520,134]]){disc(x,y,7,7,ink);disc(x,y,5,5,'#cf5043');disc(x-1,y,2,2,'#532139')}
 poly('#74213b',503,129,524,139,523,167,480,148);poly('#ef5535',504,128,518,137,516,161,479,148);ln(480,147,506,129,'#ffa452',2);
 poly('#ffac50',477,144,523,165,519,170,475,150);ln(480,150,516,166,'#fff6ab',3);disc(495,158,7,6,'#fffdd1');
 poly('#ff8c3022',478,149,517,168,546,266,395,267);glow(495,164,94,83,'#ff6327',.51);glow(494,160,29,29,'#ffac34',.68);glow(498,258,94,39,'#ff7728',.52)
}
function props(){
 for(let i=0;i<3;i++){let x=74+i*6,y=271-i*8;box(x,y,73,9,ink);box(x+2,y,67,6,['#753458','#34405d','#bd583d'][i]);box(x+3,y,60,1,'#ff9159');box(x+7,y+2,24,2,cream)}
 disc(145,285,23,5,'#37172b');disc(126,268,9,10,'#e77b51');disc(126,268,6,7,'#612941');bevel(131,252,29,32,2,'#ffbb6c','#502539','#e75138');disc(145,253,14,4,'#ffcd81');disc(145,253,11,3,'#492334');box(154,257,5,23,'#ae3536');
 pix(138,262,['0110110','1111111','1111111','0111110','0011100','0001000'],{1:'#ffeaac'},2);
 for(let j=0;j<2;j++){g.save();g.translate(83+j*19,290+j*4);g.rotate(j?.16:-.12);box(0,0,39,29,ink);box(2,1,35,25,j?'#3f546c':'#5f344c');box(8,1,21,9,'#bb8981');box(21,2,5,7,'#34243e');box(6,14,26,12,'#ffc484');box(6,14,26,3,'#fb6344');box(10,20,15,1,'#60364a');g.restore()}
}
function tree(){
 let n=memory.length;seed=1+memory.reduce((v,s,i)=>v+(i+1)*s.charCodeAt(0),0);
 box(95,210,29,5,'#f6854c');box(98,215,23,19,'#9b393e');box(101,218,4,14,'#e3653b');box(99,234,21,2,ink);
 let h=min(78,13+n*8);ln(109,209,109,209-h,'#643340',3);
 for(let i=0;i<2+n*2;i++){
 let x=109+((i%2)?1:-1)*ri(5,11+n*2),y=201-h*(i/(2+n*2));ln(110,y+8,x,y,'#504033',2);
 disc(x,y,7+r(5),6+r(4),'#13373b');disc(x-2,y-2,7,6,'#246064');disc(x-3,y-5,6,3,'#7a9c5e');
 if(i<n){disc(x,y,2,2,cream);glow(x,y,10,10,'#ff6a42',.58)}
 }
}
function cat(t){
 let x=496,y=255-floor((sin(t*2)+1)*.7);
 disc(534,278,48,7,'#31172e');disc(546,y+4,30,18,'#21162a');disc(546,y+2,28,17,'#e17940');disc(545,y+6,30,14,'#b94736');
 for(let i=0;i<4;i++)ln(532+i*9,y-12,536+i*9,y-4,'#8e3837',4);
 for(let j=0;j<2;j++){let a=x+j*24;poly(ink,a,y+1,a+2,y-19,a+14,y-7,a+14,y+3);poly('#ffb15e',a+2,y-1,a+3,y-16,a+13,y-5);poly('#983337',a+4,y-4,a+4,y-12,a+9,y-6)}
 disc(x+19,y+6,20,14,'#3e1a2c');disc(x+19,y+5,19,14,'#ff9b4e');disc(x+18,y+11,15,9,'#ffdb91');
 for(let i=0;i<3;i++)box(x+13+i*5,y-8,3,5,'#b34132');
 for(let i of [9,26]){box(x+i,y+5,6,2,ink);if(t<petUntil){box(x+i+1,y+1,4,6,ink);box(x+i+2,y+2,1,2,cream)}}
 box(x+17,y+10,4,2,'#9c383a');box(x+18,y+12,2,2,'#5d2437');
 for(let i of [6,21]){disc(x+i,y+19,8,5,'#db7943');disc(x+i,y+18,7,4,'#ffcf88')}
 for(let j=0;j<35;j++)disc(566-j,y+14+sin(j*.14+t*2)*j*.17,6,5,j%11<5?'#92363a':'#ed8140');
 if(t<petUntil)pix(x+14,y-26+sin(t*4)*2,['0110110','1111111','1111111','0111110','0011100','0001000'],{1:'#ff6961'},2)
}
function refresh(){wall();computer();lamp();props();tree();g=screenCtx}
function paintRoom(t){
 let dx=mouse.x*5,dy=mouse.y*3;
 g.drawImage(sky,-220+round(dx),-160+round(dy));
 for(let j=0;j<7;j++){
 let x=((t*16+j*18)%480)-175,y=78+sin(t*1.6+j)*3+(j%3)*7;
 ln(x,y,x+3,y-2*sin(t*5+j),ink);ln(x+4,y,x+7,y-2*sin(t*5+j),ink)
 }
 let train=((t*38)%840)-464;
 for(let i=0;i<6;i++){
 let x=train+i*43;box(x,185,41,13,'#241533');box(x,185,40,1,'#ff9d67');for(let j=0;j<5;j++)box(x+3+j*7,188,5,5,'#ffaf72')
 }
 box(-220,198,610,4,ink);for(let i=0;i<8;i++)box(i*60-122,201,4,14,ink);
 g.drawImage(room,-220,-160);
 cat(t);
 for(let i=0;i<3;i++)for(let j=0;j<19;j++){let y=249-(j+t*9)%21;box(137+i*6+sin(y*.42+t*3+i)*2,y,2,1,'#ffd99942')}
 box(231,87+floor(t*21)%111,176,2,'#b5ffe711');
 for(let i=0;i<44;i++)box(20+(i*75.14+t*4)%598,69+(i*31.7-t*3%180+180)%180,i%3?1:2,1,'#ffe48e93');
 if(memory.includes('drive')){box(255,60,33,5,'#ef5834');box(261,55,18,6,'#e87b44');box(265,56,11,4,ink);for(let i of [261,281])disc(i,65,3,3,ink)}
 if(memory.includes('echo')){disc(373,55,5,6,'#ff9840');box(367,47,13,3,ink);box(367,61,13,3,ink);glow(373,56,24,24,'#ff8116',.54)}
 if(memory.includes('storm')){let y=48+sin(t)*3;disc(301,y,13,4,'#6187a5');box(294,y-6,14,6,'#7eafc9');box(300,y-13,3,10,aqua);poly('#34334f',287,y,314,y,301,y+10)}
 if(memory.includes('color'))pix(336,56,['0110110','1111111','1111111','0111110','0011100','0001000'],{1:'#ff4d58'},2);
}

﻿let clip,entry,done=false,trail=[],recording=false,replayAt=0,origin=0,flash=0,hero,held={},car,progress,landing,activeOrb=0,roadScene,pieces=[],outside,friend,child,remote=0,twinTime=0,grip,windowHop=0,bounces=0;
const routes=['forest','storm','drive','color','lab','reel'];
const media={forest:0,storm:3,color:2};
let lastFrame=layer(),entryPoint=[.5,.5];
function resetGame(old){
 down=null;done=false;flash=0;held={};grip=null;trail=[];recording=false;replayAt=-20;
 if(clip){clip.pause();clip.removeAttribute('src');clip.load();clip=null}
 if(mode in media){
  clip=document.createElement('video');clip.loop=true;clip.muted=true;clip.playsInline=true;clip.src=projects[media[mode]].movie;clip.play().catch(()=>{});
 }
 landing={x:.53,y:.56};
 hero={x:.52,y:.53,goalX:.52,goalY:.53};
 activeOrb=progress=0;
 car={speed:0,dist:0,x:0,to:0,score:0,passed:false,drift:0,gate:0}; 
 if(mode==='drive')setupRoad();if(mode==='play')launchPlayback();
 if(mode==='lab')startLab();
 if(mode==='break')shatter();
 if(mode!=='desk')board.style.cursor='crosshair'
}
function describe(){
 const next=routes[routes.indexOf(mode)+1];
 let forward=[done?'عبور  ←':'رد کردن مرحله  ←',done?'Continue →':'Skip →',()=>go(next),done?'key':''];
 let more=['اصل اثر','View work',()=>{window.reel.sync(en);window.reel.openWork(mode==='drive'?1:media[mode])}];
 cap.hidden=false;
 if(mode==='play'){replayUI();return}
 if(mode==='forest'){
  header('01 / PIIXELLER','After the Rain',done?'دو زمان به هم رسیدن.\nحالا از دل آب رد شو.':trail.length&&!recording?'وقتی شبح روی چراغ چپه، چراغ راست رو بگیر.':'چراغ چپ رو یک ثانیه بگیر و رها کن. بعد چراغ راست رو بگیر تا شبحِ حرکتت برگرده.',done?'Two moments overlap. Cross the water.':trail.length&&!recording?'Hold the right light when your ghost reaches the left one.':'Hold the left light for a second, release, then hold the right light. Your ghost will join you.');
  buttons(more,...(!done&&trail.length&&!recording?[['از نو','Retry',()=>{trail=[];describe()}]]:[]),forward)
 }else if(mode==='storm'){
  header('02 / THREE-DIMENSIONAL FILM','The City Above the Storm',done?'آخرین صاعقه راه رو باز کرد.':'کشتی رو با موس یا انگشت از سه حلقهٔ روشن رد کن.',done?'The last strike opened a passage.':'Steer your airship through three rings with your finger or pointer.');
  buttons(more,forward)
 }else if(mode==='drive'){
  header('03 / DUSTBOUND     +     MINI RUN','Dustbound',done?'هر سه هسته رو گرفتی.':'با کشیدن روی جاده یا ← و → از سه دروازه رد شو.',done?'All three cores recovered.':'Drag on the road or use ← and →. Collect three gates.');
  buttons(more,['دوباره','Restart',()=>setMode('drive')],forward)
 }else if(mode==='color'){
  header('04 / SILENT FILM','The Last Color',done?'رنگ برگشت. حالا خودت یک جهان بساز.':'روی تصویر نور بنداز. دکمهٔ موس یا انگشتت رو نگه دار تا رنگ به تمام قاب برگرده.',done?'The colour is back. Now build your own world.':'Move the light, then press and hold to bring colour back to the full frame.');
  buttons(more,['خاموشی','Blackout',()=>{done=false;progress=0;describe()}],forward)
 }else if(mode==='lab')labUI();
 else if(mode==='break'){
  cap.hidden=true;buttons(['احیا','Rebuild',()=>{landing.fix=local},'key'])
 }
}
function finish(id,fa,eg){
 if(done)return;done=true;unlock(id);flash=1;describe();tell(fa,eg,2200)
}
function gameKey(e,on){
 held[e.key]=on;if(!on)return;
 if(mode==='lab'&&(e.ctrlKey||e.metaKey)&&/^[zy]$/i.test(e.key)){e.preventDefault();changePass(e.key.toLowerCase()==='z'&&!e.shiftKey?1:-1)}
 if(mode==='drive'&&['ArrowRight','ArrowLeft'].includes(e.key))e.preventDefault();
 if(mode==='forest'&&(e.key==='1'||e.key==='2')&&!e.repeat){
   let p=lights()[+e.key-1];gamePointer('down',p);down=p;
 }
}
function gamePointer(kind,p){
 if(mode==='forest'&&!done){
  if(kind==='down'){
   if(!trail.length||inside(p,lights()[0],20)){trail=[{x:p.x,y:p.y,tm:0}];origin=local;recording=true;describe()}
   hero=p;landing.until=local+.95
  }
  if(kind==='move'&&down)hero=p;
  if(kind==='up'&&recording){
   recording=false;replayAt=local+.35;
   if(!trail.length||!trail.some(a=>inside(a,lights()[0],22))){trail=[];tell('اول روی چراغ چپ نگه دار','Start on the left light',1500)}
   describe()
  }
 }
 if(mode==='storm'||mode==='color'){hero.goalX=p.nx;hero.goalY=p.ny}
 if(mode==='drive'&&(kind==='down'||down))car.to=clamp((p.nx-.5)*W/(roadWidth()*.76),-1.08,1.08);
 if(mode==='lab')labPointer(kind,p);
 if(mode==='break'){
  if(kind==='down')grip=pieces.slice().reverse().find(a=>abs(a.x-p.x)<a.w*.55&&abs(a.y-p.y)<a.h*.55);
  if(grip&&kind==='move'){grip.vx=clamp((p.x-grip.x)*4,-260,260);grip.vy=(p.y-grip.y)*5;grip.x=p.x;grip.y=p.y}
  if(kind==='up')grip=null;
 }
}
function paintGame(dt){
 if(mode==='play')replay(dt);
 if(mode==='forest')forest(dt);
 if(mode==='storm')storm(dt);
 if(mode==='color')colorRoom(dt);
 if(mode==='drive')drive(dt);
 if(mode==='lab')lab(dt);
 if(mode==='break')broken(dt);
 if(flash>0){box(0,0,W,H,'rgba(255,215,146,'+flash*.23+')');flash=max(0,flash-dt*1.7)}
}
function stillFrame(){return clip&&clip.readyState>=2?clip:projects[media[mode]].image}
function cover(img,x=0,y=0,w=W,h=H,zoom=1){
 const iw=img.videoWidth||img.naturalWidth||img.width,ih=img.videoHeight||img.naturalHeight||img.height;
 if(!iw||!ih)return;let k=max(w/iw,h/ih)*zoom;
 g.drawImage(img,(iw-w/k)/2,(ih-h/k)/2,w/k,h/k,x,y,w,h)
}
function edges(c='#08091b'){
 let v=g.createLinearGradient(0,0,0,H);v.addColorStop(0,c+'cb');v.addColorStop(.38,c+'08');v.addColorStop(.73,c+'09');v.addColorStop(1,c+'d5');box(0,0,W,H,v);
 if(W>H){v=g.createLinearGradient(0,0,W*.54,0);v.addColorStop(0,c+'dc');v.addColorStop(1,c+'00');box(0,0,W*.54,H,v)}
}
function lights(){let d=min(H*.17,W*.26);return [{x:W*.5-d,y:H*.57},{x:W*.5+d,y:H*.57}]}
function inside(p,a,r){return hypot(p.x-a.x,p.y-a.y)<r}
function orb(x,y,c,win,r=13){
 let a=sin(t*3)*2;
 glow(x,y,r*3.4,r*3.4,c,.45);disc(x,y,r,r,'#100e23ae');
 for(let i=0;i<80;i++){let p=i/80*TAU;box(x+cos(p)*(r+a),y+sin(p)*(r+a),2,2,c)}
 if(win){disc(x,y,7,7,c);glow(x,y,28,28,c,.85)}
 else{poly(c,x-4,y,x,y-6,x+4,y,x,y+6)}
}
function forest(dt){
 let img=stillFrame(),a=min(H*.72,W*.99),x=W/2-a/2;
 grad(0,0,W,H,'#0e2429','#15504c','#041921');
 g.save();g.filter='blur(8px) brightness(50%)';cover(projects[0].image,-25,-25,W+50,H+50);g.restore();
 seed=35;
 for(let i=0;i<42;i++){
 let xx=ri(-22,W+20),w=ri(3,18);
 if(abs(xx-W*.5)<a*.54)continue;let c=i<24?'#0c282dd9':'#071e22';
 box(xx,0,w,H,c);for(let j=0;j<12;j++){let y=r(H);ln(xx,y,xx+ri(-44,44),y-ri(5,44),c,3)}
 }
 g.save();g.beginPath();g.moveTo(x,H);g.lineTo(x,H*.31);g.bezierCurveTo(x,-H*.06,x+a,-H*.06,x+a,H*.31);g.lineTo(x+a,H);g.closePath();g.clip();cover(img,x,0,a,H,1.02);
 for(let i=0;i<2;i++){let v=g.createLinearGradient(x+a*i,0,x+a*i+(i?-1:1)*a*.18,0);v.addColorStop(0,'#082125cf');v.addColorStop(1,'#0d232400');box(x,0,a,H,v)}
 g.restore();edges('#061719');
 for(let i=0;i<80;i++){let x=r(W)+sin(t+i)*7,y=r(H)+cos(.5*t+i)*12;box(x,y,1,1,'#f8ff95');if(i%3===0)glow(x,y,6,6,'#e1ff76',abs(sin(t+i))*.6)}
 const [l,h]=lights();
 if(recording&&down&&local-origin<4)trail.push({x:hero.x,y:hero.y,tm:local-origin});
 let ghost=null;
 if(!recording&&trail.length&&local>=replayAt){
 let duration=max(.88,trail.at(-1).tm+.36),tt=(local-replayAt)%(duration+.6);
 if(tt<=duration)ghost=trail.find(a=>a.tm>=tt)||trail.at(-1);
 }
 let A=ghost&&inside(ghost,l,22),B=(down||local<landing.until)&&inside(hero,h,22);
 for(let [i,p] of [l,h].entries()){
 box(p.x-1,p.y,2,22,'#744230');orb(p.x,p.y,i?aqua:'#ffb143',done||(i?B:A||recording&&inside(hero,l,22)));
 txt(String(i+1),p.x-2,p.y-27,1,cream)
 }
 if(ghost)pix(ghost.x-1,ghost.y-2,['1','11','121','1221','12221','122221','1221111','12121','11.121','...111'],{1:'#ffdc95',2:'#884e57'},2);
 if(A&&B&&!done)finish('echo','گذشته‌ات به کمکت اومد. فانوس رو برداشتی!','Your past helped you. Lantern recovered!');
 if(done){let y=H*.57;for(let i=0;i<15;i++)ln(l.x,y+sin(i*4+t*4)*2,h.x,y+cos(i+t)*3,'#ffec8626');glow(W/2,y,53,24,'#feec77',.6)}
}
function steer(dt){hero.x=lerp(hero.x,hero.goalX,min(1,dt*6));hero.y=lerp(hero.y,hero.goalY,min(1,dt*6))}
function storm(dt){
 cover(stillFrame(),-9-mouse.x*6,-9-mouse.y*6,W+18,H+18);edges();
 for(let i=0;i<130;i++){let x=(i*129.5+t*42)%W,y=(i*124.6+t*240)%H;ln(x,y,x+1,y+6,'#dbe9ff60')}
 steer(dt);
 const x=hero.x*W,y=hero.y*H,bx=[.75,.28,.66][activeOrb%3]*W,by=[.46,.66,.68][activeOrb%3]*H;
 if(!done){
 orb(bx,by,'#ffc056',false,20);
 txt((activeOrb+1)+'/3',bx-9,by-34,1,cream);
 if(hypot(x-bx,y-by)<24){
  activeOrb++;flash=1;if(activeOrb===3)finish('storm','شهر به اتاق اضافه شد','The city is on your desk')
 }
 }
 for(let i=0;i<3;i++){disc(x-17-i*7,y+sin(i+t*13)*2,4-i,1,'#faa260')}
 disc(x,y,18,8,'#2d1f3a');disc(x,y-1,16,6,'#dc6832');disc(x-1,y-3,13,3,'#ffc25c');
 box(x-8,y+7,15,4,ink);for(let i=0;i<3;i++)box(x-6+i*4,y+7,2,2,aqua);
 poly('#e14a27',x-11,y-3,x-22,y-9,x-20,y+3,x-10,y+3);
 for(let i=-1;i<2;i++)box(x+i*7,y-6,1,12,'#60374b');
 glow(x-22,y,11,6,'#ff7b32',.8)
}
const monoLayer=layer();
function colorRoom(dt){
 steer(dt);let img=stillFrame();
 if(monoLayer.width!==W||monoLayer.height!==H){monoLayer.width=W;monoLayer.height=H}
 const active=g;g=monoLayer.getContext('2d');g.filter='grayscale(100%) brightness(65%)';cover(img);g=active;g.drawImage(monoLayer,0,0);
 progress=clamp(progress+(down?dt*.58:-dt*.3),0,1);if(progress>=1&&!done)finish('color','رنگ رو به اتاق بردی','Colour restored');
 let x=W*hero.x,y=H*hero.y,a=done?hypot(W,H):41+progress*hypot(W,H);
 g.save();g.beginPath();g.arc(x,y,a,0,TAU);g.clip();cover(img);g.restore();
 if(!done){g.strokeStyle='#ffae73';g.lineWidth=1;g.stroke();glow(x,y,59,59,'#ff8b38',.23);txt('HOLD',x-11,y+49,1,cream)}
 edges()
}
function setupRoad(){
 roadScene=layer(W,H);let old=g;g=roadScene.getContext('2d');seed=75;
 grad(0,0,W,H*.52,'#542449','#ce5141','#ffa051','#ffd67f');disc(W*.68,H*.32,41,41,'#ffe9a0');glow(W*.68,H*.32,98,98,'#ff9614',.5);
 for(let i=0;i<25;i++)box(r(W),r(H*.41),r(100),ri(1,3),'#ffb0685c');
 for(let i=0;i<3;i++){
 let x=-115;while(x<W){let w=ri(36,108),h=ri(15,100)*(abs((x+w/2)/W-.5)*1.6+.28),y=H*.49-h+i*9;
 poly(['#dd6647','#a44340','#692739'][i],x,H*.5,x+w*.17,y+5,x+w*.21,y,x+w*.64,y-3,x+w*.72,y+12,x+w*.85,y+14,x+w,H*.5);
 poly('#ff995629',x+w*.21,y,x+w*.5,y,x+w*.32,H*.5,x,H*.5);x+=w*.85}
 }g=old
}
function roadWidth(){return min(W*.47,H*.76)}
function drive(dt){
 if(roadScene.width!==W||roadScene.height!==H)setupRoad();
 if(held.ArrowLeft||held.a)car.to-=dt*1.85;if(held.ArrowRight||held.d)car.to+=dt*1.85;
 car.to=clamp(car.to,-1.05,1.05);
 car.x=lerp(car.x,car.to,min(1,dt*6));car.dist+=dt*(done?.1:.34);
 const base=H*.475,rw=roadWidth(),cy=H*.758,scale=min(H/360,W/430),cx=W/2+car.x*rw*.76;
 function point(p){return [W/2+sin(car.dist*2+p*2)*rw*.37*(1-p)*(1-p),base+H*.385*p,rw*(p+.05)]}
 g.drawImage(roadScene,0,0);
 grad(0,base,W,H-base,'#fc9851','#ce5538','#623042');
 for(let y=round(base);y<H;y++){
 let p=(y-base)/(.385*H),[x,yy,w]=point(p),v=floor((1/(p+.03)-car.dist*-2)*5)%2;
 box(x-w,y,w*2,1,v?'#a84437':'#a14436');
 for(let s of [-1,1]){
 box(x+s*w,y,1+w*.035,1,v?'#ffcd72':'#56283c');if(v)box(x+s*w*.42,y,max(1,w*.012),1,'#ffad5980')
 }
 }
 for(let i=0;i<22;i++){
 let p=((car.dist*1.2+i/22)%1.3)**2,[x,y,w]=point(p),s=i%2?1:-1;
 if(i%3){box(x+s*w*1.16,y-35*p,4*p+1,36*p,'#572239');box(x+s*w*1.16,y-30*p,5*p,8*p,'#ffc168')}
 else poly('#6f2e39',x+s*w*1.57,y,x+s*w*1.77,y-p*23,x+s*w*1.89,y-p*21,x+s*w*2.08,y)
 }
 let p=(car.dist%1)**1.75,[x,y,w]=point(p),lane=[.62,-.62,.08,.56,-.52][car.gate%5],X=x+w*lane;
 if(!done){
 for(let s of [-1,1]){box(X+s*w*.28-2,y-87*p,6*p,87*p,ink);box(X+s*w*.28,y-87*p,3*p,80*p,aqua)}
 box(X-w*.28,y-88*p,w*.56,5*p,aqua);orb(X,y-42*p,aqua,false,3+13*p);
 if(p>.70&&!car.passed){
 car.passed=true;
 if(abs(car.x-lane)<.34){car.score++;flash=1;if(car.score===3)finish('drive','سه هسته گرفتی. ماشین روی میزته.','Three cores found. The car is yours.')}
 }
 if(p<.08&&car.passed){car.gate++;car.passed=false}
 }
 g.save();g.translate(cx,cy+sin(t*37)*.7);g.scale(scale,scale);
 seed=324;for(let i=0;i<55;i++){let p=(t*1.4+r())%1;box((i%2?1:-1)*(26+r(44)*p),p*(10+r(37)),2+r(4)*p,1+r(4)*p,'#ffac645c')}
 disc(0,2,52,7,'#36172a');
 for(let s of [-1,1]){box(s*28-9,-23,18,27,ink);for(let j=0;j<5;j++)box(s*28-9,-22+j*5,18,2,'#352136')}
 poly(ink,-38,-14,-35,-33,-27,-51,27,-51,35,-33,38,-14);box(-27,-49,54,23,'#f88b43');box(-25,-46,50,16,'#282337');box(-1,-46,3,16,'#f69043');
 box(-33,-29,66,19,'#b7352d');box(-34,-30,68,4,'#ff9b3d');box(-37,-13,74,7,ink);box(-34,-12,68,2,'#664051');
 for(let s of [-1,1]){box(s*26-6,-23,12,6,'#ff3d1c');box(s*26-5,-22,10,2,'#ffd168');glow(s*26,-20,15,11,'#ff2811',.55)}
 disc(-8,-23,15,15,ink);disc(-8,-23,10,10,'#473042');disc(-8,-23,7,7,ink);disc(-8,-23,3,3,'#e55838');
 box(-29,-54,58,4,ink);box(-17,-59,28,5,'#693244');ln(23,-51,28,-76,ink);poly('#db3225',28,-76,44,-73,28,-67);
 g.restore();edges('#210f21');
 for(let j=0;j<3;j++){let x=W*.5-22+j*22;disc(x,H*(W<H?.365:.25),7,7,ink);disc(x,H*(W<H?.365:.25),5,5,j<car.score?aqua:'#603441')}
}

﻿let labState,blocks,screenParts,isoScale,ox,oy,spin,cs,sn,labClock,starter;
const passes=['FINAL','LIGHT','ALBEDO','CLAY','WIRE','PLAN'];
function startLab(){
 labState={pass:0,turn:.64,split:.55,show:false,drag:null,night:true,rain:false,rotate:true,mono:false};
 blocks=[];seed=659;
 function block(x,y,z,w,h,d,c,lit=false){blocks.push([x,y,z,w,h,d,c,lit])}
 for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
 const R=hypot(i,j);if(R>5.85+r(.36))continue;
 let height=ri(1,3)+floor((6-R)*.75),stream=(i===1||i===2)&&j>=1,road=i<1&&i>-2&&j>0;
 block(i,-.49-height*.5,j,.99,height,1,['#584150','#784855','#653747','#875046'][ri(0,3)]);
 block(i,stream?-.42:-.25,j,1,.48,1,stream?'#28aec6':road?'#f2bd6d':['#598547','#a7b94f','#78a24a'][ri(0,2)]);
 if(!stream&&!road&&j>0&&r()<.4){block(i,.14,j,.08,.28,.08,'#355438');block(i,.34,j,.23,.22,.21,r()<.5?'#ff8b38':'#fff79f',true)}
 if(R>4&&j<1&&r()<.28)block(i,.24,j,.7,.51,.7,'#9b8a83')
 }
 for(let [x,z,h] of [[-4,-2,4.2],[3,-3,4.5],[4,-1,3.8],[-4,1,3],[-3,3,2.1],[-1,-4,4],[1,-4,3.4],[4,2,2.3]]){
 block(x,.65,z,.35,1.3,.35,'#793e35');
 for(let i=0;i<5;i++){
 let w=1.86-i*.31;block(x,.98+h*i*.19,z,w,h*.23,w,['#19444b','#1b6054','#27815a','#79ac49','#b3c151'][i])
 }}
 block(-.45,1.19,-.45,3.8,2.44,3.1,'#da8851');
 for(let j=0;j<4;j++)for(let i=0;i<2;i++)block(-2.31+i*3.71,.36+.59*j,-.4,.15,.13,3.25,'#73403e');
 for(let x of [-2.26,1.38])for(let z of [-1.96,1.05])block(x,1.2,z,.24,2.4,.24,'#623841');
 block(-.58,.85,1.14,.91,1.7,.15,'#65373a');block(-.35,.8,1.25,.12,.12,.12,'#ffc251',true);
 for(let x of [-1.65,.53]){
 block(x,1.31,1.14,.88,1.04,.16,'#603445');block(x,1.32,1.24,.7,.84,.05,'#ffc753',true);
 block(x,1.3,1.28,.074,.9,.03,'#a64930');block(x,1.3,1.28,.74,.07,.03,'#a64930')
 }
 for(let x of [-2.39,1.5])for(let z of [-1.15,.42]){
 block(x,1.35,z,.12,.95,.9,'#774335');block(x+.07*Math.sign(x),1.34,z,.08,.78,.74,'#ffb438',true)
 }
 for(let i=0;i<7;i++){
 let w=4.8-.65*i;block(-.45,2.53+i*.32,-.44,w,.34,4,['#912835','#a93236','#c54937','#da6034'][i%4]);
 block(-.45,2.53+i*.32,1.59,w,.34,.14,'#713140')
 }
 block(.68,4.1,-1.34,.66,1.59,.66,'#6e3d48');block(.68,4.96,-1.34,.9,.21,.9,'#bc5951');
 for(let i=0;i<6;i++)block(.3+i*.46,.2,3,.42,.18,1.29,'#c67a38');
 for(let s of [-1,1]){for(let x of [.3,2.59])block(x,.54,3+s*.57,.17,1.12,.17,'#773d2d');block(1.47,.84,3+s*.57,2.42,.13,.14,'#de8643')}
 for(let x of [1,2])block(x,-2.62,5.62,.99,4.94,.34,'#49cfee');
}
function labUI(){
 const a=labState;
 header('05 / REALTIME   +   '+passes[a.pass],'Pocket World',a.show?'مرز دو نما رو بکش. برای چرخوندن، جای دیگه رو بگیر.':'برای چرخوندن جزیره بکش. با Ctrl+Z لایه‌ها رو بردار و با Ctrl+Y برگردون.',a.show?'Drag the split. Drag anywhere else to orbit.':'Drag to orbit. Ctrl+Z peels back a layer. Ctrl+Y brings it back.');
 buttons([a.night?'روز':'شب',a.night?'Day':'Night',()=>{a.night=!a.night;a.pass=0;labUI()}],[a.rain?'صاف':'بارش',a.rain?'Clear':'Rain',()=>{a.rain=!a.rain;a.pass=0;labUI()}],
 [a.mono?'رنگ کامل':'۸ رنگ',a.mono?'Full RGB':'8 colours',()=>{a.mono=!a.mono;labUI()},a.mono?'on':''],
 ['دو نما','Split',()=>{a.show=!a.show;labUI()},a.show?'on':''],
 ['↶','↶',()=>changePass(1)],['↷','↷',()=>changePass(-1)],['بازپخش سفر','My run',()=>{unlock('lab');playback()},'key'])
}
function changePass(n){labState.pass=clamp(labState.pass+n,0,5);labUI();tell(['خروجی نهایی','نور و سایه','رنگ پایه','ماکت گِلی','شبکهٔ هندسی','پلان از بالا'][labState.pass],passes[labState.pass],950)}
function labPointer(type,p){
 let a=labState;
 if(type==='down'){a.drag=abs(p.nx-a.split)*W<19&&a.show?'cut':'rotate';a.px=p.nx;a.rotate=false;unlock('lab')}
 if(type==='move'&&a.drag){if(a.drag==='cut')a.split=clamp(p.nx,.1,.9);else a.turn+=(p.nx-a.px)*5;a.px=p.nx}
 if(type==='up')a.drag=null
}
function project(x,y,z){return [ox+isoScale*(x*cs-z*sn),oy+isoScale*((x*sn+z*cs)*.46-y*.89),x*sn+z*cs+y*.46/.89]}
const palette8=['#100f29','#30335a','#1a776d','#79ac62','#b34936','#ed8048','#ffc966','#fff2c2'];
function mixColor(c,amt,night,lit){
 let v=parseInt(c.substring(1),16),l=night&&!lit;
 let R=clamp((v>>16)*amt*(l?.48:1)+(l?2:0),0,255),G=clamp((v>>8&255)*amt*(l?.62:1),0,255),B=clamp((v&255)*amt*(l?.93:1)+(l?21:0),0,255);
 return 'rgb('+round(R)+','+round(G)+','+round(B)+')'
}
function mesh(pass){
 let a=labState,night=a.night&&pass<2;
 const style=pass===4,flat=pass===5;
 let dark=style||flat;
 if(dark){
 box(0,0,W,H,'#122440');
 for(let x=0;x<W;x+=13)box(x,0,1,H,'#244261');for(let y=0;y<H;y+=13)box(0,y,W,1,'#244261')
 }else{
 let day=!a.night;
 grad(0,0,W,H,...(day?['#1b7ca7','#7dc6d3','#ffe8aa','#cc7c71']:['#0b0b26','#26245d','#6c4781','#c77977']));
 seed=750;for(let i=0;i<115;i++)box(r(W),r(H*.74),1,1,day?'#c5efff88':'#ffce98');
 let sun=ox+isoScale*4.52;disc(sun,H*.26,isoScale*1.1,isoScale*1.1,day?'#ffe6a1':'#ffd598');glow(sun,H*.26,50,50,'#ff9b37',.27);
 for(let i=0;i<2;i++){
 for(let x=0;x<W;x+=2){let y=H*(.56+.12*i)+sin(x*.026+i*7)*22+9*cos(x*.06)+r(4);box(x,y,2,H,day?['#5494a3','#226882'][i]:['#403365','#252351'][i])}
 }
 for(let i=0;i<38;i++){let x=(r(W)+t*(1+i%4))%W,y=r(H*.5)+H*.44;disc(x,y,ri(13,78),ri(3,13),day?'#ffedcd21':'#f590ae17')}
 glow(ox,oy+isoScale*3,181,64,'#ac3774',.24);
 disc(ox,oy+isoScale*6.6,4*isoScale,.44*isoScale,'#09092766')
 }
 if(flat){
 let s=isoScale*.91;
 for(let [x,y,z,w,h,d,c] of [...blocks].sort((a,b)=>a[1]-b[1])){
 let px=ox+(x-w*.5)*s,py=oy+(z-d*.5)*s;
 box(px,py,w*s,d*s,'#1c3556');g.strokeStyle='#99e7ed';g.lineWidth=.55;g.strokeRect(px,py,w*s,d*s)
 }
 return
 }
 const faces=[];
 function add(x,y,z,w,h,d,c,lit){
  let x0=x-w/2,x1=x+w/2,y0=y-h/2,y1=y+h/2,z0=z-d/2,z1=z+d/2,xx=sn>0?x1:x0,zz=cs>0?z1:z0;
  let col=pass===3?'#e4b692':c;
  function quad(X,Y,Z,b,...pts){
    let light=pass===2?.99:b;
    faces.push({depth:X*sn+Z*cs+Y*.505,pts,color:mixColor(col,light,night,lit)})
  }
  quad(x,y1,z,1.12,project(x0,y1,z0),project(x1,y1,z0),project(x1,y1,z1),project(x0,y1,z1));
  quad(xx,y,z,.61,project(xx,y1,z0),project(xx,y1,z1),project(xx,y0,z1),project(xx,y0,z0));
  quad(x,y,zz,.89,project(x0,y1,zz),project(x1,y1,zz),project(x1,y0,zz),project(x0,y0,zz))
 }
 for(let block of blocks)add(...block);
 rasterMesh(faces,style);
 if(pass===0){
 if(cs>0)for(let i=0;i<18;i++){
 let [x,y]=project(1+(i%7)*.29-.39,-.35-((t*3+i*1.841)%4.65),5.87);
 box(x,y,1,5,'#b7ffffbd')}
 let [x,y]=project(.68,5.1,-1.34);
 for(let i=0;i<10;i++){let f=(i*.39+t*.8)%3;disc(x+f*f*3,y-f*12,2+f*2,2+f*2,'#efe7dc34')}
 if(night)for(let [x,y,z] of [[-1.6,1.2,1.3],[.53,1.2,1.3],[1.68,1.3,.42]]){let p=project(x,y,z);if(zbuffer[round(p[1])*W+round(p[0])]<p[2]+.35)glow(p[0],p[1],isoScale*1.3,isoScale*1.3,'#ff8b20',.4)}
 if(a.rain){for(let i=0;i<260;i++){let x=(i*138.1+t*62)%W,y=(i*46.72+t*155)%H;ln(x,y,x+2,y+7,'#b7eaff8e')}}
 else for(let i=0;i<34;i++){let x=ox+sin(t*.38+i*52.4)*isoScale*6,y=oy+cos(i*112+t*.64)*isoScale*3;box(x,y,1,1,cream);glow(x,y,5,5,'#ffb426',.52)}
 }
}
function lab(dt){
 let a=labState;if(a.rotate&&!still)a.turn+=dt*.15;
 spin=a.turn;cs=cos(spin);sn=sin(spin);let narrow=W/H<1.38;
 isoScale=min(H*(narrow?.042:.052),W*.061);ox=narrow?W*.53:W*.63;oy=H*(narrow?.555:.49);
 mesh(a.pass);
 if(a.show){
 g.save();g.beginPath();g.rect(0,0,W*a.split,H);g.clip();mesh(a.pass===4?0:4);g.restore()
 }
 edges();
 if(a.mono){
 let data=g.getImageData(0,0,W,H),f=data.data;
 let pal=palette8.map(c=>parseInt(c.slice(1),16));for(let i=0;i<f.length;i+=4){let l=(f[i]*.32+f[i+1]*.55+f[i+2]*.13),c=pal[min(7,floor(l/32))];f[i]=c>>16;f[i+1]=c>>8&255;f[i+2]=c&255}
 g.putImageData(data,0,0)
 }
 if(a.show){let x=W*a.split;box(x,H*(W<H?.31:.16),1,H*(W<H?.49:.64),cream);disc(x,H*.57,10,10,cream);txt('II',x-5,H*.57-3,1,ink)}
}

let zbuffer,meshLayer=layer(),surface;
function rasterMesh(faces,wire){
 const context=meshLayer.getContext('2d');
 if(meshLayer.width!==W||meshLayer.height!==H||!surface){
  meshLayer.width=W;meshLayer.height=H;zbuffer=new Float32Array(W*H);surface=context.createImageData(W,H)
 }
 zbuffer.fill(-Infinity);let pixels=new Uint32Array(surface.data.buffer);pixels.fill(0);
 for(let {pts:[a,b,c,d],color} of faces){
  let dx=b[0]-a[0],dy=b[1]-a[1],ex=d[0]-a[0],ey=d[1]-a[1],det=dx*ey-ex*dy;
  if(abs(det)<.01)continue;
  let dz=b[2]-a[2],ez=d[2]-a[2],uStep=ey/det,vStep=-dy/det;
  let xa=max(0,floor(min(a[0],b[0],c[0],d[0]))),xb=min(W,max(a[0],b[0],c[0],d[0]));
  let ya=max(0,floor(min(a[1],b[1],c[1],d[1]))),yb=min(H,max(a[1],b[1],c[1],d[1]));
  let [R,G,B]=color.match(/\d+/g).map(Number),tone=0xff000000|B<<16|G<<8|R,edgeU=.75*hypot(ex,ey)/abs(det),edgeV=.75*hypot(dx,dy)/abs(det);
  for(let j=ya;j<yb;j++){
   let u=((xa+.5-a[0])*ey-(j+.5-a[1])*ex)/det,v=((j+.5-a[1])*dx-(xa+.5-a[0])*dy)/det;
   for(let i=xa;i<xb;i++,u+=uStep,v+=vStep){
    if(u<-.00001||v<-.00001||u>1.00001||v>1.00001)continue;
    let z=a[2]+u*dz+v*ez,k=j*W+i;if(z<zbuffer[k]-.00001)continue;
    zbuffer[k]=z;pixels[k]=wire?(min(u,1-u)<edgeU||min(v,1-v)<edgeV?0xffead282:0xff392211):tone
   }
  }
 }
 context.putImageData(surface,0,0);g.drawImage(meshLayer,0,0)
}

const reels=new Map(),captions={forest:'AFTER THE RAIN',storm:'CITY ABOVE THE STORM',drive:'DUSTBOUND',color:'THE LAST COLOR',lab:'POCKET WORLD'};
let grabAt=0,shot=0,roll=[],stopPlay=false;
function captureMoment(){
 if(!(mode in captions)||local<.15||t<grabAt)return;
 grabAt=t+.15;
 let images=reels.get(mode)||[];
 let a=images.length<21?layer(256,166):images.shift(),c=a.getContext('2d');c.imageSmoothingEnabled=false;
 const sz=min(W/256,H/166),w=256*sz,h=166*sz;
 let focus=mode==='lab'?ox/W:mode==='drive'?.5+car.x*roadWidth()*.48/W:mode==='storm'?hero.x:.5;
 c.drawImage(board,clamp(focus*W-w/2,0,W-w),clamp((mode==='drive'?.59:.51)*H-h/2,0,H-h),w,h,0,0,256,166);
 images.push(a);reels.set(mode,images)
}
function playback(){
 if(!reels.size){go('forest');return}
 go('play')
}
function replayUI(){
 cap.hidden=true;
 buttons([stopPlay?'پخش':'مکث',stopPlay?'Play':'Hold',()=>{stopPlay=!stopPlay;replayUI()}],
 ['ذخیرهٔ سفر','Save print',saveTrip],
 ['خط خودت رو بکش','Draw your reel',()=>go('reel'),'key'])
}
function replay(dt){
 const mid=W/2,cy=H/2;
 if(!stopPlay)shot=(shot+dt*7)%roll.length;
 const pick=roll[floor(shot)],shotX=pick.pic;
 let a=1+1.14*min(1,local*.9)**2;
 if(W/H<1.38)a=min(a,W/205);
 if(still)a=min(1.9,W/205);
 g.save();g.translate(round(mid),round(cy));g.scale(a,a);g.translate(-320,-151);
 paintRoom(t);
 g.drawImage(shotX,231,86,178,117);
 grad(231,172,178,31,'#15122700','#151227ce');
 txt(pick.name,237,189,1,cream);txt('PLAY',241,92,1,cream);poly(coral,235,92,235,99,239,95);
 for(let i=0;i<58;i++)box(231,87+i*2,178,1,'#0e122124');
 box(232,201,175,2,ink);box(232,201,175*shot/roll.length,2,coral);
 g.restore()
}
function saveTrip(){
 const allShots=[...reels.entries()],w=1120,h=335+allShots.length*330,page=layer(w,h),c=page.getContext('2d');
 c.fillStyle='#151226';c.fillRect(0,0,w,h);c.fillStyle='#ff8354';c.font='bold 34px monospace';c.fillText('SOBHAN.exe    /    PLAYBACK',60,87);
 c.fillStyle='#fff0c8';c.font='bold 82px Arial';c.fillText('My run.',56,187);
 c.font='bold 25px monospace';c.fillText(String(allShots.length).padStart(2,'0')+' SCENES',920,184);
 c.imageSmoothingEnabled=false;
 allShots.forEach(([key,imgs],i)=>{
  let y=249+i*330;
  c.fillStyle='#ff8055';c.fillRect(60,y,1000,3);
  c.fillStyle='#ffebc4';c.font='bold 25px monospace';c.fillText('0'+(i+1)+'    '+captions[key],60,y+44);
  for(let j=0;j<3;j++)c.drawImage(imgs[round((imgs.length-1)*j/2)],60+j*338,y+67,324,210)
 });
 c.fillStyle='#ff8055';c.fillText('END OF ROLL   +   VISITOR CUT',60,h-46);
 const link=document.createElement('a');link.download='Sobhan-visitor-cut.png';link.href=page.toDataURL();link.click();
}
function launchPlayback(){
 stopPlay=false;shot=0;roll=[];
 for(let [key,images] of reels)for(let pic of images)roll.push({name:captions[key],pic});
 if(!roll.length)roll.push({name:'SOBHAN.EXE',pic:projects[0].image})
}

let mode='desk',en=false,petUntil=-1,mouse={x:0,y:0},target={x:0,y:0},camera=0,memory=[],t=0,local=0,tipTime,stageID=0,warp=false;
const os=q('#os'),cap=q('#caption'),bar=q('#toolsBar'),controls=q('#home'),toast=q('#tipbox'),home=()=>go('desk'),label=(fa,eng)=>en?eng:fa,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
try{memory=JSON.parse(localStorage.getItem('sobhan:desk:1')||'[]');if(!Array.isArray(memory))memory=[]}catch{}
window.unlock=id=>{if(memory.includes(id))return;memory.push(id);try{const old=JSON.parse(localStorage.getItem('sobhan:desk:1')||'[]');if(Array.isArray(old))memory=[...new Set([...old,...memory])];localStorage.setItem('sobhan:desk:1',JSON.stringify(memory))}catch{}refresh()};
window.addEventListener('storage',e=>{if(e.key==='sobhan:desk:1'&&e.newValue)try{const v=JSON.parse(e.newValue);if(Array.isArray(v)){memory=v;refresh()}}catch{}});
function tell(fa,eg,duration=3200){clearTimeout(tipTime);toast.textContent=label(fa,eg);toast.dir=en?'ltr':'rtl';toast.hidden=false;tipTime=setTimeout(()=>toast.hidden=true,duration)}
const dots=[
 ['121111111111','122122122122','111111111111','100000000001','100000100001','100000110001','100000100001','100000000001','111111111111','122122122122','111111111111'],
 ['.....11.....','...111111...','.1112222111.','112222222211','131122221141','133311114441','133331444441','133331444441','133331444441','.1133144411.','...111111...','.....11.....'],
 ['...1111....1','..11..11..11','..1....1111.','.11.22...11.','.1.2..2..1..','11.2.2..11..','1..22...1...','1.......1...','11.....11...','.1111111....'],
 ['111111111...','122222221...','111111111...','1..111111111','1..122222221','111111111111','...1.......1','...1..22...1','...1...22..1','...111111111'],
 ['.....11.....','....1221....','...112211...','...122221...','..12211221..','..12211221..','.1222112221.','.1222222221.','122221122221','111111111111']
];
function dock(){
 q('#dock').replaceChildren();
 const list=[[reels.size?'بازپخش':'سفر',reels.size?'Replay':'Journey',playback],['کارگاه','Lab',()=>go('lab')],['نوار من','My reel',()=>archive(false)],['دو پنجره','Twin',twin],['نزن!','Do not!',()=>go('break')]];
 list.forEach(([fa,eg,f],i)=>{
  let b=document.createElement('button'),a=layer(12,12);g=a.getContext('2d');pix(0,0,dots[i],{1:['#ffce87','#8df5f3','#ffad75','#c6a9ff','#ff856e'][i],2:['#261934','#367592','#fff4c2','#7952ac','#e34336'][i],3:'#39a0ae',4:'#185686'});g=screenCtx;b.append(a,label(fa,eg));b.onclick=f;q('#dock').append(b)
 });
}
function language(){
 all('[data-p]').forEach(n=>n.textContent=en?n.dataset.e:n.dataset.p);q('#language').textContent=label('EN','فا');dock();if(mode!=='desk')describe()
}
q('#language').onclick=()=>{en=!en;language()};
q('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{tell('تمام‌صفحه در این مرورگر در دسترس نیست','Fullscreen is unavailable here')}};
q('#start').onclick=()=>go('forest');q('#logo').onclick=q('#escape').onclick=home;
q('#fast').onclick=()=>archive(true);
function archive(fast){
 window.reelActive=true;os.hidden=true;q('main').hidden=false;q('#reelBack').hidden=false;document.body.classList.add('reel');window.reel.sync(en);if(fast)window.reel.showList();
}
q('#leave').onclick=()=>{en=document.documentElement.lang==='en';window.reelActive=false;os.hidden=false;q('main').hidden=true;q('#reelBack').hidden=true;document.body.classList.remove('reel');window.scrollTo(0,0);setMode('desk');language()};
function go(next){
 if(warp||window.reelActive)return;if(next==='reel'){setMode('desk');archive(false);return}
 if(still||next==='break'){setMode(next);return}
 warp=true;
 if(next==='desk'||next==='play'||mode==='break'){
  q('#shade').classList.add('warp');
  setTimeout(()=>setMode(next),245);setTimeout(()=>{warp=false;q('#shade').classList.remove('warp')},530);
  return
 }
 let prev=mode,stillLife=layer(W,H);
 stillLife.getContext('2d').drawImage(board,0,0);
 stillLife.id='portal';os.appendChild(stillLife);
 const p=prev==='desk'?[.5-camera/W,.5-35/H]:prev==='storm'?[hero.x,hero.y]:[.5,.57];
 stillLife.style.transformOrigin=p[0]*100+'% '+p[1]*100+'%';
 setMode(next);
 let fx=stillLife.animate([{transform:'scale(1)',opacity:1},{transform:'scale(1.15)',opacity:1,offset:.34},{transform:'scale(3.6)',opacity:0,filter:'brightness(2)'}],{duration:760,easing:'cubic-bezier(.44,.07,.17,1)',fill:'forwards'});
 fx.onfinish=()=>{stillLife.remove();warp=false};
 setTimeout(()=>{if(stillLife.isConnected){stillLife.remove();warp=false}},950)
}
function setMode(m){
 const old=mode;mode=m;local=0;stageID++;camera=0;q('#start').style.left='50%';toast.hidden=true;controls.hidden=m!=='desk';q('#escape').hidden=m==='desk';bar.hidden=cap.hidden=m==='desk';os.classList.toggle('broken',m==='break');board.style.cursor='default';resetGame(old);dock();os.dataset.mode=m;
 if(m!=='desk')describe();else if(old!=='desk'&&memory.length)tell('ردّ سفرت توی اتاق مونده. به گلدون و بالای مانیتور نگاه کن.','Your trip left traces. Check the plant and the monitor.',4000);
}
function header(no,h,fa,eg){
 cap.innerHTML='<small>'+no+'</small><h2>'+h+'</h2><p dir="'+(en?'ltr':'rtl')+'">'+label(fa,eg)+'</p>'
}
function buttons(...items){bar.replaceChildren();for(let [f,e,cb,cls] of items){let b=document.createElement('button');b.textContent=label(f,e);b.className=cls||'';b.onclick=cb;bar.append(b)}bar.hidden=!items.length}
let W,H,k;
function fit(){
 let a=innerWidth/innerHeight;H=round(clamp(max(360,250/a),320,610));W=round(H*a);if(W>1040){H=round(1040/a);W=1040}
 board.width=W;board.height=H;k=innerHeight/H;screenCtx.imageSmoothingEnabled=false;
 camera=0;const s=q('#start');s.style.left='50%';s.style.top=(innerHeight*.5-2*k)+'px';s.style.fontSize=clamp(k*7.7,13,28)+'px';
}
function pt(e){let x=e.clientX/innerWidth,y=e.clientY/innerHeight;return {x:x*W,y:y*H,X:(x-.5)*W+320+camera,Y:(y-.5)*H+180,nx:x,ny:y}}
function lookup(p){
 let x=p.X,y=p.Y;
 if(x>=207&&x<432&&y>=65&&y<238)return 'start';
 if(x>483&&x<585&&y>224&&y<294)return 'cat';
 if(x>86&&x<131&&y>140&&y<243)return 'tree';
 if(x>59&&x<151&&y>280&&y<335)return 'floppy';
 if(x>411&&x<548&&y>49&&y<119)return 'prints';
 if(x>448&&x<564&&y>=119&&y<180)return 'lamp';
 if(x>207&&x<433&&y>274&&y<318)return 'keys';
 if(x>120&&x<163&&y>239&&y<281)return 'tea';
 if(x<205&&y<214)return 'sky';
}
let down=null;
board.onpointerdown=e=>{
 if(warp||down)return;let p=pt(e);down={...p,id:e.pointerId,cam:camera};board.setPointerCapture(e.pointerId);if(mode!=='desk')gamePointer('down',p)
};
window.addEventListener('pointermove',e=>{
 if(window.reelActive||q('dialog').open)return;
 let p=pt(e);target.x=p.nx*2-1;target.y=p.ny*2-1;
 if(mode==='desk'){
 board.style.cursor=lookup(p)?'pointer':'default';
 if(down&&down.id===e.pointerId){camera=clamp(down.cam+down.x-p.x,-max(0,(625-W)/2),max(0,(625-W)/2));if(abs(camera)>15)q('#dots').style.display='none';q('#start').style.left=(innerWidth/2-camera*innerWidth/W)+'px'}
 }else if(e.target===board||down)gamePointer('move',p)
});
board.onpointerup=e=>{
 if(!down||down.id!==e.pointerId)return;let p=pt(e);if(mode==='desk'&&hypot(down.x-p.x,down.y-p.y)<8){
 let id=lookup(p);
 if(id==='start')go('forest');
 if(id==='sky')go('storm');
 if(id==='lamp')go('lab');
 if(id==='cat'){petUntil=t+2;unlock('purr');tell('میو!','Purr!',1100)}
 if(id==='tree')tell('این درخت با هر کشف رشد می‌کنه. تعداد کشف‌ها‌ '+memory.length,'Your tree grows with each discovery. Found '+memory.length);
 if(id==='floppy')archive(false);
 if(id==='prints')archive(true);
 if(id==='keys')go('drive');
 if(id==='tea'){unlock('tea');tell('هنوز داغه!','Still hot!')}
 }else if(mode!=='desk')gamePointer('up',p);
 down=null
};
board.onpointercancel=()=>{down=null;gamePointer('up',{x:0,y:0})};
window.addEventListener('keydown',e=>{
 if(q('dialog').open)return;
 if(window.reelActive){if(e.key==='Escape'&&!q('.drawing'))q('#leave').click();return}
 if(e.key==='Escape')home();else if(mode==='desk'&&e.key==='Enter'&&e.target===document.body)go('forest');else gameKey(e,true)
});
window.addEventListener('keyup',e=>{gameKey(e,false);if(mode==='forest'&&(e.key==='1'||e.key==='2')&&down){gamePointer('up',down);down=null}});
let last=0;
function frame(now){
 requestAnimationFrame(frame);if(window.reelActive||document.hidden||q('dialog').open){last=now;return}if(now-last<30)return;
 let dt=min(.055,(now-last)/1000);last=now;t+=dt;local+=dt;
 if(!still){mouse.x=lerp(mouse.x,target.x,.1);mouse.y=lerp(mouse.y,target.y,.1)}
 g=screenCtx;g.setTransform(1,0,0,1,0,0);box(0,0,W,H,'#0e0b1c');
 if(mode==='desk'){
 g.save();g.translate(round(W/2-320-camera),round(H/2-180));paintRoom(still?0:t);g.restore();drawTwin(dt)
 }else{paintGame(dt);captureMoment()}
}
window.onresize=fit;fit();language();skyline();refresh();
Promise.all(projects.map(p=>p.image.decode().catch(()=>{p.image=projects[0].image}))).then(refresh);requestAnimationFrame(frame);

function shatter(){
 bounces++;unlock('broken');
 outside=layer(W,H);g=outside.getContext('2d');g.translate(round(W/2-320-camera),round(H/2-180));paintRoom(t);g=screenCtx;
 pieces=[];let nx=max(6,round(W/60)),ny=7;
 for(let i=0;i<nx;i++)for(let j=0;j<ny;j++){
 let w=W/nx,h=H/ny,x=(i+.5)*w,y=(j+.5)*h;
 pieces.push({x,y,X:x,Y:y,w,h,vx:rand(-115,115),vy:rand(-185,-30),angle:0,omega:rand(-2,2),delay:hypot(x-W*.5,y-H*.5)*.001})
 }
 landing.fix=0;
 tell(['قطعه‌ها رو پرت کن. تعمیرکار تو راهه!','بازم تویی؟','تعمیرکار استعفا داد. خودت احیا رو بزن!'][min(2,bounces-1)],['Throw the pieces. Help is coming!','You again?','The mechanic quit. Hit Rebuild.'][min(2,bounces-1)],3300)
}
function broken(dt){
 grad(0,0,W,H,'#15102b','#441e3c','#f26941');
 let fix=landing.fix;
 if(!fix&&local>9&&bounces<3&&!grip)landing.fix=local;
 let f=fix?clamp((local-fix)/1.4,0,1):0;
 let cy=H*.28;
 let size=clamp(floor(W/130),2,7);
 txt('SYSTEM DOWN',W*.5-size*32.5,cy,size,'#ffb261');
 for(let p of pieces){
  if(local>p.delay&&!f&&p!==grip){p.vy+=dt*336;p.y+=p.vy*dt;p.x+=p.vx*dt;p.angle+=p.omega*dt;
   if(p.x<p.w*.4||p.x>W-.4*p.w){p.vx*=-.78;p.x=clamp(p.x,p.w*.4,W-.4*p.w)}
   if(p.y>H-p.h*.48){p.y=H-p.h*.48;p.vy*=-.47;p.vx*=.78;p.omega*=.65}
  }
 }
 if(!f)for(let i=0;i<pieces.length;i++)for(let j=i+1;j<pieces.length;j++){
  let a=pieces[i],b=pieces[j],dx=b.x-a.x,dy=b.y-a.y,d=hypot(dx,dy),diff=min(a.w,a.h)*.92-d;if(diff<0||!d)continue;
  dx/=d;dy/=d;if(a!==grip){a.x-=dx*diff*.53;a.y-=dy*diff*.53}if(b!==grip){b.x+=dx*diff*.53;b.y+=dy*diff*.53}
  let v=((a.vx-b.vx)*dx+(a.vy-b.vy)*dy)*.65;if(v>0){a.vx-=v*dx;b.vx+=v*dx;a.vy-=v*dy;b.vy+=v*dy}
 }
 for(let p of pieces){
 let u=f*f*(3-2*f);g.save();g.translate(lerp(p.x,p.X,u),lerp(p.y,p.Y,u));g.rotate(p.angle*(1-u));g.drawImage(outside,p.X-p.w/2,p.Y-p.h/2,p.w,p.h,-p.w/2,-p.h/2,p.w+.3,p.h+.3);g.restore()
 }
 let x=min(W*.53,(local-1)*W*.19)-23,y=H*.49+sin(t*12)*2;if(bounces>2&&local>3.7)x-=(local-3.7)*130;
 pix(x,y,['......44......','.......1......','..2222222222..','.233333333332.','12111111111121','12114411441121','12114411441121','.211111111112.','..2222222222..','......11......','..3122222213..','..4121141214..','...12222221...','....11..11....','...333..333...'],{1:ink,2:'#729ebe',3:cream,4:aqua},3);
 if(f===1){landing.fix=0;setMode('desk')}
}
const companion=location.hash==='#second';
let bridge=null,guest=false,lastBeat=0,flight=0;
function linkWindow(){
 if(companion?!!window.opener:true){
  bridge={postMessage(value){let peer=companion?window.opener:child;if(peer&&!peer.closed)peer.postMessage({...value,channel:'sobhan-twin'},location.protocol==='file:'?'*':location.origin)}};
  window.addEventListener('message',e=>{
   const peer=companion?window.opener:child;
   if(!peer||peer!==e.source||e.origin!==location.origin||e.data?.channel!=='sobhan-twin')return;
   let m=e.data;if(m.role===companion)return;
   if(m.event==='beat'&&Number.isFinite(m.x)){remote=performance.now();friend=m.x;guest=true}
   if(m.event==='hop'){flight=t;windowHop++;unlock('twin');tell('مسافر از پنجرهٔ کناری رسید!','Passenger received!',1300)}
  })
 }
 if(companion){guest=true;windowHop=0}
}
function twin(){
 if(guest&&child?.closed)guest=false;
 if(guest){windowHop++;flight=t;return}
 if(!bridge){tell('این مرورگر ارتباط بین پنجره‌ها رو پشتیبانی نمی‌کنه','This browser cannot connect windows');return}
 let url=location.href.split('#')[0]+'#second';
 child=window.open(url,'sobhanTwin','popup=yes,width=620,height=610,left='+round(screenX+innerWidth*.58)+',top='+round(screenY+50));
 if(child){guest=true;windowHop=1;flight=t;tell('دو پنجره رو کنار هم بذار. نور بینشون رفت‌وآمد می‌کنه.','Place the windows side by side. A light will cross between them.')}
 else tell('مرورگر پنجرهٔ دوم رو مسدود کرد.','The second window was blocked.')
}
function drawTwin(dt){
 if(!guest||!bridge)return;
 if(companion&&(!window.opener||window.opener.closed)){guest=false;windowHop=0;return}
 if(t-lastBeat>.25){lastBeat=t;bridge.postMessage({role:companion,event:'beat',x:screenX+innerWidth*.5})}
 if(!companion&&child&&child.closed){guest=false;windowHop=0;return}
 if(!remote||performance.now()-remote>3500){
 flight=t;
 if(local>4){txt('WAITING FOR LINK',W*.5-47,H*.72,1,cream);if(!companion&&child?.closed)guest=false}
 return
 }
 const fromLeft=friend<screenX+innerWidth/2||(friend===screenX+innerWidth/2&&companion);
 let w=fromLeft?0:W,v=H*.47;
 cable(0,v,W,v,clamp(abs(screenX+innerWidth/2-friend)*.022,5,55),'#ffb65970');
 if(windowHop){
 let d=(t-flight)/3.3,x=lerp(w,W*.5,sin(d*PI)),y=v-abs(sin(d*5*PI))*36;
 glow(x,y,33,33,'#fa9b21',.85);pix(x-8,y-7,['00100100','01111110','11211211','11111111','01011010'],{1:cream,2:ink},2);
 if(d>=1){bridge.postMessage({role:companion,event:'hop'});windowHop=0}
 }
}
linkWindow();
