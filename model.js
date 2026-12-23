// Вещи: модель из деталей лежит отдельно, поведение отдельно. Работает и в браузере, и на сервере.
// Модель записана текстом, строка = деталь:  box #dc1f57 x y z ширина высота длина [поворот по x y z в градусах] [флаги]
(function(root){
const SH=['box','ball','cyl','cone','pyr','wedge','ring','half','caps'];
const SA={cube:'box',block:'box',brick:'box',куб:'box',блок:'box',sphere:'ball',шар:'ball',cylinder:'cyl',disk:'cyl',disc:'cyl',tube:'cyl',цилиндр:'cyl',конус:'cone',pyramid:'pyr',пирамида:'pyr',prism:'wedge',roof:'wedge',ramp:'wedge',клин:'wedge',torus:'ring',кольцо:'ring',dome:'half',hemisphere:'half',купол:'half',capsule:'caps',капсула:'caps'};
// анимации частей: leg, arm и wheel двигаются, только когда вещь едет или идёт
const AN=['none','leg','arm','wheel','flap','swing','sway','wag','nod','roll','spin','prop','bob','pulse','jaw'];
const MT={plastic:0,brick:1,wood:2,metal:3,window:4,windows:4,tile:5,earth:6,stone:7,water:8,glow:9,neon:9,glass:10};
const CN={white:'#ffffff',black:'#1c1633',red:'#dc1f57',green:'#2fa866',blue:'#2f7bff',yellow:'#ffd02e',orange:'#ff7a1a',pink:'#ff8fb1',purple:'#8c6bff',brown:'#8a5a3a',gray:'#8f9bb3',grey:'#8f9bb3',gold:'#ffb800',silver:'#c4cede',cyan:'#7ad7ff'};
// поведение: какие числа есть и в каких пределах [мин, макс, обычно]
const SK=['fire','ice','laser','ball','heart'],RM=['drive','fly'];
const BH={spin:[[-6,6,1.2]],hover:[[.1,3,.4]],fly:[[2,60,9],[1,40,6],[1,20,6]],walk:[[2,60,8],[.5,12,3]],chase:[[4,80,16],[.5,14,4]],look:[],hurt:[[1,100,25]],push:[[4,30,13]],bounce:[[8,34,19]],heal:[[1,50,15]],shoot:[SK,[1,100,15],[5,60,24],[.4,10,2]],ride:[RM,[4,40,16]],dance:[],ghost:[]};
const BN={fly:['Летает','Кружит над своим местом.',['Радиус','Высота','Скорость']],walk:['Гуляет','Ходит рядом со своим местом.',['Радиус','Скорость']],chase:['Гонится','Бежит или летит за игроком.',['Видит на','Скорость']],look:['Смотрит на игрока','Поворачивается к тебе.',[]],hover:['Парит','Висит и качается.',['Размах']],spin:['Крутится','Вращается на месте.',['Скорость']],dance:['Танцует','Подпрыгивает и качается.',[]],ride:['Можно сесть','Подойди и нажми E.',['Как','Скорость']],shoot:['Стреляет','Целится в игрока.',['Чем','Урон','Дальность','Раз в, сек']],hurt:['Бьёт касанием','Отнимает здоровье. Всего его 100.',['Урон']],push:['Отбрасывает','Кто коснулся, улетает.',['Сила']],bounce:['Подбрасывает','Прыгни сверху.',['Сила']],heal:['Лечит','Рядом растёт здоровье.',['В секунду']],ghost:['Сквозь неё можно пройти','',[]]};
const SKN={fire:'Огнём',ice:'Льдом',laser:'Лазером',ball:'Шариками',heart:'Сердечками'},RMN={drive:'Едет',fly:'Летает'};
const LQ=240,LG=30,LS=12000;
const cl=(v,a,b)=>v<a?a:v>b?b:v,f2=v=>+(+v).toFixed(2),D2R=Math.PI/180;
const hash=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)};
const txt=(s,n)=>String(s).replace(/["«»<>`\\]/g,'').replace(/\s+/g,' ').trim().slice(0,n);
const hex=c=>{c=String(c||'').toLowerCase();if(CN[c])return CN[c];if(/^#[0-9a-f]{6}$/.test(c))return c;if(/^#[0-9a-f]{3}$/.test(c))return'#'+[...c.slice(1)].map(x=>x+x).join('');return null};

// ── поведение: чистим и приводим к пределам ──
function cleanB(b){const o={};if(!b||typeof b!=='object')return o;for(const k of Object.keys(BH)){if(!Object.prototype.hasOwnProperty.call(b,k)||b[k]==null||b[k]===false)continue;const v=Array.isArray(b[k])?b[k]:[];o[k]=BH[k].map((L,i)=>typeof L[0]==='string'?(L.includes(v[i])?v[i]:L[0]):(()=>{const x=+v[i];return Number.isFinite(x)&&v[i]!==''&&v[i]!=null?f2(cl(x,L[0],L[1])):L[2]})())}
 if(o.ride){delete o.spin}if(o.fly&&o.walk)delete o.walk;return o}
const moves=b=>!!(b.fly||b.walk||b.chase||b.ride),soft=b=>moves(b)||!!b.ghost;

// ── разбор текста. Возвращает модель и причёсанный текст, непонятные строки просто пропускает ──
// текст после чистки должен читаться сам в себя: по нему считается номер вещи, и сервер обязан получить тот же
function read(src){let m=read1(src);for(let i=0;i<4&&m;i++){const n=read1(m.src);if(!n||n.src===m.src)break;m=n}return m}
function read1(src){const out=[],m={n:'Вещь',c:'',g:[{a:'none',p:[0,0,0],v:1,k:1,s:1,ph:0}],q:[],b:{},t:[],seat:null};let gi=[0],named=0;const rw=[];
 const add=(sh,c,x,y,z,w,h,d,rx,ry,rz,mt,g)=>{if(m.q.length<LQ)m.q.push([sh,c,x,y,z,w,h,d,rx,ry,rz,mt,g])};
 for(const raw of String(src||'').slice(0,40000).split('\n')){const l=raw.replace(/\/\/.*$/,'').trim();if(!l||l[0]==='`'||l.startsWith('--'))continue;const t=l.split(/\s+/),k0=t[0].toLowerCase().replace(/[:,]$/,''),k=SA[k0]||k0;
  if(k==='name'||k==='thing'){if(!named){m.n=txt(l.slice(t[0].length),32)||'Вещь';named=1}continue}
  if(k==='main'){const c=hex(t[1]);if(c)m.c=c;continue}
  if(k==='seat'){const v=t.slice(1,4).map(Number);if(v.length===3&&v.every(Number.isFinite))m.seat=v.map(x=>f2(cl(x,-20,20)));continue}
  if(k==='say'){for(const q of l.slice(t[0].length).split('|')){const s=txt(q,70);if(s&&m.t.length<6)m.t.push(s)}continue}
  if(k==='do'){for(const q of l.slice(t[0].length).split(/[,;]/)){const w=q.trim().split(/\s+/);const b=w[0]&&w[0].toLowerCase();if(b&&Object.prototype.hasOwnProperty.call(BH,b))m.b[b]=w.slice(1).map(x=>x.replace(/^[a-z]+=/i,''))}continue}
  if(k==='part'){const a=t.slice(1).map(x=>x.toLowerCase()).find(x=>AN.includes(x)),N=t.slice(1).map(x=>x.replace(',','.')).filter(x=>x!==''&&Number.isFinite(+x)).map(Number),mx=t.some(x=>/^mx$/i.test(x));if(!a||a==='none'){gi=[0];rw.push(['p0']);continue}if(m.g.length>=LG){gi=[0];continue}
   const p=[0,1,2].map(i=>f2(cl(N[i]||0,-40,40))),v=f2(cl(N[3]||1,-8,8)),am=f2(cl(N[4]||1,.05,4));gi=[m.g.length];m.g.push({a,p,v,k:am,s:p[0]<0?-1:1,ph:0});if(mx&&m.g.length<LG){gi.push(m.g.length);m.g.push({a,p:[-p[0],p[1],p[2]],v,k:am,s:p[0]<0?1:-1,ph:a==='leg'||a==='arm'||a==='swing'?Math.PI:0})}rw.push(['p',a,p,v,am,mx]);continue}
  if(!SH.includes(k))continue;let i=1,c='*';if(t[i]&&!Number.isFinite(+t[i].replace(',','.'))){const h=hex(t[i]);if(h)c=h;else if(!/^(\*|main)$/i.test(t[i])&&MT[t[i].toLowerCase()]==null&&!/^m\d+$/i.test(t[i]))c='*';i++}
  const N=[];let mt=0,mx=false;for(;i<t.length;i++){const w=t[i].toLowerCase().replace(',','.');if(w!==''&&Number.isFinite(+w)){if(N.length<9)N.push(+w)}else if(w==='mx')mx=true;else if(/^m\d+$/.test(w))mt=cl(+w.slice(1),0,10);else if(MT[w]!=null)mt=MT[w]}
  if(N.length<3)continue;const P=N.slice(0,3).map(x=>f2(cl(x,-40,40))),w=N[3]==null?1:N[3],S=[w,N[4]==null?w:N[4],N[5]==null?(N[4]==null?w:N[3]):N[5]].map(x=>f2(cl(Math.abs(x)||.05,.03,60))),R=[0,1,2].map(j=>f2((N[6+j]||0)%360));
  if(m.q.length>=LQ)continue;rw.push(['q',k,c,P,S,R,mt,mx]);gi.forEach((g,j)=>{const s=j?-1:1,one=(e)=>add(k,c,f2(P[0]*s*e)+0,P[1],P[2],...S,R[0],f2(R[1]*s*e)+0,f2(R[2]*s*e)+0,mt,g);one(1);if(mx&&Math.abs(P[0])>.001)one(-1)})}
 if(!m.q.length)return null;m.b=cleanB(m.b);
 // главный цвет: если не назвали, берём тот, которого больше всего
 if(!m.c){const A={};for(const q of m.q)if(q[1]!=='*')A[q[1]]=(A[q[1]]||0)+q[5]*q[6]+q[6]*q[7]+q[5]*q[7];const c=Object.entries(A).sort((a,b)=>b[1]-a[1])[0];m.c=c?c[0]:'#ffd02e'}
 for(const q of m.q)if(q[1]===m.c)q[1]='*';for(const r of rw)if(r[0]==='q'&&r[2]===m.c)r[2]='*';
 // ставим на землю и по центру, чересчур большое ужимаем
 let b=box(m,0),dx=0,dz=0;const W=b.hi[0]-b.lo[0],D=b.hi[2]-b.lo[2],H=b.hi[1]-b.lo[1],cx=(b.lo[0]+b.hi[0])/2,cz=(b.lo[2]+b.hi[2])/2;if(Math.abs(cx)>W*.25+.2)dx=-cx;if(Math.abs(cz)>D*.3+.2)dz=-cz;const dy=-b.lo[1],mw=Math.max(W,H,D),z=mw>46.4?46/mw:1;
 if(dx||dz||Math.abs(dy)>.016||z<1){const mv=p=>[f2((p[0]+dx)*z),f2((p[1]+dy)*z),f2((p[2]+dz)*z)];const mir=rw.some(r=>r[0]==='p'&&r[5]||r[0]==='q'&&r[7]);if(mir&&dx){dx=0}
  for(const g of m.g)if(g!==m.g[0])g.p=mv(g.p);for(const q of m.q){[q[2],q[3],q[4]]=mv([q[2],q[3],q[4]]);for(const i of[5,6,7])q[i]=f2(q[i]*z)}if(m.seat)m.seat=mv(m.seat);for(const r of rw){if(r[0]==='p')r[2]=mv(r[2]);if(r[0]==='q'){r[3]=mv(r[3]);r[4]=r[4].map(v=>f2(v*z))}}b=box(m,0)}
 m.lo=b.lo;m.hi=b.hi;
 out.push('name '+m.n,'main '+m.c);for(const k in m.b)out.push(('do '+k+' '+m.b[k].join(' ')).trim());if(m.t.length)out.push('say '+m.t.join(' | '));if(m.seat)out.push('seat '+m.seat.join(' '));
 for(const r of rw){if(r[0]==='p0')out.push('part none');else if(r[0]==='p')out.push(`part ${r[1]} ${r[2].join(' ')}${r[3]!==1||r[4]!==1?' '+r[3]+' '+r[4]:''}${r[5]?' mx':''}`);else{const S=r[4],R=r[5],n=[...r[3],...S];if(R.some(Boolean))n.push(...R);out.push(`${r[1]} ${r[2]} ${n.join(' ')}${r[6]?' m'+r[6]:''}${r[7]?' mx':''}`)}}
 m.src=out.join('\n');if(m.src.length>LS)return null;m.id='x'+hash(m.src);return m}

// ── геометрия ──
const rot=(rx,ry,rz)=>{const a=Math.cos(rx*D2R),b=Math.sin(rx*D2R),c=Math.cos(ry*D2R),d=Math.sin(ry*D2R),e=Math.cos(rz*D2R),f=Math.sin(rz*D2R);return[[c*e,-c*f,d],[a*f+b*e*d,a*e-b*f*d,-b*c],[b*f-a*e*d,b*e+a*f*d,a*c]]};
const yaw=(R,r)=>{const c=Math.cos(r),s=Math.sin(r);return[R[0].map((v,i)=>c*v+s*R[2][i]),R[1],R[2].map((v,i)=>-s*R[0][i]+c*v)]};
const half=(q,R)=>{const h=[q[5]/2,q[6]/2,q[7]/2];return R.map(r=>q[0]==='ball'?Math.hypot(r[0]*h[0],r[1]*h[1],r[2]*h[2]):Math.abs(r[0])*h[0]+Math.abs(r[1])*h[1]+Math.abs(r[2])*h[2])};
function box(m,r){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],c=Math.cos(r||0),s=Math.sin(r||0);for(const q of m.q){const R=yaw(rot(q[8],q[9],q[10]),r||0),h=half(q,R),p=[c*q[2]+s*q[4],q[3],-s*q[2]+c*q[4]];for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p[i]-h[i]);hi[i]=Math.max(hi[i],p[i]+h[i])}}return{lo,hi}}
// из каких коробок состоит форма для столкновений: [cx,cy,cz, полуразмеры] в долях
const UB={box:[[0,0,0,.5,.5,.5]],ball:[[0,0,0,.32,.5,.32],[0,0,0,.47,.26,.47]],cyl:[[0,0,0,.45,.5,.45]],caps:[[0,0,0,.4,.5,.4]],cone:[[0,-.34,0,.4,.16,.4],[0,-.02,0,.26,.16,.26],[0,.32,0,.11,.18,.11]],pyr:[[0,-.34,0,.42,.16,.42],[0,-.02,0,.27,.16,.27],[0,.32,0,.12,.18,.12]],half:[[0,-.2,0,.46,.3,.46],[0,.2,0,.3,.3,.3]],ring:Array.from({length:8},(_,i)=>{const a=(i+.5)*Math.PI/4;return[Math.cos(a)*.41,Math.sin(a)*.41,0,.12,.12,.5]})};
const wst=n=>Array.from({length:n},(_,i)=>[0,-.5+(i+1)/n/2,.5-(i+.5)/n,.5,(i+1)/n/2,.5/n]);
const CC=new Map();
// коробки для физики относительно начала модели, с поворотом r и размером z
function cols(m,r,z){const key=m.id+'|'+f2(r)+'|'+z;let o=CC.get(key);if(o)return o;o=[];for(const q of m.q){if(Math.max(q[5],q[6],q[7])*z<.3||q[11]===8)continue;const R=yaw(rot(q[8],q[9],q[10]),r),S=[q[5],q[6],q[7]],c=Math.cos(r),s=Math.sin(r),P=[c*q[2]+s*q[4],q[3],-s*q[2]+c*q[4]],ax=R.every(a=>a.some(v=>Math.abs(v)>.985));
  for(const u of q[0]==='wedge'?wst(cl(Math.ceil(q[6]*z/.3),3,14)):UB[q[0]]){const h=[u[3]*S[0],u[4]*S[1],u[5]*S[2]],L=h.indexOf(Math.max(...h)),n=ax?1:Math.min(9,Math.max(1,Math.ceil(h[L]*2*z/.7)));for(let i=0;i<n;i++){const l=[u[0]*S[0],u[1]*S[1],u[2]*S[2]],g=h.slice();if(n>1){g[L]=h[L]/n;l[L]+=(-h[L]+(i+.5)*2*g[L])}const e=R.map((a,j)=>P[j]+a[0]*l[0]+a[1]*l[1]+a[2]*l[2]),f=R.map(a=>Math.abs(a[0])*g[0]+Math.abs(a[1])*g[1]+Math.abs(a[2])*g[2]);o.push([e.map(v=>v*z),f.map(v=>Math.max(.08,v*2*z))])}}}
 if(o.length>170){o.sort((a,b)=>b[1][0]*b[1][1]*b[1][2]-a[1][0]*a[1][1]*a[1][2]);o.length=170}if(CC.size>400)CC.clear();CC.set(key,o);return o}

// туловище без крыльев, хвоста и винтов: сквозь него нельзя пройти, даже когда вещь двигается. Мелочь и гуляющие людишки не мешают
const BD=new Map(),AB=new Set(['none','leg','bob','nod','pulse','sway','wheel','roll','jaw']);
function body(m,z,any){const k=m.id+'|'+z+(any?1:0);if(BD.has(k))return BD.get(k);const q=m.q.filter(x=>AB.has(m.g[x[12]].a)),L=q.length?cols({id:m.id+'#',q},0,z).map(([c,s])=>[...c,s[0]/2,s[1]/2,s[2]/2]).filter(b=>Math.max(b[3],b[5])>.14):[];let o=null;
 if(L.length){const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const b of L)for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],b[i]-b[i+3]);hi[i]=Math.max(hi[i],b[i]+b[i+3])}const w=Math.min(hi[0]-lo[0],hi[2]-lo[2]);if(hi[1]>.7&&(any?w>.5:w>1.1))o={L,lo,hi,r:Math.hypot(Math.max(-lo[0],hi[0]),Math.max(-lo[2],hi[2]))}}
 if(BD.size>300)BD.clear();BD.set(k,o);return o}

