// Мозги «Тусодрома»: аккаунты, друзья, комнаты и правила игр.
// Один и тот же файл работает и на сервере (Node), и прямо в браузере в режиме «с ботами».
(function(root){
const node=typeof module!=='undefined';
const D=node?require('./data.js'):root.TD_DATA;
const PT=node?require('./party.js'):root.TD_PARTY;
const FT=node?require('./fight.js'):root.TD_FIGHT,CL=node?require('./club.js'):root.TD_CLUB;const AD=node?require('./adm.js'):root.TD_ADM;const EX=node?require('./extra.js'):root.TD_EXTRA;const FN=node?require('./fun.js'):root.TD_FUN,AV=node?require('./adv.js'):root.TD_ADV,QU=node?require('./quest.js'):root.TD_QUEST,SOLID=g=>g==='tycoon'||g==='island';const HR=node?require('./hero.js'):root.TD_HERO;const SH=node?require('./show.js'):root.TD_SHOW;
const MAKE=node?require('./make.js'):root.TD_MAKE,IT=node?require('./items.js'):root.TD_ITEMS,MK=node?require('./market.js'):root.TD_MARKET,BL=node?require('./blind.js'):root.TD_BLIND,isA=u=>!!(u&&(u.rich||u.adm)),vr=u=>u.rich?2:u.adm?3:u.ver?1:0,MPS={hide:FT.MAPN,blind:BL.MAPN,war:FT.WARN,snow:FT.WARN,zarub:(node?require('./hero.js'):root.TD_HERO).HMN};
const RW=node?require('./runway.js'):root.TD_RUNWAY,FC=node?require('./factory.js'):root.TD_FACTORY;
const PH=node?require('./phys.js'):root.TD_PHYS;
const TM=node?require('./model.js'):root.TD_MODEL,AIP=node?require('./aip.js'):root.TD_AIP;if(node){require('./lib.js');require('./gen.js')}
const LV=(node?require('./phys.js'):root.TD_PHYS).LV,MINI=new WeakMap();
// готовый уровень с драконом — тот же шаблон, что и в студии
if(!LV.some(l=>l.id==='sys-dragon')){const t=MAKE.tpl('fly');LV.unshift({id:'sys-dragon',name:'Полёт на драконе',desc:'Садись верхом, лети сквозь кольца и собери монеты на островах в небе. Красный дракон против.',theme:0,gn:'fly',parts:t.parts,sc:t.sc})}
const WORDS=new Set((node?require('./words.js'):root.TD_WORDS).split(' '));
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const uid=(n=10)=>{let s='';while(s.length<n)s+='abcdefghjkmnpqrstuvwxyz23456789'[rnd(31)];return s};
const str=(v,n)=>String(v==null?'':v).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g,' ').trim().slice(0,n);
const num=(v,a,b,d=0)=>{v=+v;return Number.isFinite(v)?Math.min(b,Math.max(a,v)):d};
const norm=s=>String(s).toLowerCase().replace(/ё/g,'е').replace(/[^а-яa-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
function lev(a,b){let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=c}return p[b.length]}
function same(g,r){g=norm(g);r=norm(r);if(!g)return false;const L=r.length>=10?2:r.length>=4?1:0;if(lev(g,r)<=L)return true;
  const stop=['человек','смешарик','железный','русалочка','юлий','юрий','кот','волк','осел','том','из'];
  return r.split(' ').some(w=>w.length>=4&&!stop.includes(w)&&lev(g,w)<=(w.length>=6?1:0))}
// где у ботов есть выбор сложности
const BD=['podium','war','snow','zarub','hide','prop','bomb','math','words','four','five'];
const GAMES={blind:{name:'Водила вслепую',min:1,max:8},forest:{name:'Ночь в лесу',min:1,max:6},bank:{name:'Ограбление банка',min:1,max:6},prop:{name:'Кто табуретка?',min:1,max:10},pizza:{name:'Пиццерия',min:1,max:4},night:{name:'Ночь в пиццерии',min:1,max:4},lift:{name:'Лифт',min:1,max:10},school:{name:'Побег из школы',min:1,max:8},island:{name:'Остров',min:1,max:6},zarub:{name:'Заруба героев',min:1,max:10},show1:{name:'Игра на вылет: сезон 1',min:1,max:16},show2:{name:'Игра на вылет: сезон 2',min:1,max:16},whoami:{name:'Кто я?',min:2,max:8},words:{name:'Слово за слово',min:2,max:8},math:{name:'Мозголомка',min:1,max:12},draw:{name:'Мазня',min:2,max:8},bomb:{name:'Горячая бомба',min:2,max:8},lie:{name:'Врунишка',min:2,max:8},four:{name:'Четыре в ряд',min:2,max:2},spy:{name:'Шпион',min:3,max:10},mafia:{name:'Мафия',min:4,max:10},rat:{name:'Крыса на кухне',min:4,max:10},podium:{name:'Подиум',min:2,max:8},hide:{name:'Прятки',min:2,max:12},war:{name:'Бунт: красные против синих',min:2,max:10},snow:{name:'Снежная битва',min:2,max:10},tycoon:{name:'Завод героев',min:1,max:6},talk:{name:'Голосовая',min:99,max:8},board:{name:'Общий холст',min:99,max:8},five:{name:'Пять букв',min:1,max:8},obby:{name:'Обби',min:1,max:12}};
// одиночные игры: сколько очков стоит один тубакс; за день с них не больше SOLO_CAP
const SOLO={resale:100,blog:1,runner:40,stack:2,jet:2,mines:60,pairs:60,pyat:60,bricks:60,race:40,tir:8,gems:100,simon:1,pel:60,nails:2,cake:2,floor:4,rain:5,catch:10,react:300},SOLO_CAP=100;
const TRAIN=['h90','s90','p90','b90'],GAME_PRICE={td:50},TD_WIN=[40,80,150,60,200],TD_CAP=400;
// мат прячем только в открытых комнатах, в приватках свои люди
const BAD=/^(?:(?:на|по|о|за|вы|при|до|от|а|ни)?ху[йеяёию].*|(?:с|от|на|за|рас|о|вы|под|при|про|ис)?пизд.*|(?:за|вы|у|на|от|по|подъ?|разъ?|съ?|до|об|про|долбо|отъ|объ)?[её]б(?:а|у|л|н|и|ё|е|о).*|бля(?:д.*|т.*|)|сук[аиу]|мудак.*|мудил.*|пид[оа]р.*|пидр.*|fuck.*|bitch.*)$/i;
const clean=s=>s.replace(/[a-zа-яё]+/gi,w=>BAD.test(w)?w[0]+'*'.repeat(w.length-1):w);
// Правила голоса по играм: пусто — говорить можно, текст — почему сейчас нельзя
function voiceRule(r,u){const g=r.g;if(r.phase!=='play'||!g)return'';if(r.game==='mafia'||r.game==='rat')return PT.voice(r,u);
  if(r.game==='draw'&&g.stage==='draw')return u===g.order[g.i]?'Художник молчит, чтобы не спалить слово':g.ok.includes(u)?'Ты угадал, молчи до конца рисунка':'';
  if(r.game==='words'&&g.stage==='turn')return u!==g.order[g.turn]?'Говорит только тот, чей ход':'';
  if(r.game==='math'&&g.stage==='q')return'Пока все считают, тишина';
  if(r.game==='lie'&&g.stage==='lie')return'Пока все придумывают враньё, тишина';return''}
// задания дня: каждый день выпадают три из списка
const QUESTS={games:['Доиграй две мини-игры',2,30],wins:['Победи в мини-игре',1,40],solo:['Сыграй три раза в одиночные',3,25],obby:['Дойди до финиша в обби',1,30],post:['Напиши пост в ленту',1,15]};
const seed=n=>{let x=(n*2654435761)>>>0;return()=>(x=(x*1664525+1013904223)>>>0)/4294967296};
const pickN=(L,n,r)=>{L=L.slice();const o=[];while(o.length<n&&L.length)o.push(L.splice(Math.floor(r()*L.length),1)[0]);return o};
const todayQ=()=>pickN(['games','wins','solo','obby','post'],3,seed(dayNo()+7));
// ТусоПлюс: 10 000 тубаксов и 5 часов в игре, действует 2 месяца
const PLUS_SEC=18000,PLUS_PRICE=10000,PLUS_DAYS=60,PLUS_GAMES=['catch','react'],plusOn=u=>!!u&&u.plus>Date.now();
QUESTS.pg=['Плюс-ивент: доиграй четыре мини-игры',4,90];QUESTS.pw=['Плюс-ивент: победи два раза',2,120];
const qk=u=>todayQ().concat(plusOn(u)?['pg','pw']:[]),qn=(q,k)=>k==='games'||k==='pg'?(q.c.games||0)+(q.c.wins||0):k==='pw'?q.c.wins||0:q.c[k]||0;
// скидка дня: три вещи минус 30%
const sale=()=>pickN(Object.values(IT.ALL).filter(x=>x.c>=60&&x.id[0]!=='u').map(x=>x.id),3,seed(dayNo()+99));
// геймпассы: [название, что даёт, цена]
const PASS={x2:['Двойные тубаксы','Все награды за игры умножаются на два. Навсегда.',2500],vip:['VIP','Золотой ник и корона рядом с ним везде: в комнатах, чате и ленте.',1500],sale:['Своя скидка','Минус 20% на любую вещь в магазине. Складывается со скидкой дня.',2000],day2:['Двойной подарок','Подарок за ежедневный вход в два раза больше.',900],pet:['Питомец','Мелкий кубокот бегает рядом с тобой во всех 3D-играх. Его видят все.',1200],front:['Ведущий','Ты главный в «Игре на вылет»: сам выбираешь испытания, крутишь Пельменя, объявляешь в рупор и милуешь вылетевших.',5000],guard:['Охранник','Форма охраны в «Игре на вылет»: ходишь по арене и хватаешь игроков.',1000],trail:['Радужный след','За тобой тянется радуга, когда бежишь. Её тоже видят все.',800],...AD.GP};
const price=(x,u)=>Math.round(x.c*(sale().includes(x.id)?.7:1)*(u&&u.gp.includes('sale')?.8:1));
const pay=(u,n)=>{n*=u.gp.includes('x2')?2:1;u.coins+=n;return n};
// «Пять букв»: 2 — буква на месте, 1 — есть в слове, 0 — нет
function marks(g,w){const m=[0,0,0,0,0],left=[...w];[...g].forEach((c,i)=>{if(c===w[i]){m[i]=2;left[i]=null}});[...g].forEach((c,i)=>{if(!m[i]){const j=left.indexOf(c);if(j>=0){m[i]=1;left[j]=null}}});return m}
// «Глаз админа»: всё загаданное в комнате и слова, которые вводят игроки. Уходит только хозяину
const eye=r=>{const g=r.g,L=[];if(!g||r.phase!=='play')return L;const N=u=>(r.pl(u)||{nick:'вышел'}).nick,add=(k,v)=>{if(v!=null&&v!=='')L.push([k,String(v)])},R=k=>(PT.ROLES[k]||{n:k}).n;
  if(r.game==='five'){add('Загадано',g.w);for(const p of r.players)if((g.t[p.uid]||[]).length)add(p.nick+' пробовал',g.t[p.uid].join(', '))}
  if(r.game==='draw'){add('Загадано',g.word);if(g.stage==='pick')add(N(g.order[g.i])+' выбирает из',(g.opts||[]).join(', '))}
  if(r.game==='whoami')for(const p of r.players)add(p.nick,g.role[p.uid]);
  if(r.game==='words'){const l=LOGIC.words.letter(g.word);add('Можно сказать',D.COMMON.filter(w=>w[0]===l&&!g.used.includes(w)).slice(0,4).join(', '));add('Уже сказали',g.used.slice(-10).join(', '))}
  if(r.game==='math')add('Ответ',g.v);
  if(r.game==='lie'){add('Правда',g.a);for(const p of r.players)add(p.nick+' соврал',g.lie[p.uid])}
  if(r.game==='spy'){add('Место',g.loc[0]);add(g.spies.length>1?'Шпионы':'Шпион',g.spies.map(N).join(', '));if(g.dbl)add('Двойной агент',N(g.dbl))}
  if(r.game==='mafia')for(const p of r.players)add(p.nick,R(g.role[p.uid])+(g.dead.includes(p.uid)?', выбыл':g.stage==='night'&&g.act&&g.act[p.uid]?', выбрал: '+N(g.act[p.uid]):''));
  if(r.game==='hide'){const z=p=>FT.HM(g.mp).zone(g.pos[p.uid]);for(const p of r.players)if(!g.seek.includes(p.uid)&&!g.found.includes(p.uid)&&g.pos[p.uid])add(p.nick,z(p))}
  if(r.game==='rat')add(g.rats.length>1?'Крысы':'Крыса',g.rats.map(N).join(', '));
  return L};
const five=v=>{const w=norm(v).replace(/ /g,'');return w.length!==5?['Нужно слово из пяти букв']:!WORDS.has(w)?['Такого слова нет в словаре']:[null,w]};
const dayWord=()=>D.FIVE[Math.floor(seed(dayNo()*31+5)()*D.FIVE.length)];
const PIC=/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/;
const KINDS=['mod','deco','npc','flood','coin','ice','fast','belt','tp','btn','door','lad','blink','saw','ghost','block','lava','check','finish','spawn','move','jump','fade','spin'];
// Тубаксы: подарки за вход по дням подряд, ник хозяина и его стартовая куча
const DAILY=[25,40,60,80,100,150,300],OWNER='A_TRAIN',RICH=1000000,dayNo=()=>Math.floor((Date.now()+216e5)/864e5);
// похожие русские и латинские буквы считаются одинаковыми, чтобы ник нельзя было подделать
const key=n=>[...norm(n)].map(c=>{const i='авекмнорстух0'.indexOf(c);return i<0?c:'abekmhopctyxo'[i]}).join('').replace(/ /g,'');
// вещи игроков: текст модели читаем заново, мат в имени и репликах закрываем звёздочками
const cleanThing=s=>{if(typeof s!=='string'||s.length>TM.LS+600)return null;const a=TM.read(s);if(!a)return null;const m=TM.add(a.src.replace(/^(name|say) (.*)$/gm,(_,k,v)=>k+' '+clean(v)));return m&&{old:a.id,m}};
function cleanMd(md){const ids=new Map();let n=0;for(const s of(Array.isArray(md)?md:[]).slice(0,80)){if(typeof s!=='string'||(n+=s.length)>25e4)continue;const r=cleanThing(s);if(r)ids.set(r.old,r.m.id)}return ids}
const mdOf=ps=>[...new Set(ps.filter(p=>p.k==='mod'&&p.m.d[0]==='x').map(p=>p.m.d))].map(d=>(TM.get(d)||{}).src).filter(Boolean);
const LMOD=150;
function cleanParts(ps,win,ids){if(!Array.isArray(ps))return null;const o=[];let nm=0;for(const p of ps.slice(0,600)){if(!p||!KINDS.includes(p.k)||!Array.isArray(p.p)||!Array.isArray(p.s))return null;
  const q={k:p.k,p:[0,1,2].map(i=>num(p.p[i],-300,300)),s:[0,1,2].map(i=>num(p.s[i],.1,200,1)),c:/^#[0-9a-f]{6}$/i.test(p.c)?p.c:'#ffd02e'};
  for(const f of['n','g'])if(p[f]){const t=str(p[f],28).replace(/["«»<>]/g,'');if(t)q[f]=t}if(+p.w>=1)q.w=num(p.w,1,10)|0;if(p.f===1||p.f===2)q.f=p.f;if(p.sf)q.sf=1;
  if(p.k==='mod'){const d0=String(p.m&&p.m.d),d=ids&&ids.get(d0)||d0;if(!TM.get(d)||++nm>LMOD)continue;q.m={d,r:num(p.m.r,-20,20,0),z:num(p.m.z,.1,10,1)};if(p.m.b)q.m.b=TM.cleanB(p.m.b);if(Array.isArray(p.m.t))q.m.t=p.m.t.slice(0,6).map(x=>clean(TM.txt(x,70))).filter(Boolean);TM.fit(q);o.push(q);continue}
  if(p.k==='deco'){const d=p.m&&p.m.d;if(!Object.hasOwn(MAKE.DECN,d))continue;q.m={d,r:num(p.m.r,-20,20,0)}}if(p.k==='npc')q.m={i:num(p.m&&p.m.i,0,5)|0,b:num(p.m&&p.m.b,0,2)|0,v:num(p.m&&p.m.v,.5,9,3),r:num(p.m&&p.m.r,1,80,8)};
  if(p.k==='move'||p.k==='saw')q.m={a:num(p.m&&p.m.a,0,2)|0,d:num(p.m&&p.m.d,1,20,4),v:num(p.m&&p.m.v,.5,10,3)};if(p.k==='spin')q.m={v:num(p.m&&p.m.v,-6,6,1.5)};if(p.k==='belt')q.m={a:p.m&&p.m.a===0?0:2,v:num(p.m&&p.m.v,-8,8,-3)};if(p.k==='flood')q.m={v:num(p.m&&p.m.v,.3,6,1)};if(p.k==='blink')q.m={v:num(p.m&&p.m.v,.5,10,2)};if(['tp','btn','door'].includes(p.k))q.m={n:num(p.m&&p.m.n,1,9,1)|0};o.push(q)}
  return o.filter(p=>p.k==='spawn').length===1&&o.filter(p=>p.k==='flood').length<2&&(win||o.some(p=>p.k==='finish')||o.filter(p=>p.k==='coin').length>=3)?o:null}

class Hub{
  // opt: save(db) — сохранить; hash/verify — пароли; local — режим без сервера
  constructor(db,opt={}){this.db=Object.assign({users:{},obbies:{},sessions:{},solo:{},dms:{},clans:{},ugc:{},fires:{},posts:null,cfg:{}},db);this.opt=opt;for(const l of LV)this.db.obbies[l.id]=Object.assign({plays:0,likes:[],rec:[],upd:0},this.db.obbies[l.id],l,{by:'sys',pub:true});for(const q of Object.values(this.db.ugc))IT.reg(q.k,q.id,q.n,q.c,q.sp);for(const u of Object.values(this.db.users))this.fix(u);if(!this.db.posts){const now=Date.now();this.db.posts=[['В ленту можно писать что угодно: хвастайся рекордом, зови играть, показывай свою карту.',0],['Каждый день в магазине три вещи со скидкой 30%. Завтра будут другие.',1],['Ник занят, а друг играет? Заходи к нему прямо из вкладки «Друзья».',2]].map(([t,i])=>({id:uid(8),u:'sys',t,at:now-i*6e4,like:[],com:[],rep:[]}))}this.conns=new Map();this.rooms=new Map()}
  // лимитки: у каждой свой тираж на весь сервер, номер экземпляра пишется хозяину
  limV(u){const n=this.db.lim||{};return Object.entries(IT.LIM).map(([id,[p,of,ny]])=>({id,p,of,ny:ny?1:0,left:of?Math.max(0,of-(n[id]||0)):null,on:!ny||IT.winter(),no:u.lim&&u.lim[id]||0,lb:(u.lb||[]).includes(id)}))}
  pay(u,n){return pay(u,n)}
  clean(s){return clean(s)}
  uid(n){return uid(n)}
  aiMax(u){return this.opt.ai.perPlayer*(isA(u)?10:1)}
  aiLeft(u){const d=dayNo(),D1=this.db.ai&&this.db.ai.d===d?this.db.ai.n:0;return Math.max(0,Math.min(this.aiMax(u)-(u.ai&&u.ai.d===d?u.ai.n:0),this.opt.ai.perDay-D1))}
  quest(id,k){const u=this.db.users[id];if(!u)return;const d=dayNo();if(!u.q||u.q.d!==d)u.q={d,c:{},got:[]};if(k)u.q.c[k]=(u.q.c[k]||0)+1;return u.q}
  pv(p,me){const a=p.u==='sys'?{id:'sys',nick:'Тусодром',sys:1}:this.pub(p.u);if(!a)return null;const o=p.ob&&this.db.obbies[p.ob];return{pic:!!p.pic,id:p.id,by:a,t:p.t,at:p.at,n:p.like.length,my:p.like.includes(me),own:p.u===me,look:p.av||null,ob:o&&o.pub?{id:o.id,name:o.name,theme:o.theme,parts:o.parts.slice(0,60)}:null,com:p.com.map(c=>{const u=this.db.users[c.u];return u&&{id:c.id,u:c.u,nick:u.nick,av:u.av,ver:vr(u),vip:u.gp.includes('vip'),pl:plusOn(u)?1:0,t:c.t,at:c.at}}).filter(Boolean)}}
  dirty(){if(this.st)return;this.st=setTimeout(()=>{this.st=0;this.opt.save&&this.opt.save(this.db)},400)}
  connect(send){return{send,uid:null}}
  byNick(n){n=key(n);return n?Object.values(this.db.users).find(u=>key(u.nick)===n):null}
  // возвращает текст ошибки или ничего
  badNick(nick,m,c,self){if(!/^[\wа-яё -]{3,16}$/i.test(nick)||key(nick).length<3)return'Ник: 3–16 символов, буквы, цифры, пробел, _ или -';const o=this.byNick(nick);if(o&&o.id!==self||D.BOTS.some(b=>key(b)===key(nick))||key(nick)===key('Тусодром'))return'Этот ник уже занят, придумай другой';
    if(key(nick)===key(OWNER)&&!(o&&o.id===self)&&(!this.opt.local||this.opt.lock)&&!(this.opt.lock?MK.isOwn(m.code):this.opt.owner&&this.opt.owner(c,m)))return this.opt.lock?'Это ник хозяина. Нужен его секретный код':'Это ник хозяина. Зарегистрируй его с компьютера, где запущен сервер, или введи код из окна сервера'}
  isOwner(u){return key(u.nick)===key(OWNER)}
  fix(u){u.play=u.play||0;u.plus=u.plus||0;if(this.opt.lock&&u.rich&&!u.own)u.rich=false,u.had=1;if(u.coins==null){u.coins=100;u.inv=[];u.day=0;u.streak=0;u.fin=[]}if(key(u.nick)===key(OWNER)&&!u.rich&&(!this.opt.lock||u.own)){u.rich=true;if(!u.had)u.coins+=RICH;delete u.had}
    // личный скин хозяина: в магазине его нет
    if(u.rich&&!u.inv.includes('s90')){u.inv.push(...TRAIN);u.av={...u.av,c:'c0',h:'h90',s:'s90',p:'p90',b:'b90'}}if(u.adm||u.rich)for(const i of IT.ADM)if(!u.inv.includes(i))u.inv.push(i);u.games=u.games||[];u.gp=u.gp||(Array.isArray(u.pass)?u.pass:[]);u.av=this.dress(u,u.av);return u}
  dress(u,a){a=IT.clean(a,u.inv);if(u.gp.includes('pet'))a.pt=1;if(u.gp.includes('trail'))a.tr=1;if(u.ph)a.ph=u.ph;return a}
  online(id){return this.conns.has(id)}
  push(id,m){const s=this.conns.get(id);if(s)for(const c of s)c.send(m)}
  roomOf(id){for(const r of this.rooms.values())if(r.players.some(p=>p.uid===id))return r}
  pub(id){const u=this.db.users[id];if(!u)return null;const r=this.roomOf(id);return{id,nick:u.nick,av:u.av,clan:CL.tag(this.db,u),ver:vr(u),dnd:u.dnd?1:0,st:u.st||'',vip:u.gp.includes('vip'),pl:plusOn(u)?1:0,on:this.online(id),in:this.online(id)&&r?{game:r.game,code:r.priv?null:r.code}:null}}
  me(id){const u=this.db.users[id];return{id,nick:u.nick,av:u.av,bio:u.bio,bday:u.bday||'',st:u.st||'',dnd:u.dnd?1:0,pin:u.pin||'',bk:u.bk||0,bdy:u.bdy||0,xp:u.xp,stats:u.stats,made:u.made,coins:u.coins,ny:EX.nyV(u),inv:u.inv,games:u.games,pass:u.gp,passes:PASS,bp:CL.view(u),clan:CL.tag(this.db,u),cid:u.clan||null,vip:u.gp.includes('vip'),sale:sale(),lim:this.limV(u),quests:(()=>{const q=this.quest(id);return qk(u).map(k=>({k,pl:k==='pg'||k==='pw'?1:0,t:QUESTS[k][0],n:QUESTS[k][1],r:QUESTS[k][2],c:Math.min(QUESTS[k][1],qn(q,k)),got:q.got.includes(k)}))})(),mus:u.mus|0,emo:u.emo||[],mail:(u.mail||[]).length+(u.tr||[]).length,blg:u.blg?u.blg.st:'',owner:isA(u),plus:plusOn(u)?u.plus:0,play:Math.floor(u.play||0),pneed:PLUS_SEC,pprice:PLUS_PRICE,pgames:PLUS_GAMES,pitems:IT.PLUS||[],boss:!!u.rich,ver:vr(u),honest:!!u.eyeOff,lock:!!this.opt.lock&&this.isOwner(u)&&!u.rich,daily:{can:u.day!==dayNo(),n:u.day===dayNo()?(u.streak-1)%7:u.day===dayNo()-1?u.streak%7:0,r:DAILY},friends:u.friends.map(f=>{const p=this.pub(f);return p&&{...p,un:(u.un||{})[f]||0,fire:CL.fget(this,id,f)}}).filter(Boolean),reqs:u.reqs.map(f=>this.pub(f)).filter(Boolean)}}
  cleanTxt(u,t){return clean(t)}
  thaw(u){if(u.bu&&u.bu<Date.now()){delete u.ban;delete u.bu}}
  swear(u,t){if(isA(u))return false;const n=(String(t).match(/[a-zа-яё]+/gi)||[]).filter(w=>BAD.test(w)).length;if(!n)return false;u.sw=(u.sw||0)+n;this.dirty();if(u.sw>=5){u.sw=0;u.ban='Мат, бан на 2 дня';u.bu=Date.now()+2*864e5;for(const k in this.db.sessions)if(this.db.sessions[k]===u.id)delete this.db.sessions[k];this.out(u.id);this.push(u.id,{ev:'banned',t:u.ban});for(const c of[...(this.conns.get(u.id)||[])])this.close(c);return true}if(u.sw>=3)this.push(u.id,{ev:'toast',t:`Хватит материться: ${u.sw} из 5, на пятом бан на 2 дня`});return false}
  touch(id){if(this.db.users[id])this.push(id,{ev:'me',me:this.me(id)})}
  near(id){const u=this.db.users[id];if(u)u.friends.forEach(f=>this.touch(f))}
  attach(c,id){c.uid=id;{const U=this.db.users[id];if(U){const n=Date.now(),L=U.seen||0;U.seen=n;if(L&&n-L>3*864e5){const d=Math.floor((n-L)/864e5),b=Math.min(500,200+50*(d-3));U.coins+=b;U.bk=b;this.dirty()}}}if(!this.conns.has(id))this.conns.set(id,new Set());this.conns.get(id).add(c);this.near(id);const r=this.roomOf(id);if(r){r.pl(id).on=true;clearTimeout(r.pl(id).gone);r.sync()}return{me:this.me(id),room:r?r.view(id):null}}
  close(c){const id=c.uid;if(!id)return;c.uid=null;const s=this.conns.get(id);if(s){s.delete(c);if(!s.size){this.conns.delete(id);const r=this.roomOf(id);if(r){const p=r.pl(id);p.on=false;delete r.voice[id];p.gone=setTimeout(()=>r.leave(id),30000);r.sync()}this.near(id)}}}
  xp(id,n,k,mul=1){const u=this.db.users[id];if(!u)return;u.xp+=n;CL.points(this,u,n);if(k)u.stats[k]=(u.stats[k]||0)+1;if(k==='wins'||k==='games')pay(u,Math.round((k==='wins'?15:5)*mul));if(k)this.quest(id,k);this.dirty();this.touch(id)}
  // для обложки: тексты самодельных вещей, если они небольшие
  mini(o){if(!o.md)return null;let r=MINI.get(o.md);if(!r){const ids=new Set(o.parts.slice(0,60).filter(p=>p.k==='mod').map(p=>p.m.d));let n=0;MINI.set(o.md,r=o.md.filter(s=>ids.has('x'+TM.hash(s))&&(n+=s.length)<5000))}return r.length?{mc:r}:null}
  card(o,me){const u=this.db.users[o.by];return{...this.mini(o),id:o.id,name:o.name,desc:o.desc,theme:o.theme,gn:o.gn||'',scn:(o.sc||[]).length,gen:o.parts.some(p=>p.k==='flood')?'flood':o.parts.some(p=>p.k==='finish')?'obby':'coins',by:u?u.nick:'Тусодром',byId:o.by,plays:o.plays,likes:o.likes.length,liked:o.likes.includes(me),dl:(o.dl||[]).length,dis:(o.dl||[]).includes(me),grp:o.grp||'',pub:o.pub,n:o.parts.length,best:o.rec[0]?o.rec[0].ms:null,parts:o.parts.slice(0,60)}}
  async handle(c,m){
    const reply=(x)=>{if(m.id)c.send({re:m.id,...x})};
    try{const r=await this.run(c,m);reply({ok:1,d:r})}catch(e){if(e.user)reply({err:e.user});else{reply({err:'Что-то сломалось, попробуй ещё раз'});(this.opt.log||console.error)(e)}}
  }
  async run(c,m){
    const fail=s=>{throw{user:s}};const db=this.db;
    if(m.t==='register'){
      const nick=str(m.nick,16).replace(/\s+/g,' ');const bad=this.badNick(nick,m,c);if(bad)fail(bad);
      let pass=null;if(!this.opt.local){if(String(m.pass||'').length<6)fail('Пароль: минимум 6 символов');pass=await this.opt.hash(String(m.pass).slice(0,200));if(this.byNick(nick))fail('Этот ник уже заняли')}
      const id=uid();db.users[id]=this.fix({id,nick,...(this.opt.lock&&MK.isOwn(m.code)?{own:1}:{}),pass,av:m.av,bio:'',xp:0,stats:{},friends:[],reqs:[],made:Date.now()});return this.session(c,id)}
    if(m.t==='accounts')return this.opt.local?Object.values(db.users).map(u=>({nick:u.nick,av:u.av,coins:u.coins,ban:!!u.ban})):[];
    if(m.t==='login'){const u=this.byNick(str(m.nick,16));if(this.opt.local){if(!u)fail('Такого аккаунта тут нет')}else if(!u||!await this.opt.verify(String(m.pass||'').slice(0,200),u.pass))fail('Ник или пароль не подходят');this.thaw(u);if(u.ban)fail('Аккаунт забанен'+(u.ban===1?'':': '+u.ban));return this.session(c,u.id)}
    if(m.t==='resume'){const k=this.opt.token?this.opt.token(String(m.token)):String(m.token);const id=Object.hasOwn(db.sessions,k)&&db.sessions[k];if(id&&db.users[id])this.thaw(db.users[id]);if(!id||!db.users[id]||db.users[id].ban)fail('Войди заново');return this.attach(c,id)}
    const id=c.uid,u=db.users[id];if(!u)fail('Сначала войди');
    const tbCan=x=>isA(x)||((db.tdtb&&db.tdtb.users)||[]).includes(x.id);const other=()=>{const x=m.uid&&Object.hasOwn(db.users,m.uid)?db.users[m.uid]:null;if(!x)fail('Такого игрока нет');return x};
    const obby=()=>{const o=Object.hasOwn(db.obbies,m.oid)?db.obbies[m.oid]:null;if(!o||(!o.pub&&o.by!==id))fail('Игра не найдена');return o};
    const room=()=>this.roomOf(id)||fail('Ты не в комнате');
    if(/^(mk|code\.use$|own$)/.test(m.t))return MK.run(this,c,id,u,m,fail);
    switch(m.t){
      case'logout':{const k=this.opt.token?this.opt.token(String(m.token)):String(m.token);if(db.sessions[k]===id)delete db.sessions[k];const r=this.roomOf(id);if(r)r.leave(id);this.close(c);this.dirty();return}
      case'home':return{tg:db.cfg.tg||null,solo:Object.fromEntries(Object.keys(SOLO).map(k=>{const t=db.solo[k]||[],i=t.findIndex(x=>x.u===id);return[k,i<0?null:{s:t[i].s,place:i+1}]})),obbies:Object.values(db.obbies).filter(o=>o.pub).sort((a,b)=>b.plays+b.likes.length*3-a.plays-a.likes.length*3).slice(0,60).map(o=>this.card(o,id)),mine:Object.values(db.obbies).filter(o=>o.by===id).sort((a,b)=>b.upd-a.upd).map(o=>this.card(o,id)),
        open:[...this.rooms.values()].filter(r=>!r.priv&&r.players.length<r.max&&(r.phase==='lobby'||r.game==='obby'||SOLID(r.game))).slice(0,20).map(r=>({code:r.code,game:r.game,oid:r.oid,n:r.players.length,max:r.max,title:r.title}))};
      case'profile.set':if(m.av)u.av=this.dress(u,m.av);if(m.bio!=null)u.bio=str(m.bio,120);{const r=this.roomOf(id);if(r){r.pl(id).av=u.av;r.sync()}}this.dirty();this.near(id);this.touch(id);return;
      case'nick.set':{const nick=str(m.nick,16).replace(/\s+/g,' ');if(nick===u.nick)fail('Это и так твой ник');const bad=this.badNick(nick,m,c,id);if(bad)fail(bad);if(this.roomOf(id))fail('Сначала выйди из комнаты');u.nick=nick;if(this.opt.lock&&this.isOwner(u)&&MK.isOwn(m.code))u.own=1;this.fix(u);for(const o of Object.values(db.obbies))for(const r of o.rec)if(r.u===id)r.nick=nick;this.dirty();this.near(id);this.touch(id);return'Теперь ты '+nick}
      case'buy':{const x=Object.hasOwn(IT.ALL,m.item)?IT.ALL[m.item]:null;if(!x||x.c<0)fail('Нет такой вещи');if((IT.PLUS||[]).includes(x.id)&&!plusOn(u))fail('Эта вещь только для ТусоПлюс');if(!x.c||u.inv.includes(x.id))fail('Это уже твоё');const pr=price(x,u);if(u.coins<pr)fail(`Не хватает ${pr-u.coins} тубаксов`);u.coins-=pr;u.inv.push(x.id);u.av={...u.av,[x.k]:x.id};{const Q=db.ugc&&db.ugc[x.id],au=Q&&db.users[Q.by];if(au&&au!==u){const g=Math.floor(pr*.9);au.coins+=g;Q.sales=(Q.sales||0)+1;this.push(au.id,{ev:'toast',t:`Купили твою вещь «${Q.n}»: +${g} тубаксов`});this.touch(au.id)}}this.dirty();this.near(id);this.touch(id);return}
      case'lim.buy':{const k=String(m.item),L=Object.hasOwn(IT.LIM,k)&&IT.LIM[k];if(!L)fail('Нет такой лимитки');if(u.inv.includes(k)||(u.lb||[]).includes(k))fail('Одну ты уже брал, больше в руки не даём. Ищи на рынке');const n=db.lim=db.lim||{};if(L[1]&&(n[k]||0)>=L[1])fail('Всё, разобрали');if(L[2]&&!IT.winter())fail('Вернётся в декабре');if(u.coins<L[0])fail(`Не хватает ${L[0]-u.coins} тубаксов`);u.coins-=L[0];n[k]=(n[k]||0)+1;(u.lim=u.lim||{})[k]=n[k];(u.lb=u.lb||[]).push(k);u.inv.push(k);const x=IT.ALL[k];u.av={...u.av,[x.k]:k};this.dirty();this.near(id);for(const q of this.conns.keys?this.conns.keys():[])if(q!==id)this.touch(q);this.touch(id);return n[k]}
      case'game.buy':{if(!Object.hasOwn(GAME_PRICE,m.g))fail('Нет такой игры');if(u.games.includes(m.g))return;const p=GAME_PRICE[m.g];if(u.coins<p)fail(`Не хватает ${p-u.coins} тубаксов`);u.coins-=p;u.games.push(m.g);this.dirty();this.touch(id);return}
      case'td.start':if(!u.games.includes('td'))fail('Сначала купи игру');c.td={m:num(m.map,0,4)|0,t:Date.now()};return;
      case'td.done':{const s=c.td;if(!s)fail('Бой не засчитан');c.td=null;const el=(Date.now()-s.t)/1000,w=Math.min(15,num(m.wave,0,15)|0,Math.floor(el/5)),win=!!m.win&&w===15&&el>100;const d=dayNo();if(!u.tdd||u.tdd.d!==d)u.tdd={d,n:0};let got=Math.max(0,Math.min(win?TD_WIN[s.m]:Math.floor(w/2),TD_CAP-u.tdd.n));u.tdd.n+=got;got=pay(u,got);this.xp(id,w*2+(win?30:0),win?'td':null);return{got,win,cap:u.tdd.n>=TD_CAP}}
      case'admin':{if(!isA(u))fail('Только для админа');const x=m.uid?other():null,o=m.oid&&Object.hasOwn(db.obbies,m.oid)?db.obbies[m.oid]:null;
        switch(m.a){
          case'info':{const q=key(str(m.q,16)),A=Object.values(db.users);return{gs:db.cfg.gs||{},reps:(db.reps||[]).filter(x=>x.g||db.users[x.u]).slice(0,40).map(x=>({...x,nick:x.g?'Игра «'+x.g+'»':db.users[x.u].nick,from:(db.users[x.by]||{}).nick||'?'})),ov:!!db.cfg.ov,posts:db.posts.filter(p=>p.rep.length).map(p=>({id:p.id,nick:(db.users[p.u]||{}).nick||'?',t:p.t,n:p.rep.length})),n:A.length,on:this.conns.size,rooms:[...this.rooms.values()].map(r=>({code:r.code,title:r.title,n:r.players.length,priv:r.priv,eye:eye(r)})),ugc:Object.values(db.ugc||{}).sort((a,b)=>b.at-a.at).slice(0,40).map(q=>({id:q.id,n:q.n,k:q.k,by:(db.users[q.by]||{}).nick||'?',c:q.c,sales:q.sales||0})),day:dayWord(),blg:A.filter(x=>x.blg&&x.blg.st==='wait').map(x=>({id:x.id,nick:x.nick,...x.blg})),users:A.filter(x=>!q||key(x.nick).includes(q)).sort((a,b)=>this.online(b.id)-this.online(a.id)||b.made-a.made).slice(0,50).map(x=>({id:x.id,nick:x.nick,av:x.av,coins:x.coins,xp:x.xp,on:this.online(x.id),ban:x.ban||0,adm:isA(x),boss:!!x.rich,ver:vr(x),pl:plusOn(x)?x.plus:0})),obbies:Object.values(db.obbies).filter(o=>o.pub&&o.by!=='sys').sort((a,b)=>b.upd-a.upd).slice(0,50).map(o=>({id:o.id,name:o.name,by:(db.users[o.by]||{}).nick||'?',plays:o.plays}))}}
          case'blgok':case'blgno':{if(!x||!x.blg||x.blg.st!=='wait')fail('Заявки нет');if(m.a==='blgok'){x.blg.st='ok';x.ver=true}else x.blg.st='no';this.dirty();this.near(x.id);this.touch(x.id);this.push(x.id,{ev:'toast',t:m.a==='blgok'?'Блогер проверен, тебе дали галочку!':'Заявку блогера отклонили. Проверь цифры и подай снова'});return m.a==='blgok'?'Галочка выдана':'Отклонено'}
          case'plus':{if(!x)fail('Кому?');const d=Math.trunc(num(m.n,-1,3650));x.plus=d>0?Math.max(Date.now(),x.plus||0)+d*864e5:0;this.dirty();this.near(x.id);this.touch(x.id);if(x.id!==id)this.push(x.id,{ev:'toast',t:d>0?`Админ подарил тебе ТусоПлюс на ${d} дн.`:'ТусоПлюс у тебя забрали'});return d>0?'ТусоПлюс выдан':'ТусоПлюс снят'}
          case'coins':{if(!x)fail('Кому?');const n=Math.trunc(num(m.n,-1e9,1e9));if(!n)fail('Впиши сколько');x.coins=Math.max(0,Math.min(1e12,x.coins+n));this.dirty();this.touch(x.id);if(x.id!==id)this.push(x.id,{ev:'toast',t:n>0?`Админ подарил тебе ${n} тубаксов`:`Админ забрал ${-n} тубаксов`});return'Готово, на счету '+x.coins}
          case'ban':if(!x||x.rich||x.adm&&!u.rich||x===u)fail('Админа забанить нельзя');x.ban=str(m.v,80)||1;for(const k in db.sessions)if(db.sessions[k]===x.id)delete db.sessions[k];this.out(x.id);this.push(x.id,{ev:'banned',t:x.ban===1?'':x.ban});for(const c of[...(this.conns.get(x.id)||[])])this.close(c);this.dirty();return x.nick+' забанен';
          // права раздаёт только хозяин, галочку может любой админ
          case'mkadm':if(!u.rich)fail('Админов назначает только хозяин');if(!x||x.rich)fail('Хозяин и так главный');x.adm=!x.adm;if(x.adm)this.fix(x);else{x.inv=x.inv.filter(i=>!IT.ADM.includes(i));x.av=this.dress(x,x.av)}this.dirty();this.touch(x.id);this.push(x.id,{ev:'toast',t:x.adm?'Тебе дали админку! Вкладка «Админка» уже в меню':'Админку у тебя забрали'});return x.nick+(x.adm?' теперь админ':' больше не админ');
          case'ver':if(!x||x.rich)fail('У хозяина галочка уже есть');x.ver=!x.ver;this.dirty();this.near(x.id);this.touch(x.id);{const r=this.roomOf(x.id);if(r){r.pl(x.id).ver=vr(x);r.sync()}}this.push(x.id,{ev:'toast',t:x.ver?'Тебе дали галочку!':'Галочку сняли'});return x.nick+(x.ver?' теперь с галочкой':' без галочки');
          case'code':return MK.make(this,m,fail);
          case'codes':return Object.entries(db.codes||{}).map(([k,q])=>({k,c:q.c,i:q.i,n:q.n,u:q.u}));
          case'codel':if(db.codes)delete db.codes[String(m.v)];this.dirty();return'Код больше не работает';
          case'unban':if(!x)fail('Кого?');delete x.ban;this.dirty();return x.nick+' разбанен';
          case'pass':{if(!x||x.rich||x.adm&&!u.rich)fail('Этому аккаунту нельзя');if(this.opt.local)fail('В превью паролей нет');const p=this.opt.newToken().slice(0,10);x.pass=await this.opt.hash(p);for(const k in db.sessions)if(db.sessions[k]===x.id)delete db.sessions[k];this.dirty();return p}
          case'rep':db.reps=(db.reps||[]).filter(x=>x.id!==m.v);this.dirty();return'Закрыто';
          case'eye':{u.eyeOff=m.v==null?!u.eyeOff:!!m.v;this.dirty();const r=this.roomOf(id);if(r){if(m.v!=null)r.say(u.eyeOff?`${u.nick} играет по-честному, без подсказок`:`${u.nick} играет с глазом админа`);r.sync()}this.touch(id);return u.eyeOff?'Играешь честно, ответы спрятаны':'Видишь всё загаданное'}
          case'hide':if(!o||o.by==='sys')fail('Игра не найдена');o.pub=false;this.dirty();return'Снята с главной, у автора осталась в черновиках';
          case'ov':db.cfg.ov=!db.cfg.ov;if(!db.cfg.ov)for(const r of this.rooms.values())if(!r.priv)r.voice={};this.dirty();for(const r of this.rooms.values())r.sync();return db.cfg.ov?'Голос в открытых комнатах включён':'Голос в открытых комнатах выключен';
          case'keep':{const p=db.posts.find(p=>p.id===m.v);if(p)p.rep=[];this.dirty();return'Пост оставлен'}
          case'gs':{const t=AD.set(db,String(m.g),m.v);if(t[0]==='!')fail(t.slice(1));this.dirty();return t}
          case'recs':{if(!Object.hasOwn(SOLO,m.g))fail('Нет такой игры');db.solo[m.g]=[];this.dirty();return'Таблица рекордов чистая'}
          case'say':{const t=str(m.v,140);if(!t)fail('Напиши что-нибудь');for(const k of this.conns.keys())this.push(k,{ev:'say',t});return'Отправил всем, кто в сети'}
          case'close':{const r=this.rooms.get(str(m.v,8));if(!r)fail('Комнаты уже нет');for(const p of r.players.filter(p=>!p.bot)){this.push(p.uid,{ev:'kicked'});r.leave(p.uid)}return'Комната закрыта'}
        }fail('Не понял команду')}
      case'feed':{const me=id;return{posts:db.posts.filter(p=>!m.fr||p.u===id||u.friends.includes(p.u)).slice(0,50).map(p=>this.pv(p,me)).filter(Boolean),top:Object.values(db.users).filter(x=>!x.ban).sort((a,b)=>b.xp-a.xp).slice(0,10).map(x=>({id:x.id,nick:x.nick,av:x.av,xp:x.xp}))}}
      case'post.new':{const t0=str(m.text,300);if(this.swear(u,t0))fail('Бан за мат');const t=clean(t0);if(t.length<2&&!m.pic)fail('Напиши хоть что-нибудь');const now=Date.now();if(now-(u.lp||0)<15000)fail('Не части: один пост раз в 15 секунд');u.lp=now;const p={id:uid(8),u:id,t,at:now,like:[],com:[],rep:[]};if(m.oid){const o=obby();if(!o.pub)fail('Сначала выпусти карту');p.ob=o.id}if(m.look)p.av={...u.av};if(m.pic){if(typeof m.pic!=='string'||m.pic.length>61000||!PIC.test(m.pic))fail('Рисунок не влез, попробуй попроще');p.pic=m.pic;let n=0;for(const q of db.posts)if(q.pic&&++n>=(this.opt.local?15:80))delete q.pic}db.posts.unshift(p);if(db.posts.length>300)db.posts.length=300;this.quest(id,'post');this.dirty();this.touch(id);for(const k of this.conns.keys())if(k!==id)this.push(k,{ev:'feed'});return}
      case'post.like':case'post.com':case'post.del':case'post.rep':{const p=db.posts.find(p=>p.id===m.id2);if(!p)fail('Поста уже нет');
        if(m.t==='post.like'){const i=p.like.indexOf(id);if(i<0){p.like.push(id);if(p.u!==id)this.push(p.u,{ev:'toast',t:u.nick+' лайкнул твой пост'})}else p.like.splice(i,1)}
        if(m.t==='post.com'){const t0=str(m.text,160);if(this.swear(u,t0))fail('Бан за мат');const t=clean(t0);if(!t)fail('Пусто');const now=Date.now();if(now-(c.lc||0)<1500)fail('Полегче со спамом');c.lc=now;p.com.push({id:uid(6),u:id,t,at:now});if(p.com.length>50)p.com.shift();if(p.u!==id)this.push(p.u,{ev:'toast',t:`${u.nick} ответил на твой пост: ${t.slice(0,60)}`})}
        if(m.t==='post.del'){if(m.cid){const q=p.com.find(q=>q.id===m.cid);if(!q)return;if(q.u!==id&&p.u!==id&&!isA(u))fail('Это не твой комментарий');p.com=p.com.filter(x=>x!==q)}else{if(p.u!==id&&!isA(u))fail('Это не твой пост');db.posts=db.posts.filter(x=>x!==p)}}
        if(m.t==='post.rep'){if(p.u==='sys'||p.u===id)return;if(!p.rep.includes(id))p.rep.push(id);this.dirty();return'Жалоба ушла админу'}
        this.dirty();return}
      case'post.pic':{const p=db.posts.find(p=>p.id===m.id2);return p&&p.pic||null}
      case'five.get':case'five.try':{const d=dayNo();if(!u.f5||u.f5.d!==d)u.f5={d,g:[],end:0};if(!u.ff5||m.fresh&&u.ff5.end)u.ff5={w:pick(D.FIVE),g:[],end:0};const s=m.day?u.f5:u.ff5,w=m.day?dayWord():s.w;let got=0;
        if(m.t==='five.try'){if(s.end)fail('Это слово уже сыграно');const[e,g]=five(m.v);if(e)fail(e);if(s.g.includes(g))fail('Это слово ты уже пробовал');s.g.push(g);if(g===w||s.g.length>=6){s.end=g===w?1:2;if(s.end===1){if(m.day)got=70-10*s.g.length;else{if(u.sd!==d){u.sd=d;u.sc=0}got=Math.max(0,Math.min(8,SOLO_CAP-u.sc));u.sc+=got}got=pay(u,got)}this.xp(id,5+got,'solo')}this.dirty()}
        return{g:s.g.map(x=>({w:x,m:marks(x,w)})),end:s.end,w:s.end?w:null,got,...(isA(u)&&!u.eyeOff?{eye:[['Загадано',w]]}:{})}}
      case'bd':{const r=room();if(r.game!=='board')return;r.board=r.board||[];
        if(m.a==='op'){const o=m.op;if(!o||!['l','n','r','o','f'].includes(o.k)||!/^#[0-9a-f]{6}$/i.test(o.c)||!Array.isArray(o.p)||o.p.length<2||o.p.length>240||o.p.length%2)return;if(r.board.length>=6000)fail('Холст забит, пусть хозяин его очистит');const q={k:o.k,c:o.c,w:num(o.w,1,60,5),s:str(o.s,16),u:id,p:o.p.map(v=>Math.round(num(v,-100,900)))};r.board.push(q);r.cast({ev:'bd',a:'op',op:q},id)}
        if(m.a==='undo'){const s=str(m.s,16);r.board=r.board.filter(o=>!(o.u===id&&o.s===s));r.cast({ev:'bd',a:'undo',u:id,s},id)}
        if(m.a==='undo'){while(g.strokes.length&&!g.strokes.pop().f);r.cast({ev:'redraw',s:g.strokes});return}if(m.a==='clear'){if(r.host!==id)fail('Очищает хозяин комнаты');r.board=[];r.cast({ev:'bd',a:'clear'});r.say(u.nick+' очистил холст');r.sync()}return}
      case'hb':{const n=Date.now(),g=n-(u.hb||0);if(g>=50000){u.play=(u.play||0)+(g<150000?Math.round(g/1000):60);u.hb=n;u.seen=n;this.dirty()}return Math.floor(u.play||0)}
      case'plus.buy':{const n=Date.now();if(u.plus>n+7*864e5)fail('ТусоПлюс у тебя уже действует');if((u.play||0)<PLUS_SEC)fail(`Сначала наиграй ${PLUS_SEC/3600} часов, пока у тебя ${Math.floor((u.play||0)/360)/10}`);if(u.coins<PLUS_PRICE)fail(`Не хватает ${PLUS_PRICE-u.coins} тубаксов`);u.coins-=PLUS_PRICE;u.plus=Math.max(n,u.plus||0)+PLUS_DAYS*864e5;this.dirty();this.near(id);this.touch(id);return'ТусоПлюс включён на 2 месяца'}
      case'quest.get':{const k=String(m.k);if(!qk(u).includes(k))fail('Сегодня такого задания нет');const q=this.quest(id),Q=QUESTS[k],n=qn(q,k);if(q.got.includes(k))fail('Уже забрал');if(n<Q[1])fail('Сначала сделай задание');q.got.push(k);u.coins+=Q[2];this.dirty();this.touch(id);return Q[2]}
      case'daily':{const d=dayNo();if(u.day===d)fail('Сегодня уже забрал, приходи завтра');u.streak=u.day===d-1?u.streak+1:1;u.day=d;const n=DAILY[(u.streak-1)%7]*(u.gp.includes('day2')?2:1);u.coins+=n;this.dirty();this.touch(id);return n}
      case'profile.get':{const x=other();const pn=x.pin&&Object.hasOwn(db.obbies,x.pin)&&db.obbies[x.pin].pub?this.card(db.obbies[x.pin],id):null;return{...this.pub(x.id),pin:pn,hrs:Math.floor((x.play||0)/3600),mus:x.mus|0,bio:x.bio,xp:x.xp,stats:x.stats,made:x.made,friend:u.friends.includes(x.id),obbies:Object.values(db.obbies).filter(o=>o.pub&&o.by===x.id).map(o=>this.card(o,id))}}
      case'friend.add':{const x=m.uid?other():this.byNick(str(m.nick,16));if(!x)fail('Нет игрока с таким ником');if(x.id===id)fail('Дружить с собой мило, но нет');if(x.dnd&&!isA(u)&&!u.reqs.includes(x.id))fail('Игрок просил не беспокоить');if(u.friends.includes(x.id))fail('Вы уже друзья');
        if(u.reqs.includes(x.id))return this.befriend(u,x);if(x.reqs.includes(id))fail('Заявка уже отправлена');if(x.reqs.length>=100)fail('У игрока слишком много заявок');x.reqs.push(id);this.dirty();this.touch(x.id);return'Заявка улетела'}
      case'friend.ok':{const x=other();if(!u.reqs.includes(x.id))fail('Заявки уже нет');return this.befriend(u,x)}
      case'friend.no':u.reqs=u.reqs.filter(f=>f!==m.uid);this.dirty();this.touch(id);return;
      case'friend.del':{const x=other();u.friends=u.friends.filter(f=>f!==x.id);x.friends=x.friends.filter(f=>f!==id);this.dirty();this.touch(id);this.touch(x.id);return}
      case'obby.save':{const sc=MAKE.cleanScripts(m.sc);if(typeof sc==='string')fail(sc);const parts=cleanParts(m.parts,MAKE.canWin(sc),cleanMd(m.md));if(!parts)fail('Нужны один старт и финиш. Или три монеты, или команда «победа» в скрипте');const name=str(m.name,32);if(name.length<2)fail('Назови игру');
        let o=m.oid?obby():null;if(o&&o.by!==id)fail('Это чужая игра');if(!o){if(Object.values(db.obbies).filter(x=>x.by===id).length>=30)fail('Лимит: 30 игр');o={id:uid(8),by:id,plays:0,likes:[],rec:[],pub:false};db.obbies[o.id]=o}
        if(JSON.stringify([o.parts,o.sc||[]])!==JSON.stringify([parts,sc]))o.rec=[];o.sc=sc;o.gn=Object.hasOwn(MAKE.T,m.gn)?m.gn:'';Object.assign(o,{name,desc:str(m.desc,140),theme:num(m.theme,0,5)|0,parts,pub:!!m.pub,upd:Date.now(),grp:['Лёгкая','Средняя','Сложная','Смешная','Страшная','Для друзей'].includes(m.grp)?m.grp:''});const md=mdOf(parts);if(md.length)o.md=md;else delete o.md;this.dirty();return this.card(o,id)}
      case'obby.get':{const o=obby();return{...this.card(o,id),parts:o.parts,md:o.md||[],sc:o.sc||[],rec:o.rec.slice(0,10).map(r=>({ms:r.ms,nick:r.nick}))}}
      // свои вещи и избранное в тулбоксе
      case'thing.list':return{th:u.th||[],fv:u.fv||[]};
      case'thing.save':{const r=cleanThing(m.s);if(!r)fail('Вещь не собралась, попробуй ещё раз');const T=u.th=u.th||[],q={i:r.m.id,s:r.m.src},i=T.findIndex(x=>x.i===String(m.old||'')),j=T.findIndex(x=>x.i===q.i);if(j>=0)return{...q,was:r.old};if(i>=0)T[i]=q;else{let out='';if(m.g)q.g=1;while(T.length>=60||T.reduce((a,x)=>a+x.s.length,q.s.length)>16e4){let k=-1;T.forEach((x,n)=>{if(x.g&&!(u.fv||[]).includes(x.i))k=n});if(k<0)fail('«Мои вещи» забиты. Удали лишние в тулбоксе');out=T[k].i;T.splice(k,1)}T.unshift(q);this.dirty();return{...q,was:r.old,out}}this.dirty();return{...q,was:r.old}}
      case'thing.del':u.th=(u.th||[]).filter(x=>x.i!==m.i);u.fv=(u.fv||[]).filter(x=>x!==m.i);this.dirty();return;
      case'thing.fav':{const k=str(m.i,40),F=u.fv=u.fv||[],i=F.indexOf(k);if(i>=0)F.splice(i,1);else if(k&&F.length<120)F.unshift(k);this.dirty();return F}
      // настоящий ИИ, если хозяин сайта дал серверу ключ. Задание собираем тут, от игрока берём только просьбу
      case'ai.info':{const a=this.opt.ai;return a?{on:1,left:this.aiLeft(u),of:this.aiMax(u)}:{on:0}}
      case'ai.stop':{const q=this.aiJ&&this.aiJ.get(id);if(q)q.abort();return}
      case'ai.ask':{const a=this.opt.ai;if(!a)fail('ИИ на этом сервере не подключён');const q=str(m.q,400);if(q.length<2)fail('Напиши, что построить');if(this.swear(u,q))fail('Бан за мат');this.aiJ=this.aiJ||new Map();if(this.aiJ.has(id))fail('Я ещё строю прошлое');if(this.aiJ.size>=4)fail('ИИ сейчас занят другими игроками, попробуй через минуту');if(this.aiLeft(u)<1)fail('На сегодня постройки с ИИ кончились, завтра будут новые');
        const src=typeof m.src==='string'&&m.src?(cleanThing(m.src)||{m:null}).m:null,pr=AIP.ask({q:clean(q),src:src&&src.src,names:(Array.isArray(m.names)?m.names:[]).slice(0,80).map(x=>str(x,28)).filter(Boolean),gn:str(m.gn,20)}),ac=new AbortController(),tm=setTimeout(()=>ac.abort(),150000);this.aiJ.set(id,ac);let buf='',ft=0;const out=()=>{ft=0;if(buf){c.send({ev:'ai',n:m.n,d:buf});buf=''}};
        try{const t=await a.ask(pr,d=>{buf+=d;if(!ft)ft=setTimeout(out,150)},ac.signal);clearTimeout(ft);const d=dayNo();if(!u.ai||u.ai.d!==d)u.ai={d,n:0};u.ai.n++;const D1=this.db.ai=this.db.ai&&this.db.ai.d===d?this.db.ai:{d,n:0};D1.n++;this.dirty();return{t,left:this.aiLeft(u)}}catch(e){clearTimeout(ft);if(ac.signal.aborted)fail('Остановил');fail('ИИ сейчас не отвечает, попробуй позже')}finally{clearTimeout(tm);this.aiJ.delete(id)}}
      // ассистент пишет все скрипты по игре. Берёт деньги, только если есть что отдать
      case'studio.ai':{const parts=cleanParts(m.parts,1);if(!parts)fail('На карте нужен один старт');const r=MAKE.allScripts(Object.hasOwn(MAKE.T,m.gn)?m.gn:'blank',parts);const add=cleanParts([{k:'spawn',p:[0,0,0],s:[1,1,1]},...r.add],1).slice(1);if(parts.length+add.length>600)fail('Нет места: на карте почти 600 деталей');if(u.coins<MAKE.PRICE)fail(`Не хватает ${MAKE.PRICE-u.coins} тубаксов`);u.coins-=MAKE.PRICE;this.dirty();this.touch(id);return{sc:r.sc,add}}
      case'obby.del':{const o=obby();if(o.by!==id)fail('Это чужая игра');delete db.obbies[o.id];this.dirty();return}
      case'obby.like':{const o=obby();o.dl=(o.dl||[]).filter(x=>x!==id);const i=o.likes.indexOf(id);i<0?o.likes.push(id):o.likes.splice(i,1);this.dirty();return this.card(o,id)}
      case'obby.dis':{const o=obby();o.dl=o.dl||[];o.likes=o.likes.filter(x=>x!==id);const i=o.dl.indexOf(id);i<0?o.dl.push(id):o.dl.splice(i,1);this.dirty();return this.card(o,id)}
      case'obby.play':{const o=obby();o.plays++;this.dirty();return}
      case'obby.done':{const o=obby();const ms=num(m.ms,0,36e5)|0;if(ms<1500)fail('Слишком быстро');if(m.ch===2)return{nr:2,rec:o.rec.slice(0,10).map(r=>({ms:r.ms,nick:r.nick}))};const old=o.rec.find(r=>r.u===id);const best=!m.ch&&(!old||ms<old.ms);if(best){o.rec=o.rec.filter(r=>r.u!==id);o.rec.push({u:id,nick:u.nick,ms});o.rec.sort((a,b)=>a.ms-b.ms);o.rec.length=Math.min(50,o.rec.length)}
        let got=0;if(!u.fin.includes(o.id)&&o.by!==id&&o.pub){u.fin.push(o.id);got=pay(u,o.by==='sys'?30:10)}this.xp(id,20,'obby');const r=this.roomOf(id);if(r&&r.game==='obby'){const p=r.pl(id);if(!p.score||ms<p.score)p.score=ms;r.say(`${u.nick} дошёл до финиша за ${(ms/1000).toFixed(1)} с`);r.sync()}return{nr:m.ch?1:0,best,got,place:o.rec.findIndex(r=>r.u===id)+1,rec:o.rec.slice(0,10).map(r=>({ms:r.ms,nick:r.nick}))}}
      case'solo.start':if(PLUS_GAMES.includes(m.game)&&!plusOn(u))fail('Эта игра только для ТусоПлюс');if(Object.hasOwn(SOLO,m.game))c.solo={g:m.game,t:Date.now()};return;
      case'solo.done':{if(!Object.hasOwn(SOLO,m.game)||!c.solo||c.solo.g!==m.game)fail('Забег не засчитан');const el=(Date.now()-c.solo.t)/1000+1;c.solo=null;const s=Math.min(num(m.s,0,99999),Math.floor(el*({blog:3000,resale:20000,runner:30,stack:4,jet:2,floor:1,rain:1,simon:1,nails:3,cake:3,react:400,catch:60}[m.game]||100))),t=db.solo[m.game]=db.solo[m.game]||[],old=t.find(x=>x.u===id),best=s>0&&(!old||s>old.s);if(best){if(old)t.splice(t.indexOf(old),1);t.push({u:id,s});t.sort((a,b)=>b.s-a.s)}
        const d=dayNo();if(u.sd!==d){u.sd=d;u.sc=0}const K=u.gp.includes('g_solo')?2:1;let got=Math.max(0,Math.min(20*K,Math.floor(s/SOLO[m.game])*K,SOLO_CAP*K-u.sc));u.sc+=got;got=pay(u,got);this.xp(id,Math.min(10,got));return{best,got,place:t.findIndex(x=>x.u===id)+1,top:t.slice(0,7).filter(x=>db.users[x.u]).map(x=>({nick:db.users[x.u].nick,s:x.s}))}}
      case'pass.buy':{const k=String(m.k),P=Object.hasOwn(PASS,k)&&PASS[k];if(!P)fail('Нет такого геймпасса');if(u.gp.includes(k))fail('Уже твой');if(u.coins<P[2])fail(`Не хватает ${P[2]-u.coins} тубаксов`);u.coins-=P[2];u.gp.push(k);{const r=this.roomOf(id);if(r&&SH.SEA[r.game]&&r.phase!=='play'&&(k==='front'||k==='guard')&&r.role(u,k)){u.srole=k;r.sync()}}u.av=this.dress(u,u.av);this.dirty();this.near(id);this.touch(id);return}
      case'room.new':{if(!Object.hasOwn(GAMES,m.game))fail('Нет такой игры');if(!isA(u)&&AD.opt(db,m.game,'off'))fail('Эту игру админ пока закрыл');let o=null;if(m.game==='obby')o=obby();if(m.game==='board'&&!m.priv)fail('Общий холст бывает только приватным');if(m.game==='talk'&&!m.priv&&!db.cfg.ov)fail('Открытые голосовые выключил админ, сделай приватную');this.out(id);const r=new Room(this,m.game,!!m.priv,o);if(m.party&&m.game==='talk'&&m.priv&&(u.bdy===new Date().getFullYear()||isA(u)))r.party=u.nick;r.join(u);return r.view(id)}
      case'room.join':{const r=this.rooms.get(str(m.code,8).toUpperCase());if(!r)fail('Комнаты с таким кодом нет');if(r.pl(id))return r.view(id);if(r.ban.has(id))fail('Тебя выгнали из этой комнаты');const live=r.phase==='play'&&r.game!=='obby'&&!SOLID(r.game),bot=r.players.find(p=>p.bot);if(r.players.length>=r.max&&(!bot||r.phase==='play'&&!live))fail('Комната забита');
        // катка идёт: ставим в очередь и зовём, как только она закончится
        if(live){r.wait=r.wait||new Set();if(!r.wait.has(id)){r.wait.add(id);r.say(`${u.nick} ждёт конца катки, чтобы зайти`);r.sync()}return{wait:r.title}}
        if(r.players.length>=r.max)r.players=r.players.filter(p=>p!==bot);this.out(id);if(!this.rooms.has(r.code))fail('Комнаты уже нет');if(r.phase==='end')(r.nw=r.nw||new Set()).add(id);r.join(u);for(const p of r.players)if(p.uid!==id&&!p.bot&&u.friends.includes(p.uid))CL.fmark(this,id,p.uid);return r.view(id)}
      case'room.quick':{if(!Object.hasOwn(GAMES,m.game)||m.game==='obby'||m.game==='talk'||m.game==='board')fail('Нет такой игры');if(!isA(u)&&AD.opt(db,m.game,'off'))fail('Эту игру админ пока закрыл');let r=[...this.rooms.values()].find(r=>r.game===m.game&&!r.priv&&(r.phase==='lobby'||SOLID(r.game))&&r.players.length<r.max&&!r.pl(id)&&!r.ban.has(id));this.out(id);if(!r||!this.rooms.has(r.code))r=new Room(this,m.game,false,null);r.join(u);return r.view(id)}
      case'room.leave':this.out(id);return;
      case'bday.set':{const d=String(m.d||'');const q=/^(\d\d)-(\d\d)$/.exec(d);if(!q||+q[1]<1||+q[1]>12||+q[2]<1||+q[2]>(+q[1]===2?29:[4,6,9,11].includes(+q[1])?30:31))fail('Дата не такая');if(u.bday&&!isA(u))fail('День рождения меняет только админ');u.bday=d;this.dirty();this.touch(id);return}
      case'bday.start':{if(!u.bday)fail('Сначала укажи день рождения');const n=new Date(),t=String(n.getMonth()+1).padStart(2,'0')+'-'+String(n.getDate()).padStart(2,'0');if(u.bday!==t&&!isA(u))fail('Торт ждёт тебя только в твой день рождения');c.bd=Date.now();return}
      case'bday.win':{if(!c.bd||Date.now()-c.bd<25000)fail('Торт ещё не побеждён');c.bd=0;const y=new Date().getFullYear();let got=0;if(u.bdy!==y){u.bdy=y;got=500;u.coins+=got}this.dirty();this.touch(id);return{got}}
      case'adm.salute':{if(!isA(u))fail('Только для админа');const t=str(m.msg,40)||'Салют!';for(const[k]of this.conns)this.push(k,{ev:'salute',nick:u.nick,t});return}
      case'tb.get':{const T=db.tdtb=db.tdtb||{users:[],items:{}};const can=tbCan(u);return{can,items:Object.values(T.items).filter(x=>db.users[x.by]).map(x=>({id:x.id,name:x.name,hol:x.hol,px:x.px,by:db.users[x.by].nick,mine:x.by===id})),granted:isA(u)?T.users.filter(x=>db.users[x]).map(x=>db.users[x].nick):undefined}}
      case'tb.grant':{if(!isA(u))fail('Только для админа');const T=db.tdtb=db.tdtb||{users:[],items:{}},x=this.byNick(str(m.nick,20));if(!x)fail('Игрока с таким ником нет');T.users=T.users.filter(q=>q!==x.id);if(m.on)T.users.push(x.id);this.dirty();return}
      case'tb.add':{if(!tbCan(u))fail('Тулбокса у тебя нет, его выдаёт админ');const T=db.tdtb=db.tdtb||{users:[],items:{}};const nm=str(m.name,20);if(nm.length<2)fail('Назови вещь');const px=String(m.px||'');if(!/^[0-7.]{144}$/.test(px)||!/[0-7]/.test(px))fail('Нарисуй вещь');if(!isA(u)&&Object.values(T.items).filter(x=>x.by===id).length>=10)fail('Лимит: 10 вещей');const o={id:'c'+uid(8),by:id,name:nm,hol:str(m.hol,16)||'Другое',px};T.items[o.id]=o;this.dirty();return o.id}
      case'tb.del':{const T=db.tdtb=db.tdtb||{users:[],items:{}},o=T.items[String(m.iid)];if(!o)fail('Такой вещи нет');if(o.by!==id&&!isA(u))fail('Это чужая вещь');delete T.items[o.id];this.dirty();return}
      case'tdm.save':{db.tdm=db.tdm||{};const nm=str(m.name,28);if(nm.length<2)fail('Назови уровень');const P=m.path;if(!Array.isArray(P)||P.length<3||P.length>16)fail('Дорога кривая');const pp=[];for(const q of P){if(!Array.isArray(q)||!Number.isInteger(q[0])||!Number.isInteger(q[1])||q[0]<-1||q[0]>14||q[1]<0||q[1]>8)fail('Дорога кривая');pp.push([q[0],q[1]])}if(pp[0][0]!==-1||pp[pp.length-1][0]!==14)fail('Дорога идёт от левого края до правого');let L=0;for(let i=1;i<pp.length;i++){const[a,b]=pp[i-1],[c,d]=pp[i];if((a!==c)===(b!==d))fail('Дорога поворачивает только под прямым углом');L+=Math.abs(c-a)+Math.abs(d-b)}if(L>90)fail('Дорога слишком длинная');const px=String(m.px||'');if(!/^[0-7.]{144}$/.test(px)||!/[0-7]/.test(px))fail('Нарисуй врага');const T0=db.tdtb=db.tdtb||{users:[],items:{}},DK=['tree','snow','pump','star','flow','egg','cake','sun'];const rd=new Set();for(let i=1;i<pp.length;i++){const[a,b,c,d]=[pp[i-1][0],pp[i-1][1],pp[i][0],pp[i][1]];for(let k=0;k<=Math.abs(c-a)+Math.abs(d-b);k++)rd.add((a+Math.sign(c-a)*k)+','+(b+Math.sign(d-b)*k))}let deco=[],circ=[];if(Array.isArray(m.deco)&&m.deco.length||Array.isArray(m.circ)&&m.circ.length){if(!tbCan(u))fail('Декор только с тулбоксом, его выдаёт админ');const seen=new Set();for(const q of(m.deco||[]).slice(0,30)){if(!Array.isArray(q)||!Number.isInteger(q[0])||!Number.isInteger(q[1])||q[0]<0||q[0]>13||q[1]<0||q[1]>8)fail('Декор не там');const k=String(q[2]);if(!DK.includes(k)&&!T0.items[k])fail('Такой вещи нет в тулбоксе');const ck=q[0]+','+q[1];if(rd.has(ck)||seen.has(ck))fail('Декор нельзя на дорогу или друг на друга');seen.add(ck);deco.push([q[0],q[1],k])}for(const q of(m.circ||[]).slice(0,5)){if(!Array.isArray(q)||!rd.has(q[0]+','+q[1])||!Number.isInteger(q[2])||q[2]<1||q[2]>15||!Number.isInteger(q[3])||q[3]<1||q[3]>10)fail('Круг кривой');circ.push([q[0],q[1],q[2],q[3]])}}
      let obj=[];if(Array.isArray(m.obj)&&m.obj.length){const PK=['cube','ramp','ball','cyl','cone'];for(const q of m.obj.slice(0,80)){if(!q||typeof q!=='object')fail('Объект кривой');const k=String(q.k);const part=PK.includes(k);if(!part){if(!DK.includes(k)&&!T0.items[k])fail('Такой вещи нет в тулбоксе');if(!tbCan(u))fail('Декор только с тулбоксом, его выдаёт админ')}const c=String(q.c||'#c98b4f');if(!/^#[0-9a-f]{6}$/i.test(c))fail('Цвет не тот');obj.push({k,x:num(q.x,-.5,13.5,0),y:num(q.y,0,6,0),z:num(q.z,-.5,8.5,0),sx:num(q.sx,.2,8,1),sy:num(q.sy,.2,8,1),sz:num(q.sz,.2,8,1),ry:num(q.ry,0,360,0),c:c.toLowerCase()})}}
      let tpx=String(m.tpx||'');if(tpx&&!/^[0-7.]{144}$/.test(tpx))fail('Башня кривая');if(!/[0-7]/.test(tpx))tpx='';const pal=m.pal;if(!Array.isArray(pal)||pal.length!==8||pal.some(c=>!/^#[0-9a-f]{6}$/i.test(c)))fail('Цвета не те');let o=m.mid?db.tdm[String(m.mid)]:null;if(o&&o.by!==id&&!isA(u))fail('Это чужой уровень');if(!o){if(Object.values(db.tdm).filter(x=>x.by===id).length>=5)fail('Лимит: 5 уровней');o={id:uid(8),by:id,plays:0};db.tdm[o.id]=o}Object.assign(o,{tpl:num(m.tpl,0,4)|0,obj,deco,circ,tpx,name:nm,path:pp,diff:num(m.diff,0,2)|0,px,pal:pal.map(c=>c.toLowerCase()),upd:Date.now()});this.dirty();return o.id}
      case'tdm.all':{db.tdm=db.tdm||{};return Object.values(db.tdm).filter(o=>db.users[o.by]).sort((a,b)=>b.upd-a.upd).slice(0,60).map(o=>({id:o.id,name:o.name,by:db.users[o.by].nick,mine:o.by===id,plays:o.plays,diff:o.diff,path:o.path}))}
      case'tdm.get':{db.tdm=db.tdm||{};const o=db.tdm[String(m.mid)];if(!o)fail('Уровня нет');o.plays++;this.dirty();const dm={};for(const q of o.deco||[]){const it=(db.tdtb&&db.tdtb.items||{})[q[2]];if(it)dm[q[2]]=it.px}for(const q of o.obj||[]){const it=(db.tdtb&&db.tdtb.items||{})[q.k];if(it)dm[q.k]=it.px}return{...o,dm,by:db.users[o.by]?db.users[o.by].nick:'—',mine:o.by===id}}
      case'tdm.del':{db.tdm=db.tdm||{};const o=db.tdm[String(m.mid)];if(!o)fail('Уровня нет');if(o.by!==id&&!isA(u))fail('Это чужой уровень');delete db.tdm[o.id];this.dirty();return}
      case'room.invite':{const r=room(),x=other();if(!u.friends.includes(x.id))fail('Звать можно только друзей');if(x.dnd)fail('Друг просил не беспокоить');if(!this.online(x.id))fail('Друг не в сети, кинь ему код');this.push(x.id,{ev:'invite',from:u.nick,code:r.code,game:r.title});return'Позвали'}
      case'test.new':{if(!isA(u))fail('Тест-серверы только для админа');const gm=String(m.game);if(!Object.hasOwn(GAMES,gm)||['obby','talk','board','island','night','forest'].includes(gm))fail('Для этой игры тест-сервер не сделать');this.out(id);const r=new Room(this,gm,true,null);r.max=400;r.test=1;r.bm='stop';r.join(u);return r.view(id)}
      case'test.bots':{const r=room();if(!isA(u)||!r.test||r.host!==id)fail('Это не твой тест-сервер');if(m.clear){for(const p of r.bots())r.leave(p.uid);return'Ботов убрал'}if(r.phase!=='lobby'&&!r.logic.late)fail('Бой идёт: ботов добавляй, пока ты в лобби');const n=Math.max(1,Math.min(100,Math.floor(+m.n)||1));let k=0;while(k<n&&r.players.length<300){r.addBot();if(r.logic.late&&r.g&&r.g.st)r.logic.late(r,r.players.at(-1));k++}r.sync();return`Ботов добавлено: ${k}, всего игроков ${r.players.length}${r.players.length>120?'. Может лагать':''}`}
      case'test.do':{const r=room();if(!isA(u)||!r.test||r.host!==id)fail('Это не твой тест-сервер');if(!r.logic.tdo)fail('Для этой игры тут только добавить и убрать ботов');return r.logic.tdo(r,id,String(m.a),String(m.v||''))}
      case'room.bot':{const r=room();if(r.host!==id)fail('Ботов добавляет хозяин комнаты');if(r.game==='obby')fail('Боты не умеют прыгать');if(r.game==='talk'||r.game==='board'||r.game==='island'||r.game==='night'||r.game==='forest')fail('Ботам тут делать нечего');if(r.phase!=='lobby'&&r.game!=='tycoon')fail('Игра уже идёт');if(r.players.length>=r.max)fail('Комната забита');r.addBot();return}
      case'room.kick':{const r=room();if(r.host!==id||m.uid===id)fail('Выгоняет хозяин комнаты');const p=r.pl(m.uid);if(!p)return;if(!p.bot){r.ban.add(m.uid);this.push(m.uid,{ev:'kicked'})}r.leave(m.uid);return}
      case'adm.do':{if(!isA(u))fail('Только для админа');const r=room(),t=AD.run(r,id,m);if(t[0]==='!')fail(t.slice(1));return t}
      case'room.role':{const r=room(),v=m.v==null?null:String(m.v);if(r.phase==='play'||!r.roles&&!SH.SEA[r.game])fail('Роль выбирают до начала');r.roles=r.roles||{};if(v){const k=v==='frontp'?'front':v;if(k!=='front'&&k!=='guard')fail('Нет такой роли');if(!u.gp.includes(k))fail(`Нужен геймпасс «${PASS[k][0]}»`);if(!r.role(u,v))fail(k==='front'?'Ведущий уже есть':'Охраны уже двое')}else delete r.roles[id];u.srole=v||'';this.dirty();r.sync();return}
      case'room.start':{const r=room();if(r.host!==id)fail('Запускает хозяин комнаты');if(r.phase==='play'||r.game==='talk'||r.game==='board')return;if(r.players.length<GAMES[r.game].min)fail('Нужно хотя бы двое: зови друзей или добавь бота');r.start();return}
      // эмоция персонажа в 3D: Z и кнопка в игре
      case'room.emo':{const r=room(),k=String(m.v);if(!['floss','flip','clap','wave','win'].includes(k))fail('Нет такой эмоции');const now=Date.now();if(now-(c.le||0)<900)return;c.le=now;r.cast({ev:'emo',u:id,k});return}
      case'room.dif':{const r=room(),v=+m.v;if(r.host!==id)fail('Сложность выбирает хозяин комнаты');if(r.phase==='play')fail('Сначала доиграйте');if(![0,1,2].includes(v)||!BD.includes(r.game))fail('Нет такой сложности');r.dif=u.dif=v;this.dirty();r.sync();return}
      case'room.map':{const r=room(),M=MPS[r.game];if(!M)fail('У этой игры одна карта');if(r.host!==id)fail('Карту выбирает хозяин комнаты');if(r.phase==='play')fail('Сначала доиграйте');r.map=Object.hasOwn(M,String(m.v))?String(m.v):null;r.sync();return}
      case'room.lobby':{const r=room();if(r.phase==='end'&&r.host===id){r.phase='lobby';r.g=null;r.sync()}return}
      case'voice':{const r=room();if(!r.priv&&!db.cfg.ov)fail('Голос только в приватках: с рандомами он выключен');if(m.on===false)delete r.voice[id];else r.voice[id]={m:!!m.m};r.sync();return}
      case'rtc':{const r=this.roomOf(id);if(r&&r.voice[id]&&typeof m.to==='string'&&Object.hasOwn(r.voice,m.to)&&m.d&&JSON.stringify(m.d).length<20000)this.push(m.to,{ev:'rtc',u:id,d:m.d});return}
      case'dm.open':{const x=other();if(u.un&&u.un[x.id]){delete u.un[x.id];this.dirty();this.touch(id)}return(db.dms[[id,x.id].sort().join('|')]||[]).slice(-100)}
      case'dm.send':{const x=other();if(!u.friends.includes(x.id))fail('Писать можно только друзьям');const t=str(m.text,400);if(!t)fail('Пусто');const now=Date.now();if(now-(c.lastDm||0)<400)fail('Полегче со спамом');c.lastDm=now;const k=[id,x.id].sort().join('|'),L=db.dms[k]=db.dms[k]||[],e={u:id,t,at:now};L.push(e);if(L.length>100)L.shift();x.un=x.un||{};x.un[id]=(x.un[id]||0)+1;CL.fmark(this,id,x.id);this.dirty();this.push(x.id,{ev:'dm',from:id,nick:u.nick,e});this.push(id,{ev:'dm',from:x.id,mine:1,e});this.touch(x.id);return}
      // «Вы в звонке?»: отвечает хозяин, чат прячется у всех в комнате
      case'room.call':{const r=room();if(r.host!==id)fail('Это решает хозяин комнаты');const v=!!m.v;if(r.call!==v){r.call=v;r.say(v?'Вы в звонке, чат спрятан':'Чат включён')}r.sync();return}
      case'room.chat':{const r=room();const now=Date.now();if(now-(c.lastChat||0)<500)fail('Полегче со спамом');c.lastChat=now;const x=str(m.text,120);const em=CL.EMO.find(q=>q[1]===x);if(em&&em[3]&&!(u.emo||[]).includes(em[0]))fail('Этот эмот надо купить в магазине');if(x[0]==='/'&&x.length>1){EX.chatCmd(r,u,x,clean);return}if(x){if(this.swear(u,x))return;r.chatFrom(id,x)}return}
      case'act':{const r=room();if(r.phase==='play'&&r.logic){const e=r.logic.act(r,r.pl(id),m);if(e)fail(e)}return}
      case'pos':{const r=this.roomOf(id);if(r&&r.logic&&r.logic.move&&r.phase==='play'&&r.g&&Array.isArray(m.p)&&m.p.length>=3){r.logic.move(r,id,m.p.slice(0,5).map(v=>num(v,-9999,9999)));return}if(r&&(r.game==='obby'||(r.game==='bomb'||r.game==='rat'&&r.g&&r.g.stage==='run'&&!r.g.dead.includes(id))&&r.phase==='play')&&Array.isArray(m.p)&&m.p.length>=3){const p=m.p.slice(0,6).map(v=>num(v,-9999,9999));if(r.game!=='obby')r.g.pos[id]=p;r.cast({ev:'pos',u:id,p},id)}return}
      default:{if(Object.hasOwn(EX.run,m.t))return EX.run[m.t].call(this,{id,u,m,c,fail});if(Object.hasOwn(CL.run,m.t)){CL.roll(this);return CL.run[m.t].call(this,{id,u,m,c,fail})}fail('Не понял команду')}}
  }
  session(c,id){const t=this.opt.newToken?this.opt.newToken():uid(24);this.db.sessions[this.opt.token?this.opt.token(t):t]=id;this.dirty();return{token:t,...this.attach(c,id)}}
  befriend(u,x){for(const[a,b]of[[u,x],[x,u]]){a.reqs=a.reqs.filter(f=>f!==b.id);if(!a.friends.includes(b.id))a.friends.push(b.id)}this.dirty();this.touch(u.id);this.touch(x.id);return'Теперь вы друзья'}
  out(id){const r=this.roomOf(id);if(r)r.leave(id)}
}

class Room{
  constructor(hub,game,priv,o){this.hub=hub;this.game=game;this.priv=priv;this.max=GAMES[game].max;this.title=o?o.name:GAMES[game].name;this.oid=o&&o.id;do this.code=uid(5).toUpperCase();while(hub.rooms.has(this.code));hub.rooms.set(this.code,this);this.players=[];this.chat=[];this.ban=new Set();this.voice={};this.ci=0;this.phase=game==='obby'?'play':'lobby';this.logic=LOGIC[game];this.g=null;this.tm=new Set();if(SOLID(game)){this.phase='play';this.g={};this.logic.start(this)}}
  pl(id){return this.players.find(p=>p.uid===id)}
  join(u){this.players.push({uid:u.id,nick:u.nick,av:u.av,vip:u.gp.includes('vip'),on:true,score:0,ver:vr(u),clan:CL.tag(this.hub.db,u)});if(!this.host){this.host=u.id;if(this.dif==null&&u.dif!=null)this.dif=u.dif}if(SH.SEA[this.game]){const w=u.srole==null?['front','guard'].find(k=>u.gp.includes(k)):u.srole;if(w&&u.gp.includes(w==='frontp'?'front':w))this.role(u,w)}if(SOLID(this.game))this.logic.join(this,this.pl(u.id));this.say(`${u.nick} зашёл`);this.sync();this.hub.near(u.id)}
  // роль в «Игре на вылет»: один ведущий (открытый или тайный), двое охранников
  role(u,v){const R=this.roles=this.roles||{},f=x=>x==='guard'?0:1,o=Object.keys(R).filter(x=>x!==u.id&&this.pl(x)&&f(R[x])===f(v));if(o.length>=(f(v)?1:2))return false;R[u.id]=v;return true}
  addBot(){const used=this.players.map(p=>p.nick);const n=pick(D.BOTS.filter(b=>!used.includes(b)));this.players.push({uid:'bot-'+uid(6),nick:n,av:IT.rand(),bot:true,on:true,score:0});if(this.game==='tycoon')this.logic.join(this,this.players.at(-1));this.sync()}
  leave(id){const p=this.pl(id);if(!p)return;clearTimeout(p.gone);delete this.voice[id];this.players=this.players.filter(x=>x!==p);const hum=this.players.filter(x=>!x.bot);
    if(!hum.length){this.clear();this.hub.rooms.delete(this.code);this.hub.near(id);return}
    if(this.host===id)this.host=hum[0].uid;this.say(`${p.nick} вышел`);if(this.phase==='play'&&this.game!=='obby'){if(this.players.length<GAMES[this.game].min)this.end();else this.logic.left&&this.logic.left(this,p)}this.sync();this.hub.near(id)}
  after(ms,f){const t=setTimeout(()=>{this.tm.delete(t);f()},ms);this.tm.add(t);return t}
  clear(){for(const t of this.tm)clearTimeout(t);this.tm.clear()}
  // новый этап: сбрасывает прежние таймеры и ставит дедлайн
  stage(s,ms,f){this.clear();this.g.stage=s;this.g.dl=Date.now()+ms;this.g.len=ms;this.g.sf=f;this.g.tt=this.after(ms,f)}
  // настройка игры из админки и геймпасс игрока
  // сложность ботов: значение для лёгкого, среднего и сложного
  df(a,b,c){return[a,b,c][this.dif==null?1:this.dif]}
  o(k){return AD.opt(this.hub.db,this.game,k)}
  has(u,k){const x=this.hub.db.users[u];return!!x&&x.gp.includes(k)}
  cast(m,not){for(const p of this.players)if(!p.bot&&p.uid!==not)this.hub.push(p.uid,m)}
  say(t,who,k,u,v){this.chat.push({t,who,k,u,v,i:++this.ci});if(this.chat.length>80)this.chat.shift()}
  chatFrom(id,x){const p=this.pl(id);if(this.phase==='play'&&this.logic&&this.logic.chat&&this.logic.chat(this,p,x))return this.sync();this.say(this.priv?x:clean(x),p.nick,null,id);this.sync()}
  view(id,lite){const v={test:this.test?1:0,party:this.party||'',code:this.code,game:this.game,title:this.title,priv:this.priv,host:this.host,call:this.call,dif:BD.includes(this.game)?this.dif==null?1:this.dif:null,map:this.map||null,maps:MPS[this.game]||null,max:this.max,phase:this.nw&&this.nw.has(id)&&this.phase==='end'?'lobby':this.phase,oid:this.oid,players:this.players.map(({uid,nick,av,bot,on,score,vip,clan,ver})=>({uid,nick,av,bot,on,score,vip,clan,ver})),vo:this.priv||!!this.hub.db.cfg.ov,gp:AD.passOf(this.game),roles:this.roles&&Object.fromEntries(Object.entries(this.roles).filter(([u,v])=>v!=='frontp'||u===id)),chat:this.chat.filter(c=>!c.v||c.v.includes(id)).slice(-50).map(({v,...c})=>c),voice:Object.fromEntries(Object.entries(this.voice).map(([u,v])=>[u,{m:v.m,w:voiceRule(this,u),g:this.game==='bomb'&&this.phase==='play'&&this.g.out.includes(u)}]))};
    if(this.game==='board'&&!lite)v.board=this.board||[];
    if(this.g&&v.phase!=='lobby'){v.g=this.logic.view(this,id);if(lite)delete v.g.strokes;v.g.stage=this.g.stage;v.g.left=Math.max(0,(this.g.dl||0)-Date.now());v.g.len=this.g.len}const a=this.hub.db.users[id];if(isA(a)&&!a.eyeOff)v.eye=eye(this);return v}
  sync(){for(const p of this.players)if(!p.bot)this.hub.push(p.uid,{ev:'room',room:this.view(p.uid,true)})}
  start(){this.nw=null;this.players.forEach(p=>p.score=0);this.phase='play';this.g={};this.logic.start(this);this.sync()}
  end(){this.clear();this.phase='end';if(this.wait){const W=[...this.wait];this.wait=null;setTimeout(()=>{if(this.hub.rooms.has(this.code))for(const u of W)if(this.hub.online(u)&&!this.pl(u))this.hub.push(u,{ev:'ready',code:this.code,t:this.title})},50)}this.g&&(this.g.stage='end');const top=Math.max(...this.players.map(p=>p.score)),W=this.g&&this.g.wins;for(const p of this.players)if(!p.bot){const w=W?W.includes(p.uid):p.score===top&&top>0;this.hub.xp(p.uid,10+(w?25:0),w&&this.players.length>1?'wins':'games',this.o('pay')/100)}this.sync()}
  bots(){return this.players.filter(p=>p.bot)}
}

const LOGIC={
 whoami:{
  start(r){const g=r.g;g.role={};g.done=[];g.hist={};g.order=shuffle(r.players.map(p=>p.uid));g.turn=-1;g.n=0;r.players.forEach(p=>g.hist[p.uid]=[]);
    // каждый придумывает персонажа следующему по кругу
    g.gives={};g.order.forEach((u,i)=>g.gives[u]=g.order[(i+1)%g.order.length]);const deck=shuffle(D.ROLES).map(x=>x[0]);g.deck=deck;g.sug={};r.players.forEach(p=>g.sug[p.uid]=deck.splice(0,4));
    r.bots().forEach(p=>g.role[g.gives[p.uid]]=deck.pop());r.stage('write',r.o('write')*1000,()=>this.go(r))},
  go(r){const g=r.g;r.players.forEach(p=>{if(!g.role[p.uid])g.role[p.uid]=g.deck.pop()});this.next(r);r.sync()},
  alive(r){return r.g.order.filter(u=>r.pl(u)&&!r.g.done.includes(u))},
  next(r){const g=r.g;const a=this.alive(r);if(!a.length||g.n>=r.players.length*14||(a.length===1&&g.done.length&&r.players.length>2))return r.end();
    do g.turn=(g.turn+1)%g.order.length;while(!a.includes(g.order[g.turn]));g.streak=0;this.ask(r)},
  ask(r){const g=r.g;g.n++;g.q=null;g.votes={};const u=g.order[g.turn];r.stage('ask',r.o('ask')*1000,()=>{r.say('Время вышло, ход дальше');this.next(r);r.sync()});const p=r.pl(u);if(p.bot)r.after(1800+rnd(1500),()=>this.botAsk(r,p))},
  botAsk(r,p){const g=r.g,h=g.hist[p.uid];const c=D.ROLES.filter(([n,a])=>h.every(x=>{const i=D.QS.indexOf(x.q);return i<0||x.a===2||a[i]==='2'||+a[i]===x.a})).filter(([n])=>!h.some(x=>x.guess===n));
    const free=D.QS.filter(q=>!h.some(x=>x.q===q));if(c.length&&(c.length<=2||!free.length))return this.guess(r,p,pick(c)[0]);
    if(!free.length)return this.guess(r,p,pick(D.ROLES)[0]);
    const bal=q=>{const i=D.QS.indexOf(q);return Math.abs(c.filter(x=>x[1][i]==='1').length-c.length/2)+Math.random()*2};this.putQ(r,p,free.sort((a,b)=>bal(a)-bal(b))[0])},
  putQ(r,p,q){const g=r.g;g.q=q;g.votes={};r.stage('answer',20000,()=>this.tally(r));r.bots().filter(b=>b!==p).forEach(b=>r.after(700+rnd(2000),()=>{const i=D.QS.findIndex(x=>norm(x)===norm(q)),ro=D.ROLES.find(x=>x[0]===g.role[p.uid]);this.vote(r,b,i>=0&&ro?+ro[1][i]:2)}));r.sync()},
  vote(r,p,a){const g=r.g,t=g.order[g.turn];if(g.stage!=='answer'||p.uid===t)return;g.votes[p.uid]=a;if(r.players.every(x=>x.uid===t||!x.on||x.uid in g.votes))this.tally(r);r.sync()},
  tally(r){const g=r.g,u=g.order[g.turn],v=Object.values(g.votes),y=v.filter(x=>x===1).length,n=v.filter(x=>x===0).length;const a=y>n?1:n>y?0:2;g.hist[u].push({q:g.q,a});const nick=(r.pl(u)||{}).nick;r.say(`${nick}: ${g.q} ${['Нет','Да','Хз'][a]}`);g.last={q:g.q,a};
    r.stage('show',1800,()=>{g.streak++;if(a!==0&&g.streak<4&&r.pl(u))this.ask(r);else this.next(r);r.sync()});r.sync()},
  guess(r,p,x){const g=r.g;x=str(x,40);const ok=same(x,g.role[p.uid]);g.last={guess:x,ok,who:p.uid};g.hist[p.uid].push({q:`Я ${x}?`,a:ok?1:0,guess:x});if(ok){p.score=Math.max(20,100-20*g.done.length);g.done.push(p.uid);r.say(`${p.nick} угадал: ${g.role[p.uid]}!`,null,'win')}else r.say(`${p.nick} думал, что он ${x}. Мимо`);
    r.stage('show',2600,()=>{this.next(r);r.sync()});r.sync()},
  act(r,p,m){const g=r.g;if(g.stage==='write'&&m.a==='role'){const x=str(m.v,32);if(norm(x).length<2)return'Напиши персонажа';const to=g.gives[p.uid];if(to===p.uid)return;g.role[to]=x;if(r.players.every(q=>g.role[g.gives[q.uid]]||!r.pl(g.gives[q.uid])))this.go(r);return void r.sync()}
    if(m.a==='vote')return void this.vote(r,p,num(m.v,0,2,2)|0);
    if(g.stage!=='ask'||g.order[g.turn]!==p.uid)return'Сейчас не твой ход';const x=str(m.v,90);if(norm(x).length<2)return'Пусто';if(m.a==='guess')this.guess(r,p,x);else if(m.a==='ask')this.putQ(r,p,/\?$/.test(x)?x:x+'?')},
  left(r,p){const g=r.g;if(g.stage==='write')return;if(g.order[g.turn]===p.uid)this.next(r);else if(g.stage==='answer'&&r.players.every(x=>x.uid===g.order[g.turn]||x.uid in g.votes))this.tally(r)},
  view(r,id){const g=r.g,end=r.phase==='end';const role={};for(const p of r.players)role[p.uid]=g.stage==='write'?null:(p.uid!==id||g.done.includes(id)||end)?g.role[p.uid]:null;
    return{role,to:g.gives[id],wrote:!!g.role[g.gives[id]],sug:g.sug[id],turn:g.order[g.turn],q:g.q,votes:Object.keys(g.votes||{}),my:(g.votes||{})[id],last:g.last,hist:g.hist[id]||[],lt:((g.hist[id]||[]).length>=6||r.has(id,'g_whoami'))&&g.role[id]&&g.stage!=='write'?g.role[id][0].toUpperCase():null,done:g.done,qs:D.QS}}
 },
 words:{
  start(r){const g=r.g;g.used=[];g.life={};r.players.forEach(p=>g.life[p.uid]=r.o('life')+(r.has(p.uid,'g_words')?1:0));g.order=shuffle(r.players.map(p=>p.uid));g.turn=-1;g.word=pick(D.COMMON);g.used.push(g.word);g.n=0;this.next(r)},
  letter(w){for(let i=w.length-1;i>=0;i--)if(!'ьъый'.includes(w[i]))return w[i]},
  alive(r){return r.g.order.filter(u=>r.pl(u)&&r.g.life[u]>0)},
  next(r){const g=r.g,a=this.alive(r);if(a.length<2)return this.fin(r);do g.turn=(g.turn+1)%g.order.length;while(!a.includes(g.order[g.turn]));g.n++;this.turn(r)},
  turn(r){const g=r.g,u=g.order[g.turn],ms=Math.max(Math.min(8000,r.o('sec')*1000),r.o('sec')*1000-g.n*250);r.stage('turn',ms,()=>{const p=r.pl(u);if(p){g.life[u]--;r.say(g.life[u]?`${p.nick} затупил. Минус жизнь`:`${p.nick} вылетел`)}this.next(r);r.sync()});const p=r.pl(u);
    if(p.bot&&Math.random()>Math.min(.5,.1+g.n*.008)*r.df(1.8,1,.3))r.after(1500+rnd(Math.max(1,Math.min(5000,ms-3500))),()=>{const l=this.letter(g.word);const w=pick(D.COMMON.filter(w=>w[0]===l&&!g.used.includes(w)));if(w)this.put(r,p,w)})},
  put(r,p,x){const g=r.g;const w=norm(x).replace(/ /g,'');const l=this.letter(g.word);if(w[0]!==l)return`Нужно слово на «${l.toUpperCase()}»`;if(g.used.includes(w))return'Это слово уже было';if(!WORDS.has(w))return'Нет такого существительного в словаре';g.used.push(w);g.word=w;g.by=p.uid;p.score+=w.length;this.next(r);r.sync()},
  fin(r){const a=this.alive(r);a.forEach(u=>r.pl(u).score+=30);if(a[0])r.say(`${r.pl(a[0]).nick} выжил в словесной мясорубке`,null,'win');r.end()},
  act(r,p,m){if(m.a==='hint'){const g=r.g;g.hl=g.hl||{};if((g.hl[p.uid]||0)>=2)return'Подсказки кончились';if(g.order[g.turn]!==p.uid)return'Сейчас не твой ход';const l=this.letter(g.word),w=pick(D.COMMON.filter(w=>w[0]===l&&!g.used.includes(w)));if(!w)return'Сам не знаю';g.hl[p.uid]=(g.hl[p.uid]||0)+1;r.hub.push(p.uid,{ev:'toast',t:'Скажи: '+w});return void r.sync()}if(m.a!=='word')return;if(r.g.order[r.g.turn]!==p.uid)return'Сейчас не твой ход';return this.put(r,p,str(m.v,24))},
  left(r,p){const g=r.g;if(this.alive(r).length<2)this.fin(r);else if(g.order[g.turn]===p.uid)this.next(r)},
  view(r,id){const g=r.g;return{hl:2-((g.hl||{})[id]||0),word:g.word,by:g.by,need:this.letter(g.word),turn:g.order[g.turn],life:g.life,used:g.used.slice(-14),cnt:g.used.length}}
 },
 math:{
  start(r){r.g.n=0;r.g.sr={};this.next(r)},
  make(n){const a=(x,y)=>x+rnd(y-x+1);const k=n<3?rnd(2):n<6?2+rnd(2):n<9?3+rnd(3):5+rnd(2);let x,y,z;
    if(k===0){x=a(6,49);y=a(6,49);return[`${x} + ${y}`,x+y]}if(k===1){x=a(30,99);y=a(5,29);return[`${x} − ${y}`,x-y]}
    if(k===2){x=a(3,9);y=a(4,12);return[`${x} × ${y}`,x*y]}if(k===3){x=a(3,9);y=a(3,9);z=a(5,40);return[`${x} × ${y} + ${z}`,x*y+z]}
    if(k===4){y=a(3,9);x=a(4,15);return[`${x*y} ÷ ${y}`,x]}if(k===5){x=a(11,19);y=a(3,9);z=a(5,30);return[`${x} × ${y} − ${z}`,x*y-z]}
    x=a(3,12);y=a(2,9);z=a(2,6);return[`(${x} + ${y}) × ${z}`,(x+y)*z]},
  next(r){const g=r.g;if(g.n>=r.o('n'))return r.end();const[q,v]=this.make(g.n);g.n++;g.q=q;g.v=v;g.ans={};r.stage('q',(r.o('sec')+(g.n<7?0:4))*1000,()=>this.show(r));r.bots().forEach(b=>r.after((3500+rnd(8000))*r.df(1.15,1,.55),()=>this.put(r,b,Math.random()<r.df(.45,.72,.95)?v:v+pick([-10,-1,1,2,10]))))},
  put(r,p,v){const g=r.g;if(g.stage!=='q'||p.uid in g.ans)return;const ok=v===g.v;let pt=ok?50+Math.round(50*Math.max(0,g.dl-Date.now())/g.len):0;g.sr[p.uid]=ok?(g.sr[p.uid]||0)+1:0;if(ok)pt+=Math.min(50,10*(g.sr[p.uid]-1));if(ok&&r.has(p.uid,'g_math'))pt=Math.round(pt*1.25);g.ans[p.uid]={ok,pt,v};p.score+=pt;if(r.players.every(x=>x.uid in g.ans||!x.on))this.show(r);r.sync()},
  show(r){const g=r.g;r.stage('show',2600,()=>{this.next(r);r.sync()});r.sync()},
  act(r,p,m){if(m.a!=='ans')return;const v=parseInt(String(m.v).replace('−','-'),10);if(!Number.isFinite(v))return'Нужно число';this.put(r,p,v)},
  left(r){const g=r.g;if(g.stage==='q'&&r.players.every(x=>x.uid in g.ans))this.show(r)},
  view(r,id){const g=r.g,s=g.stage!=='q';return{n:g.n,of:r.o('n'),sr:g.sr,q:g.q,v:s?g.v:null,done:Object.keys(g.ans),my:g.ans[id]?(s?g.ans[id]:{v:g.ans[id].v}):null,ans:s?g.ans:null}}
 },
 draw:{
  start(r){const g=r.g,o=shuffle(r.players.map(p=>p.uid));g.order=r.players.length<5?[...o,...o]:o;g.i=-1;this.next(r)},
  next(r){const g=r.g;do g.i++;while(g.i<g.order.length&&!r.pl(g.order[g.i]));if(g.i>=g.order.length)return r.end();g.strokes=[];g.ok=[];g.word=null;const p=r.pl(g.order[g.i]);
    if(p.bot){g.was=g.was||[];const w=pick(Object.keys(D.PICS).filter(x=>!g.was.includes(x)));g.was.push(w);g.opts=[w];r.stage('pick',2500,()=>this.go(r,w))}else{g.opts=shuffle(D.DRAW).slice(0,Math.max(r.o('opts'),r.has(p.uid,'g_draw')?5:0));r.stage('pick',15000,()=>this.go(r,g.opts[0]))}},
  go(r,w){const g=r.g,me=r.pl(g.order[g.i]);g.word=w;g.hint=[];r.stage('draw',r.o('sec')*1000,()=>this.show(r));
    if(me.bot){const L=[];for(const s of D.PICS[w])for(let i=2;i+3<s.length;i+=2)L.push({c:s[0],w:s[1],p:s.slice(i,i+4)});L.forEach((s,i)=>r.after(800+i*Math.min(260,22000/L.length),()=>this.stroke(r,s)))}
    [.44,.69].forEach(k=>r.after(r.o('sec')*1000*k,()=>{const f=[...w].map((_,j)=>j).filter(j=>!g.hint.includes(j));if(f.length>2){g.hint.push(pick(f));r.sync()}}));
    r.bots().filter(b=>b!==me).forEach(b=>{for(let t=9000+rnd(8000);t<r.o('sec')*875;t+=9000+rnd(9000)){const k=t;r.after(k,()=>{if(g.ok.includes(b.uid)||!g.strokes.length)return;const x=Math.random()<k/130000?w:pick(D.DRAW);if(!this.chat(r,b,x))r.say(x,b.nick);r.sync()})}});r.sync()},
  stroke(r,s,not){const g=r.g;if(g.strokes.length<4000)g.strokes.push(s);r.cast({ev:'stroke',s},not)},
  chat(r,p,x){const g=r.g;if(g.stage!=='draw')return;const me=g.order[g.i];if(p.uid===me||g.ok.includes(p.uid)){if(norm(x).includes(norm(g.word)))return true;return}
    const a=norm(x),b=norm(g.word);if(a===b){g.ok.push(p.uid);p.score+=Math.max(30,Math.round(100*Math.max(0,g.dl-Date.now())/g.len))+10;const d=r.pl(me);if(d)d.score+=25;r.say(`${p.nick} угадал!`,null,'win');if(r.players.every(q=>q.uid===me||g.ok.includes(q.uid)||!q.on))this.show(r);return true}
    if(b.length>3&&lev(a,b)===1){r.hub.push(p.uid,{ev:'toast',t:'Горячо! Почти угадал'});return true}},
  show(r){r.stage('show',4000,()=>{this.next(r);r.sync()});r.sync()},
  act(r,p,m){const g=r.g;if(g.order[g.i]!==p.uid)return;if(m.a==='pick'&&g.stage==='pick'&&g.opts.includes(m.v))return void this.go(r,m.v);if(g.stage!=='draw')return;
    if(m.a==='clear'){g.strokes=[];r.cast({ev:'wipe'},p.uid)}
    if(m.a==='stroke'&&m.s&&Array.isArray(m.s.p)&&/^#[0-9a-f]{6}$/i.test(m.s.c))this.stroke(r,{...(m.s.f?{f:1}:{}),c:m.s.c,w:num(m.s.w,1,60,5),p:m.s.p.slice(0,200).map(v=>Math.round(num(v,-50,450)))},p.uid)},
  left(r,p){if(r.g.order[r.g.i]===p.uid&&r.g.stage!=='show')this.next(r)},
  view(r,id){const g=r.g,me=g.order[g.i],open=g.stage==='show'||r.phase==='end'||id===me||g.ok.includes(id);return{who:me,opts:g.stage==='pick'&&id===me?g.opts:null,word:g.word?(open?g.word:[...g.word].map((c,i)=>g.hint.includes(i)?c:'_').join('')):null,ok:g.ok,round:g.i+1,of:g.order.length,open,strokes:g.stage==='draw'||g.stage==='show'?g.strokes:[],key:g.i}}
 },
 bomb:{
  start(r){const g=r.g;g.pos={};g.out=[];g.n=0;shuffle(r.players).forEach((p,i,A)=>{const a=i/A.length*6.283;g.pos[p.uid]=[+(Math.cos(a)*10.6).toFixed(2),.55,+(Math.sin(a)*10.6).toFixed(2),0,0]});g.spawn=JSON.parse(JSON.stringify(g.pos));this.round(r)},
  alive(r){return r.players.filter(p=>!r.g.out.includes(p.uid))},
  round(r){const g=r.g,a=this.alive(r);if(a.length<2)return this.fin(r);g.n++;g.it=pick(a).uid;g.it2=a.length>=6?pick(a.filter(p=>p.uid!==g.it)).uid:null;g.cool=g.cool2=Date.now()+1500;if(g.it2)r.say('Бомб две! Следите за обеими');r.stage('run',Math.max(Math.min(10000,r.o('sec')*1000),r.o('sec')*1000-g.n*1200),()=>this.boom(r));this.loop(r)},
  loop(r){r.after(100,()=>{this.tick(r);if(r.g&&r.g.stage==='run')this.loop(r)})},
  tick(r){const g=r.g,now=Date.now(),A=this.alive(r);g.fast=g.fast||{};if(!g.pu&&now>(g.pt||(g.pt=now+4000))){let x,z;do{x=rnd(19)-9;z=rnd(19)-9}while(PH.BOX.some(([a,b,w,d])=>Math.abs(x-a)<w/2+.9&&Math.abs(z-b)<d/2+.9));g.pu=[x,z];r.sync()}if(g.pu){const t=A.find(q=>Math.hypot(g.pos[q.uid][0]-g.pu[0],g.pos[q.uid][2]-g.pu[1])<1.2);if(t){g.fast[t.uid]=now;g.pu=null;g.pt=now+6000;r.sync()}}
    for(const b of A)if(b.bot){const p=g.pos[b.uid],me=b.uid===g.it||b.uid===g.it2,H=[g.it,g.it2].filter(x=>x&&x!==b.uid&&g.pos[x]).map(x=>g.pos[x]).sort((c,d)=>Math.hypot(c[0]-p[0],c[2]-p[2])-Math.hypot(d[0]-p[0],d[2]-p[2]))[0]||g.pos[g.it];g.mind=g.mind||{};const m=g.mind[b.uid]=g.mind[b.uid]||{t:0,x:0,z:0};let x,z;
      if(me){const T=A.filter(q=>q!==b&&q.uid!==g.it&&q.uid!==g.it2).map(q=>g.pos[q.uid]).sort((c,d)=>Math.hypot(c[0]-p[0],c[2]-p[2])-Math.hypot(d[0]-p[0],d[2]-p[2]))[0];x=T[0]-p[0];z=T[2]-p[2]}
      else{if(now>m.t){m.t=now+600+rnd(900);m.x=Math.random()*2-1;m.z=Math.random()*2-1}const d=Math.hypot(p[0]-H[0],p[2]-H[2])||1,k=d<8?1.6:.2;x=(p[0]-H[0])/d*k+m.x*.8-p[0]*.05*(Math.abs(p[0])>8?3:1);z=(p[2]-H[2])/d*k+m.z*.8-p[2]*.05*(Math.abs(p[2])>8?3:1)}
      const L=Math.hypot(x,z)||1,v=(me?.83:.66)*r.df(.82,1,1.13)*(now-(g.fast[b.uid]||0)<4500?1.35:1);p[0]+=x/L*v;p[2]+=z/L*v;for(const[bx,bz,w,d]of PH.BOX){const dx=p[0]-bx,dz=p[2]-bz,ox=w/2+.5-Math.abs(dx),oz=d/2+.5-Math.abs(dz);if(ox>0&&oz>0){if(ox<oz){p[0]+=ox*(dx<0?-1:1);p[2]+=.45*(z<0?-1:1)}else{p[2]+=oz*(dz<0?-1:1);p[0]+=.45*(x<0?-1:1)}}}
      p[0]=+num(p[0],-11.4,11.4).toFixed(2);p[2]=+num(p[2],-11.4,11.4).toFixed(2);p[3]=+Math.atan2(x,z).toFixed(2);r.cast({ev:'pos',u:b.uid,p})}
    for(const[k,c]of[['it','cool'],['it2','cool2']])if(g[k]&&now>g[c]&&g.pos[g[k]]){const h=g.pos[g[k]],t=A.find(q=>q.uid!==g.it&&q.uid!==g.it2&&Math.hypot(g.pos[q.uid][0]-h[0],g.pos[q.uid][2]-h[2])<1.45&&Math.abs(g.pos[q.uid][1]-h[1])<1.5);if(t){g[k]=t.uid;g[c]=now+900;r.sync()}}},
  boom(r){const g=r.g,p=r.pl(g.it);if(p)p.score=g.out.length*20;g.last=g.it;g.out.push(g.it);if(p)r.say(`${p.nick} разлетелся на кубики`);const p2=g.it2&&g.it2!==g.it&&r.pl(g.it2);g.last2=p2?g.it2:null;if(p2){p2.score=p?p.score:0;g.out.push(g.it2);r.say(`${p2.nick} тоже`)}r.stage('boom',2200,()=>{this.round(r);r.sync()});r.sync()},
  fin(r){const a=this.alive(r)[0];if(a){a.score=r.g.out.length*20+50;r.say(`${a.nick} выжил`,null,'win')}r.end()},
  act(){},
  left(r,p){const g=r.g;if(this.alive(r).length<2)return this.fin(r);if(g.it2===p.uid)g.it2=null;if(g.it===p.uid&&g.stage==='run'){if(g.it2){g.it=g.it2;g.it2=null;r.sync()}else this.round(r)}},
  view(r,id){const g=r.g;return{it:g.stage==='run'?g.it:null,it2:g.stage==='run'?g.it2:null,last:g.last,last2:g.last2,out:g.out,n:g.n,at:g.spawn[id],pos:g.pos,pu:g.pu||null,fast:g.fast||{}}}
 },
 lie:{
  start(r){r.g.n=0;r.g.deck=shuffle(D.FACTS).slice(0,r.o('n'));this.next(r)},
  next(r){const g=r.g;if(g.n>=g.deck.length)return r.end();const[q,a,f]=g.deck[g.n++];Object.assign(g,{q,a,f,lie:{},vote:{},opts:null});r.stage('lie',r.o('sec')*1000,()=>this.open(r));const F=shuffle(f);r.bots().forEach((b,i)=>r.after(2500+rnd(5000),()=>{g.lie[b.uid]=F[i%F.length];this.chk(r);r.sync()}))},
  chk(r){const g=r.g;if(g.stage==='lie'&&r.players.every(p=>g.lie[p.uid]||!p.on))this.open(r)},
  open(r){const g=r.g,O=[{t:g.a,ok:true,by:[]}];for(const p of r.players){const t=g.lie[p.uid];if(!t)continue;const e=O.find(o=>norm(o.t)===norm(t));e?e.by.push(p.uid):O.push({t,by:[p.uid]})}for(const t of shuffle(g.f))if(O.length<4&&!O.some(o=>norm(o.t)===norm(t)))O.push({t,by:[]});g.opts=shuffle(O);
    r.stage('vote',25000,()=>this.show(r));r.bots().forEach(b=>r.after(1800+rnd(4000),()=>{const c=g.opts.map((o,i)=>i).filter(i=>!g.opts[i].by.includes(b.uid));const ok=g.opts.findIndex(o=>o.ok);this.vote(r,b,Math.random()<.35?ok:pick(c))}));r.sync()},
  vote(r,p,i){const g=r.g;if(g.stage!=='vote'||p.uid in g.vote||!g.opts[i]||g.opts[i].by.includes(p.uid))return;g.vote[p.uid]=i;if(r.players.every(x=>x.uid in g.vote||!x.on))this.show(r);r.sync()},
  show(r){const g=r.g;for(const p of r.players){const o=g.opts[g.vote[p.uid]];if(!o)continue;const K=g.n===g.deck.length?2:1;if(o.ok)p.score+=100*K;else for(const u of o.by){const q=r.pl(u);if(q)q.score+=(r.has(u,'g_lie')?75:50)*K}}r.stage('show',7000,()=>{this.next(r);r.sync()});r.sync()},
  act(r,p,m){const g=r.g;if(m.a==='lie'&&g.stage==='lie'){const t=str(m.v,40);if(!norm(t))return'Напиши хоть что-нибудь';if(norm(t)===norm(g.a))return'Ого, это и есть правда! Теперь соври';g.lie[p.uid]=t;this.chk(r);r.sync()}if(m.a==='vote')this.vote(r,p,num(m.v,0,20)|0)},
  left(r){const g=r.g;this.chk(r);if(g.stage==='vote'&&r.players.every(x=>x.uid in g.vote))this.show(r)},
  view(r,id){const g=r.g,s=g.stage==='show';return{n:g.n,of:g.deck.length,q:g.q,my:g.lie[id],done:Object.keys(g.stage==='lie'?g.lie:g.vote),vote:g.vote[id],opts:g.opts&&g.stage!=='lie'?g.opts.map((o,i)=>({t:o.t,me:o.by.includes(id),...(s?{ok:!!o.ok,by:o.by,v:Object.keys(g.vote).filter(u=>g.vote[u]===i)}:{})})):null}}
 },
 four:{
  start(r){const g=r.g;g.b=Array(42).fill(0);g.who=shuffle(r.players.map(p=>p.uid));g.t=0;g.line=null;g.lastc=null;g.w={};g.k=0;this.turn(r)},
  again(r){const g=r.g;g.k++;if(g.k>=r.o('win')*2+1||Object.values(g.w).some(n=>n>=r.o('win')))return r.end();g.b=Array(42).fill(0);g.line=null;g.lastc=null;g.t=g.k%2;this.turn(r);r.sync()},
  // клетка = столбец + строка*7, строка 0 снизу; возвращает номер клетки или -1
  put(b,c,v){for(let y=0;y<6;y++)if(!b[c+y*7]){b[c+y*7]=v;return c+y*7}return-1},
  win(b,i){const v=b[i],x=i%7,y=i/7|0;for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){const L=[i];for(const s of[-1,1])for(let k=1;k<4;k++){const X=x+dx*s*k,Y=y+dy*s*k;if(X<0||X>6||Y<0||Y>5||b[X+Y*7]!==v)break;L.push(X+Y*7)}if(L.length>=4)return L}return null},
  ai(b,v){const T=c=>{const q=b.slice(),i=this.put(q,c,v);return i<0?null:[q,i]},M=[0,1,2,3,4,5,6].filter(c=>!b[c+35]);let best=[-1e9,M[0]];for(const c of M){const[q,i]=T(c);let s=3-Math.abs(3-c)+Math.random()*1.5;if(this.win(q,i))s+=1000;const o=b.slice(),j=this.put(o,c,3-v);if(this.win(o,j))s+=300;for(const d of M){const z=q.slice(),k=this.put(z,d,3-v);if(k>=0&&this.win(z,k)){s-=100;break}}if(s>best[0])best=[s,c]}return best[1]},
  turn(r){const g=r.g,p=r.pl(g.who[g.t]);r.stage('turn',r.o('sec')*1000,()=>this.drop(r,p,this.ai(g.b,g.t+1)));if(p.bot)r.after(700+rnd(1100),()=>this.drop(r,p,Math.random()<r.df(.5,.12,0)?rnd(7):this.ai(g.b,g.t+1)))},
  drop(r,p,c){const g=r.g;if(g.stage!=='turn')return;let i=this.put(g.b,c,g.t+1);if(i<0){if(!p.bot)return'Столбец забит';i=this.put(g.b,this.ai(g.b,g.t+1),g.t+1)}g.lastc=i;g.line=this.win(g.b,i);if(g.line||g.b.every(Boolean)){if(g.line){g.w[p.uid]=(g.w[p.uid]||0)+1;p.score+=100;r.say(`${p.nick} собрал четыре`,null,'win')}else r.say('Ничья, поле кончилось');r.stage('show',3000,()=>this.again(r));return void r.sync()}g.t=1-g.t;this.turn(r);r.sync()},
  act(r,p,m){if(m.a!=='drop')return;if(r.g.who[r.g.t]!==p.uid)return'Сейчас не твой ход';return this.drop(r,p,num(m.v,0,6)|0)},
  left(){},
  view(r){const g=r.g;return{win:r.o('win'),gold:g.who.map(u=>r.has(u,'g_four')),b:g.b,who:g.who,w:g.w,turn:g.who[g.t],line:g.line,lastc:g.lastc}}
 },
 five:{
  start(r){const g=r.g;g.n=0;g.deck=shuffle(D.FIVE).slice(0,r.o('n'));this.next(r)},
  next(r){const g=r.g;if(g.n>=g.deck.length)return r.end();g.hp={};g.w=g.deck[g.n++];g.t={};g.ok=[];r.players.forEach(p=>g.t[p.uid]=[]);r.stage('play',r.o('sec')*1000,()=>this.show(r));r.bots().forEach(b=>this.bot(r,b))},
  bot(r,b){const g=r.g;r.after((7000+rnd(12000))*r.df(1.5,1,.7),()=>{const T=g.t[b.uid];if(!T||g.ok.includes(b.uid)||T.length>=6)return;const c=D.FIVE.filter(w=>T.every(x=>marks(x,w).join()===marks(x,g.w).join()));this.put(r,b,Math.random()<r.df(.65,.25,0)?pick(D.FIVE):pick(c)||g.w);this.bot(r,b);r.sync()})},
  fin(r){const g=r.g;if(g.stage==='play'&&r.players.every(p=>!p.on||g.ok.includes(p.uid)||(g.t[p.uid]||[]).length>=6))this.show(r)},
  put(r,p,w){const g=r.g,T=g.t[p.uid]=g.t[p.uid]||[];T.push(w);if(w===g.w){g.ok.push(p.uid);p.score+=130-T.length*15+Math.round(40*Math.max(0,g.dl-Date.now())/g.len);r.say(`${p.nick} отгадал за ${T.length}`,null,'win')}this.fin(r)},
  act(r,p,m){const g=r.g;if(m.a==='hint'&&g.stage==='play'){if(!r.has(p.uid,'g_five'))return'Нужен геймпасс «Подсказка»';if(g.hp[p.uid])return'Подсказка одна на слово';const i=rnd(5);g.hp[p.uid]=`${i+1}-я буква: ${g.w[i].toUpperCase()}`;return void r.sync()}if(m.a!=='try'||g.stage!=='play')return;const T=g.t[p.uid]||[];if(g.ok.includes(p.uid)||T.length>=6)return'Твои попытки кончились';const[e,w]=five(m.v);if(e)return e;if(T.includes(w))return'Это слово ты уже пробовал';this.put(r,p,w);r.sync()},
  chat(r,p,x){const g=r.g;return g.stage==='play'&&norm(x).includes(g.w)},
  show(r){r.stage('show',5000,()=>{this.next(r);r.sync()});r.sync()},
  left(r){this.fin(r)},
  view(r,id){const g=r.g,s=g.stage!=='play';return{hp:g.hp[id]||null,hc:r.has(id,'g_five'),n:g.n,of:g.deck.length,w:s?g.w:null,ok:g.ok,my:(g.t[id]||[]).map(w=>({w,m:marks(w,g.w)})),oth:Object.fromEntries(r.players.filter(p=>p.uid!==id).map(p=>[p.uid,(g.t[p.uid]||[]).map(w=>marks(w,g.w))]))}}
 },
 obby:null
};
Object.assign(LOGIC,{podium:RW.L},FT.logic,{tycoon:FC.L},SH.logic,HR.logic,QU.logic,FN.logic,AV.logic,BL.logic);Object.assign(LOGIC,PT.logic({pick,rnd,shuffle,num,str,norm,IT}));
const E={PASS,clean,Hub,GAMES,KINDS,cleanParts,cleanMd,mdOf,norm,same};
if(node)module.exports=E;else root.TD_ENGINE=E;
})(this);
