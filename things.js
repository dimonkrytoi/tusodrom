// Картинка для вещей из model.js: собирает детали в пару сеток, двигает части, рисует превью и живёт в игре
window.TD_THINGS=(()=>{
const T=THREE,W=TD_WORLD,TM=TD_MODEL,{fancy,unitR}=W;
// ── формы: точки и нормали уже в настоящем размере, поэтому скругление у всех одинаковое ──
const U={};const base=(k,f)=>U[k]=U[k]||(()=>{const g=f(),P=g.attributes.position.array,N=g.attributes.normal.array,I=g.index?g.index.array:Uint16Array.from({length:P.length/3},(_,i)=>i);g.dispose();return{P,N,I}})();
const flat=g=>{const n=g.toNonIndexed();n.computeVertexNormals();return n};
const SHP={ball:()=>new T.SphereGeometry(.5,18,12),cyl:()=>new T.CylinderGeometry(.5,.5,1,20),cone:()=>new T.ConeGeometry(.5,1,18),
 pyr:()=>{const g=new T.ConeGeometry(Math.SQRT1_2,1,4,1);g.rotateY(Math.PI/4);return flat(g)},
 wedge:()=>{const s=new T.Shape([new T.Vector2(-.5,-.5),new T.Vector2(.5,-.5),new T.Vector2(-.5,.5)]),g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);g.rotateY(-Math.PI/2);return flat(g)},
 ring:()=>{const g=new T.TorusGeometry(.41,.09,10,28);g.scale(1,1,1/.18);return g},
 half:()=>{const a=new T.SphereGeometry(.5,18,8,0,Math.PI*2,0,Math.PI/2),p=a.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)*2-.5);const n=a.attributes.normal;for(let i=0;i<n.count;i++){const v=new T.Vector3(n.getX(i),n.getY(i)*.5,n.getZ(i)).normalize();n.setXYZ(i,v.x,v.y,v.z)}const c=new T.CircleGeometry(.5,18);c.rotateX(Math.PI/2);c.translate(0,-.5,0);return join([a,c])}};
function join(L){const P=[],N=[],I=[];let o=0;for(const g of L){P.push(...g.attributes.position.array);N.push(...g.attributes.normal.array);for(const i of g.index.array)I.push(i+o);o+=g.attributes.position.count}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setIndex(I);return g}
function form(k,w,h,d){if(k==='box'){const m=Math.min(w,h,d),r=Math.min(m*.3,.16,.02+Math.max(w,h,d)*.05),{V,I}=unitR(3),P=new Float32Array(V.length*3),N=new Float32Array(V.length*3),S=[w,h,d];V.forEach(([s,n],j)=>{for(let i=0;i<3;i++){P[j*3+i]=s[i]*(S[i]/2-r)+n[i]*r;N[j*3+i]=n[i]}});return{P,N,I}}
 if(k==='caps'){const b=base('capsS',()=>new T.SphereGeometry(1,16,12)),r=Math.min(h/2,(w+d)/4),P=new Float32Array(b.P.length),N=b.N;for(let i=0;i<P.length;i+=3){P[i]=b.P[i]*w/2;P[i+1]=b.P[i+1]*r+(b.P[i+1]>=-.001?1:-1)*(h/2-r);P[i+2]=b.P[i+2]*d/2}return{P,N,I:b.I}}
 const b=base(k,SHP[k]),P=new Float32Array(b.P.length),N=new Float32Array(b.N.length);for(let i=0;i<P.length;i+=3){P[i]=b.P[i]*w;P[i+1]=b.P[i+1]*h;P[i+2]=b.P[i+2]*d;const x=b.N[i]/w,y=b.N[i+1]/h,z=b.N[i+2]/d,l=Math.hypot(x,y,z)||1;N[i]=x/l;N[i+1]=y/l;N[i+2]=z/l}return{P,N,I:b.I}}
