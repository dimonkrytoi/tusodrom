// «Бунт барахла» — товер-дефенс. Тут только правила и цифры, графика в tdview.js
(function(root){
const K='#1c1633',M=(...a)=>[a,[-a[0],...a.slice(1)]];
// need — вещь из магазина, которая открывает юнита. t: shot, splash, melee, slow, farm, king, multi, line
const UNITS={
 me:{n:'Ты сам',d:'Кидается тапками. Выглядит как твой персонаж.',c:100,dmg:6,r:4.6,cd:.65,t:'shot'},
 jock:{n:'Качок',d:'Лупит всех вокруг, но только вплотную.',c:150,dmg:9,r:2.3,cd:.9,t:'melee',av:{sk:3,r:'r0',f:'f2',s:'s0',p:'p2'}},
 ice:{n:'Мороженщик',d:'Почти не бьёт, зато замедляет толпу.',c:130,dmg:2,r:3.6,cd:.8,t:'slow',av:{sk:5,r:'r2',f:'f1',s:'s3',p:'p0'}},
 kid:{n:'Пацан с рогаткой',d:'Стреляет очень быстро.',need:'h3',c:190,dmg:4.5,r:4.8,cd:.26,t:'shot',av:{sk:1,r:'r1',f:'f3',h:'h3',s:'s4',p:'p0'}},
 build:{n:'Строитель',d:'Швыряет кирпичи, задевает соседей.',need:'h5',c:260,dmg:16,r:4.8,cd:1.25,t:'splash',sp:1.5,av:{sk:2,r:'r1',f:'f0',h:'h5',s:'s4',p:'p5'}},
 snipe:{n:'Снайпер',d:'Редко, но больно и через полкарты. Броня ему пофиг.',need:'f5',c:340,dmg:52,r:9.5,cd:1.9,t:'shot',ap:1,av:{sk:0,r:'r1',f:'f5',s:'s8',p:'p1'}},
 cook:{n:'Повар',d:'Не дерётся. Каждую волну приносит деньги.',need:'h10',c:250,dmg:0,r:0,cd:9,t:'farm',inc:60,av:{sk:1,r:'r0',f:'f1',h:'h10',s:'s3',p:'p2'}},
 rock:{n:'Рокер',d:'Долбит звуком по всем вокруг.',need:'b3',c:380,dmg:15,r:3.7,cd:.8,t:'melee',av:{sk:0,r:'r4',f:'f8',s:'s7',p:'p1',b:'b3'}},
 knight:{n:'Рыцарь',d:'Рубит одного, зато почти насмерть.',need:'s9',c:480,dmg:88,r:2.6,cd:.95,t:'shot',ap:1,av:{sk:1,r:'r1',f:'f2',h:'h1',s:'s9',p:'p2',b:'b4'}},
 egg:{n:'Тусик',d:'Бьёт сразу троих.',need:'c1',c:540,dmg:21,r:5.4,cd:.5,t:'multi',av:{c:'c1',s:'s1',h:'h6'}},
 jet:{n:'Ракетчик',d:'Ракета с большим взрывом.',need:'b7',c:700,dmg:74,r:7,cd:1.7,t:'splash',sp:2.2,av:{sk:2,r:'r1',f:'f5',h:'h5',s:'s10',p:'p1',b:'b7'}},
 king:{n:'Король',d:'Соседи рядом бьют на 35% сильнее. И сам стреляет.',need:'h12',c:800,dmg:34,r:4.6,cd:.7,t:'king',av:{sk:0,r:'r3',f:'f1',h:'h12',s:'s11',p:'p7',b:'b2'}},
 volc:{n:'Вулкан',d:'Заливает лавой всё вокруг.',need:'h13',c:1000,dmg:34,r:4.4,cd:.5,t:'melee',ap:1,av:{sk:3,r:'r0',f:'f8',h:'h13',s:'s0',p:'p6'}},
 train:{n:'Экспресс',d:'Только у хозяина. Пролетает насквозь всю толпу.',need:'s90',own:1,c:600,dmg:64,r:6.5,cd:1.1,t:'line',ap:1,av:{sk:3,r:'r1',f:'f2',h:'h90',s:'s90',p:'p90',b:'b90'}}
};
// враги: коробки в тех же координатах, что и персонаж
const eyes=(x,y,z,s=7)=>[...M(x,y,z,s,s,1,'#ffffff'),...M(x-1,y-1,z+.8,s*.5,s*.55,1,K),...M(x,y+s*.75,z+.6,s+2,2.4,1.5,K)];
const FOES={
 sock:{n:'Вонючий носок',hp:20,v:1.5,g:8,l:1,s:.8,b:[[0,24,0,20,40,16,'#f4f1fa'],[0,38,0,20.600,5,16.600,'#dc1f57'],[0,7,10,20,14,22,'#f4f1fa'],[0,7,21,20.500,14.500,5,'#9aa5b8'],...eyes(5,27,8.500)]},
 clock:{n:'Будильник',hp:15,v:2.7,g:8,l:1,s:.8,b:[[0,26,0,36,36,12,'#dc1f57'],[0,26,6.500,28,28,1,'#fff4d6'],...M(12,48,0,14,9,10,'#ffb800'),...M(11,4,0,5,9,5,K),...eyes(6,29,7.200,6),[0,18,7.500,12,2.500,1,K]]},
 iron:{n:'Утюг',hp:62,v:1.15,g:15,l:1,arm:4,s:.95,b:[[0,5,0,34,8,52,'#c4cede'],[0,16,-2,28,15,40,'#2f7bff'],[0,34,-2,9,6,36,'#1f4fae'],[0,27,12,9,12,7,'#1f4fae'],[0,27,-16,9,12,7,'#1f4fae'],...eyes(7,17,18.500)]},
 vac:{n:'Пылесос',hp:105,v:1.25,g:20,l:2,heal:1,s:1,b:[[0,18,0,36,26,42,'#2fa866'],[0,33,-4,26,6,26,'#1f7d49'],...M(19,9,-6,5,18,18,K),[0,34,24,9,9,18,'#4a5266'],[0,17,32,9,36,7,'#4a5266'],[0,3,36,28,6,14,'#1f7d49'],...eyes(10,22,21.500)]},
 fridge:{n:'Холодильник',hp:390,v:.8,g:50,l:4,arm:2,s:1.15,b:[[0,38,0,40,72,32,'#e4ecf7'],[0,52,16.200,38,1.500,1,'#9aa5b8'],[14,62,17,3,14,3,'#7d889c'],[14,36,17,3,20,3,'#7d889c'],...eyes(8,42,16.600,8),[-2,28,17,16,3,1,K]]},
 sofa:{n:'Диван-батя',hp:900,v:.62,g:260,l:10,arm:3,boss:1,s:1.7,b:[[0,14,0,74,18,36,'#8c6bff'],[0,36,-13,74,30,12,'#7350ea'],...M(36,22,2,12,28,38,'#6440d8'),...M(16,25,4,30,6,28,'#b79bff'),...eyes(11,40,-6,10),[0,27,18.500,24,4,1,K],...M(30,2.500,12,6,6,6,K)]},
 wash:{n:'Стиралка-убийца',hp:2300,v:.5,g:500,l:20,arm:5,boss:1,spawn:1,s:1.9,b:[[0,32,0,56,60,44,'#ffffff'],[0,57,22.500,56,10,1.500,'#c4cede'],[0,28,22.800,36,36,1.500,'#7d889c'],[0,28,23.800,27,27,1.500,'#35b6ff'],[0,22,24.800,27,9,1,'#dc1f57'],...eyes(9,46,24.500,9),...[-9,0,9].map(x=>[x,17.500,25.400,5,5,1,'#ffffff']),...M(22,2,14,8,5,8,K)]}
};
// карты: углы дороги на поле 14×9
const DECO={
 tree:{n:'Ёлка',e:'🎄',h:'Новый год',b:[[0,3,0,4,6,4,'#7a4a2b'],[0,10,0,18,6,18,'#2fa866'],[0,16,0,13,6,13,'#2fa866'],[0,22,0,8,6,8,'#2fa866'],[0,27,0,4,4,4,'#ffb800'],[5,12,6,3,3,3,'#dc1f57'],[-5,18,5,3,3,3,'#2f7bff']]},
 snow:{n:'Снеговик',e:'⛄',h:'Новый год',b:[[0,6,0,16,12,16,'#ffffff'],[0,16,0,12,10,12,'#ffffff'],[0,24,0,8,8,8,'#ffffff'],[0,24,5,2,2,4,'#ff7a1a'],[0,30,0,9,4,9,'#1c1633'],[-2,25,4.2,1.5,1.5,1,'#1c1633'],[2,25,4.2,1.5,1.5,1,'#1c1633']]},
 pump:{n:'Тыква',e:'🎃',h:'Хэллоуин',b:[[0,6,0,16,12,16,'#ff7a1a'],[0,13,0,3,4,3,'#2fa866'],[-3,8,8.5,3,3,1,'#1c1633'],[3,8,8.5,3,3,1,'#1c1633'],[0,4,8.5,7,2,1,'#1c1633']]},
 star:{n:'Звезда',e:'⭐',h:'23 февраля',b:[[0,5,0,3,10,3,'#7a4a2b'],[0,16,0,12,12,3,'#ffb800'],[0,16,0,4,20,3,'#ffb800'],[0,16,0,20,4,3,'#ffb800']]},
 flow:{n:'Цветок',e:'🌸',h:'8 марта',b:[[0,5,0,2,10,2,'#2fa866'],[0,12,0,4,4,4,'#ffb800'],[0,12,0,12,4,3,'#ff6aa8'],[0,12,0,4,12,3,'#ff6aa8']]},
 egg:{n:'Яйцо',e:'🥚',h:'Пасха',b:[[0,6,0,10,12,10,'#8c6bff'],[0,6,0,10.5,3,10.5,'#ffb800'],[0,11,0,10.5,2,10.5,'#ffffff']]},
 cake:{n:'Торт',e:'🎂',h:'День рождения',b:[[0,4,0,18,8,18,'#c98b4f'],[0,10,0,18.5,4,18.5,'#ffffff'],[0,15,0,2,6,2,'#dc1f57'],[0,19,0,2,2,2,'#ffb800']]},
 sun:{n:'Солнце',e:'☀️',h:'Лето',b:[[0,5,0,3,10,3,'#7a4a2b'],[0,18,0,14,14,3,'#ffb800'],[0,18,0,22,4,2,'#ffb800'],[0,18,0,4,22,2,'#ffb800']]}
};
const MAPS=[
 {n:'Кухня',d:'Легко',mul:.45,win:40,th:0,p:[[-1,1],[11,1],[11,4],[2,4],[2,7],[14,7]]},
 {n:'Коридор',d:'Нормально',mul:.58,win:80,th:2,p:[[-1,7],[3,7],[3,1],[7,1],[7,7],[11,7],[11,2],[14,2]]},
 {n:'Балкон',d:'Жесть',mul:.72,win:150,th:3,p:[[-1,4],[4,4],[4,1],[10,1],[10,7],[7,7],[7,4],[14,4]]},
 {n:'Лобби',d:'Легко',mul:.5,win:60,th:5,p:[[-1,4],[2,4],[2,1],[6,1],[6,7],[10,7],[10,1],[13,1],[13,4],[14,4]],
  obj:[{k:'cube',x:0,z:7,sx:2,sy:.6,sz:1.2,c:'#2f7bff'},{k:'cube',x:0,z:8,sx:2,sy:1,sz:.4,c:'#2f7bff'},{k:'cyl',x:4,z:4,sx:1.2,sy:.5,sz:1.2,c:'#ffb800'},{k:'ball',x:4,z:4,y:.5,sx:.7,sy:.7,sz:.7,c:'#dc1f57'},{k:'cube',x:8,z:3,sx:1,sy:.4,sz:1,c:'#2fa866'},{k:'cube',x:12,z:7,sx:2,sy:.6,sz:1.2,c:'#8c6bff'},{k:'cube',x:12,z:8,sx:2,sy:1,sz:.4,c:'#8c6bff'},{k:'cone',x:12,z:0,sx:.8,sy:1.4,sz:.8,c:'#2fa866'},{k:'cone',x:0,z:0,sx:.8,sy:1.4,sz:.8,c:'#2fa866'},{k:'star',x:8,z:5}]},
 {n:'Снежная гора',d:'Тяжело',mul:.85,win:200,th:4,p:[[-1,0],[12,0],[12,3],[1,3],[1,6],[12,6],[12,8],[14,8]],
  obj:[{k:'tree',x:2,z:1},{k:'tree',x:6,z:1},{k:'snow',x:9,z:1},{k:'tree',x:13,z:2},{k:'snow',x:5,z:4},{k:'tree',x:9,z:4},{k:'tree',x:0,z:5},{k:'snow',x:3,z:7},{k:'tree',x:7,z:8},{k:'snow',x:11,z:7},{k:'ball',x:13,z:5,sx:1.4,sy:1.4,sz:1.4,c:'#ffffff'}]}
];
for(const m of MAPS)if(m.obj){m.obj.forEach(q=>Object.assign(q,{y:q.y||0,sx:q.sx||1,sy:q.sy||1,sz:q.sz||1,ry:q.ry||0,c:q.c||'#c98b4f'}));m.dec=m.obj.map(q=>[q.x,q.z])}
const TPL=[
 {n:'Базплейт',th:0,fl:5,c:['#5fae4c','#68b955'],obj:[]},
 {n:'Снежная',th:4,fl:4,c:['#f2f8ff','#dcebfa'],obj:[{k:'tree',x:0,z:0},{k:'tree',x:13,z:0},{k:'snow',x:3,z:0},{k:'tree',x:7,z:8},{k:'snow',x:12,z:8},{k:'tree',x:0,z:8},{k:'ball',x:13,z:4,sx:1.4,sy:1.4,sz:1.4,c:'#ffffff'}]},
 {n:'Лобби',th:5,fl:3,c:['#f4efe2','#e8dfc9'],obj:[{k:'cube',x:0,z:7,sx:2,sy:.6,sz:1.2,c:'#2f7bff'},{k:'cube',x:0,z:8.4,sx:2,sy:1,sz:.4,c:'#2f7bff'},{k:'cube',x:12,z:7,sx:2,sy:.6,sz:1.2,c:'#8c6bff'},{k:'cube',x:12,z:8.4,sx:2,sy:1,sz:.4,c:'#8c6bff'},{k:'cone',x:0,z:0,sx:.8,sy:1.4,sz:.8,c:'#2fa866'},{k:'cone',x:13,z:0,sx:.8,sy:1.4,sz:.8,c:'#2fa866'},{k:'star',x:6,z:8}]},
 {n:'Ночь',th:3,fl:2,c:['#4c5da2','#44549a'],obj:[{k:'pump',x:0,z:0},{k:'pump',x:13,z:8},{k:'star',x:13,z:0},{k:'star',x:0,z:8}]},
 {n:'Вулкан',th:1,fl:6,c:['#5a2a2a','#4a2222'],obj:[{k:'cone',x:0,z:8,sx:2.4,sy:2.6,sz:2.4,c:'#3a1a1a'},{k:'cone',x:13,z:0,sx:2,sy:2,sz:2,c:'#3a1a1a'},{k:'ball',x:7,z:8,sx:.9,sy:.7,sz:.9,c:'#ff7a1a'}]}
];
for(const t of TPL)t.obj.forEach(q=>Object.assign(q,{y:q.y||0,sx:q.sx||1,sy:q.sy||1,sz:q.sz||1,ry:q.ry||0,c:q.c||'#c98b4f'}));
const W=14,H=9;
const WAVES=[[['sock',8,.9]],[['sock',13,.7]],[['sock',8,.7],['clock',6,.6]],[['iron',4,1.6],['sock',10,.5]],[['clock',16,.45]],[['iron',7,1.2],['clock',8,.5]],[['vac',4,1.6],['sock',18,.4]],[['sofa',1,1],['sock',10,.8]],[['fridge',3,2.6],['clock',14,.4]],[['iron',14,.7],['vac',4,1.4]],[['clock',32,.27]],[['fridge',6,1.8],['vac',5,1.2]],[['iron',22,.45],['sock',26,.25]],[['sofa',2,5],['fridge',5,1.8],['clock',20,.4]],[['wash',1,1],['vac',6,2],['iron',14,1]]];
const endless=w=>{const m=1+.35*Math.floor((w-1)/WAVES.length);return WAVES[(w-1)%WAVES.length].map(([k,n,g])=>[k,Math.ceil(n*m),Math.max(.22,g*.92)])};
class Sim{
  constructor(map,own){this.map=MAPS[map];this.mi=map;this.own=own;this.money=320;this.life=20;this.wave=0;this.units=[];this.foes=[];this.q=[];this.t=0;this.ev=[];this.on=false;this.over=null;this.id=1;const P=this.map.p;this.seg=[];this.len=0;this.road=new Set();
    for(let i=1;i<P.length;i++){const[a,b]=P[i-1],[c,d]=P[i],l=Math.abs(c-a)+Math.abs(d-b);this.seg.push({a,b,dx:Math.sign(c-a),dz:Math.sign(d-b),l,s:this.len});this.len+=l;for(let k=0;k<=l;k++)this.road.add((a+Math.sign(c-a)*k)+','+(b+Math.sign(d-b)*k))}this.blk=new Set((this.map.dec||[]).map(q=>q[0]+','+q[1]))}
  dist(x,z){for(const s of this.seg){for(let k=0;k<=s.l;k++)if(s.a+s.dx*k===x&&s.b+s.dz*k===z)return s.s+k}return 0}
  has(k){const u=UNITS[k];return!u.need||this.own.includes(u.need)}
  at(d){let s=this.seg[0];for(const x of this.seg)if(d>=x.s)s=x;const k=Math.min(d-s.s,s.l);return{x:s.a+s.dx*k,z:s.b+s.dz*k,dx:s.dx,dz:s.dz}}
  free(x,z){return Number.isInteger(x)&&Number.isInteger(z)&&x>=0&&z>=0&&x<W&&z<H&&!this.road.has(x+','+z)&&!this.blk.has(x+','+z)&&!this.units.some(u=>u.x===x&&u.z===z)}
  place(k,x,z){const U=UNITS[k];if(!U||!this.has(k)||this.over)return'Этот юнит закрыт';if(this.money<U.c)return'Не хватает монет';if(!this.free(x,z))return'Сюда нельзя';if(U.t==='farm'&&this.units.filter(u=>u.k===k).length>=4)return'Поваров максимум четыре';this.money-=U.c;const u={id:this.id++,k,x,z,lv:1,cd:0,spent:U.c,face:0};this.units.push(u);this.ev.push(['place',u]);return u}
  upCost(u){return u.lv>=4?0:Math.round(UNITS[u.k].c*(.55+.45*u.lv)/10)*10}
  up(u){const c=this.upCost(u);if(!c||this.money<c||this.over)return false;this.money-=c;u.spent+=c;u.lv++;this.ev.push(['up',u]);return true}
  sell(u){if(this.over)return;this.money+=Math.floor(u.spent*.6);this.units=this.units.filter(x=>x!==u);this.ev.push(['sell',u])}
  stat(u){const U=UNITS[u.k];return{dmg:U.dmg*[1,1.7,2.8,4.6][u.lv-1],r:U.r+(U.r?.35*(u.lv-1):0),cd:U.cd*[1,.94,.88,.8][u.lv-1],inc:(U.inc||0)*[1,1.7,2.6,3.8][u.lv-1]}}
  next(){if(this.on||this.over||this.wave>=WAVES.length&&!this.inf)return;this.wave++;this.on=true;let t=0;this.wt=0;this.q=[];for(const[k,n,g]of this.wave<=WAVES.length?WAVES[this.wave-1]:endless(this.wave)){let s=t;for(let i=0;i<n;i++)this.q.push({k,t:s+=g});t+=1.5}for(const[cx,cz,cw,cn]of(this.map.circ||[]))if(cw===this.wave){const d=this.dist(cx,cz);for(let i=0;i<cn;i++)this.q.push({k:'sock',t:.5+i*.45,d})}this.q.sort((a,b)=>a.t-b.t);this.ev.push(['wave',this.wave])}
  spawn(k,d=0){const F=FOES[k],hp=F.hp*this.map.mul*(1+.17*(this.wave-1)+.012*(this.wave-1)**2);this.foes.push({id:this.id++,k,d,hp,max:hp,slow:0,sp:3})}
  hurt(f,dmg,ap){if(f.hp<=0)return;const a=ap?0:(FOES[f.k].arm||0)*(1+.04*this.wave);f.hp-=Math.max(dmg*.2,dmg-a);if(f.hp<=0){const g=FOES[f.k].g;this.money+=g;this.ev.push(['die',f,g])}}
  // тапок возмездия: бьёт всех на дороге разом
  slap(){if(this.over||!this.foes.length||this.t<(this.sl||0))return false;this.sl=this.t+35;for(const f of this.foes){if(f.x==null)continue;this.hurt(f,FOES[f.k].boss?f.max*.08:Math.max(25,f.max*.45),1);f.slow=Math.max(f.slow,2)}this.ev.push(['slap']);return true}
  step(dt){if(this.over)return;this.t+=dt;if(this.on){this.wt+=dt;while(this.q.length&&this.q[0].t<=this.wt){const e=this.q.shift();this.spawn(e.k,e.d||0)}}
    for(const f of this.foes){const F=FOES[f.k];f.slow=Math.max(0,f.slow-dt);f.d+=F.v*dt*(f.slow>0?(F.boss?.75:.52):1);const p=this.at(f.d);f.x=p.x;f.z=p.z;f.dx=p.dx;f.dz=p.dz;
      if(F.spawn){f.sp-=dt;if(f.sp<0){f.sp=2.6;this.spawn('sock',Math.max(0,f.d-.6));this.ev.push(['spit',f])}}
      if(F.heal)for(const g of this.foes)if(g!==f&&!FOES[g.k].boss&&g.hp>0&&Math.abs(g.d-f.d)<2)g.hp=Math.min(g.max,g.hp+g.max*.05*dt);
      if(f.d>=this.len){f.hp=0;f.gone=1;this.life-=F.l;this.ev.push(['leak',f]);if(this.life<=0){this.life=0;this.over='lose';this.ev.push(['lose']);return}}}
    const kings=this.units.filter(u=>u.k==='king');
    for(const u of this.units){u.cd-=dt;if(u.cd>0)continue;const U=UNITS[u.k],S=this.stat(u);if(U.t==='farm'){u.cd=9;continue}let dm=S.dmg;if(kings.some(k=>k!==u&&Math.hypot(k.x-u.x,k.z-u.z)<=this.stat(k).r))dm*=1.35;
      const L=this.foes.filter(f=>f.hp>0&&f.x!=null&&Math.hypot(f.x-u.x,f.z-u.z)<=S.r).sort((a,b)=>b.d-a.d);if(!L.length)continue;u.cd=S.cd;const f=L[0];u.face=Math.atan2(f.x-u.x,f.z-u.z);
      let hit=[f];if(U.t==='melee')hit=L;else if(U.t==='slow'){hit=L;L.forEach(g=>g.slow=1.1+.25*u.lv)}else if(U.t==='multi')hit=L.slice(0,3);else if(U.t==='splash')hit=this.foes.filter(g=>g.hp>0&&g.x!=null&&Math.hypot(g.x-f.x,g.z-f.z)<=U.sp);else if(U.t==='line'){const vx=Math.sin(u.face),vz=Math.cos(u.face);hit=L.filter(g=>{const x=g.x-u.x,z=g.z-u.z;return x*vx+z*vz>0&&Math.abs(x*vz-z*vx)<.8})}
      this.ev.push(['hit',u,hit.map(g=>({id:g.id,x:g.x,z:g.z,s:FOES[g.k].s})),U.t]);for(const g of hit)this.hurt(g,dm,U.ap)}
    this.foes=this.foes.filter(f=>f.hp>0);
    if(this.on&&!this.q.length&&!this.foes.length){this.on=false;let b=70+this.wave*12;for(const u of this.units)b+=Math.round(this.stat(u).inc);this.money+=b;this.ev.push(['clear',this.wave,b]);if(this.wave>=WAVES.length&&!this.inf){this.over='win';this.ev.push(['win'])}}}
}
const O={UNITS,FOES,MAPS,WAVES,Sim,W,H,DECO,TPL};if(typeof module!=='undefined')module.exports=O;else root.TD_TD=O;
})(this);
