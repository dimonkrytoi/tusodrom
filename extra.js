// Дополнения v29: кликер, копилки, статус, комментарии к обби, тг-плашка, бесконечные волны, возвращение.
// Команды вызываются как методы движка (this = Hub), как в club.js.
(function(root){
const node=typeof module!=='undefined',IT=node?require('./items.js'):root.TD_ITEMS,MK=node?require('./market.js'):root.TD_MARKET;
const OFF=6*36e5,dayNo=()=>Math.floor((Date.now()+OFF)/864e5);
const str=(v,n)=>String(v==null?'':v).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g,' ').trim().slice(0,n);
const num=(v,a,b,d=0)=>{v=+v;return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d};
const isA=u=>!!(u&&(u.rich||u.adm)),plus=u=>!!u&&u.plus>Date.now();
const CK_CAP=150,CK_CAP_PLUS=600;
const buyable=k=>{const x=Object.hasOwn(IT.ALL,k)&&IT.ALL[k];return!!x&&x.c>=60&&!(IT.LIM&&Object.hasOwn(IT.LIM,k))&&!(IT.PLUS||[]).includes(k)&&k[0]!=='u'};
const pigs=h=>h.db.pigs||(h.db.pigs={});
const pview=(h,p,id)=>{const o=h.db.users[p.own],t=h.db.users[p.to],sum=Object.values(p.have).reduce((a,b)=>a+b,0);return{id:p.id,k:p.k,n:IT.ALL[p.k]?IT.ALL[p.k].n:p.k,price:p.price,sum,own:o?o.nick:'?',to:t?t.nick:'?',mine:p.have[id]||0,my:p.own===id,toMe:p.to===id}};
// новогодний календарь: 17 окошек с 22 декабря по 7 января. Число — тубаксы, строка — вещь. Пропущенные дни можно открыть позже
const NY=[60,80,100,'h47',120,120,150,150,200,'s47',300,150,150,'a47',200,200,'b47'],nyNow=(t=Date.now()+OFF)=>{const d=new Date(t),y=d.getUTCFullYear()-(d.getUTCMonth()<6?1:0);return{y,i:Math.floor((t-Date.UTC(y,11,22))/864e5)}},nyV=u=>{const{y,i}=nyNow();return i<0||i>=NY.length?null:{i,o:u.ny&&u.ny.y===y?u.ny.o:[],L:NY}};
const run={
 'ex.ny'({u,m,id,fail}){const v=nyV(u),i=m.i;if(!v)fail('Календарь работает с 22 декабря по 7 января');if(!Number.isInteger(i)||i<0||i>v.i)fail('Это окошко ещё закрыто, не подглядывай');if(v.o.includes(i))fail('Тут уже пусто');const g=NY[i];u.ny={y:nyNow().y,o:[...v.o,i]};let got=0;if(typeof g==='string'&&!u.inv.includes(g))u.inv.push(g);else{got=typeof g==='number'?g:300;u.coins+=got}this.dirty();this.touch(id);return{got,k:got?null:g,n:got?'':IT.ALL[g].n}},
 // кликер: 1 клик = 0.01 тубакса, с ТусоПлюс 0.1, за день не больше потолка
 'ex.click'({u,m,id,c}){const now=Date.now(),dt=Math.min(10000,now-(c.ckT||now-1000));c.ckT=now;const n=Math.floor(num(m.n,0,200)),k=Math.min(n,Math.ceil(dt/1000*14)+3);const d=dayNo();if(u.ckd!==d){u.ckd=d;u.ckn=0}const cap=plus(u)?CK_CAP_PLUS:CK_CAP;let got=0;if(k>0&&u.ckn<cap){u.ckm=(u.ckm||0)+k*(plus(u)?10:1);const w=Math.min(cap-u.ckn,Math.floor(u.ckm/100));if(w>0){u.ckm-=w*100;u.ckn+=w;u.coins+=w;got=w}if(u.ckn>=cap)u.ckm=0;if(got){this.dirty();this.touch(id)}}return{got,coins:u.coins,left:Math.max(0,cap-u.ckn),cap,plus:plus(u),rate:plus(u)?.1:.01,pr:u.ckm||0}},
 // общие копилки на вещь из магазина
 'ex.pig.list'({u,id}){const P=Object.values(pigs(this)).filter(p=>p.own===id||p.to===id||u.friends.includes(p.own));return{L:P.map(p=>pview(this,p,id)),items:Object.keys(IT.ALL).filter(buyable).sort((a,b)=>IT.ALL[a].c-IT.ALL[b].c).map(k=>[k,IT.ALL[k].n,IT.ALL[k].c])}},
 'ex.pig.new'({u,m,id,fail}){const k=String(m.k);if(!buyable(k))fail('Эту вещь копилкой не купить');const to=m.to&&m.to!==id?this.db.users[m.to]:u;if(!to||to!==u&&!u.friends.includes(to.id))fail('Копить можно себе или другу');if(to.inv.includes(k))fail('У него такая уже есть');const P=pigs(this);if(Object.values(P).filter(p=>p.own===id).length>=3)fail('Больше трёх копилок не надо');const p={id:this.uid(8),own:id,to:to.id,k,price:Math.max(1,MK.base(k)),have:{},at:Date.now()};P[p.id]=p;this.dirty();return pview(this,p,id)},
 'ex.pig.add'({u,m,id,fail}){const p=Object.hasOwn(pigs(this),m.pid)?pigs(this)[m.pid]:null;if(!p)fail('Копилки уже нет');if(p.own!==id&&!u.friends.includes(p.own))fail('Вкладывать могут друзья хозяина копилки');const sum=Object.values(p.have).reduce((a,b)=>a+b,0);const n=Math.min(Math.floor(num(m.n,1,1e7)),p.price-sum);if(n<1)fail('Тут уже всё собрано');if(u.coins<n)fail(`Не хватает ${n-u.coins} тубаксов`);u.coins-=n;p.have[id]=(p.have[id]||0)+n;let done=0;if(sum+n>=p.price){const to=this.db.users[p.to];if(to&&!to.inv.includes(p.k)){to.inv.push(p.k);done=1;this.push(to.id,{ev:'toast',t:`Копилка собрана: «${IT.ALL[p.k].n}» теперь у тебя`});this.touch(to.id)}else for(const q in p.have){const x=this.db.users[q];if(x){x.coins+=p.have[q];this.touch(q)}}for(const q in p.have)if(q!==p.to)this.push(q,{ev:'toast',t:done?'Копилка собрана, вещь отдана':'Копилка закрыта, тубаксы вернулись'});delete pigs(this)[p.id]}this.dirty();this.touch(id);return{done}},
 'ex.pig.del'({u,m,id,fail}){const p=Object.hasOwn(pigs(this),m.pid)?pigs(this)[m.pid]:null;if(!p||p.own!==id&&!isA(u))fail('Это не твоя копилка');for(const q in p.have){const x=this.db.users[q];if(x){x.coins+=p.have[q];this.touch(q)}}delete pigs(this)[p.id];this.dirty();return},
 // список людей: поиск по нику, до 30 штук
 'ex.people'({u,m,id}){const q=str(m.q,16).toLowerCase();const L=Object.values(this.db.users).filter(x=>x.id!==id&&!x.ban&&(!q||x.nick.toLowerCase().includes(q)));L.sort((a,b)=>(this.online(b.id)?1:0)-(this.online(a.id)?1:0)||(b.seen||0)-(a.seen||0));return{total:L.length,L:L.slice(0,30).map(x=>({id:x.id,nick:x.nick,av:x.av,on:this.online(x.id),st:x.st||'',fr:u.friends.includes(x.id),sent:(x.reqs||[]).includes(id)}))}},
 // статус и «не беспокоить»
 'ex.st'({u,m,id}){u.st=this.cleanTxt(u,str(m.v,30));this.dirty();this.near(id);this.touch(id)},
 'ex.dnd'({u,id}){u.dnd=!u.dnd;this.dirty();this.near(id);this.touch(id);return!!u.dnd},
 // комментарии под обби
 'ex.oc.get'({m,id,fail}){const o=Object.hasOwn(this.db.obbies,m.oid)?this.db.obbies[m.oid]:null;if(!o||!o.pub&&o.by!==id)fail('Игра не найдена');return(o.com||[]).slice(-40).reverse().map(q=>{const x=this.db.users[q.u];return{id:q.id,u:q.u,n:x?x.nick:'?',t:q.t,at:q.at}})},
 'ex.oc.add'({u,m,id,c,fail}){const o=Object.hasOwn(this.db.obbies,m.oid)?this.db.obbies[m.oid]:null;if(!o||!o.pub&&o.by!==id)fail('Игра не найдена');const t=str(m.text,160);if(t.length<2)fail('Напиши хоть что-нибудь');const now=Date.now();if(now-(c.oc||0)<3000)fail('Полегче со спамом');c.oc=now;if(this.swear(u,t))fail('Бан за мат');(o.com=o.com||[]).push({id:this.uid(6),u:id,t:this.cleanTxt(u,t),at:now});if(o.com.length>60)o.com.shift();if(o.by!==id&&this.db.users[o.by])this.push(o.by,{ev:'toast',t:`${u.nick} написал под «${o.name}»`});this.dirty()},
 'ex.oc.del'({u,m,id,fail}){const o=Object.hasOwn(this.db.obbies,m.oid)?this.db.obbies[m.oid]:null;if(!o)fail('Игры нет');const q=(o.com||[]).find(q=>q.id===m.cid);if(!q)return;if(q.u!==id&&o.by!==id&&!isA(u))fail('Это не твой комментарий');o.com=o.com.filter(x=>x!==q);this.dirty()},
 // визитка: закреплённая игра
 'ex.pin'({u,m,id,fail}){if(!m.oid){delete u.pin;this.dirty();this.touch(id);return}const o=Object.hasOwn(this.db.obbies,m.oid)?this.db.obbies[m.oid]:null;if(!o||o.by!==id||!o.pub)fail('Закрепить можно свою опубликованную игру');u.pin=o.id;this.dirty();this.touch(id)},
 // плашка с телеграмом наверху: пишет только админ
 'ex.tg'({u,m,fail}){if(!isA(u))fail('Это только для админа');const t=str(m.tx,40),a=str(m.u,120);if(!t&&!a){delete this.db.cfg.tg;this.dirty();return null}if(!/^(https:\/\/t\.me\/|https:\/\/telegram\.me\/|tg:\/\/)[\w\-./?=+@]+$/.test(a))fail('Ссылка должна начинаться с https://t.me/');this.db.cfg.tg={t:t||'Мой телеграм',u:a};this.dirty();return this.db.cfg.tg},
 'ex.bk.ok'({u}){delete u.bk;this.dirty()},
 // бесконечные волны в тавер дефенсе
 'ex.inf.start'({c}){c.inf={t:Date.now()}},
 'ex.inf.done'({u,m,id,c}){const s=c.inf;c.inf=null;const I=this.db.inf||(this.db.inf={});if(!s)return{got:0,best:(I[id]||{}).w||0,top:topInf(this)};const el=(Date.now()-s.t)/1000,w=Math.min(num(m.wave,0,500)|0,Math.floor(el/8));const b=I[id];if(w>0&&(!b||w>b.w))I[id]={w,at:Date.now()};const d=dayNo();if(u.infd!==d){u.infd=d;u.infn=0}const want=Math.max(0,w-15)*8,got=Math.min(want,Math.max(0,150-u.infn));if(got){u.infn+=got;u.coins+=got;this.touch(id)}this.dirty();return{got,w,best:(I[id]||{}).w||0,top:topInf(this)}},
 'ex.inf.top'(){return{top:topInf(this)}}
};
function topInf(h){const I=h.db.inf||{};return Object.entries(I).filter(([k])=>h.db.users[k]).sort((a,b)=>b[1].w-a[1].w).slice(0,10).map(([k,v])=>({n:h.db.users[k].nick,w:v.w}))}
// чат-команды в комнате
function chatCmd(r,u,x,clean){const p=x.slice(1).split(' '),k=p[0].toLowerCase(),a=p.slice(1).join(' ').trim();if(k==='roll'){const n=Math.max(2,Math.min(1000,Math.floor(+p[1])||100));r.say(`🎲 ${u.nick} выбил ${1+Math.floor(Math.random()*n)} из ${n}`)}else if(k==='dance'){r.cast({ev:'emo',u:u.id,k:'floss'});r.say(`💃 ${u.nick} танцует`)}else if(k==='me'){if(!a)throw{user:'Напиши, что ты делаешь: /me чешет нос'};r.say(`* ${u.nick} ${r.priv?a:clean(a)}`)}else throw{user:'Команды: /roll, /me текст, /dance'};r.sync()}
const O={NY,nyNow,nyV,run,chatCmd,CK_CAP,CK_CAP_PLUS};if(node)module.exports=O;else root.TD_EXTRA=O;
})(this);