// ── материалы общие на все вещи: пластик с узорами, металл, свечение, стекло ──
let MA=null;const mats=()=>MA=MA||[fancy(new T.MeshStandardMaterial({vertexColors:true,roughness:.58,defines:{BPAT:1,BAKE:1}})),new T.MeshStandardMaterial({vertexColors:true,roughness:.28,metalness:.42}),new T.MeshBasicMaterial({vertexColors:true}),new T.MeshStandardMaterial({vertexColors:true,roughness:.08,transparent:true,opacity:.42,depthWrite:false})];
const bk=m=>m===3?1:m===9?2:m===10?3:0;
// ── сборка: по сетке на каждую подвижную часть и материал. Готовое помним ──
const C=new Map();
function make(m,c){const key=m.id+'|'+c;let o=C.get(key);if(o)return o;const B=new Map(),e=new T.Euler(),q=new T.Quaternion(),v=new T.Vector3(),cc=new T.Color();
 for(const x of m.q){const[k,col,px,py,pz,w,h,d,rx,ry,rz,mt,g]=x,b=bk(mt),id=g*4+b,L=B.get(id)||(()=>{const z={P:[],N:[],K:[],I:[],A:[],S:[],Q:[],M:[],g,b};B.set(id,z);return z})(),f=form(k,w,h,d),pv=m.g[g].p,o0=L.P.length/3,n=f.P.length/3,pt=b===0&&mt?mt:0;q.setFromEuler(e.set(rx*Math.PI/180,ry*Math.PI/180,rz*Math.PI/180));cc.set(col==='*'?c:col);
  for(let i=0;i<n;i++){v.set(f.P[i*3],f.P[i*3+1],f.P[i*3+2]);if(b===0){L.Q.push(v.x,v.y,v.z);L.M.push(f.N[i*3],f.N[i*3+1],f.N[i*3+2]);L.A.push(pt,0);pt?L.S.push(w,h,d):L.S.push(.1,.1,.1)}v.applyQuaternion(q);L.P.push(v.x+px-pv[0],v.y+py-pv[1],v.z+pz-pv[2]);v.set(f.N[i*3],f.N[i*3+1],f.N[i*3+2]).applyQuaternion(q);L.N.push(v.x,v.y,v.z);L.K.push(cc.r,cc.g,cc.b)}for(const i of f.I)L.I.push(i+o0)}
 o=[...B.values()].map(L=>{const g=new T.BufferGeometry(),a=(n,A,s)=>g.setAttribute(n,new T.Float32BufferAttribute(A,s));a('position',L.P,3);a('normal',L.N,3);a('color',L.K,3);if(L.b===0){a('aT',L.A,2);a('aS',L.S,3);a('aP',L.Q,3);a('aN',L.M,3)}g.setIndex(L.I);g.computeBoundingSphere();return{g:L.g,b:L.b,geo:g}});
 if(C.size>220)C.delete(C.keys().next().value);C.set(key,o);return o}
function mesh(m,c){const G=new T.Group();G.M=m;G.H=[];const H={};const hold=i=>H[i]||(()=>{const o=new T.Group(),g=m.g[i];o.position.set(...g.p);if(i)G.H.push({o,...g});G.add(o);return H[i]=o})();
 const fill=c=>{for(const i in H)H[i].clear();for(const x of make(m,c||m.c)){const q=new T.Mesh(x.geo,mats()[x.b]);q.castShadow=x.b!==3;q.receiveShadow=x.b<2;if(x.b===3)q.renderOrder=2;hold(x.g).add(q)}};fill(c);G.paint=c=>{if(TM.hex(c))fill(c)};
 // go: насколько быстро вещь движется, air: в воздухе
 let wh=0,lt=null;G.anim=(t,go=0,air)=>{const dt=lt==null?0:Math.max(0,Math.min(.1,t-lt));lt=t;wh+=dt*go*9;for(const h of G.H){const o=h.o,r=o.rotation,v=h.v,k=h.k,P=h.ph;switch(h.a){
  case'leg':r.x=air?.5:Math.sin(t*9*v+P)*.62*k*Math.min(1,go);break;case'arm':r.x=air?-1.1:Math.sin(t*9*v+P+Math.PI)*.5*k*Math.min(1,go)+Math.sin(t*1.7+P)*.04;break;
  case'wheel':r.x=wh*v;break;case'flap':r.z=h.s*(Math.sin(t*(air?8:3)*v)*(air?.62:.16)*k+(air?.1:-.05));break;
  case'swing':r.x=Math.sin(t*2.6*v+P)*.5*k;break;case'sway':r.z=Math.sin(t*1.7*v)*.14*k;break;case'wag':r.y=Math.sin(t*4.5*v)*.42*k;break;case'nod':r.x=Math.sin(t*2.1*v)*.12*k;r.y=Math.sin(t*.9*v)*.16*k;break;
  case'roll':r.x=t*2.6*v;break;case'spin':r.y=t*1.8*v;break;case'prop':r.z=t*(3+go*14)*v;break;case'bob':o.position.y=h.p[1]+Math.sin(t*2.4*v)*.16*k;break;case'pulse':o.scale.setScalar(1+Math.sin(t*3.2*v)*.07*k);break;
  case'jaw':r.x=Math.max(0,Math.sin(t*2.2*v))*.42*k;break}}};
 return G}
