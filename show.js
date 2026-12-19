// «Игра на вылет»: два сезона испытаний. Правила, карты и боты. Картинка в showui.js
(function(root){
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)],shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const f2=v=>+v.toFixed(2),num=(v,a,b,d)=>{v=Number(v);return Number.isFinite(v)?Math.max(a,Math.min(b,v)):d},str=(v,n)=>String(v==null?'':v).replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g,' ').trim().slice(0,n);
// каждая арена стоит далеко от соседних, чтобы не мешали
const OX={hall:0,light:200,rope:400,glass:600,sumo:800,mingle:1000,jump:1200};
const P=[],b=(a,x,z,w,d,h,c,y=0,id)=>P.push({k:'block',flat:1,p:[OX[a]+x,y+h/2,z],s:[w,h,d],c,...(id?{id}:{})});
P.push({k:'spawn',flat:1,p:[0,-.5,0],s:[44,1,36],c:'#f7ead0'});
// зал с нарами
for(const[x,z,w,d]of[[0,-18.5,46,1],[0,18.5,46,1],[-22.5,0,1,36],[22.5,0,1,36]])b('hall',x,z,w,d,9,'#2fa8a0');for(const s of[-1,1])for(let i=0;i<6;i++)for(let k=0;k<3;k++){b('hall',-17.5+i*7,s*15.6,4.6,2.2,.3,['#ffd02e','#ff8fb1','#7ad7ff'][k],.7+k*1.9);if(!k)for(const q of[-1,1])b('hall',-17.5+i*7+q*2.2,s*16.5,.25,.25,5.4,'#62597f')}
b('hall',0,0,9,9,.08,'#ff7a1a');
const balc=(a,x,z,w,d)=>{b(a,x,z,w,d,1,'#3b2f86',8);b(a,x,z+d/2,w,.3,.6,'#ffd02e',9);b(a,x,z-d/2,w,.3,.6,'#ffd02e',9);b(a,x+w/2,z,.3,d,.6,'#ffd02e',9);b(a,x-w/2,z,.3,d,.6,'#ffd02e',9)};
// поле «Тише едешь»
b('light',0,0,30,84,1,'#e8c98a',-1);for(const s of[-1,1])b('light',s*15.5,0,1,84,4.5,'#8fdcff');b('light',0,42.5,32,1,7,'#8fdcff');b('light',0,-42.5,32,1,7,'#8fdcff');b('light',0,30,30,.6,.06,'#ffffff');b('light',0,-28,30,.8,.06,'#dc1f57');balc('light',19,0,9,30);
// перетягивание: две башни
for(const s of[-1,1])b('rope',0,s*13,8,18,14,s<0?'#ff5a6e':'#5aa2ff',-14);balc('rope',18,0,9,20);
// стеклянный мост
const ROWS=7,GZ=i=>12.5-i*4.1;b('glass',0,21,12,12,14,'#8c6bff',-14);b('glass',0,-21.5,12,12,14,'#2fd27a',-14);for(let i=0;i<ROWS;i++)for(const s of[0,1])b('glass',s?1.9:-1.9,GZ(i),2.7,2.7,.3,'#bfeaff',-.3,'g'+(i*2+s));for(const x of[-3.5,0,3.5])b('glass',x,0,.22,32,.2,'#62597f',-4);balc('glass',18,0,9,24);
// вышибала: поле из 49 плит
const TZ=i=>[((i%7)-3)*3,((i/7|0)-3)*3];for(let i=0;i<49;i++){const[x,z]=TZ(i);b('sumo',x,z,2.96,2.96,1,(i%2)?'#ff8fb1':'#ffd02e',-1,'t'+i)}balc('sumo',20.5,0,9,24);
// карусель: круг и восемь комнат
const RM=[...Array(8)].map((_,i)=>[f2(Math.sin(i*Math.PI/4)*19),f2(-Math.cos(i*Math.PI/4)*19)]);b('mingle',0,0,58,58,1,'#b79bff',-1);b('mingle',0,0,12,12,.3,'#ff8fb1');RM.forEach(([x,z],i)=>{const c=['#dc1f57','#ffd02e','#2fa866','#2f7bff','#ff7a1a','#8c6bff','#35b6ff','#ff6fb0'][i],sx=Math.abs(x)>1?Math.sign(x):0,sz=Math.abs(z)>1?Math.sign(z):0;b('mingle',x,z,6.4,6.4,.1,c);if(sx)b('mingle',x+sx*3.3,z,.4,6.8,3.4,c);if(sz)b('mingle',x,z+sz*3.3,6.8,.4,3.4,c);if(!sx)for(const q of[-1,1])b('mingle',x+q*3.3,z,.4,6.8,3.4,c);if(!sz)for(const q of[-1,1])b('mingle',x,z+q*3.3,6.8,.4,3.4,c)});balc('mingle',36,0,9,24);
// мост со скакалкой
b('jump',0,24,12,12,14,'#ffb15c',-14);b('jump',0,-24,12,12,14,'#2fd27a',-14);b('jump',0,0,3,36,.8,'#8a5a3a',-.8);for(const s of[-1,1])b('jump',0,s*19.5,.5,.5,6.4,'#dc1f57');balc('jump',18,0,9,24);

