// Рынок с перепродажей, промокоды, код хозяина. Подключается к ядру: engine.js зовёт run()
(function(root){
const node=typeof module!=='undefined',IT=node?require('./items.js'):root.TD_ITEMS,D=node?require('./data.js'):root.TD_DATA;
// отпечаток кода хозяина: сам код тут не лежит. Нужен версии без сервера (GitHub), чтобы ник A_TRAIN не занял кто попало
const OWN='f941aed4aeec151d9c86ebe2feffc69a834d15c5268a1b1dfcb71d414cb7aea5';
// коды, которые работают у всех сразу: [тубаксы, вещь]
const CODES={'ТУСОДРОМ':[500],'ПЕЛЬМЕНЬ':[300],'ПЕРВЫЙ':[100,'h44'],'УТЮГ':[200,'a52']};
const FEE=.1,MAX=10,rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)],norm=s=>String(s==null?'':s).trim().toUpperCase().replace(/Ё/g,'Е').replace(/\s+/g,'').slice(0,40);
// sha-256 без библиотек: нужен и там, где нет crypto
function sha(str){const b=[...new TextEncoder().encode(str)],K=[],H=[];let p=2,n=0;const fr=x=>((x-Math.floor(x))*4294967296)|0;while(n<64){let ok=1;for(let i=2;i*i<=p;i++)if(p%i===0){ok=0;break}if(ok){if(n<8)H[n]=fr(Math.sqrt(p));K[n++]=fr(Math.cbrt(p))}p++}const L=b.length*8;b.push(128);while(b.length%64!==56)b.push(0);for(let i=7;i>=0;i--)b.push(i>3?0:(L>>>(i*8))&255);const R=(x,c)=>(x>>>c)|(x<<(32-c));
 for(let o=0;o<b.length;o+=64){const w=[];for(let i=0;i<16;i++)w[i]=b[o+i*4]<<24|b[o+i*4+1]<<16|b[o+i*4+2]<<8|b[o+i*4+3];for(let i=16;i<64;i++){const a=w[i-15],c=w[i-2];w[i]=(w[i-16]+(R(a,7)^R(a,18)^a>>>3)+w[i-7]+(R(c,17)^R(c,19)^c>>>10))|0}let h=H.slice();for(let i=0;i<64;i++){const S1=R(h[4],6)^R(h[4],11)^R(h[4],25),t1=(h[7]+S1+(h[4]&h[5]^~h[4]&h[6])+K[i]+w[i])|0,S0=R(h[0],2)^R(h[0],13)^R(h[0],22),t2=(S0+(h[0]&h[1]^h[0]&h[2]^h[1]&h[2]))|0;h=[(t1+t2)|0,h[0],h[1],h[2],(h[3]+t1)|0,h[4],h[5],h[6]]}for(let i=0;i<8;i++)H[i]=(H[i]+h[i])|0}return H.map(x=>(x>>>0).toString(16).padStart(8,'0')).join('')}