// деталь на карте
function forPart(p){const m=TM.get(p.m.d);if(!m){const q=new T.Mesh(W.box,new T.MeshStandardMaterial({color:'#8f9bb3'})),g=new T.Group();q.scale.set(...p.s);q.position.y=p.s[1]/2;g.add(q);g.anim=()=>{};g.paint=()=>{};g.position.set(p.p[0],p.p[1]-p.s[1]/2,p.p[2]);return g}const S=SKIN[p.m.d],d=S?S(m,p.c):mesh(m,p.c);d.anim=d.anim||(()=>{});d.paint=d.paint||(()=>{});d.scale.setScalar(p.m.z||1);d.rotation.y=p.m.r||0;d.position.set(...TM.org(p));return d}
// сюда можно положить другую внешность для готовой вещи (например, модель от Астры): SKIN['l:dragon']=(модель,цвет)=>THREE.Group с anim(t,go,air). Поведение останется прежним
const SKIN={};

// ── превью: один маленький движок рисует и карточки, и крутящуюся модель ──
let R=null;const stage=()=>{if(R)return R;const cv=document.createElement('canvas'),r=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true}),s=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.1,400),h=new T.HemisphereLight('#ffffff','#7c7f95',2.2),d=new T.DirectionalLight('#ffffff',2.5),d2=new T.DirectionalLight('#bcd4ff',.8);d.position.set(3,6,5);d2.position.set(-5,2,-3);s.add(h,d,d2,d.target);cv.addEventListener('webglcontextlost',e=>{e.preventDefault();R=null});return R={cv,r,s,cam,h,d,d2}};
const BB=new T.Box3(),V2=new T.Vector3();
const size=o=>{BB.setFromObject(o);return{c:BB.getCenter(new T.Vector3()),s:BB.getSize(new T.Vector3()).multiplyScalar(.5),r:Math.max(.4,BB.getSize(V2).length()/2)}};
// расстояние, с которого коробка целиком влезает в кадр. ry=null — под любым углом
function dist(b,ry,rx,as){const t=Math.tan(14*Math.PI/180)*.93;let D=.8;for(const a of ry==null?[0,.4,.8,1.2,1.57,2,2.4,2.8]:[ry])for(let i=0;i<8;i++){const x=(i&1?1:-1)*b.s.x,y=(i&2?1:-1)*b.s.y,z=(i&4?1:-1)*b.s.z,X=x*Math.cos(a)-z*Math.sin(a),Z=x*Math.sin(a)+z*Math.cos(a),q=Z*Math.cos(rx)+y*Math.sin(rx),Y=y*Math.cos(rx)-Z*Math.sin(rx);D=Math.max(D,q+Math.abs(X)/(t*as),q+Math.abs(Y)/t)}return D}
// что рисуем: модель или список деталей карты
function build(x){if(x.q)return mesh(x,x.c);const g=new T.Group();for(const p of x){const m=W.partMesh(p);if(m.deco){g.add(m.deco);if(m.deco.anim)m.deco.anim(.3,0,0)}if(!m.own)g.add(m)}return g}
function draw(o,w,h,ry,rx=.32,k=1,D0=0){const S=stage();S.r.setPixelRatio(1);S.r.setSize(w,h,false);S.r.setClearColor(0,0);S.cam.aspect=w/h;S.cam.updateProjectionMatrix();S.s.add(o);if(!o.bb)o.bb=size(o);const c=o.bb.c,D=D0||dist(o.bb,ry,rx,w/h)*k;S.cam.position.set(c.x+Math.sin(ry)*Math.cos(rx)*D,c.y+Math.sin(rx)*D,c.z+Math.cos(ry)*Math.cos(rx)*D);S.cam.lookAt(c);S.r.render(S.s,S.cam);S.s.remove(o);return S.cv}
const drop=o=>o.traverse(q=>{if(q.isInstancedMesh)q.dispose();if(q.geometry&&!q.geometry.keep&&q.geometry!==W.box&&q.geometry!==W.edge)q.geometry.dispose();if(q.material&&MA&&!MA.includes(q.material)&&!Array.isArray(q.material))q.material.dispose()});
const TH=new Map();
// картинка карточки, адресом data:. key — под каким именем помнить
// обложка карты: кадр по постройкам, а не по всей земле, свет помягче и с тенями
function cover(L,w,h){const S=stage(),b=[1e9,1e9,1e9,-1e9,-1e9,-1e9],G=L.filter(p=>!(p.k==='spawn'&&p.s[0]>=30)&&p.k!=='finish'),o=build(L);for(const p of G.length?G:L)for(let i=0;i<3;i++){b[i]=Math.min(b[i],p.p[i]-p.s[i]/2);b[i+3]=Math.max(b[i+3],p.p[i]+p.s[i]/2)}
 const c=new T.Vector3((b[0]+b[3])/2,(b[1]+b[4])/2,(b[2]+b[5])/2),s=new T.Vector3((b[3]-b[0])/2,(b[4]-b[1])/2,(b[5]-b[2])/2),q=Math.max(6,s.length()*1.25);o.bb={c,s};const I=[S.h.intensity,S.d.intensity,S.d2.intensity],P=S.d.position.clone(),far=S.cam.far;S.h.intensity=1.05;S.d.intensity=1.95;S.d2.intensity=.1;S.d.position.set(c.x+q*.9,c.y+q*1.8,c.z+q*1.1);S.d.target.position.copy(c);S.d.castShadow=true;S.d.shadow.mapSize.set(1024,1024);Object.assign(S.d.shadow.camera,{left:-q*1.3,right:q*1.3,top:q*1.3,bottom:-q*1.3,near:.5,far:q*5});S.d.shadow.camera.updateProjectionMatrix();S.d.shadow.normalBias=.04;S.r.shadowMap.enabled=true;S.r.shadowMap.type=T.PCFSoftShadowMap;o.traverse(m=>{if(m.isMesh&&!m.material.transparent){m.castShadow=true;m.receiveShadow=true}});
 let u='';try{u=draw(o,w,h,.62,.34,.82).toDataURL('image/webp',.84)}finally{S.r.shadowMap.enabled=false;S.d.castShadow=false;S.h.intensity=I[0];S.d.intensity=I[1];S.d2.intensity=I[2];S.d.position.copy(P);S.d.target.position.set(0,0,0);S.s.traverse(m=>{if(m.material)m.material.needsUpdate=true});for(const m of mats())m.needsUpdate=true;drop(o)}return u}