const INFO={
 light:{n:'Тише едешь',a:'light',d:'Беги, пока Великий Пельмень отвернулся. Обернулся — замри. Шевельнулся — вылетел.',t:85},
 cookie:{n:'Печенька',a:'hall',d:'Обведи рисунок по контуру и не сломай печеньку. Три трещины — и всё.',t:70},
 rope:{n:'Перетягивание',a:'rope',d:'Две команды, один канат. Колоти по пробелу: проигравшие улетают вниз.',t:40},
 marbles:{n:'Шарики',a:'hall',d:'Один на один. Прячешь шарики, соперник угадывает: чёт или нечет. У кого меньше, тот вылетел.',t:85},
 glass:{n:'Стеклянный мост',a:'glass',d:'В каждом ряду одна плита крепкая, другая лопнет. Запоминай, где уже упали.',t:95},
 sumo:{n:'Вышибала',a:'sumo',d:'Финал. Толкай всех вниз, края поля обваливаются. Последний забирает всё.',t:110,fin:1},
 light2:{n:'Тише едешь: ночь',a:'light',d:'То же самое, только Пельмень злее и крутится вдвое чаще.',t:80},
 penta:{n:'Пятиборье',a:'hall',d:'Пять дворовых заданий подряд на время: фишка, камень, галька, волчок, сокс.',t:80},
 mingle:{n:'Карусель',a:'mingle',d:'Назовут число. Забегите в комнату ровно столько человек. Лишние и недобор вылетают.',t:70},
 jump:{n:'Скакалка',a:'jump',d:'Перейди узкий мост и прыгай, когда скакалка внизу.',t:50},
 tiles:{n:'Небесный пол',a:'sumo',d:'Финал. Плиты падают где попало, а соперники толкаются. Останься последним.',t:110,fin:1}};
const SEA={show1:['light','cookie','rope','marbles','glass','sumo'],show2:['light2','penta','mingle','jump','tiles']};
const SEAT={hall:[0,.1,-9],light:[16,9.1,0],rope:[15,9.1,0],glass:[15,9.1,0],sumo:[17.5,9.1,0],mingle:[33,9.1,0],jump:[15,9.1,0]},O_=k=>OX[INFO[k].a],nick=(r,u)=>(r.pl(u)||{nick:'вышел'}).nick;
const step=(p,tx,tz,v)=>{const x=tx-p[0],z=tz-p[2],d=Math.hypot(x,z);if(d<.05)return true;const k=Math.min(1,v/d);p[0]=f2(p[0]+x*k);p[2]=f2(p[2]+z*k);p[3]=f2(Math.atan2(x,z));return d<v+.1};
const on=(g,x,z)=>{const i=Math.round((x)/3)+3,j=Math.round(z/3)+3;return i>=0&&j>=0&&i<7&&j<7&&!g.br.includes(i+j*7)};