const isOwn=c=>!!c&&sha('td|'+norm(c))===OWN;
// код, который сам несёт награду: сделал в админке без сервера, а сработает у друга в его браузере
const sign=(n,v)=>sha(`tc|${n}|${v}|вантуз`).slice(0,5).toUpperCase();
const base=k=>IT.LIM[k]?IT.LIM[k][0]:Math.max(0,(IT.ALL[k]||{c:0}).c),can=k=>{const x=Object.hasOwn(IT.ALL,k)&&IT.ALL[k];return!!x&&(x.c>0||!!IT.LIM[k])};
const mk=db=>{if(!db.mk)db.mk={L:[],h:{},b:0};return db.mk};
// без сервера живых продавцов нет: ларёк держат боты, новый завоз раз в три часа
function stock(hub){const m=mk(hub.db),t=Math.floor(Date.now()/108e5);if(!hub.opt.local||m.b===t)return m;m.b=t;m.L=m.L.filter(x=>!x.bot);const A=Object.keys(IT.ALL).filter(k=>can(k)&&!IT.LIM[k]&&base(k)>=60),Z=Object.keys(IT.LIM).filter(k=>IT.LIM[k][1]);for(let i=0;i<11;i++){const lim=i<3,k=pick(lim?Z:A);if(m.L.some(x=>x.k===k))continue;m.L.push({id:hub.uid(8),bot:1,n:pick(D.BOTS),k,p:Math.max(10,Math.round(base(k)*(lim?1.1+Math.random()*1.6:.6+Math.random()*.75)/5)*5),no:lim?1+rnd(IT.LIM[k][1]):0,at:Date.now()-rnd(9e6)})}return m}
// боты изредка покупают твоё, если не жадничаешь
function trade(hub){const m=mk(hub.db);if(!hub.opt.local)return;const now=Date.now();if(now-(hub.mt||0)<15000)return;hub.mt=now;for(const x of m.L.slice()){if(x.bot||now-x.at<12000)continue;const q=x.p/Math.max(1,base(x.k)),c=IT.LIM[x.k]?(q<=1?.6:q<=1.6?.3:q<=2.5?.08:0):(q<=.6?.6:q<=.95?.3:0);if(Math.random()<c)sold(hub,x,pick(D.BOTS))}}
function sold(hub,x,who){const m=mk(hub.db),s=hub.db.users[x.u];m.L=m.L.filter(q=>q!==x);m.h[x.k]=x.p;if(s){const got=x.p-Math.floor(x.p*FEE);s.coins+=got;(s.sold=s.sold||[]).unshift({k:x.k,p:got,w:who,at:Date.now()});s.sold.length=Math.min(12,s.sold.length);hub.push(s.id,{ev:'toast',t:`${who} купил «${IT.ALL[x.k].n}», тебе ${got} тубаксов`});hub.touch(s.id)}hub.dirty()}
const list=(hub,id)=>{const m=stock(hub);trade(hub);const db=hub.db,u=db.users[id];return{L:m.L.filter(x=>x.bot||db.users[x.u]).sort((a,b)=>(IT.LIM[b.k]?1:0)-(IT.LIM[a.k]?1:0)||b.at-a.at).slice(0,120).map(x=>({id:x.id,k:x.k,p:x.p,no:x.no||0,my:x.u===id,n:x.bot?x.n:db.users[x.u].nick,h:m.h[x.k]||0})),sold:u.sold||[],fee:FEE*100,max:MAX,local:!!hub.opt.local}};
function run(hub,c,id,u,m,fail){const db=hub.db,M=mk(db),done=r=>{hub.dirty();hub.near(id);hub.touch(id);return r};
 switch(m.t){
  case'mk':return list(hub,id);
  case'mk.sell':{const k=String(m.k),p=Math.floor(+m.p);if(!can(k)||!u.inv.includes(k))fail('Этой вещи у тебя нет');if(!(p>=1&&p<=1e7))fail('Цена от 1 до 10 миллионов');if(M.L.filter(x=>x.u===id).length>=MAX)fail(`Больше ${MAX} лотов нельзя, сними что-нибудь`);u.inv=u.inv.filter(x=>x!==k);const no=u.lim&&u.lim[k]||0;if(u.lim)delete u.lim[k];M.L.push({id:hub.uid(8),u:id,k,p,no,at:Date.now()});u.av=hub.dress(u,u.av);{const r=hub.roomOf(id);if(r){r.pl(id).av=u.av;r.sync()}}done();return list(hub,id)}
  case'mk.off':{const x=M.L.find(x=>x.id===m.l&&x.u===id);if(!x)fail('Лот уже купили');M.L=M.L.filter(q=>q!==x);give(u,x.k,x.no);done();return list(hub,id)}
  case'mk.buy':{const x=M.L.find(x=>x.id===m.l);if(!x)fail('Кто-то успел раньше');if(x.u===id)fail('Это твой лот');if(+m.p!==x.p)fail('Цена поменялась, обнови рынок');if(u.inv.includes(x.k))fail('У тебя такая уже есть');if(u.coins<x.p)fail(`Не хватает ${x.p-u.coins} тубаксов`);u.coins-=x.p;give(u,x.k,x.no);sold(hub,x,u.nick);done();return list(hub,id)}
  case'code.use':{const now=Date.now();if((c.cf||0)>=8&&now-(c.ct||0)<6e5)fail('Хватит гадать, подожди десять минут');const k=norm(m.v),used=u.cd=u.cd||[];if(!k)fail('Впиши код');if(used.includes(k))fail('Этот код ты уже вводил');let r=null;const q=Object.hasOwn(db.codes||{},k)&&db.codes[k],s=k.match(/^(.{2,16})-([A-Z0-9]{1,9})-([0-9A-F]{5})$/);if(q){if(q.n&&q.u>=q.n)fail('Код закончился, успели другие');q.u++;r=[q.c,q.i]}else if(Object.hasOwn(CODES,k))r=CODES[k];else if(hub.opt.local&&s&&sign(s[1],s[2])===s[3]){const it=s[2].toLowerCase();r=/^\d+$/.test(s[2])?[Math.min(1e6,+s[2])]:can(it)?[0,it]:null}
   if(!r){c.cf=(c.cf||0)+1;c.ct=now;fail('Такого кода нет')}used.push(k);u.coins+=r[0]||0;let t=r[0]?`+${r[0]} тубаксов`:'';if(r[1]){if(u.inv.includes(r[1]))t+=t?'':'Вещь у тебя уже есть';else{give(u,r[1],0);t+=(t?' и ':'')+`«${IT.ALL[r[1]].n}»`}}return done(t)}
  case'own':{if(u.rich)fail('Ты и так хозяин');if(!hub.opt.lock)fail('Тут код не нужен');const now=Date.now();if((c.cf||0)>=8&&now-(c.ct||0)<6e5)fail('Хватит гадать, подожди десять минут');if(!hub.isOwner(u))fail('Код работает только на нике хозяина');if(!isOwn(m.code)){c.cf=(c.cf||0)+1;c.ct=now;fail('Код не подходит')}u.own=1;hub.fix(u);return done('Узнал тебя, хозяин')}
 }}
const give=(u,k,no)=>{if(!u.inv.includes(k))u.inv.push(k);if(no)(u.lim=u.lim||{})[k]=no};
// создать код в админке: n — сколько раз можно ввести, 0 — без ограничения
function make(hub,m,fail){const n=norm(m.n),v=String(m.v==null?'':m.v).trim().toLowerCase(),lim=Math.max(0,Math.floor(+m.l)||0);if(!/^[A-ZА-Я0-9_]{3,16}$/.test(n))fail('Название: 3–16 букв или цифр, без пробелов и дефисов');const coins=/^\d{1,7}$/.test(v)?+v:0,it=!coins&&can(v)?v:null;if(!coins&&!it)fail('Выбери вещь или впиши тубаксы числом');if(hub.opt.local){const w=it?it.toUpperCase():String(coins);return`${n}-${w}-${sign(n,w)}`}const C=hub.db.codes=hub.db.codes||{};if(Object.hasOwn(C,n)||Object.hasOwn(CODES,n))fail('Такой код уже есть');C[n]={c:coins,i:it,n:lim,u:0,at:Date.now()};hub.dirty();return n}
const O={run,make,isOwn,sha,can,base,CODES,list};if(node)module.exports=O;else root.TD_MARKET=O;
})(this);