function thumb(key,f,w=f.w||176,h=f.h||132){if(TH.has(key))return TH.get(key);let u='';try{if(f.map){u=cover(f(),w,h);TH.set(key,u);return u}const x=f(),o=build(x);u=draw(o,w,h,x.q?.62:.7).toDataURL('image/webp',.82);drop(o)}catch(e){console.error(e)}if(TH.size>400)TH.delete(TH.keys().next().value);TH.set(key,u);return u}
// карточки рисуются по очереди, чтобы студия не дёргалась. На странице ждёт <img data-th="ключ">
const FT=new Map();let run=0;
const lazy=(key,f)=>{if(!TH.has(key))FT.set(key,f);return`<img class="thi" data-th="${key}" alt="" ${TH.get(key)?`src="${TH.get(key)}"`:''}>`};
function pump(){if(run)return;const go=()=>{run=0;const t0=performance.now();for(const i of document.querySelectorAll('img[data-th]:not([src])')){const k=i.dataset.th,b=i.getBoundingClientRect();if(b.bottom<-60||b.top>innerHeight+200||!b.width)continue;const f=FT.get(k);if(!f&&!TH.has(k)){i.src='data:,';continue}const u=TH.get(k)||thumb(k,f);i.src=u||'data:,';if(performance.now()-t0>14){run=requestAnimationFrame(go);return}}};run=requestAnimationFrame(go)}
// живое превью: крутится само, пальцем или мышью можно повернуть
class Turn{constructor(cv,x){this.cv=cv;this.a=.6;this.t=0;this.rx=.3;this.D=0;this.set(x);let l=null;cv.style.touchAction='none';cv.onpointerdown=e=>{l=[e.clientX,e.clientY];try{cv.setPointerCapture(e.pointerId)}catch{}};cv.onpointermove=e=>{if(!l)return;this.a-=(e.clientX-l[0])*.012;this.rx=Math.max(-.4,Math.min(1.3,this.rx+(e.clientY-l[1])*.01));l=[e.clientX,e.clientY];this.hold=1.5};cv.onpointerup=cv.onpointercancel=()=>l=null;this.last=performance.now();const f=n=>{if(!cv.isConnected){this.free();return}this.raf=requestAnimationFrame(f);if(n-this.last<30)return;const dt=Math.min(.08,(n-this.last)/1000);this.last=n;this.step(dt)};this.raf=requestAnimationFrame(f)}
 set(x){if(this.o)drop(this.o);this.o=x?build(x):null;this.b=x&&x.b||{};if(this.o){this.to=size(this.o);if(!this.c)this.c=this.to.c.clone()}}
 step(dt){const cv=this.cv,w=cv.clientWidth,h=cv.clientHeight;if(!this.o||w<8||h<8||document.hidden)return;this.t+=dt;if(this.hold>0)this.hold-=dt;else this.a+=dt*.7;const o=this.o,q=Math.min(1,dt*5),D=dist(this.to,null,this.rx,w/h);this.c.lerp(this.to.c,q);this.D+=(D-this.D)*(this.D?q:1);o.bb={c:this.c,s:this.to.s};if(o.anim){const b=this.b,mv=b.walk||b.chase||b.ride?.8:0;o.anim(this.t,mv,!!b.fly||!!(b.ride&&b.ride[0]==='fly'))}const k=Math.min(2,devicePixelRatio||1),W1=Math.round(w*k),H1=Math.round(h*k);if(cv.width!==W1||cv.height!==H1){cv.width=W1;cv.height=H1}const s=draw(o,W1,H1,this.a,this.rx,1,this.D),x=cv.getContext('2d');x.clearRect(0,0,W1,H1);x.drawImage(s,0,0)}
 free(){cancelAnimationFrame(this.raf);if(this.o){drop(this.o);this.o=null}}}