// ── склад моделей: готовые из тулбокса (l:имя) и свои (по отпечатку текста) ──
const REG=new Map(),LIB={};let LC={};
const lib=L=>{for(const k in L)LIB[k]=L[k]};
function get(id){id=String(id||'');if(id.startsWith('l:')){const k=id.slice(2);if(!Object.prototype.hasOwnProperty.call(LIB,k))return null;if(!LC[k]){const m=read(LIB[k].s);if(!m)return null;m.id=id;LC[k]=m}return LC[k]}return REG.get(id)||null}
function add(src){const m=read(src);if(!m)return null;if(!REG.has(m.id)){if(REG.size>4000)REG.delete(REG.keys().next().value);REG.set(m.id,m)}return REG.get(m.id)}
// размер детали на карте считаем от модели, низ и середина остаются на месте
function fit(p){const m=get(p.m.d);if(!m)return p;const z=p.m.z||1,r=p.m.r||0,b=box(m,r),y=p.s?p.p[1]-p.s[1]/2:p.p[1];p.s=b.hi.map((v,i)=>f2(Math.max(.1,(v-b.lo[i])*z)));p.p=[f2(p.p[0]),f2(y+p.s[1]/2),f2(p.p[2])];return p}
const part=(id,o={})=>{const m=get(id);if(!m)return null;const p={k:'mod',p:[o.x||0,o.y||0,o.z||0],c:o.c||m.c,m:{d:m.id,r:f2(o.r||0),z:f2(cl(o.s||1,.1,10))}};if(o.n)p.n=o.n;return fit(p)};
// где на карте стоит начало модели
const org=p=>{const m=get(p.m.d),z=p.m.z||1,b=box(m,p.m.r||0);return[p.p[0]-(b.lo[0]+b.hi[0])/2*z,p.p[1]-p.s[1]/2-b.lo[1]*z,p.p[2]-(b.lo[2]+b.hi[2])/2*z]};
const beh=p=>p.m.b||(get(p.m.d)||{b:{}}).b,says=p=>p.m.t||(get(p.m.d)||{t:[]}).t;
// куда садится игрок: верх тела посередине
const seat=m=>{if(m.seat)return m.seat;if(m.st)return m.st;let y=0;for(const q of m.q){if(q[12]||q[11]===10)continue;const h=half(q,rot(q[8],q[9],q[10]));if(Math.abs(q[2])<=Math.max(.35,h[0])&&Math.abs(q[4])<=h[2]*.8+.2&&h[0]>.25&&h[2]>.35)y=Math.max(y,q[3]+h[1])}return m.st=[0,f2(y||(m.hi[1]*.6)),0]};
const O={SH,AN,MT,BH,BN,SK,SKN,RM,RMN,LQ,LS,read,add,get,fit,part,org,cols,body,box,beh,says,seat,cleanB,moves,soft,lib,LIB,hash,hex,rot,txt};
if(typeof module!=='undefined')module.exports=O;else root.TD_MODEL=O;
})(this);
