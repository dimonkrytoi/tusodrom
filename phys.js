// Физика прыгуна и встроенные обби. Без графики, чтобы можно было гонять тесты.
(function(root){
const G=30,JUMP=11.4,SPEED=8.2,R=.4,H=1.5;
const B=(x,y,z,w,h,d,c)=>({k:'block',p:[x,y,z],s:[w,h,d],c:c||'#ffd02e'});
const P=(k,x,y,z,w,h,d,c,m)=>{const o={k,p:[x,y,z],s:[w,h,d],c};if(m)o.m=m;return o};
// сквозь эти детали игрок проходит
const SOFT={lava:1,spin:1,saw:1,coin:1,ghost:1,flood:1};
class Phys{
  constructor(parts){this.parts=parts.map(p=>({...p,o:[0,0,0],off:false,t0:-99}));this.t=0;const s=parts.find(p=>p.k==='spawn');this.start=s?[s.p[0],s.p[1]+s.s[1]/2+.05,s.p[2]]:[0,5,0];this.low=Math.min(...parts.map(p=>p.p[1]-p.s[1]/2))-12;this.cp=-1;this.deaths=0;this.clock=0;this.done=false;this.open={};this.need=this.parts.filter(p=>p.k==='coin').length;this.got=0;this.hasFin=this.parts.some(p=>p.k==='finish');this.reset()}
  reset(){const c=this.cp>=0?this.parts[this.cp]:null;this.p=c?[c.p[0],c.p[1]+c.s[1]/2+.05,c.p[2]]:this.start.slice();this.v=[0,0,0];this.ground=null;this.coy=0;this.buf=0;for(const q of this.parts)if(q.k==='fade'){q.off=false;q.t0=-99}this.tpb=null;
    // лава начинает ползти через 3 секунды; после чекпоинта она стартует чуть ниже него
    const fl=this.flood=this.parts.find(q=>q.k==='flood');if(fl)this.ft=this.t+3-(c?Math.max(0,(c.p[1]-8-fl.p[1]-fl.s[1]/2)/fl.m.v):0)}
  // сколько метров от ног до лавы
  gap(){const q=this.flood;return q?this.p[1]-q.p[1]-q.o[1]-q.s[1]/2:null}
  offset(q,t){if(q.k!=='move'&&q.k!=='saw')return 0;return Math.sin(t*q.m.v/q.m.d*Math.PI/2)*q.m.d/2}
  hit(q,x,y,z){const a=q.p,o=q.o,s=q.s;return x+R>a[0]+o[0]-s[0]/2&&x-R<a[0]+o[0]+s[0]/2&&y+H>a[1]+o[1]-s[1]/2&&y<a[1]+o[1]+s[1]/2&&z+R>a[2]+o[2]-s[2]/2&&z-R<a[2]+o[2]+s[2]/2}
  // inp: {x,z} направление в мире (−1..1), jump: зажат ли прыжок
  step(dt,inp){
    const ev=[];this.t+=dt;if(!this.done)this.clock+=dt;const p=this.p,v=this.v;
    for(const q of this.parts){if(q.k==='move'||q.k==='saw'){const n=this.offset(q,this.t),d=n-q.o[q.m.a];q.o[q.m.a]=n;if(this.ground===q){p[q.m.a]+=d;if(q.m.a===1)p[1]+=0}}
      if(q.k==='flood'&&!this.done)q.o[1]=Math.max(0,(this.t-this.ft)*q.m.v);if(q.k==='belt'&&this.ground===q)p[q.m.a]+=q.m.v*dt;if(q.k==='blink')q.off=this.t%(q.m.v*2)>q.m.v;if(q.k==='door')q.off=(this.open[q.m.n]||0)>this.t;
      if(q.k==='fade'&&q.t0>-99){const e=this.t-q.t0;if(q.once)q.off=e>.45;else{q.off=e>.7&&e<3.2;if(e>=3.2)q.t0=-99}}}
    const L=Math.hypot(inp.x,inp.z)||1,k=Math.min(1,Math.hypot(inp.x,inp.z)),gk=this.ground?this.ground.k:'',sp=SPEED*(this.boost||1)*(gk==='fast'?1.75:1),tx=inp.x/L*k*sp,tz=inp.z/L*k*sp,a=(gk==='ice'?1.6:gk==='fast'?7:this.ground?18:sp<Math.hypot(v[0],v[2])?2.5:9)*dt;v[0]+=(tx-v[0])*Math.min(1,a);v[2]+=(tz-v[2])*Math.min(1,a);
    if(inp.jump&&!this.pj)this.buf=.12;this.pj=inp.jump;this.buf-=dt;this.coy=this.ground?.1:this.coy-dt;
    if(this.buf>0&&this.coy>0){v[1]=JUMP;this.cut=true;this.coy=0;this.buf=0;this.ground=null;ev.push('jump')}else if(this.dj&&this.buf>0&&!this.du&&this.coy<=0){v[1]=JUMP*.95;this.cut=true;this.buf=0;this.du=1;this.djn=(this.djn||0)+1;ev.push('jump')}if(this.ground)this.du=0;
    if(this.fly)v[1]=inp.jump?9:this.fd?-9:0;else v[1]=Math.max(-40,v[1]-G*dt*(v[1]>0&&this.cut&&!inp.jump?1.6:1));
    const solid=q=>!q.off&&!SOFT[q.k];const was=this.ground;this.ground=null;
    for(const ax of[0,2]){p[ax]+=v[ax]*dt;for(const q of this.parts)if(solid(q)&&this.hit(q,...p)){const top=q.p[1]+q.o[1]+q.s[1]/2;if(top-p[1]<=.35&&(was||v[1]<=0)&&!this.parts.some(w=>w!==q&&solid(w)&&this.hit(w,p[0],top+.01,p[2]))){p[1]=top+.001;if(v[1]<0)v[1]=0;continue}
      if(q.k==='lad'&&Math.hypot(inp.x,inp.z)>.1)v[1]=Math.max(v[1],5.6);const c=q.p[ax]+q.o[ax];p[ax]=p[ax]<c?c-q.s[ax]/2-R-.001:c+q.s[ax]/2+R+.001;v[ax]=0}}
    p[1]+=v[1]*dt;for(const q of this.parts)if(solid(q)&&this.hit(q,...p)){const c=q.p[1]+q.o[1],mv=q.k==='move'&&q.m.a===1;if(p[1]+H/2>c){p[1]=c+q.s[1]/2;if(q.k==='jump'){v[1]=19;this.cut=false;ev.push('boing');q.bt=this.t}else{v[1]=mv?-1:0;this.ground=q;if(!was&&ev.indexOf('land')<0)ev.push('land')}}else{p[1]=c-q.s[1]/2-H-.001;v[1]=Math.min(0,v[1])}this.touch(q,ev)}
    // лифт едет вниз или вверх — держим игрока на нём
    if(!this.ground&&was&&was.k==='move'&&was.m.a===1&&v[1]<=0){const top=was.p[1]+was.o[1]+was.s[1]/2;if(Math.abs(top-p[1])<.4&&this.hit(was,p[0],top-.05,p[2])){p[1]=top;v[1]=0;this.ground=was}}
    let dead=p[1]<this.low;for(const q of this.parts){if((q.k==='lava'||q.k==='saw'||q.k==='flood')&&this.hit({...q,s:q.s.map(x=>x+.04)},...p))dead=true;
      if(q.k==='coin'&&!q.off&&!this.done&&this.hit(q,...p)){q.off=true;this.got++;ev.push('coin');if(!this.hasFin&&this.got>=this.need){this.done=true;ev.push('finish')}}
      if(q.k==='spin'){const an=this.t*q.m.v,dx=p[0]-q.p[0],dz=p[2]-q.p[2],c=Math.cos(an),s=Math.sin(an),lx=dx*c-dz*s,lz=dx*s+dz*c;if(Math.abs(lx)<q.s[0]/2+R*.8&&Math.abs(lz)<q.s[2]/2+R*.8&&p[1]<q.p[1]+q.s[1]/2&&p[1]+H>q.p[1]-q.s[1]/2)dead=true}}
    if(dead&&!this.done){this.deaths++;this.reset();ev.push('dead')}
    return ev}
  touch(q,ev){if(q.k==='btn'){if((this.open[q.m.n]||0)<this.t+6.8)ev.push('check2');this.open[q.m.n]=this.t+7}
    if(q.k==='tp'){if(this.tpb!==q){const L=this.parts.filter(w=>w.k==='tp'&&w.m.n===q.m.n),w=L[(L.indexOf(q)+1)%L.length];if(w!==q){this.tpb=w;this.p=[w.p[0],w.p[1]+w.s[1]/2+.05,w.p[2]];this.v[1]=0;ev.push('tp')}}}else if(this.ground===q&&q.k!=='tp')this.tpb=null;
    if(q.k==='check'){const i=this.parts.indexOf(q);if(i!==this.cp){this.cp=i;ev.push('check')}}if(q.k==='finish'&&!this.done){this.done=true;ev.push('finish')}if(q.k==='fade'&&q.t0===-99)q.t0=this.t}
}
const c1='#ffd02e',c2='#ff8fb1',c3='#7ad7ff',c4='#b79bff',c5='#fff4d6';
// Встроенные уровни. way — маршрут автотеста
const LV=[
{id:'sys-first',name:'Первый прыжок',desc:'Разминка. Если упал тут — мы никому не скажем.',theme:0,parts:[
 P('spawn',0,0,0,6,1,6,c5),B(0,0,-7,3,1,3,c1),B(0,.5,-12,3,1,3,c2),B(4,1.2,-15,3,1,3,c3),B(8.5,1.8,-15,3,1,3,c1),P('check',13.5,1.8,-15,4,1,4,'#2fd27a'),P('lava',19,1.5,-15,7,.6,4,'#ff3d2e'),B(17.5,1.8,-15,1.6,1.4,2,c4),B(21.5,1.8,-15,1.6,1.4,2,c4),B(26,1.8,-15,3,1,3,c2),P('jump',26,1.8,-19.5,3,1,3,'#ff7ad1'),B(26,7,-24.5,4,1,4,c3),P('move',26,7,-30,3,1,3,c1,{a:0,d:5,v:2.2}),P('check',26,7,-36,4,1,4,'#2fd27a'),B(22,7.8,-39,2.4,1,2.4,c2),B(18,8.6,-41,2.4,1,2.4,c4),B(14,9.4,-43,2.4,1,2.4,c1),P('finish',9,9.4,-45,5,1,5,'#ffffff')]},
{id:'sys-stairs',name:'Лестница в никуда',desc:'Одиночная башня на рекорд. Чем выше, тем больнее падать.',theme:2,parts:(()=>{const o=[P('spawn',0,0,0,7,1,7,c5)],cs=[c1,c2,c3,c4];let n=0;for(let i=1;i<=34;i++){const a=i*.62,r=8.2,x=+(Math.sin(a)*r).toFixed(1),z=+(-8.2+Math.cos(a)*r).toFixed(1),y=+(i*1.15).toFixed(2);const w=i>20?2.3:2.9;
   if(i%9===0)o.push(P('check',x,y,z,3.4,1,3.4,'#2fd27a'));else if(i%7===3)o.push(P('fade',x,y,z,w,.6,w,'#ffb15c'));else if(i%11===5)o.push(P('move',x,y,z,3,.8,3,cs[n++%4],{a:1,d:1.2,v:1}));else o.push(B(x,y,z,w,.8,w,cs[n++%4]))}
   o.push(P('spin',0,20.5,-8.2,12,.5,.5,'#ff3d2e',{v:1.1}),B(0,20,-8.2,1.2,42,1.2,'#5b4a8a'));const a=35*.62;o.push(P('finish',+(Math.sin(a)*8.2).toFixed(1),40.4,+(-8.2+Math.cos(a)*8.2).toFixed(1),4.5,1,4.5,'#ffffff'));return o})()},
{id:'sys-lava',name:'Пол — это позор',desc:'Лава, крутилки и исчезающие плитки. Для тех, кому мало боли.',theme:1,parts:[
 P('spawn',0,0,0,6,1,6,c5),P('lava',0,-2.5,-30,26,1,50,'#ff3d2e'),P('fade',0,0,-6.5,2.6,.6,2.6,'#ffb15c'),P('fade',3,.4,-10.5,2.6,.6,2.6,'#ffb15c'),P('fade',0,.8,-14.5,2.6,.6,2.6,'#ffb15c'),P('check',0,1,-19.5,4,1,4,'#2fd27a'),B(0,1,-27.5,9,1,9,c4),P('spin',0,1.95,-27.5,8,.4,.4,'#ff3d2e',{v:1.2}),P('move',0,1.4,-35.5,3,1,3,c3,{a:0,d:6,v:2.4}),P('check',0,1.8,-41,4,1,4,'#2fd27a'),B(-3.5,2.6,-45,2,1,2,c1),B(-7.5,3.4,-47,2,1,2,c2),P('jump',-11.5,3.4,-49,2.6,1,2.6,'#ff7ad1'),B(-15.5,9,-52,3,1,3,c3),P('fade',-15.5,9.4,-56.5,2.2,.6,2.2,'#ffb15c'),P('fade',-12,9.8,-59.5,2.2,.6,2.2,'#ffb15c'),P('finish',-7,10,-62,5,1,5,'#ffffff')]},
{id:'sys-coins',name:'Золотая лихорадка',desc:'Финиша нет: собери все монеты на скорость. Маршрут выбираешь сам.',theme:0,parts:(()=>{const o=[P('spawn',0,0,0,9,1,9,c5),P('fast',0,0,-8,3,1,7,'#ff7a1a'),B(0,0,-16,6,1,6,c1),P('ice',8,0,-16,7,1,3,'#bfeaff'),B(15,0,-16,5,1,5,c2),B(15,1.2,-9,4,1,4,c4),B(15,2.4,-2,4,1,4,c3),P('jump',9,0,0,3,1,3,'#ff7ad1'),B(9,6,6,5,1,5,c1),P('belt',-8,0,-16,7,1,3,'#8a93a8',{a:0,v:3}),B(-15,0,-16,5,1,5,c3),P('lad',-15,3,-20,4,7,1,'#a8703f'),B(-15,6,-22.5,5,1,4,c2),B(-15,1.2,-9,4,1,4,c1),P('move',-9,1,-3,3,1,3,c4,{a:0,d:5,v:2.2})];const C=[[0,1.3,-8],[0,1.3,-16],[8,1.3,-16],[16.5,1.3,-17],[15,2.5,-9],[15,3.7,-2],[9,7.3,6],[10.5,7.3,7],[-8,1.3,-16],[-16,1.3,-15],[-15,7.3,-22.5],[-16.5,7.3,-23],[-15,2.5,-9],[-9,2.5,-3],[3,1.3,3]];for(const c of C)o.push(P('coin',...c,.9,.9,.9,'#ffc81f'));return o})()},
{id:'sys-flood',name:'Вверх или в суп',desc:'Снизу ползёт лава. Лезь по спирали наверх и не тормози.',theme:1,parts:(()=>{const o=[P('spawn',0,0,0,6,1,6,c5),P('flood',0,-6,0,40,1,40,'#ff3d2e',{v:.7})],C=[c1,c2,c3,c4];for(let i=0;i<27;i++){const a=i*.62,x=+(Math.sin(a)*7.5).toFixed(2),z=+(-Math.cos(a)*7.5).toFixed(2),y=+(1+i*1.25).toFixed(2);if(i===9||i===18)o.push(P('check',x,y,z,4,1,4,'#2fd27a'));else if(i%9===5)o.push(P('fade',x,y,z,3.2,.5,3.2,'#ffb15c'));else if(i===13)o.push(P('move',x,y,z,3.2,1,3.2,c3,{a:1,d:1.5,v:1.5}));else if(i===22)o.push(P('ice',x,y,z,3.6,1,3.6,'#bfeaff'));else o.push(P('block',x,y,z,3,1,3,C[i%4]))}const a=27*.62;o.push(P('finish',+(Math.sin(a)*7.5).toFixed(2),34.5,+(-Math.cos(a)*7.5).toFixed(2),5,1,5,'#ffffff'));return o})()},
{id:'sys-tp',name:'Кнопки и порталы',desc:'Лёд, двери на таймере, лента, порталы и один блок-обманка. Верить нельзя никому.',theme:3,parts:[
 P('spawn',0,0,0,6,1,6,c5),P('ice',0,0,-9,4,1,10,'#bfeaff'),B(0,0,-18,6,1,6,c4),P('btn',-1.6,.6,-18,1.5,.3,1.5,'#dc1f57',{n:1}),P('door',0,2.5,-21.3,6,4,.6,'#dc1f57',{n:1}),B(0,0,-25,4,1,6,c1),P('belt',0,0,-32,4,1,7,'#8a93a8',{a:2,v:4}),P('tp',0,0,-38.500,3,1,3,'#35b6ff',{n:2}),P('tp',14,6,-38,3,1,3,'#35b6ff',{n:2}),P('check',14,6,-43,4,1,4,'#2fd27a'),P('blink',14,6,-48.500,3,1,3,'#8c6bff',{v:2}),B(14,6,-55,5,1,5,c2),P('saw',14,7.1,-55,1.2,1.2,1.2,'#ff3d2e',{a:0,d:4,v:2.5}),P('lad',14,9.5,-58,4,6,1,'#a8703f'),P('check',14,12,-60.500,4,1,4,'#2fd27a'),P('ghost',14,12,-66,3,1,3,c3),B(18.500,12,-64,3,1,3,c3),P('fast',18.500,12,-70,3,1,6,'#ff7a1a'),P('finish',18.500,12,-81,6,1,6,'#ffffff')]}
];
// арена «Горячей бомбы»: пол, бортики и ящики, на которые можно запрыгнуть
const BOX=[[-6,-6,3,3,1.5],[6,-6,3,3,1.5],[-6,6,3,3,1.5],[6,6,3,3,1.5],[0,0,4,4,1.2],[0,-8.5,5,1.6,1.8],[0,8.5,5,1.6,1.8],[-9,0,1.6,4,1.8],[9,0,1.6,4,1.8]];
const ARENA=[P('spawn',0,0,4,24,1,24,'#7ad7ff')].map(p=>({...p,p:[0,0,0]})).concat([[0,-12.5,26,1],[0,12.5,26,1],[-12.5,0,1,24],[12.5,0,1,24]].map(([x,z,w,d])=>({...B(x,2,z,w,5,d,'#b79bff'),low:1})),BOX.map(([x,z,w,d,h],i)=>B(x,.5+h/2,z,w,h,d,[c1,c2,'#ffb15c'][i%3])));
const O={ARENA,BOX,Phys,LV,H,R,P};if(typeof module!=='undefined')module.exports=O;else root.TD_PHYS=O;
})(this);