// ── в игре: снаряды, искры, реплики, посадка верхом ──
const SC={fire:'#ff7a1a',ice:'#8fe0ff',laser:'#ff2d5e',ball:'#ffd02e',heart:'#ff6fb0'};
class Live{constructor(w){this.w=w;this.sh=[];this.fx=[];this.pt=0;this.say=new Map()}
 ball(k){const m=new T.Mesh(k==='laser'?W.box:new T.SphereGeometry(.5,12,9),new T.MeshBasicMaterial({color:SC[k]}));if(k!=='laser'){const h=new T.Mesh(new T.SphereGeometry(.5,10,8),new T.MeshBasicMaterial({color:k==='fire'?'#ffd02e':'#ffffff',transparent:true,opacity:.35,depthWrite:false}));h.scale.setScalar(1.7);m.add(h)}m.k=k;this.w.sc.s.add(m);return m}
 spark(p,c,n=16){if(this.fx.length>14||!W.sparkP)return;const q=W.sparkP(p,c,n,5,.55,1);this.w.sc.s.add(q);this.fx.push({q,t:0})}
 step(dt){const w=this.w,ph=w.ph,S=w.sc.s;
  // снаряды
  const L=ph.shots;for(const s of L){if(!s.m){s.m=this.ball(s.k);this.sh.push(s)}const m=s.m;m.position.set(...s.p);if(s.k==='laser'){m.scale.set(.09*s.z,.09*s.z,1.5);m.lookAt(s.p[0]+s.v[0],s.p[1]+s.v[1],s.p[2]+s.v[2])}else m.scale.setScalar(({fire:.42,ice:.36,ball:.42,heart:.4}[s.k])*s.z*(1+Math.sin(s.t*30)*.08))}
  this.sh=this.sh.filter(s=>{if(L.includes(s))return true;S.remove(s.m);if(s.m.geometry!==W.box)s.m.geometry.dispose();if(s.t>=99)this.spark(s.p,SC[s.k]);return false});
  this.fx=this.fx.filter(f=>{f.t+=dt;const k=f.t/.55;f.q.tick?f.q.tick(Math.min(1,k)):0;if(k<1)return true;S.remove(f.q);f.q.geometry.dispose();f.q.material.dispose();return false});
  // лечит — зелёные искры вокруг игрока
  this.pt-=dt;if(this.pt<0&&ph.mods.some(q=>q.hl&&ph.t-q.hl<.2)){this.pt=.35;this.spark([ph.p[0],ph.p[1]+.6,ph.p[2]],'#7df0b4',10)}
  // реплики
  for(const q of ph.mods){const T1=TM.says(q);if(!T1.length||q.hd||!(q.nr<11))continue;const n=this.say.get(q)||0;if(ph.t>n){const m=w.ms[ph.parts.indexOf(q)];this.say.set(q,ph.t+5+Math.random()*5);if(m&&m.deco&&w.bub){const s=w.bub(m.deco,T1[Math.random()*T1.length|0],q.M.hi[1]+.25,1);if(s)s.scale.multiplyScalar(1/(q.z||1))}}}}
 // верхом: свой персонаж и чужие
 ride(){const w=this.w,ph=w.ph,q=ph.ride,me=w.me;const sit=(g,m,z)=>{const s=TM.seat(m);g.sit=[s[0]*z,s[1]*z,s[2]*z,s[1]*z<.8?1:0]};if(q)sit(me,q.M,q.z);else me.sit=null;const bu=(g,y)=>{if(g.bub)g.bub.position.y=y+(g.sit?g.sit[1]:0)};bu(me,1.95);for(const x of w.others.values())bu(x.g,2.6);
  const busy=new Set();for(const x of w.others.values()){const p=x.rd?ph.parts[x.rd-1]:null;if(p&&p.k==='mod'&&p.M){busy.add(p);if(!x.mt||x.mt.of!==p){if(x.mt)w.sc.s.remove(x.mt);x.mt=forPart(p);x.mt.of=p;w.sc.s.add(x.mt)}x.mt.position.copy(x.g.position);x.mt.rotation.y=x.g.rotation.y;x.mt.visible=x.g.visible;x.mt.anim(ph.t,Math.min(1.4,x.sp/6),x.air);sit(x.g,p.M,p.z);if(x.lb)x.lb.position.y=2.3+x.g.sit[1]}else if(x.mt){w.sc.s.remove(x.mt);x.mt=null;x.g.sit=null;if(x.lb)x.lb.position.y=2.3}}
  for(const m of ph.mods){const b=busy.has(m);if(b!==!!m.busy){m.busy=b;const o=w.ms[ph.parts.indexOf(m)];if(o&&o.deco&&!m.hd)o.deco.visible=!b}}}
 free(){for(const s of this.sh)this.w.sc.s.remove(s.m);for(const f of this.fx)this.w.sc.s.remove(f.q);for(const x of this.w.others.values())if(x.mt){this.w.sc.s.remove(x.mt);x.mt=null;x.g.sit=null}this.sh=[];this.fx=[]}}
