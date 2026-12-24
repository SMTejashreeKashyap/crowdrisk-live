const $=id=>document.getElementById(id),v=$('v'),c=$('c'),m=$('m'),root=document.documentElement;
const bl=new Set(),hide=new Set(),Z=[0,1,2,3,4,5,6,7,8];let i=0,seen=null,age=0,net,busy=false,live=false,playing=true,timer,R=[],vals=[],hist=[],wasHot=new Set(),first=true;
const x=c.getContext('2d',{willReadFrequently:true});
function save(k,val){try{localStorage.setItem(k,val)}catch(e){}}
function theme(t){root.dataset.theme=t;$('th').textContent=t=='light'?'Dark theme':'Light theme';save('cr-theme',t)}
$('th').onclick=()=>theme(root.dataset.theme=='light'?'dark':'light');
$('bg').onchange=e=>{root.dataset.bg=e.target.value;save('cr-bg2',e.target.value)};
try{theme(localStorage.getItem('cr-theme')||'light');$('bg').value=root.dataset.bg=localStorage.getItem('cr-bg2')||'plain'}catch(e){}
async function begin(){live=true;try{await v.play()}catch(e){m.textContent='Press play on the video ('+e.name+')'}
if(!busy){busy=true;loop()}
try{if(!net){m.textContent='Video on. Loading detector...';net=await cocoSsd.load()}}catch(e){m.textContent='Detector did not load. Check internet. '+e.message}}
function off(){v.pause();if(v.srcObject)v.srcObject.getTracks().forEach(t=>t.stop());v.srcObject=null;v.removeAttribute('src');v.load()}
$('s').onclick=async()=>{try{off();v.srcObject=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});begin()}catch(e){m.textContent='Camera failed: '+e.name+'. Open in Chrome or Safari and allow camera.'}};
$('f').onchange=e=>{const file=e.target.files[0];if(file){off();v.src=URL.createObjectURL(file);begin()}};
$('stop').onclick=()=>{live=false;off();seen=null;age=0;c.style.display='none';v.style.maxHeight='';m.textContent='Camera is off. Zone 5 is estimated.';draw()};
const tile=document.createElement('canvas');tile.width=tile.height=600;
function overlap(a,b){const w=Math.max(0,Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0])),h=Math.max(0,Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]));return w*h/Math.min(a[2]*a[3],b[2]*b[3])}
async function scan(){const W=v.videoWidth,H=v.videoHeight,w=W/4,h=H/4,all=[];
for(let i=0;i<7;i++)for(let j=0;j<7;j++){const X=i*(W-w)/6,Y=j*(H-h)/6,k=Math.min(600/w,600/h),t=tile.getContext('2d');t.clearRect(0,0,600,600);t.drawImage(v,X,Y,w,h,0,0,w*k,h*k);
for(const d of await net.detect(tile,100,.25))if(d.class=='person'){const [a,b,e,f]=d.bbox,B=[(X+a/k)*640/W,(Y+b/k)*480/H,e/k*640/W,f/k*480/H];if(B[2]<100&&B[3]<200)all.push({bbox:B,score:d.score})}}
const keep=[];for(const d of all.sort((a,b)=>b.score-a.score))if(!keep.some(q=>overlap(q.bbox,d.bbox)>.5))keep.push(d);return keep}
async function loop(){try{if(live&&net&&v.readyState>1){const was=!v.paused;v.pause();c.style.display='block';v.style.maxHeight='120px';x.drawImage(v,0,0,640,480);const p=x.getImageData(0,0,640,480).data;let l=0;for(let k=0;k<p.length;k+=4000)l+=p[k]+p[k+1]+p[k+2];
if(l/(p.length/4000)/3<30){age++;m.textContent='Zone 5 camera blocked: blind spot';alertMsg('Zone 5 camera is blocked')}else{const r=await scan();if(!live)return setTimeout(loop,1500);seen=r.length;age=0;x.strokeStyle='#f2b134';x.lineWidth=2;r.forEach(d=>x.strokeRect(...d.bbox));m.textContent=seen+'+ detected (undercount in dense crowds)'}draw();if(was&&live)await v.play()}}catch(e){m.textContent='Detection error: '+e.message}setTimeout(loop,1500)}
function route(w,s,e){const d=Array(9).fill(1e9),p=[],q=new Set(Z.filter(z=>!bl.has(z)));if(!q.has(s)||!q.has(e))return[];d[s]=0;
while(q.size){const u=[...q].reduce((a,b)=>d[b]<d[a]?b:a);q.delete(u);for(const n of q)if(Math.abs(u%3-n%3)+Math.abs((u/3|0)-(n/3|0))==1&&d[u]+1+w[n]<d[n]){d[n]=d[u]+1+w[n];p[n]=u}}
if(d[e]>=1e9)return[];const t=[e];while(t[0]!=s)t.unshift(p[t[0]]);return t}
function alertMsg(text){const L=$('log');if(first){L.textContent='';first=false}if(L.firstChild&&L.firstChild.dataset.t==text)return;const li=document.createElement('li');li.dataset.t=text;li.textContent=new Date().toLocaleTimeString()+': '+text;L.prepend(li);while(L.children.length>20)L.lastChild.remove()}
function values(){const a=Z.map(z=>({n:D.true[i][z],w:D.true[i][z],lab:String(D.true[i][z]),blind:false}));
const blind=Z.filter(z=>z==4?seen===null:hide.has(z)),key=blind.join('');
if(blind.length&&D.pred[key])blind.forEach((z,k)=>{const [,mid,hi]=D.pred[key][i][k];a[z]={n:Math.round(mid),w:hi,lab:'~'+Math.round(mid),blind:true}});
if(seen!==null){const g=age?Math.min(10,Math.ceil(age/5)):0;a[4]={n:seen,w:seen+g,lab:age?Math.max(0,seen-g)+' to '+(seen+g):String(seen),blind:age>0}}return a}
function draw(){vals=values();const lim=+$('lim').value,s=+$('from').value,e=+$('to').value;R=route(vals.map(a=>a.w),s,e);
const hot=new Set(Z.filter(z=>!bl.has(z)&&vals[z].n>=lim));hot.forEach(z=>{if(!wasHot.has(z))alertMsg('Zone '+(z+1)+' is crowded ('+vals[z].lab+')')});wasHot=hot;
Z.forEach(z=>{const b=$('g').children[z],a=vals[z],r=Math.min(1,a.n/lim);b.className=[R.includes(z)&&'path',a.blind&&'blind',bl.has(z)&&'closed',hot.has(z)&&'hot'].filter(Boolean).join(' ');b.style.backgroundColor='hsl('+(145-140*r)+' 45% '+(root.dataset.theme=='light'?88:34)+'%)';b.innerHTML='<span>Zone '+(z+1)+(z==s?' start':z==e?' exit':'')+'</span><b>'+(bl.has(z)?'Closed':a.lab)+'</b>'});
const total=Z.reduce((n,z)=>n+vals[z].n,0);$('tot').textContent=total;$('top').textContent=1+Z.reduce((a,b)=>vals[b].n>vals[a].n?b:a,0);$('len').textContent=R.length?R.length-1+' steps':'None';$('hot').textContent=hot.size;
$('o').textContent=R.length?'Least crowded way: zone '+R.map(z=>z+1).join(', then '):'No open route. Reopen a zone.';if(!R.length)alertMsg('No open route');$('t').value=i;
return total}
function tick(){if(!playing)return;i=(i+1)%60;hist.push(draw());if(hist.length>40)hist.shift();const max=Math.max(...hist,1);$('ln').setAttribute('points',hist.map((n,k)=>k*300/39+','+(76-n/max*70)).join(' '))}
function run(){clearInterval(timer);timer=setInterval(tick,+$('spd').value)}
Z.forEach(z=>{const b=document.createElement('button');b.onclick=()=>{if($('mode').value=='close')bl.has(z)?bl.delete(z):bl.add(z);else if(z==4)return alertMsg('Use Stop to turn off the zone 5 camera');else if(hide.has(z))hide.delete(z);else{if(hide.size+(seen===null)>=2)return alertMsg('Estimates cover 2 hidden cameras at most');hide.add(z)}draw()};$('g').append(b);$('from').add(new Option(z+1,z));$('to').add(new Option(z+1,z))});
$('from').value=6;$('to').value=2;['from','to'].forEach(id=>$(id).onchange=draw);
$('lim').oninput=()=>{$('lv').textContent=$('lim').value;draw()};$('t').oninput=()=>{i=+$('t').value;draw()};$('spd').onchange=run;
$('play').onclick=()=>{playing=!playing;$('play').textContent=playing?'Pause replay':'Play replay'};
$('th').addEventListener('click',()=>draw());
// zone 5 can turn blind when the camera stops, so keep at most 2 blind zones
$('stop').addEventListener('click',()=>{while(hide.size>1)hide.delete([...hide][0]);draw()});
const P=$('ppl'),q=P.getContext('2d');
function walk(){const W=P.width=P.clientWidth,H=P.height=P.clientHeight;if(R.length>1){q.beginPath();R.forEach(z=>{const b=$('g').children[z];q.lineTo(b.offsetLeft+b.offsetWidth/2,b.offsetTop+b.offsetHeight/2)});q.strokeStyle='#1f5fbf';q.lineWidth=3;q.lineJoin='round';q.stroke();q.fillStyle='#1f5fbf';[R[0],R[R.length-1]].forEach(z=>{const b=$('g').children[z];q.beginPath();q.arc(b.offsetLeft+b.offsetWidth/2,b.offsetTop+b.offsetHeight/2,6,0,7);q.fill()})}requestAnimationFrame(walk)}
run();draw();requestAnimationFrame(walk);
