// Боевой пропуск и кланы. Работает и на сервере, и в браузере
(function(root){
const DAY=864e5,OFF=216e5,LV=30,PT=100,GOLD=600,CLAN=200;
// награды по уровням: t — тубаксы, i — вещь. Этих вещей нет в магазине
const FREE={1:20,2:20,3:25,4:25,5:'s30',6:25,7:30,8:30,9:30,10:60,11:30,12:35,13:35,14:35,15:'h31',16:40,17:40,18:40,19:40,20:100,21:45,22:45,23:45,24:50,25:'o30',26:50,27:50,28:60,29:60,30:200};
const GLD={1:'a30',2:30,3:30,4:40,5:40,6:40,7:'f30',8:40,9:40,10:80,11:50,12:50,13:50,14:'p30',15:60,16:60,17:60,18:60,19:60,20:150,21:70,22:'h30',23:70,24:70,25:80,26:80,27:80,28:90,29:100,30:'b30'};
const MN=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const season=()=>{const d=new Date(Date.now()+OFF),y=d.getUTCFullYear(),m=d.getUTCMonth();return{s:y*12+m,n:MN[m],left:Math.ceil((Date.UTC(y,m+1,1)-d.getTime())/DAY)}};
const week=()=>Math.floor((Date.now()+OFF+3*DAY)/(7*DAY)),weekLeft=()=>Math.max(1,Math.ceil(((week()+1)*7*DAY-(Date.now()+OFF+3*DAY))/DAY));
const bp=u=>{const s=season().s;if(!u.bp||u.bp.s!==s)u.bp={s,x:0,f:[],g:[],gold:0};return u.bp};
const lvl=b=>Math.min(LV,Math.floor(b.x/PT));
const COL=['#dc1f57','#2f7bff','#12804a','#8c6bff','#ff7a1a','#1c1633'];
const str=(v,n)=>String(v==null?'':v).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g,' ').trim().slice(0,n);
// очки за любую игру идут и в пропуск, и в войну кланов
function points(hub,u,n){if(!(n>0))return;bp(u).x+=n;const c=u.clan&&hub.db.clans[u.clan];if(c){roll(hub);c.x+=n;c.by[u.id]=(c.by[u.id]||0)+n}}
// каждую неделю первые три клана получают тубаксы на каждого, кто играл
const PRIZE=[150,100,50];
function roll(hub){const db=hub.db,w=week();db.cw=db.cw||{w,last:[]};if(db.cw.w===w)return;const T=Object.values(db.clans).filter(c=>c.x>0).sort((a,b)=>b.x-a.x).slice(0,3);db.cw={w,last:T.map((c,i)=>({tag:c.tag,name:c.name,x:c.x,p:PRIZE[i]}))};T.forEach((c,i)=>{for(const u of c.m)if(c.by[u]&&db.users[u]){db.users[u].coins+=PRIZE[i];hub.push(u,{ev:'toast',t:`Клан занял ${i+1} место за неделю. Тебе +${PRIZE[i]} тубаксов`});hub.touch(u)}say(c,`Неделя закончилась: ${i+1} место, каждому, кто играл, по ${PRIZE[i]} тубаксов`)});for(const c of Object.values(db.clans)){c.x=0;c.by={}}hub.dirty()}
const say=(c,t,u,n)=>{c.chat.push({t,u,n,at:Date.now()});if(c.chat.length>80)c.chat.shift()};
const tell=(hub,c)=>{for(const u of c.m)hub.push(u,{ev:'clan'})};
const tag=(db,u)=>{const c=u&&u.clan&&db.clans&&db.clans[u.clan];return c?{t:c.tag,c:c.col}:undefined};
const brief=c=>({id:c.id,tag:c.tag,name:c.name,d:c.d,col:c.col,n:c.m.length,x:c.x,open:c.open});
const refresh=(hub,id)=>{const r=hub.roomOf(id);if(r){const p=r.pl(id);p.clan=tag(hub.db,hub.db.users[id]);r.sync()}hub.near(id);hub.touch(id)};
const run={
 'bp.get'({u,m,fail,id}){const b=bp(u),l=m.l|0,g=!!m.g,R=g?GLD:FREE,L=g?b.g:b.f;if(!R[l])fail('Нет такой награды');if(g&&!b.gold)fail('Это награда золотого пропуска');if(lvl(b)<l)fail('Сначала дойди до этого уровня');if(L.includes(l))fail('Уже забрал');L.push(l);const r=give(u,R[l]);this.dirty();this.touch(id);return r},
 'bp.all'({u,id}){const b=bp(u),o={t:0,i:[]};for(const[R,L,ok]of[[FREE,b.f,1],[GLD,b.g,b.gold]])if(ok)for(let l=1;l<=lvl(b);l++)if(!L.includes(l)){L.push(l);const r=give(u,R[l]);o.t+=r.t||0;if(r.i)o.i.push(r.i)}this.dirty();this.touch(id);return o},
 'bp.gold'({u,id,fail}){const b=bp(u);if(b.gold)fail('Золотой уже твой');if(u.coins<GOLD)fail(`Не хватает ${GOLD-u.coins} тубаксов`);u.coins-=GOLD;b.gold=1;this.dirty();this.touch(id)},
 'clan.list'({u}){roll(this);const L=Object.values(this.db.clans).sort((a,b)=>b.x-a.x||b.m.length-a.m.length);return{top:L.slice(0,30).map(brief),last:this.db.cw.last,left:weekLeft(),my:u.clan&&this.db.clans[u.clan]?full(this,this.db.clans[u.clan],u.id):null}},
 'clan.new'({u,m,id,fail}){if(u.clan)fail('Ты уже в клане');const t=str(m.tag,4).toUpperCase(),n=str(m.name,20);if(!/^[A-ZА-ЯЁ0-9]{2,4}$/.test(t))fail('Тег: 2–4 буквы или цифры');if(n.length<3)fail('Название: от 3 букв');if(this.clean(t)!==t||this.clean(n)!==n)fail('Без мата, пожалуйста');if(Object.values(this.db.clans).some(c=>c.tag===t||c.name.toLowerCase()===n.toLowerCase()))fail('Такой клан уже есть');if(u.coins<CLAN)fail(`Не хватает ${CLAN-u.coins} тубаксов`);u.coins-=CLAN;const c={id:this.uid(8),tag:t,name:n,d:this.clean(str(m.d,100)),col:COL[m.col|0]||COL[0],own:id,m:[id],chat:[],x:0,by:{},ban:[],open:1,made:Date.now()};this.db.clans[c.id]=c;u.clan=c.id;say(c,`${u.nick} основал клан`);this.dirty();refresh(this,id)},
 'clan.join'({u,m,id,fail}){if(u.clan)fail('Сначала выйди из своего клана');const c=Object.hasOwn(this.db.clans,m.cid)?this.db.clans[m.cid]:null;if(!c)fail('Клана уже нет');if(!c.open)fail('Клан закрыт, набора нет');if(c.ban.includes(id))fail('Тебя оттуда выгнали');if(c.m.length>=30)fail('В клане уже 30 человек');c.m.push(id);u.clan=c.id;say(c,`${u.nick} вступил в клан`);this.dirty();refresh(this,id);tell(this,c)},
 'clan.leave'({u,id}){const c=this.db.clans[u.clan];delete u.clan;if(c)out(this,c,id,`${u.nick} вышел из клана`);this.dirty();refresh(this,id)},
 'clan.kick'({u,m,id,fail}){const c=this.db.clans[u.clan],x=this.db.users[m.uid];if(!c||c.own!==id||!x||x.clan!==c.id||x.id===id)fail('Выгоняет только глава');delete x.clan;c.ban.push(x.id);out(this,c,x.id,`${x.nick} выгнан из клана`);this.push(x.id,{ev:'toast',t:'Тебя выгнали из клана '+c.name});this.push(x.id,{ev:'clan'});this.dirty();refresh(this,x.id)},
 'clan.open'({u,id,fail}){const c=this.db.clans[u.clan];if(!c||c.own!==id)fail('Это решает глава');c.open=c.open?0:1;this.dirty();tell(this,c)},
 'clan.chat'({u,m,c:con,fail}){const c=this.db.clans[u.clan],t=this.clean(str(m.text,200));if(!c)fail('Ты не в клане');if(!t)return;const now=Date.now();if(now-(con.lcl||0)<600)fail('Полегче со спамом');con.lcl=now;say(c,t,u.id,u.nick);this.dirty();tell(this,c)},
 // жалоба из меню в игре
 'report'({u,m,id,fail}){const x=this.db.users[m.uid];if(!x||x.id===id)fail('На кого жалуемся?');const w=str(m.why,30)||'другое',now=Date.now();if(now-(u.rpt||0)<20000)fail('Одна жалоба раз в 20 секунд');u.rpt=now;const r=this.roomOf(id),L=this.db.reps=this.db.reps||[];L.unshift({id:this.uid(8),by:id,u:x.id,why:w,t:str(m.text,200),at:now,log:r?r.chat.filter(c=>c.u===x.id).slice(-5).map(c=>c.t):[]});L.length=Math.min(100,L.length);this.dirty();return'Жалоба ушла админу'}
};
function out(hub,c,id,t){c.m=c.m.filter(x=>x!==id);if(!c.m.length){delete hub.db.clans[c.id];return}if(c.own===id)c.own=c.m[0];say(c,t);tell(hub,c)}
function full(hub,c,me){return{...brief(c),own:c.own,chat:c.chat.slice(-60),m:c.m.map(i=>{const u=hub.db.users[i];return u&&{id:i,nick:u.nick,av:u.av,on:hub.online(i),x:c.by[i]||0}}).filter(Boolean).sort((a,b)=>b.x-a.x)}}
function give(u,v){if(typeof v==='number'){u.coins+=v;return{t:v}}if(u.inv.includes(v)){u.coins+=100;return{t:100}}u.inv.push(v);return{i:v}}
const view=u=>{const b=bp(u),s=season();return{n:s.n,left:s.left,x:b.x,l:lvl(b),f:b.f,g:b.g,gold:!!b.gold}};
const O={run,points,view,tag,roll,FREE,GLD,LV,PT,GOLD,CLAN,COL,PRIZE};if(typeof module!=='undefined')module.exports=O;else root.TD_CLUB=O;
})(this);
