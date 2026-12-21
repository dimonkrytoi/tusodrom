// Студия уровней «Башен»: 3D-редактор в духе Roblox Studio (база, блоки, Move/Scale/Rotate, панели, свойства)
(function(root){
const PAL=['#1c1633','#ffffff','#dc1f57','#ffb800','#2fa866','#2f7bff','#8c6bff','#c98b4f'];
const PARTS={cube:['Куб','🟫'],ramp:['Рампа','📐'],ball:['Шар','⚪'],cyl:['Цилиндр','🥫'],cone:['Конус','🔺']};
const OX=6.5,OZ=4;
let T3=null;const th=()=>T3=T3||window.THREE;
const mats={};const M=c=>mats[c]=mats[c]||new (th().MeshStandardMaterial)({color:c,roughness:.6});
function geo(k){const T=th();let g;if(k==='ramp'){const s=new T.Shape();s.moveTo(-.5,0);s.lineTo(.5,0);s.lineTo(.5,1);g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.translate(0,0,-.5)}else if(k==='ball'){g=new T.SphereGeometry(.5,16,12);g.translate(0,.5,0)}else if(k==='cyl'){g=new T.CylinderGeometry(.5,.5,1,16);g.translate(0,.5,0)}else if(k==='cone'){g=new T.ConeGeometry(.5,1,16);g.translate(0,.5,0)}else{g=new T.BoxGeometry(1,1,1);g.translate(0,.5,0)}return g}
const GC={};
function pxBoxes(px){const B=[];for(let y=0;y<12;y++){let x=0;while(x<12){const ch=px[y*12+x];if(ch==='.'){x++;continue}let e=x;while(e+1<12&&px[y*12+e+1]===ch)e++;const w=e-x+1;B.push([((x+e)/2-5.5)*4,(11-y)*4+6,0,w*4,4,10,PAL[+ch]]);x=e+1}}return B}
// собирает 3D-объект уровня. q: {k,x,y,z,sx,sy,sz,ry,c}; x,z в клетках (0..13, 0..8)
function mk(q,dm){const T=th(),g=new T.Group(),D=(root.TD_TD&&root.TD_TD.DECO)||{};let B=D[q.k]?D[q.k].b:dm&&dm[q.k]?pxBoxes(dm[q.k]):null;
 if(B){const sc=.04,w=new T.Group();for(const b of B){const m=new T.Mesh(GC.box=GC.box||new T.BoxGeometry(1,1,1),M(b[6]));m.scale.set(b[3]*sc,b[4]*sc,b[5]*sc);m.position.set(b[0]*sc,b[1]*sc,b[2]*sc);m.castShadow=true;w.add(m)}g.add(w)}
 else{const k=PARTS[q.k]?q.k:'cube',m=new T.Mesh(GC[k]=GC[k]||geo(k),M(q.c||'#c98b4f'));m.castShadow=m.receiveShadow=true;g.add(m)}
 g.scale.set(q.sx||1,q.sy||1,q.sz||1);g.rotation.y=(q.ry||0)*Math.PI/180;g.position.set(q.x-OX,q.y||0,q.z-OZ);g.userData.q=q;return g}
const num=(v,a,b,d)=>{v=+v;return Number.isFinite(v)?Math.max(a,Math.min(b,v)):d};

// ---- редактор ----
function open(T,o){const Th=th(),W=14,H=9;
 const host=document.createElement('div');host.id='stud';host.style.cssText='position:fixed;inset:0;z-index:60;background:#1c1633;color:#fff;display:grid;grid-template-rows:auto 1fr auto;font:14px/1.3 system-ui,sans-serif';
 const bs='background:#3a2f66;color:#fff;border:0;border-radius:6px;padding:6px 9px;margin:2px;cursor:pointer;font:inherit;min-height:34px',bsa='background:#dc1f57';
 host.innerHTML=`<div id="stb" style="display:flex;flex-wrap:wrap;align-items:center;gap:2px;padding:4px 8px;background:#2b2250"></div>
 <div style="display:grid;grid-template-columns:minmax(120px,170px) 1fr minmax(150px,210px);min-height:0"><div id="stl" style="overflow:auto;padding:6px;background:#2b2250"></div><div style="position:relative;min-width:0"><canvas id="stc" style="width:100%;height:100%;display:block;touch-action:none"></canvas><div id="sth" style="position:absolute;left:8px;bottom:6px;font-size:12px;opacity:.8;pointer-events:none"></div></div><div id="str" style="overflow:auto;padding:6px;background:#2b2250"></div></div>
 <div style="padding:4px 8px;font-size:12px;background:#2b2250;opacity:.9">Тяни пустое место: камера. Колёсико: приблизить. Del: удалить, Ctrl+Z: назад, Ctrl+D: копия.</div>`;
 const st=document.createElement('style');st.textContent='#stud input,#stud select{color:#1c1633;background:#fff;border:0;border-radius:6px;padding:4px;font:inherit}';host.append(st);document.body.append(host);
 const cv=host.querySelector('#stc'),TB=root.TD_WORLD,sc=new TB.Scene(cv,0),s=sc.s;sc.light(new Th.Vector3(0,0,0));
 T.obj=T.obj||[];T.circ=T.circ||[];
 // база
 const fc=document.createElement('canvas');fc.width=W*32;fc.height=H*32;const fx=fc.getContext('2d');for(let i=0;i<W;i++)for(let j=0;j<H;j++){fx.fillStyle=(i+j)%2?'#5fae4c':'#68b955';fx.fillRect(i*32,j*32,32,32)}
 const ft=new Th.CanvasTexture(fc);ft.magFilter=Th.NearestFilter;
 const base=new Th.Mesh(new Th.BoxGeometry(W,.4,H),[M('#5a8f4a'),M('#5a8f4a'),new Th.MeshStandardMaterial({map:ft,roughness:.8}),M('#5a8f4a'),M('#5a8f4a'),M('#5a8f4a')]);base.position.y=-.2;base.receiveShadow=true;s.add(base);
const TPL=root.TD_TD.TPL;function paint(i){const t=TPL[i]||TPL[0];fx.clearRect(0,0,fc.width,fc.height);for(let a=0;a<W;a++)for(let b=0;b<H;b++){fx.fillStyle=(a+b)%2?t.c[0]:t.c[1];fx.fillRect(a*32,b*32,32,32)}ft.needsUpdate=true;sc.theme(t.th)}
 const roadG=new Th.Group(),objG=new Th.Group(),circG=new Th.Group();s.add(roadG,objG,circG);
 const sel=new Th.BoxHelper(new Th.Object3D(),'#ffe14a');sel.visible=false;s.add(sel);
 const cell=new Th.Mesh(new Th.BoxGeometry(.96,.05,.96),new Th.MeshBasicMaterial({color:'#2fd27a',transparent:true,opacity:.5}));cell.visible=false;s.add(cell);
 let yaw=.5,pit=.9,dist=15,cur=null,tool='sel',pend=null,hist=[],drag=null,dead=0;const gm=new Map();
 const snap=v=>Math.round(v*2)/2;
 const road=()=>{const set=new Set(),P=T.path;for(let i=1;i<P.length;i++){const[a,b]=P[i-1],[c,d]=P[i];for(let k=0;k<=Math.abs(c-a)+Math.abs(d-b);k++)set.add((a+Math.sign(c-a)*k)+','+(b+Math.sign(d-b)*k))}return set};
 function rebuild(){roadG.clear();for(const c of road()){const[x,z]=c.split(',').map(Number);if(x<0||x>13)continue;const m=new Th.Mesh(new Th.BoxGeometry(.98,.06,.98),M('#8a6bb8'));m.position.set(x-OX,.03,z-OZ);roadG.add(m)}
  circG.clear();for(const[x,z,w,n]of T.circ){const r=new Th.Mesh(new Th.TorusGeometry(.38,.06,6,24),new Th.MeshBasicMaterial({color:'#ffb800'}));r.rotation.x=Math.PI/2;r.position.set(x-OX,.12,z-OZ);circG.add(r)}
  objG.clear();gm.clear();for(const q of T.obj){const g=mk(q,o.dm());gm.set(q,g);objG.add(g)}upd()}
 function upd(){if(cur&&!T.obj.includes(cur))cur=null;if(cur){sel.setFromObject(gm.get(cur));sel.visible=true}else sel.visible=false;panel();hint()}
 const snapH=()=>JSON.stringify([T.obj,T.circ,T.path]);
 const push=()=>{hist.push(snapH());if(hist.length>40)hist.shift()};
 const undo=()=>{const h=hist.pop();if(!h)return;const[a,b,c]=JSON.parse(h);T.obj=a;T.circ=b;T.path=c;cur=null;rebuild()};
 const hint=()=>host.querySelector('#sth').textContent=pend?'Кликни по базе, чтобы поставить: '+pendName():tool==='road'?'Дорога: клетки подряд, от левого края до правого':cur?'Выбрано: '+(PARTS[cur.k]?PARTS[cur.k][0]:(root.TD_TD.DECO[cur.k]||{n:'вещь'}).n):'';
 const pendName=()=>pend==='circle'?'круг-призыв':PARTS[pend]?PARTS[pend][0]:(root.TD_TD.DECO[pend]||{n:'вещь'}).n;
 // панели
 function bar(){const b=host.querySelector('#stb'),t=(k,l)=>`<button style="${bs};${tool===k?bsa:''}" data-t="${k}">${l}</button>`;
  b.innerHTML=`<select id="sttpl" aria-label="Карта" style="min-height:34px">${TPL.map((q,i)=>`<option value="${i}" ${(T.tpl||0)===i?'selected':''}>🗺 ${q.n}</option>`).join('')}</select>`+t('sel','↔ Двигать')+t('scale','⤢ Размер')+t('rot','⟳ Поворот')+t('road','🛣 Дорога')+`<button style="${bs}" data-a="undo">↶ Назад</button><button style="${bs}" data-a="del">🗑</button><button style="${bs}" data-a="dup">⧉</button><span style="flex:1"></span><button style="${bs}" data-a="models">🎨 Модельки</button><button style="${bs}" data-a="play">▶ Тест</button><button style="${bs};${bsa}" data-a="save">💾 Выпустить</button><button style="${bs}" data-a="close">✕</button>`}
 function toolbox(){const L=host.querySelector('#stl'),B=o.tb(),D=root.TD_TD.DECO,hol={};for(const[k,v]of Object.entries(D))(hol[v.h]=hol[v.h]||[]).push([k,v.e+' '+v.n]);if(B&&B.items)for(const it of B.items)(hol[it.hol]=hol[it.hol]||[]).push([it.id,'🧩 '+it.name]);
  const bt=(k,t)=>`<button style="${bs};width:100%;text-align:left;${pend===k?bsa:''}" data-p="${k}">${t}</button>`;
  let h='<b>Тулбокс</b><div style="opacity:.7;font-size:12px;margin:4px 0">Блоки</div>'+Object.entries(PARTS).map(([k,v])=>bt(k,v[1]+' '+v[0])).join('');
  if(B&&B.can){h+='<div style="opacity:.7;font-size:12px;margin:6px 0 2px">Скрипты</div>'+bt('circle','⭕ Круг-призыв')+`<div style="font-size:12px">Волна <input id="stw" type="number" min="1" max="15" value="${T.cw||3}" style="width:48px"> Врагов <input id="stk" type="number" min="1" max="10" value="${T.ck||4}" style="width:48px"></div>`;
   for(const[k,a]of Object.entries(hol))h+=`<div style="opacity:.7;font-size:12px;margin:6px 0 2px">${k}</div>`+a.map(([id,t])=>bt(id,t)).join('');h+=`<button style="${bs};width:100%;margin-top:8px" data-a="mine">＋ Своя вещь</button>`}
  else h+='<p style="font-size:12px;opacity:.8">Праздничный декор и круг-призыв открывает админ. Напиши ему свой ник.</p>';
  L.innerHTML=h;L.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{pend=pend===b.dataset.p?null:b.dataset.p;if(pend)tool='sel';cur=null;bar();toolbox();upd()});const w=L.querySelector('#stw'),k=L.querySelector('#stk');if(w)w.onchange=()=>T.cw=num(w.value,1,15,3);if(k)k.onchange=()=>T.ck=num(k.value,1,10,4)}
 function panel(){const R=host.querySelector('#str');if(!cur){R.innerHTML=`<b>Свойства</b><p style="font-size:12px;opacity:.8">Выбери объект на базе. Дорога: ${T.path.length>2?'есть':'пока нет'}. Объектов: ${T.obj.length}/80.</p><label style="font-size:12px">Название<br><input id="stn" maxlength="28" value="${(T.name||'').replace(/"/g,'&quot;')}" style="width:100%"></label><label style="font-size:12px">Сложность<br><select id="std">${['Легко','Нормально','Жесть'].map((n,i)=>`<option value="${i}" ${T.diff===i?'selected':''}>${n}</option>`).join('')}</select></label>`;R.querySelector('#stn').onchange=e=>T.name=e.target.value;R.querySelector('#std').onchange=e=>T.diff=+e.target.value;return}
  const f=(k,l,st,a,b)=>`<label style="display:flex;justify-content:space-between;align-items:center;font-size:12px;margin:2px 0">${l}<input data-f="${k}" type="number" step="${st}" min="${a}" max="${b}" value="${Math.round(cur[k]*100)/100}" style="width:70px"></label>`;
  R.innerHTML=`<b>${PARTS[cur.k]?PARTS[cur.k][0]:'Вещь'}</b>${f('x','X',.5,-.5,13.5)}${f('y','Высота',.5,0,6)}${f('z','Z',.5,-.5,8.5)}${f('sx','Размер X',.1,.2,8)}${f('sy','Размер Y',.1,.2,8)}${f('sz','Размер Z',.1,.2,8)}${f('ry','Поворот °',15,0,360)}${PARTS[cur.k]?`<div style="margin-top:6px">${PAL.map(c=>`<button data-c="${c}" style="width:26px;height:26px;border:${cur.c===c?'2px solid #fff':'0'};border-radius:5px;background:${c};margin:1px;cursor:pointer"></button>`).join('')}</div>`:''}`;
  R.querySelectorAll('[data-f]').forEach(i=>i.onchange=()=>{push();const k=i.dataset.f;cur[k]=k==='ry'?((+i.value%360)+360)%360:num(i.value,+i.min,+i.max,cur[k]);rebuild()});R.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{push();cur.c=b.dataset.c;rebuild()})}
 // действия
 const act={undo,del:()=>{if(!cur)return;push();T.obj.splice(T.obj.indexOf(cur),1);cur=null;rebuild()},dup:()=>{if(!cur||T.obj.length>=80)return;push();const q={...cur,x:Math.min(13.5,cur.x+1)};T.obj.push(q);cur=q;rebuild()},
  close:()=>o.close(),save:()=>o.save(),play:()=>o.play(),models:()=>o.models(),mine:()=>o.mine()};
 host.querySelector('#stb').onchange=e=>{if(e.target.id!=='sttpl')return;const i=+e.target.value;T.tpl=i;paint(i);if(!T.obj.length&&TPL[i].obj.length){push();T.obj=TPL[i].obj.map(q=>({...q}));rebuild()}else o.toast('Карта сменилась. Объекты не тронул')};
 host.querySelector('#stb').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.t){tool=b.dataset.t;pend=null;bar();toolbox();hint()}else if(b.dataset.a)act[b.dataset.a]()};
 // камера
 const ray=new Th.Raycaster(),pl=new Th.Plane(new Th.Vector3(0,1,0),0),V=new Th.Vector3();
 const ndc=e=>{const b=cv.getBoundingClientRect();ray.setFromCamera(new Th.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),sc.cam)};
 const ground=(e,y=0)=>{ndc(e);pl.constant=-y;return ray.ray.intersectPlane(pl,V)?V.clone():null};
 const cellOf=p=>{const x=Math.round(p.x+OX),z=Math.round(p.z+OZ);return x>=0&&x<W&&z>=0&&z<H?[x,z]:null};
 const pick=e=>{ndc(e);const hit=ray.intersectObjects(objG.children,true)[0];if(!hit)return null;let g=hit.object;while(g&&!g.userData.q)g=g.parent;return g?g.userData.q:null};
 const pathAdd=(x,y)=>{const p=T.path;if(!p.length){if(x!==0)return'Начинай с левого столбца';p.push([-1,y],[0,y]);return''}const[a,b]=p[p.length-1];if(a===14)return'Дорога уже дошла до края';if(x===a&&y===b)return'';if(x!==a&&y!==b)return'Только по прямой от последней клетки';p.push([x,y]);if(x===13)p.push([14,y]);if(p.length>16){p.pop();return'Слишком много поворотов'}return''};
 cv.oncontextmenu=e=>e.preventDefault();
 cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);const px=e.clientX,py=e.clientY;
  if(e.button===2){drag={m:'cam',px,py};return}
  if(tool==='road'){const p=ground(e),c=p&&cellOf(p);if(c){push();const er=pathAdd(c[0],c[1]);if(er){hist.pop();o.toast(er)}else rebuild()}return}
  if(pend){const p=ground(e);if(!p)return;if(pend==='circle'){const c=cellOf(p);if(!c||!road().has(c[0]+','+c[1]))return o.toast('Круг ставь на дорогу');push();const w=num(host.querySelector('#stw')&&host.querySelector('#stw').value,1,15,3),n=num(host.querySelector('#stk')&&host.querySelector('#stk').value,1,10,4);T.circ.push([c[0],c[1],w,n]);if(T.circ.length>5)T.circ.shift();pend=null;bar();toolbox();rebuild();return}
   if(T.obj.length>=80)return o.toast('Максимум 80 объектов');push();const q={k:pend,x:num(snap(p.x+OX),-.5,13.5,0),y:0,z:num(snap(p.z+OZ),-.5,8.5,0),sx:1,sy:1,sz:1,ry:0,c:'#c98b4f'};if(pend==='cube'){q.sx=2;q.sz=2}T.obj.push(q);cur=q;pend=null;bar();toolbox();rebuild();return}
  const q=pick(e);if(q){cur=q;upd();push();drag={m:tool,q,px,py,s0:{...q},mv:0,p0:ground(e,q.y)}}else{cur=null;upd();drag={m:'cam',px,py}}};
 cv.onpointermove=e=>{if(!drag){const p=ground(e),c=p&&cellOf(p);cell.visible=!!(c&&(tool==='road'||pend==='circle'));if(c)cell.position.set(c[0]-OX,.06,c[1]-OZ);return}
  const dx=e.clientX-drag.px,dy=e.clientY-drag.py;
  if(drag.m==='cam'){yaw-=dx*.006;pit=Math.max(.15,Math.min(1.5,pit+dy*.006));drag.px=e.clientX;drag.py=e.clientY;return}
  const q=drag.q;drag.mv+=Math.abs(dx)+Math.abs(dy);
  if(drag.m==='sel'){const p=ground(e,q.y);if(p&&drag.p0){q.x=num(snap(drag.s0.x+p.x-drag.p0.x),-.5,13.5,q.x);q.z=num(snap(drag.s0.z+p.z-drag.p0.z),-.5,8.5,q.z)}}
  else if(drag.m==='scale'){const k=Math.max(.2,1+dx*.01),y=Math.max(.2,1-dy*.01);q.sx=num(drag.s0.sx*k,.2,8,1);q.sz=num(drag.s0.sz*k,.2,8,1);q.sy=num(drag.s0.sy*y,.2,8,1)}
  else if(drag.m==='rot'){q.ry=((Math.round((drag.s0.ry+dx*1.2)/15)*15)%360+360)%360}
  const g=gm.get(q);if(g){g.position.set(q.x-OX,q.y,q.z-OZ);g.scale.set(q.sx,q.sy,q.sz);g.rotation.y=q.ry*Math.PI/180;sel.setFromObject(g)}};
 cv.onpointerup=()=>{if(drag&&drag.q){if(drag.mv<3)hist.pop();else panel()}drag=null};
 cv.onwheel=e=>{e.preventDefault();dist=Math.max(6,Math.min(30,dist*(e.deltaY>0?1.1:.9)))};
 const key=e=>{if(/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName))return;if(e.key==='Delete'||e.key==='Backspace'){act.del();e.preventDefault()}else if((e.ctrlKey||e.metaKey)&&e.key==='z'){undo();e.preventDefault()}else if((e.ctrlKey||e.metaKey)&&e.key==='d'){act.dup();e.preventDefault()}else if(cur&&/Arrow/.test(e.key)){push();const d=.5;if(e.key==='ArrowLeft')cur.x=num(cur.x-d,-.5,13.5,cur.x);if(e.key==='ArrowRight')cur.x=num(cur.x+d,-.5,13.5,cur.x);if(e.key==='ArrowUp')cur.z=num(cur.z-d,-.5,8.5,cur.z);if(e.key==='ArrowDown')cur.z=num(cur.z+d,-.5,8.5,cur.z);rebuild();e.preventDefault()}};
 addEventListener('keydown',key);
 let raf=0;const loop=()=>{if(dead)return;raf=requestAnimationFrame(loop);sc.cam.position.set(Math.sin(yaw)*Math.cos(pit)*dist,Math.sin(pit)*dist,Math.cos(yaw)*Math.cos(pit)*dist);sc.cam.lookAt(0,0,0);if(cur&&drag)sel.update();sc.r.render(s,sc.cam)};
 paint(T.tpl||0);bar();toolbox();rebuild();loop();
 const ctl={scr(x,z,y=0){const v=new Th.Vector3(x-OX,y,z-OZ).project(sc.cam),b=cv.getBoundingClientRect();return[b.left+(v.x+1)/2*b.width,b.top+(1-v.y)/2*b.height]},refresh(){toolbox();rebuild()},free(){dead=1;cancelAnimationFrame(raf);removeEventListener('keydown',key);try{sc.free()}catch{}host.remove()}};root.TD_STUDIO.cur=ctl;return ctl}
root.TD_STUDIO={mk,open,PARTS,PAL};
})(window);