const M={
 light:{
  init(r){const g=r.g;g.in.forEach((u,i,A)=>this.put(r,u,200-12+24*(i+.5)/A.length,33+rnd(4),3.14))},put(r,u,x,z,a){L.put(r,u,x,0.1,z,a)},
  start(r){const g=r.g;g.green=true;g.sw=Date.now()+3500;g.ref=null},
  flip(r){const g=r.g,h=g.k==='light2',now=Date.now();g.green=!g.green;g.ref=null;if(!g.green){g.chk=now+750;g.sw=now+1900+rnd(h?1200:1900);for(const b of L.bots(r))g.m[b.uid].slip=!g.ok.includes(b.uid)&&Math.random()<(h?.065:.06)}else g.sw=now+(h?1300:2200)+rnd(h?1600:2800);r.sync()},
  tick(r){const g=r.g,now=Date.now();if(now>g.sw)this.flip(r);
    if(!g.green&&now>g.chk){if(!g.ref)g.ref=Object.fromEntries(g.in.map(u=>[u,g.pos[u].slice()]));for(const u of g.in.slice())if(!g.ok.includes(u)&&g.ref[u]&&Math.hypot(g.pos[u][0]-g.ref[u][0],g.pos[u][2]-g.ref[u][2])>.3)L.elim(r,u,'шевельнулся')}
    for(const b of L.bots(r)){const p=g.pos[b.uid],m=g.m[b.uid];if(g.ok.includes(b.uid)||now<m.hold)continue;if(g.green||m.slip&&now>g.chk+300||!g.green&&now<g.chk-450){m.v=m.v||.3+Math.random()*.13;step(p,p[0]+Math.sin(g.n0*3+p[0])*.1,-34,m.v);L.send(r,b.uid)}}
    for(const u of g.in)if(!g.ok.includes(u)&&g.pos[u][2]<-28.4){g.ok.push(u);r.sync()}if(g.in.every(u=>g.ok.includes(u)))L.done(r)}},
 cookie:{init(r){L.hall(r)},start(r){const g=r.g;g.map=shuffle([0,1,2,3]);g.shp={};for(const b of L.bots(r)){g.shp[b.uid]=rnd(4);r.after(14000+rnd(34000),()=>L.res(r,b.uid,Math.random()<.8,'сломал печеньку'))}},
  act(r,u,m){const g=r.g;if(m.a==='shape'&&g.shp[u]==null){g.shp[u]=g.map[num(m.v,0,3,0)|0];r.sync()}if(m.a==='ck')L.res(r,u,!!m.v,'сломал печеньку')}},
 penta:{init(r){L.hall(r)},start(r){const g=r.g;g.pt={};for(const b of L.bots(r)){let t=0;for(let i=1;i<6;i++){t+=7000+rnd(14000);r.after(t,()=>{if(!g.in.includes(b.uid))return;g.pt[b.uid]=i;if(i===5)L.res(r,b.uid,true);else r.sync()})}}},
  act(r,u,m){const g=r.g;if(m.a==='pt'&&g.in.includes(u)){const n=num(m.v,1,5,1)|0;if(n===(g.pt[u]||0)+1){g.pt[u]=n;if(n===5)L.res(r,u,true);else r.sync()}}}},
 rope:{
  init(r){const g=r.g,A=shuffle(g.in);g.bye=A.length%2?A.pop():null;g.tm={};A.forEach((u,i)=>g.tm[u]=i%2);g.tug=0;g.tap={};g.str=[Math.random()*.1,Math.random()*.1];this.seat(r,1);if(g.bye)L.put(r,g.bye,418,6.1,0,-1.57)},
  seat(r,hard){const g=r.g,c=[0,0];for(const u of g.in){if(g.tm[u]==null)continue;const t=g.tm[u],i=c[t]++,z=(t?1:-1)*(5.4+i*1.5)+(g.tug||0)*.045;if(hard)L.put(r,u,400+(i%2?.55:-.55),.1,z,t?3.14:0);else{g.pos[u]=[400+(i%2?.55:-.55),.1,f2(z),t?3.14:0,0];L.send(r,u)}}},
  start(){},act(r,u,m){const g=r.g;if(m.a!=='tap'||g.tm[u]==null)return;const n=Date.now(),q=g.tap[u]=g.tap[u]||{n:0,s:0,c:0};if(n-q.s>1000){q.s=n;q.c=0}if(++q.c<=11)q.n++},
  tick(r){const g=r.g,S=[0,0],N=[0,0];for(const u of g.in){const t=g.tm[u];if(t==null)continue;N[t]++;const p=r.pl(u);if(p&&p.bot)S[t]+=Math.random()<.47+g.str[t]?1:0;else if(g.tap[u]){S[t]+=g.tap[u].n;g.tap[u].n=0}}if(!N[0]||!N[1])return L.done(r);g.tug=f2(g.tug+(S[1]/N[1]-S[0]/N[0])*3.4);this.seat(r);if(g.c%3===0)r.cast({ev:'fx',k:'tug',v:g.tug});if(Math.abs(g.tug)>=100)this.end(r)},
  end(r){const g=r.g,l=g.tug>0||!g.tug&&Math.random()<.5?0:1;for(const u of g.in.slice())if(g.tm[u]===l)L.elim(r,u,'улетел вместе с канатом');L.done(r)},over(r){this.end(r)}},
 marbles:{
  init(r){L.hall(r)},start(r){const g=r.g,A=shuffle(g.in);g.bye=A.length%2?A.pop():null;g.pr=[];while(A.length){const[a,b]=[A.pop(),A.pop()];const q={a,b,m:[10,10],t:0,h:0,log:null,at:Date.now()};g.pr.push(q);if(r.pl(a).bot&&r.pl(b).bot)r.after(15000+rnd(40000),()=>{if(g.in.includes(a)&&g.in.includes(b))this.lose(r,q,rnd(2))});else this.turn(r,q)}},
  lose(r,q,i){if(q.o!=null)return;q.o=i;const w=i?q.a:q.b;if(!r.g.ok.includes(w))r.g.ok.push(w);L.elim(r,i?q.b:q.a,'проиграл все шарики');this.chk(r)},chk(r){if(r.g.pr.every(q=>q.o!=null))L.done(r)},
  turn(r,q){const g=r.g,t=q.t,H=t%2?q.b:q.a,G=t%2?q.a:q.b;q.h=0;q.at=Date.now();const bot=u=>(r.pl(u)||{bot:true}).bot;r.after(bot(H)?1200+rnd(1500):13000,()=>{if(q.o==null&&q.t===t&&!q.h)this.hide(r,q,1+rnd(Math.min(5,q.m[t%2])))});q.G=G;q.H=H},
  hide(r,q,n){const t=q.t,b=(r.pl(q.G)||{bot:true}).bot;q.h=n;r.after(b?1300+rnd(1600):13000,()=>{if(q.o==null&&q.t===t)this.guess(r,q,rnd(2))});r.sync()},
  guess(r,q,o){const i=q.t%2,n=q.h,ok=n%2===o,k=Math.min(n,q.m[ok?i:1-i]);q.m[ok?i:1-i]-=k;q.m[ok?1-i:i]+=k;q.log={n,o,ok,k,G:q.G};q.t++;if(q.m[0]<=0)return void(this.lose(r,q,0),r.sync());if(q.m[1]<=0)return void(this.lose(r,q,1),r.sync());this.turn(r,q);r.sync()},
  act(r,u,m){const q=r.g.pr.find(q=>(q.a===u||q.b===u)&&q.o==null);if(!q)return;if(m.a==='hide'&&q.H===u&&!q.h)this.hide(r,q,num(m.v,1,Math.min(5,q.m[q.t%2]),1)|0);if(m.a==='gs'&&q.G===u&&q.h)this.guess(r,q,m.v?1:0)},
  over(r){for(const q of r.g.pr)if(q.o==null)this.lose(r,q,q.m[0]===q.m[1]?rnd(2):q.m[0]<q.m[1]?0:1);L.done(r)},
  left(r,u){const q=r.g.pr.find(q=>(q.a===u||q.b===u)&&q.o==null);if(q){q.o=q.a===u?0:1;this.chk(r)}}},
 glass:{
  init(r){const g=r.g;g.bad=[...Array(ROWS)].map((_,i)=>i*2+rnd(2));g.br=[];g.saf=[];g.ord=shuffle(g.in);g.ord.forEach((u,i)=>L.put(r,u,600-4+(i%5)*2,.1,17.5+(i/5|0)*2,3.14))},
  start(r){const g=r.g;g.rel0=Date.now()},rel(g,u){return Math.max(0,g.rel0+g.ord.indexOf(u)*2000-Date.now())},
  brk(r,i,u){const g=r.g;if(g.br.includes(i))return;g.br.push(i);r.cast({ev:'fx',k:'glass',i});r.sync()},
  tick(r){const g=r.g,now=Date.now();for(const u of g.in.slice()){if(g.ok.includes(u))continue;const p=g.pos[u],bot=r.pl(u).bot,m=g.m[u];
      if(!bot){for(let i=0;i<ROWS*2;i++)if(Math.abs(p[0]-600-(i%2?1.9:-1.9))<1.5&&Math.abs(p[2]-GZ(i>>1))<1.5&&p[1]>-.3&&p[1]<.35){if(g.bad.includes(i))this.brk(r,i,u);else if(!g.saf.includes(i)){g.saf.push(i);r.sync()}}if(p[2]<-15.8&&p[1]>-1){g.ok.push(u);r.sync()}continue}
      if(this.rel(g,u)||now<m.hold)continue;if(m.fall){p[1]=f2(p[1]-1.1);L.send(r,u);if(p[1]<-6)L.elim(r,u,'провалился сквозь стекло');continue}
      if(m.hop){m.h++;const k=m.h/5;p[0]=f2(m.f[0]+(m.hop[0]-m.f[0])*k);p[2]=f2(m.f[2]+(m.hop[1]-m.f[2])*k);p[1]=f2(.05+Math.sin(k*Math.PI)*1.5);p[3]=3.14;L.send(r,u);if(m.h>=5){m.hop=null;if(m.c!=null&&g.bad.includes(m.c)){this.brk(r,m.c,u);m.fall=1}else if(m.c!=null&&!g.saf.includes(m.c)){g.saf.push(m.c);r.sync()}m.w=now+350+rnd(900);if(m.r>=ROWS){g.ok.push(u);r.sync()}}continue}
      if(now<(m.w||0))continue;m.r=m.r==null?0:m.r+1;m.f=p.slice();m.h=0;if(m.r>=ROWS){m.c=null;m.hop=[600+(Math.random()-.5)*6,-18-Math.random()*3];continue}
      const a=m.r*2,kn=g.saf.find(i=>i>>1===m.r),bk=g.br.find(i=>i>>1===m.r);m.c=kn!=null?kn:bk!=null?bk^1:a+rnd(2);if(kn==null&&bk==null&&g.in.length>2&&!m.sc&&Math.random()<.45){m.sc=1;m.r--;m.w=now+2500;continue}m.sc=0;m.hop=[600+(m.c%2?1.9:-1.9),GZ(m.r)]}
    if(g.in.every(u=>g.ok.includes(u)))L.done(r)}},
 sumo:{
  init(r){const g=r.g;g.br=[];g.wn=[];g.v={};g.cdp={};g.in.forEach((u,i,A)=>{const a=i/A.length*6.283;L.put(r,u,800+Math.sin(a)*6,.1,Math.cos(a)*6,a+3.14)})},
  start(r){r.g.nx=Date.now()+(r.g.k==='tiles'?5000:15000)},
  push(r,u,a){const g=r.g,now=Date.now(),p=g.pos[u];if(now<(g.cdp[u]||0)||p[1]<-.5)return;g.cdp[u]=now+900;r.cast({ev:'fx',k:'push',u});const t=g.in.filter(x=>x!==u).map(x=>[x,Math.hypot(g.pos[x][0]-p[0],g.pos[x][2]-p[2])]).sort((x,y)=>x[1]-y[1])[0];if(!t||t[1]>2.7||Math.abs(g.pos[t[0]][1]-p[1])>1.6)return;const q=g.pos[t[0]],d=t[1]||1,vx=(q[0]-p[0])/d,vz=(q[2]-p[2])/d;g.by=g.by||{};g.by[t[0]]=u;if(r.pl(t[0]).bot)g.v[t[0]]=[vx*1.15,vz*1.15];else r.hub.push(t[0],{ev:'fx',k:'kb',v:[f2(vx*13),5,f2(vz*13)]});r.cast({ev:'fx',k:'hit',p:q.slice(0,3)})},
  act(r,u,m){if(m.a==='push'&&r.g.in.includes(u))this.push(r,u)},
  tick(r){const g=r.g,now=Date.now();if(now>g.nx){for(const i of g.wn)g.br.push(i);const L0=[...Array(49).keys()].filter(i=>!g.br.includes(i));g.wn=[];if(L0.length>1){if(g.k==='tiles'){g.wn=shuffle(L0).slice(0,Math.min(L0.length-1,3+rnd(2)));g.nx=now+2300}else{const ri=i=>Math.max(Math.abs(i%7-3),Math.abs((i/7|0)-3)),R=Math.max(...L0.map(ri));g.cal=!g.cal;if(g.cal&&R>0){g.wn=L0.filter(i=>ri(i)===R);g.nx=now+3000}else g.nx=now+15000}}r.sync()}
    for(const b of L.bots(r)){const u=b.uid,p=g.pos[u],m=g.m[u];const X=p[0]-800;if(m.fall||!on(g,X,p[2])){m.fall=1;p[1]=f2(p[1]-.9);L.send(r,u);if(p[1]<-6)L.elim(r,u,g.by&&g.by[u]?`столкнул ${nick(r,g.by[u])}`:'свалился вниз');continue}const v=g.v[u];if(v&&Math.hypot(...v)>.12){p[0]=f2(p[0]+v[0]);p[2]=f2(p[2]+v[1]);v[0]*=.78;v[1]*=.78;L.send(r,u);continue}if(now<m.hold)continue;
      const T=g.in.filter(x=>x!==u).map(x=>[g.pos[x],Math.hypot(g.pos[x][0]-p[0],g.pos[x][2]-p[2])]).sort((x,y)=>x[1]-y[1])[0];let tx=800,tz=0;const me=Math.round(X/3)+3+(Math.round(p[2]/3)+3)*7,bad=i=>g.wn.includes(i);
      if(bad(me)){let best=1e9;for(let i=0;i<49;i++)if(!g.br.includes(i)&&!bad(i)){const[a,c]=TZ(i),d=Math.hypot(a-X,c-p[2]);if(d<best){best=d;tx=800+a;tz=c}}}else if(T){if(!m.t||now>m.t){m.t=now+700+rnd(900);m.o=[(Math.random()-.5)*7,(Math.random()-.5)*7];m.ag=Math.random()<.6}if(m.ag&&T[1]>1.7){tx=T[0][0];tz=T[0][2]}else{tx=800+m.o[0];tz=m.o[1]}if(T[1]<2.2&&Math.random()<.07)this.push(r,u)}
      const d=Math.hypot(tx-p[0],tz-p[2])||1,nx=X+(tx-p[0])/d*1.1,nz=p[2]+(tz-p[2])/d*1.1;if(on(g,nx,nz)||bad(me))step(p,tx,tz,.55);L.send(r,u)}
    if(real(g).length<2)L.done(r)},over(r){L.done(r)}},
 mingle:{
  init(r){const g=r.g;g.rd=0;this.mid(r)},mid(r){const g=r.g;g.in.forEach((u,i,A)=>{const a=i/A.length*6.283;L.put(r,u,1000+Math.sin(a)*4.6,.4,Math.cos(a)*4.6,a)})},
  start(r){this.spin(r)},spin(r){const g=r.g;g.rd++;g.ph='spin';g.num=null;g.fn=null;g.pt=Date.now()+5500;for(const b of L.bots(r))g.m[b.uid].rm=null;r.sync()},
  inr(p){return RM.findIndex(([x,z])=>Math.abs(p[0]-1000-x)<3.2&&Math.abs(p[2]-z)<3.2)},
  tick(r){const g=r.g,now=Date.now();if(g.ph==='spin'){if(now>g.pt){const n=g.in.length;g.num=g.fn&&g.fn<=n?g.fn:Math.max(1,Math.min(n-1,1+rnd(Math.min(4,n-1))));if(n>3&&g.num===1)g.num=2;g.ph='run';g.pt=now+11000;r.sync()}return}
    const C=RM.map(()=>0);for(const u of g.in){const i=this.inr(g.pos[u]);if(i>=0)C[i]++}
    if(g.ph==='run'){for(const b of L.bots(r)){const p=g.pos[b.uid],m=g.m[b.uid];if(now<m.hold)continue;const cur=this.inr(p);if(m.rm==null||now>m.re){m.re=now+900+rnd(900);const H=RM.map((_,i)=>g.in.filter(u=>u!==b.uid&&(this.inr(g.pos[u])===i||g.m[u]&&g.m[u].rm===i)).length);if(m.rm==null||H[m.rm]>=g.num&&Math.random()<.5){const f=H.map((c,i)=>[i,c]).filter(([i,c])=>c<g.num).sort((x,y)=>y[1]-x[1]||Math.random()-.5);m.rm=f.length?f[Math.random()<.85?0:rnd(f.length)][0]:rnd(8)}else if(H[m.rm]<g.num-1&&Math.random()<.35){const f=H.map((c,i)=>[i,c]).filter(([i,c])=>i!==m.rm&&c<g.num&&c>H[m.rm]).sort((x,y)=>y[1]-x[1]);if(f.length)m.rm=f[0][0]}m.o=[(Math.random()-.5)*4,(Math.random()-.5)*4]}const q=RM[m.rm];step(p,1000+q[0]+m.o[0],q[1]+m.o[1],.72);p[1]=.1;L.send(r,b.uid)}
      if(now>g.pt){const bad=g.in.filter(u=>{const i=this.inr(g.pos[u]);return i<0||C[i]!==g.num});g.ph='res';g.pt=now+3500;for(const u of bad)L.elim(r,u,'не попал в комнату');r.sync()}return}
    if(now>g.pt){if(g.rd>=3||real(g).length<=2)return L.done(r);this.mid(r);this.spin(r)}},over(r){L.done(r)}},
 jump:{
  init(r){const g=r.g;g.in.forEach((u,i)=>L.put(r,u,1200-4+(i%5)*2,.1,21+(i/5|0)*2,3.14))},start(r){const g=r.g;g.per=1900;g.t1=Date.now()+2600;g.ps=0;for(const b of L.bots(r))g.m[b.uid].w=Date.now()+rnd(4500)},
  act(r,u,m){if(m.a==='trip'&&r.g.in.includes(u)&&!r.g.ok.includes(u)&&Math.abs(r.g.pos[u][2])<18)L.elim(r,u,'запутался в скакалке')},
  tick(r){const g=r.g,now=Date.now(),n=Math.floor((now-g.t1)/g.per)+1,left=g.t1+g.ps*g.per-now;if(n>g.ps){g.ps=n;for(const b of L.bots(r)){const z=g.pos[b.uid][2];if(!g.ok.includes(b.uid)&&Math.abs(z)<16&&Math.random()<.085)L.elim(r,b.uid,'запутался в скакалке')}}
    for(const b of L.bots(r)){const p=g.pos[b.uid],m=g.m[b.uid];if(!g.in.includes(b.uid)||g.ok.includes(b.uid)||now<m.w||now<m.hold)continue;if(p[2]>17){m.x=m.x||(Math.random()-.5)*1.4;step(p,1200+m.x,16.5,.4)}else step(p,1200+m.x,-21-Math.random()*3,.31);const ph=((now-g.t1)%g.per+g.per)%g.per/g.per,d=Math.min(ph,1-ph);p[1]=Math.abs(p[2])<17&&d<.2?f2(.1+Math.cos(d/.2*1.57)*1.4):.1;L.send(r,b.uid)}
    for(const u of g.in)if(!g.ok.includes(u)&&g.pos[u][2]<-18.4&&g.pos[u][1]>-1){g.ok.push(u);r.sync()}if(g.in.every(u=>g.ok.includes(u)))L.done(r)}}
};
M.light2=M.light;M.tiles=M.sumo;