// поза и место вещи в кадре
function pose(q,g,i,t,dt){const B=q.B;if(!B)return;const y=q.H[1]+q.o[1]+(B.hover&&!q.go?(.35+Math.sin(t*1.6+i)*.5+.5)*B.hover[0]:0);let w=1;if(B.dance){w=1+Math.sin(t*9+i)*.05;g.rotation.z=Math.sin(t*4.5+i)*.12}if(q.bt!=null){const e=t-q.bt;if(e<.4)w=1-.35*Math.sin(e/.4*Math.PI)}const z=q.z;g.scale.set(z*(2-w)**.5,z*w,z*(2-w)**.5);g.position.set(q.H[0]+q.o[0],y+(B.dance?Math.abs(Math.sin(t*4.5+i))*.18*z:0),q.H[2]+q.o[2]);
 if(B.spin&&!q.go)g.rotation.y=(q.m.r||0)+t*B.spin[0]*1.4;else if(q.fa!=null){let d=(q.fa-g.rotation.y)%6.2832;if(d>3.1416)d-=6.2832;if(d<-3.1416)d+=6.2832;g.rotation.y+=d*Math.min(1,dt*(B.ride?7:9))}
 const lean=B.ride&&q.go&&B.ride[0]==='fly'?.12:0;g.rotation.x+=(lean-g.rotation.x)*Math.min(1,dt*4);if(q.sh&&t-q.sh<.18)g.scale.multiplyScalar(1+.08*Math.sin((t-q.sh)/.18*Math.PI));if(!(q.nr>90))g.anim(t+i*.37,q.go||0,q.air||!!(B.fly&&!B.ride))}
return{mesh,forPart,SKIN,thumb,lazy,pump,Turn,Live,pose,draw,build,drop,stage}})();