const real=g=>g.in.filter(u=>u!==g.und);
const L={
  start(r){const g=r.g,R=r.roles||{};Object.assign(g,{k:null,in:[],dead:[],ok:[],gone:[],lost:[],done:[],pos:{},at:{},sq:{},no:{},br:[],wn:[],pot:0});g.front=null;g.grd=[];for(const p of r.players){if((R[p.uid]==='front'||R[p.uid]==='frontp')&&!g.front){g.front=p.uid;if(R[p.uid]==='frontp')g.und=p.uid}if(R[p.uid]==='guard'&&g.grd.length<2)g.grd.push(p.uid)}const con=()=>r.players.filter(p=>(p.uid!==g.front||p.uid===g.und)&&!g.grd.includes(p.uid));while(con().length<r.o('bots')&&r.players.length<r.max)r.addBot();
    g.in=con().map(p=>p.uid);g.all=g.in.slice();g.dead=[];g.no={};const N=shuffle([...Array(99).keys()].map(i=>i+1));g.in.forEach((u,i)=>g.no[u]=N[i]);g.pot=0;g.done=[];g.pos={};g.at={};g.sq={};g.m={};g.ok=[];g.br=[];g.wn=[];g.n0=0;g.gone=[];this.choose(r,true)},
  bots(r){return r.players.filter(p=>p.bot&&r.g.in.includes(p.uid))},
  put(r,u,x,y,z,a){const g=r.g;g.pos[u]=[f2(x),y,f2(z),f2(a||0),0];g.at[u]=g.pos[u].slice();g.sq[u]=(g.sq[u]||0)+1;g.m[u]={hold:0}},
  hall(r){r.g.in.forEach((u,i,A)=>{const a=i/A.length*6.283;this.put(r,u,Math.sin(a)*7,.1,Math.cos(a)*7,a+3.14)})},
  // ведущий, зрители — на балкон, охранники — на поле
  crew(r){const g=r.g,a=g.k?INFO[g.k].a:'hall',B=SEAT[a],O=OX[a];let i=0;for(const p of r.players){if(p.bot||g.in.includes(p.uid))continue;const gd=(g.grd.includes(p.uid)||p.uid===g.front)&&!['rope','sumo','glass','jump'].includes(a);if(gd)this.put(r,p.uid,O+(a==='light'?11:9),.1,(a==='light'?20:0)+(p.uid===g.front?-3:i*1.5),-1.57);else this.put(r,p.uid,O+B[0]+(a==='hall'?i-4:0),B[1],B[2]+(a==='hall'?0:(i%8)*1.8-6),a==='hall'?0:-1.57);i++}},
  send(r,u){const g=r.g;r.cast({ev:'pos',u,p:g.pos[u]},u)},
  left0(g,s){return SEA[s].filter(k=>!g.done.includes(k)&&!INFO[k].fin)},
  choose(r,first){const g=r.g;if(real(g).length<=1)return this.fin(r);g.k=null;g.ok=[];g.br=[];g.wn=[];this.hall(r);this.crew(r);const f=g.front&&r.pl(g.front)&&r.pl(g.front).on,go=()=>{const A=this.left0(g,r.game),fin=SEA[r.game].find(k=>INFO[k].fin);this.go(r,A.length&&real(g).length>2?A[0]:fin)};r.stage('pick',first?(f?25000:9000):f?20000:5000,go);this.loop(r);r.sync()},
  go(r,k){const g=r.g;g.k=k;g.done.push(k);g.ok=[];g.lost=[];g.n0++;g.prd=0;g.bye=null;for(const u of g.in)g.m[u]={hold:0};M[k].init(r);this.crew(r);r.stage('intro',7500,()=>{r.stage('play',INFO[k].t*1000,()=>this.time(r));M[k].start(r);this.loop(r);r.sync()});this.loop(r);r.sync()},
  time(r){const g=r.g,m=M[g.k];if(m.over)return m.over(r);for(const u of g.in.slice())if(!g.ok.includes(u))this.elim(r,u,'не успел');this.done(r)},
  loop(r){r.after(100,()=>{if(r.phase!=='play'||!r.g)return;const g=r.g;g.c=(g.c||0)+1;const s=g.stage;if(s==='play'){for(const u of g.in.slice())if(g.pos[u]&&g.pos[u][1]<-5&&!r.pl(u).bot)this.elim(r,u,g.by&&g.by[u]?`столкнул ${nick(r,g.by[u])}`:'свалился вниз');if(r.phase==='play'&&g.stage==='play'&&M[g.k].tick)M[g.k].tick(r)}if(r.phase==='play'&&g.stage===s)this.loop(r)})},
  res(r,u,ok,why){const g=r.g;if(g.stage!=='play'||!g.in.includes(u)||g.ok.includes(u))return;if(ok)g.ok.push(u);else this.elim(r,u,why);if(g.in.every(x=>g.ok.includes(x)))this.done(r);else r.sync()},
  // спасённого ставим обратно на поле
  save(r,u){const g=r.g;{const a=INFO[g.k].a,O=OX[a];if(a==='light'||a==='mingle')return;if(a==='sumo'){const T=[...Array(49).keys()].filter(i=>!g.br.includes(i)&&!g.wn.includes(i)).map(TZ).sort((x,y)=>Math.hypot(...x)-Math.hypot(...y))[0]||[0,0];this.put(r,u,O+T[0],.1,T[1],3.14);return r.sync()}if(a==='jump'){if(g.stage==='play')this.put(r,u,O,.1,21,3.14);return r.sync()}if(a==='glass')this.put(r,u,O,.1,-20,3.14);if(!g.ok.includes(u))g.ok.push(u);return r.sync()}},
  elim(r,u,why){const g=r.g;if(!g.in.includes(u))return;
    // тайного ведущего выбить нельзя: упал — вернулся
    if(u!==g.und&&g.gd!==u&&real(g).length>1&&r.has(u,'g_show')&&!(g.sec=g.sec||[]).includes(u)){g.sec.push(u);r.say(`${nick(r,u)} использует вторую жизнь`,null,'win');r.hub.push(u,{ev:'toast',t:'Вторая жизнь спасла тебя. Больше не спасёт'});if(g.ref)g.ref[u]=null;if(g.stage!=='play')return;return this.save(r,u)}
    if(u===g.und||g.gd===u)return this.save(r,u);
    // последнего не выгоняем: кто-то должен забрать копилку
    if(real(g).length===1){if(!g.ok.includes(u))g.ok.push(u);return}
    g.in=g.in.filter(x=>x!==u);g.dead.unshift(u);g.lost.push({u,why});g.pot+=r.o('pot');const p=r.pl(u);if(p)p.score=Math.min(50,(g.all.length-g.in.length)*5);r.cast({ev:'fx',k:'out',u,p:(g.pos[u]||[0,0,0]).slice(0,3),no:g.no[u],w:why});if(p&&!p.bot){const O=OX[INFO[g.k].a],B=SEAT[INFO[g.k].a];this.put(r,u,O+B[0],B[1],B[2],-1.57)}else if(p){delete g.pos[u];g.gone.push(u)}r.sync()},
  done(r){const g=r.g;if(g.stage!=='play')return;for(const u of g.in)if(!g.ok.includes(u))g.ok.push(u);r.say(`${INFO[g.k].n}: вылетели ${g.lost.length}, осталось ${g.in.length}`,null,'win');if(INFO[g.k].fin){r.stage('after',5500,()=>this.fin(r));this.loop(r);return r.sync()}r.stage('after',g.front?9000:6500,()=>{if(r.game==='show2'&&real(g).length>2&&this.left0(g,r.game).length)this.poll(r);else this.choose(r)});this.loop(r);r.sync()},
  poll(r){const g=r.g;g.vt={};g.k=null;this.hall(r);this.crew(r);r.stage('poll',14000,()=>this.count(r));for(const b of this.bots(r))r.after(1500+rnd(8000),()=>{if(g.stage==='poll'){g.vt[b.uid]=Math.random()<.76?1:0;r.sync();this.pchk(r)}});this.loop(r);r.sync()},
  pchk(r){const g=r.g;if(g.stage==='poll'&&g.in.every(u=>u in g.vt||!(r.pl(u)||{}).on))this.count(r)},
  count(r){const g=r.g,y=g.in.filter(u=>g.vt[u]===1).length,n=g.in.filter(u=>g.vt[u]===0).length;r.say(`Голосование: дальше ${y}, хватит ${n}`);if(n>g.in.length/2){r.say('Игроки решили разойтись и поделить копилку');return this.fin(r)}this.choose(r)},
  fin(r){const g=r.g;g.wins=real(g);const W=g.wins;g.share=W.length?Math.floor(g.pot/W.length):0;for(const u of W){const p=r.pl(u);if(p)p.score=200}for(const u of W){const x=r.hub.db.users[u];if(x&&g.share)r.hub.pay(x,g.share)}for(const u of[g.front,...g.grd]){const p=u&&r.pl(u);if(p)p.score=60}r.hub.dirty();r.say(W.length===1?`${nick(r,W[0])} забрал копилку: ${g.share} тубаксов`:`Копилку поделили: по ${g.share} тубаксов`,null,'win');r.end()},
  move(r,u,p){const g=r.g;if(!g.pos[u])return;const fr=g.in.includes(u)&&(g.stage==='intro'||g.k==='rope'&&g.tm&&g.tm[u]!=null);if(fr)return;if(Math.abs(p[0]-(g.k?O_(g.k):0))>70)return;g.pos[u]=p;this.send(r,u)},
  act(r,p,m){const g=r.g,u=p.uid,now=Date.now();
    if(u===g.front){if(m.a==='next'&&g.stage==='pick'){if(!SEA[r.game].includes(m.v)||g.done.includes(m.v)&&!INFO[m.v].fin)return'Эта игра уже была';return void this.go(r,m.v)}
      if(m.a==='flip'&&g.stage==='play'&&M[g.k]===M.light){if(now<(g.fl||0))return'Не так часто';g.fl=now+1200;return void M.light.flip(r)}
      if(m.a==='num'&&g.stage==='play'&&g.k==='mingle'&&g.ph==='spin'){g.fn=num(m.v,1,8,2)|0;return void r.sync()}
      if(m.a==='pardon'&&g.stage==='after'){if(g.prd)return'За одну игру можно пощадить одного';const x=g.dead.find(x=>x===m.v&&g.lost.some(l=>l.u===x));if(!x||!r.pl(x))return;if(g.k&&INFO[g.k].fin)return'В финале пощады нет';g.prd=1;g.dead=g.dead.filter(y=>y!==x);g.gone=g.gone.filter(y=>y!==x);g.lost=g.lost.filter(l=>l.u!==x);g.in.push(x);g.ok.push(x);g.pot-=r.o('pot');this.put(r,x,O_(g.k),.1,0,0);r.say(`Ведущий пощадил: ${nick(r,x)}`,null,'win');return void r.sync()}
      if(m.a==='ann'){if(now<(g.an||0))return'Микрофон перегрелся';const t=r.hub.clean(str(m.v,80));if(!t)return;g.an=now+3000;r.cast({ev:'fx',k:'ann',t});r.say(t,'Ведущий');return void r.sync()}}
    if(g.grd.includes(u)&&m.a==='hold'&&g.stage==='play'){g.gc=g.gc||{};if(now<(g.gc[u]||0))return'Отдышись';const q=g.pos[u],t=g.in.filter(x=>!g.ok.includes(x)).map(x=>[x,Math.hypot(g.pos[x][0]-q[0],g.pos[x][2]-q[2])]).sort((a,c)=>a[1]-c[1])[0];if(!t||t[1]>5.5)return'Рядом никого';g.gc[u]=now+9000;g.m[t[0]].hold=now+2200;r.cast({ev:'fx',k:'held',u:t[0],t:2200});return}
    if(m.a==='poll'&&g.stage==='poll'&&g.in.includes(u)&&!(u in g.vt)){g.vt[u]=m.v?1:0;r.sync();return void this.pchk(r)}
    if(g.stage==='play'&&g.in.includes(u)&&!g.ok.includes(u)&&M[g.k].act)M[g.k].act(r,u,m)},
  left(r,p){const g=r.g,u=p.uid;if(g.front===u)g.front=g.und=null;g.grd=g.grd.filter(x=>x!==u);g.dead=g.dead.filter(x=>x!==u);if(g.in.includes(u)){if(g.k&&M[g.k].left&&g.stage==='play')M[g.k].left(r,u);g.in=g.in.filter(x=>x!==u);if(!real(g).length)return r.end();if(g.stage==='play'&&g.in.every(x=>g.ok.includes(x)))this.done(r)}delete g.pos[u]},
  view(r,id){const g=r.g,now=Date.now(),me=g.in.includes(id)?'in':id===g.front?'front':g.grd.includes(id)?'guard':'dead',k=g.k,x={};
    if(k&&M[k]===M.light)x.green=g.green!==false||g.stage!=='play';if(k==='cookie'){x.shp=(g.shp||{})[id]}if(k==='penta')x.pt=(g.pt||{})[id]||0,x.all=g.pt;if(k==='rope')Object.assign(x,{tm:g.tm,tug:g.tug});if(k==='marbles'&&g.pr){const q=g.pr.find(q=>q.a===id||q.b===id);if(q)x.p={me:q.a===id?0:1,op:q.a===id?q.b:q.a,m:q.m,h:q.H===id?q.h:q.h?-1:0,hide:q.H===id,log:q.log,o:q.o};x.L=g.pr.map(q=>({a:q.a,b:q.b,m:q.m,o:q.o}))}
    if(k==='glass')Object.assign(x,{saf:g.saf,rel:g.stage==='play'?M.glass.rel(g,id):9999,bad:id===g.front?g.bad:null,ord:g.ord.indexOf(id)+1});if(k==='mingle')Object.assign(x,{ph:g.ph,num:g.num,rd:g.rd,pl:Math.max(0,(g.pt||0)-now),fn:id===g.front?g.fn:null});if(k==='jump'&&g.t1&&g.stage==='play')Object.assign(x,{np:((g.t1-now)%g.per+g.per)%g.per,per:g.per});
    return{sea:r.game==='show2'?2:1,k,me,in:g.in,dead:g.dead,gone:g.gone,ok:g.ok,front:g.und&&g.und!==undefined&&r.phase!=='end'?null:g.front,hasf:!!g.front,boss:id===g.front,und:id===g.und||r.phase==='end'&&!!g.und,wins:g.wins,grd:g.grd,no:g.no,pot:g.pot,share:g.share,lost:['after','end'].includes(g.stage)||k?g.lost:[],done:g.done,list:SEA[r.game],vt:g.stage==='poll'?g.vt:null,br:g.br,wn:g.wn,bye:g.bye,prd:g.prd,x,at:g.at[id],seat:g.sq[id],pos:g.pos}}
};
const O={OX,parts:P,INFO,SEA,RM,GZ,ROWS,logic:{show1:L,show2:L}};if(typeof module!=='undefined')module.exports=O;else root.TD_SHOW=O;
})(this);
