// Главное по каждой игре: настройки для админки, рычаги ведущему прямо в игре и игровые геймпассы.
// Новая настройка = строка в GS, в коде игры её читает r.o('ключ'). Новый рычаг = строка в ACT и обработчик в DO.
(function(root){
const node=typeof module!=='undefined',SH=node?require('./show.js'):root.TD_SHOW,HR=node?require('./hero.js'):root.TD_HERO,F=node?require('./fight.js'):root.TD_FIGHT,PT=node?require('./party.js'):root.TD_PARTY;
const rnd=n=>Math.floor(Math.random()*n),FN=node?require('./fun.js'):root.TD_FUN;
// ключ: [название, значение, от, до]
const show={bots:['Сколько участников всего',14,3,14],pot:['Тубаксов в копилку за вылет',10,0,500]};
const GS={
 whoami:{ask:['Секунд на вопрос',45,10,180],write:['Секунд придумать персонажа',40,10,180]},
 words:{life:['Жизней',3,1,9],sec:['Секунд на слово',20,5,90]},
 math:{n:['Примеров',10,3,30],sec:['Секунд на пример',14,5,60]},
 draw:{sec:['Секунд на рисунок',80,20,300],opts:['Слов на выбор',3,2,6]},
 bomb:{sec:['Фитиль, секунд',19,6,60]},
 lie:{n:['Вопросов',5,2,10],sec:['Секунд соврать',45,10,180]},
 four:{win:['Побед для финала',2,1,5],sec:['Секунд на ход',30,5,120]},
 five:{n:['Слов за игру',3,1,9],sec:['Секунд на слово',150,30,600]},
 spy:{sec:['Секунд на вопрос',30,10,120],spies:['Шпионов (0 — само)',0,0,3]},
 mafia:{day:['Секунд на обсуждение',90,20,600],maf:['Мафий (0 — само)',0,0,4]},
 rat:{min:['Минут на смену',7,2,30],cool:['Пауза крысы, секунд',24,5,90],rats:['Крыс (0 — само)',0,0,3]},
 podium:{n:['Выходов',2,1,5],sec:['Секунд одеться',95,20,300]},
 hide:{hide:['Секунд спрятаться',30,10,120],seek:['Секунд искать',170,30,600],n:['Раундов',2,1,6]},
 war:{goal:['Убийств до победы (0 — само)',0,0,300],money:['Монет на старте',200,0,20000],min:['Минут на бой',7,1,30],dmg:['Урон, %',100,10,500]},
 tycoon:{inc:['Доход, %',100,10,5000]},
 zarub:{goal:['Побед до финала',15,3,100],min:['Минут на бой',5,1,30],dmg:['Урон, %',100,10,500]},
 show1:show,show2:show,pizza:{min:['Минут на смену',5,1,20],bots:['Поваров вместе с ботами',2,1,4],bad:['Злых гостей до закрытия',5,1,30],calm:['Терпение гостей, %',100,30,500],bake:['Время готовки, %',100,20,300]},night:{night:['Ночь (0 — по прогрессу)',0,0,6],hour:['Секунд в одном часе',35,8,120],drain:['Расход энергии, %',100,10,300]},lift:{n:['Этажей',10,2,30],hp:['Сердец',3,1,9],bots:['Участников с ботами',6,1,10]},school:{keys:['Ключей до выхода',5,1,10],min:['Минут на побег',7,2,30],bots:['Участников с ботами',4,1,8],lives:['Сколько раз можно попасться',3,1,9],fast:['Скорость Физрука, %',100,30,250]},island:{day:['Длина дня, %',100,20,500],crab:['Ночных крабов, %',100,0,400],eat:['Голод, %',100,0,400]},obby:{}};
for(const k in GS)if(k!=='obby'&&k!=='tycoon'&&k!=='island')GS[k].pay=['Награда в тубаксах, %',100,0,1000];
// рычаги: [команда, название, тип]. b — просто кнопка, p — нужен игрок, t — нужен текст, pt — игрок и текст, c — выбор из списка
const ALL=[['skip','Закончить этап','b'],['time','+60 секунд','b'],['end','Закончить игру','b'],['pts','+100 очков','p'],['kick','Убрать из комнаты','p']];
const ACT={
 whoami:[['set','Сменить персонажа','pt']],
 words:[['life','+1 жизнь','p'],['word','Поставить слово','t']],
 math:[['ans','Ответить за меня верно','b']],
 draw:[['let','Открыть букву всем','b'],['word','Загадать своё слово','t']],
 bomb:[['give','Отдать бомбу','p'],['rev','Вернуть в игру','p']],
 lie:[['truth','Показать мне правду','b']],
 four:[['undo','Убрать последнюю фишку','b'],['clr','Очистить поле','b']],
 five:[['more','Дать новые попытки','p'],['let','Показать мне букву','b']],
 spy:[['spy','Сделать шпионом','p'],['vote','Голосование сейчас','b']],
 mafia:[['role','Сменить роль','c',Object.entries(PT.ROLES).map(([k,R])=>[k,R.n])],['kill','Убрать','p'],['rev','Воскресить','p']],
 rat:[['rat','Сделать крысой','p'],['ice','Заморозить','p'],['rev','Разморозить','p'],['dark','Вырубить свет','b']],
 podium:[['star','Всем пятёркам быть: текущему на подиуме','b']],
 hide:[['show','Показать мне всех','b'],['seek','Сделать водящим','p'],['free','Вернуть в прятки','p']],
 war:[['god','Бессмертие мне','b'],['cash','+5000 монет','p'],['guns','Все пушки','p'],['air','Авиаудар','b'],['crate','Сбросить ящик','b'],['kill','Разобрать','p']],
 tycoon:[['cash','+100 000 монет','p'],['next','Построить следующее','p'],['crate','Золотой ящик','b']],
 zarub:[['god','Бессмертие мне','b'],['cd','Силы без перезарядки','b'],['heal','Полное здоровье','p'],['kill','Разобрать','p']],
 school:[['key','Найти ключ','b'],['stop','Усыпить Физрука на 20 с','b'],['free','Выпустить из кабинета','p'],['got','Отправить к директору','p'],['bag','Хлопушки и энергетики','p']],
 island:[['res','+100 всех материалов','p'],['tool','Все инструменты','p'],['sun','Сменить день и ночь','b'],['god','Бессмертие мне','b'],['crab','Прогнать крабов','b'],['heal','Накормить и вылечить','p']],
 pizza:[['cash','+200 в кассу','b'],['calm','Успокоить всех гостей','b'],['bad','Простить злых гостей','b'],['bake','Допечь все пиццы','b']],
 night:[['pw','Энергия 100%','b'],['home','Роботы по местам','b'],['six','Сразу шесть утра','b']],
 lift:[['fl','Следующий этаж','c',Object.entries(FN.FL).map(([k,f])=>[k,f[0]])],['heal','+3 сердца','p'],['god','Бессмертие мне','b'],['rev','Вернуть в лифт','p']],
 obby:[]};
for(const g in SH.SEA)ACT[g]=[['go','Включить испытание','c',SH.SEA[g].map(k=>[k,SH.INFO[k].n])],['god','Бессмертие мне','b'],['pot','+100 в копилку','b'],['kill','Выбить','p'],['rev','Вернуть в игру','p']];
// геймпассы: [название, что даёт, цена, игра]
const GP={g_pizza:['Обаяние','«Пиццерия»: чаевые тебе дают вдвое больше.',600,'pizza'],g_night:['Запасной генератор','«Ночь в пиццерии»: энергия уходит на 15% медленнее для всей смены.',900,'night'],g_lift:['Четвёртое сердце','«Лифт»: на одно сердце больше.',800,'lift'],g_school:['Запасливый','«Побег из школы»: начинаешь с двумя хлопушками и энергетиком.',900,'school'],g_island:['Золотые руки','«Остров»: вся добыча в два раза больше.',1000,'island'],g_war:['Стартовый капитал','«Бунт»: начинаешь с револьвером и лишними 900 монетами.',900,'war'],g_zarub:['Быстрая сила','«Заруба героев»: E и G копятся на 20% быстрее.',1000,'zarub'],g_show:['Вторая жизнь','«Игра на вылет»: один раз за игру вылет не считается. Оба сезона.',1500,'show1'],g_hide:['Марафонец','«Прятки»: сил на бег хватает вдвое дольше.',600,'hide'],g_tycoon:['Двойная касса','«Завод героев»: станки приносят вдвое больше.',1200,'tycoon'],g_rat:['Быстрые лапы','«Крыса на кухне»: повару на одно дело меньше, крыса морозит на четверть чаще.',700,'rat'],g_mafia:['Особая роль','«Мафия»: простым мирным тебе больше не быть.',800,'mafia'],g_spy:['Наводка','«Шпион»: если шпион ты, список мест сокращается до восьми.',600,'spy'],g_podium:['Любимчик публики','«Подиум»: +0,4 звезды к каждому выходу.',500,'podium'],g_bomb:['Быстрые кеды','«Горячая бомба»: бегаешь на 12% быстрее.',700,'bomb'],g_whoami:['Подглядывание','«Кто я?»: первая буква персонажа видна сразу.',600,'whoami'],g_words:['Четвёртая жизнь','«Слово за слово»: на одну жизнь больше.',700,'words'],g_math:['Калькулятор','«Мозголомка»: +25% очков за верный ответ.',500,'math'],g_draw:['Толстый словарь','«Мазня»: выбираешь из пяти слов, а не из трёх.',500,'draw'],g_lie:['Мастер вранья','«Врунишка»: 75 очков за каждого, кто поверил, вместо 50.',500,'lie'],g_four:['Золотые фишки','«Четыре в ряд»: твои фишки золотые. Чисто для понта.',400,'four'],g_five:['Подсказка','«Пять букв» с друзьями: раз за слово открываешь одну букву.',500,'five'],g_obby:['Двойной прыжок','Обби: второй прыжок в воздухе. Забег с ним не идёт в рекорды.',800,'obby'],g_td:['Заначка','«Бунт барахла»: +150 монет на старте.',600,'td'],g_solo:['Аркадник','Все одиночные игры: тубаксов вдвое больше, и дневной потолок тоже вдвое выше.',800,'solo']};
const passOf=g=>g==='show2'?'g_show':GP['g_'+g]?'g_'+g:null;
// что делает каждый рычаг; строка в ответ — сообщение админу, ! в начале — ошибка
const nick=(r,u)=>(r.pl(u)||{nick:'?'}).nick;
const FIN={pizza:(L,r)=>L.fin(r),night:(L,r)=>L.win(r),lift:(L,r)=>L.fin(r),school:(L,r)=>L.fin(r),war:(L,r)=>L.fin(r),zarub:(L,r)=>L.fin(r),show1:(L,r)=>L.fin(r),show2:(L,r)=>L.fin(r),spy:(L,r)=>L.fin(r,'town'),mafia:(L,r)=>L.fin(r,'good'),rat:(L,r)=>L.fin(r,'crew','Смену закрыл админ'),bomb:(L,r)=>L.fin(r),words:(L,r)=>L.fin(r)};
const DO={
 all:{
  skip(r){const g=r.g;if(r.game==='tycoon'||r.game==='island'||!g.sf)return'!Тут нечего пропускать';const f=g.sf;r.clear();f();return'Дальше'},
  time(r){const g=r.g;if(r.game==='tycoon'||r.game==='island'||!g.sf)return'!Тут нет таймера';clearTimeout(g.tt);r.tm.delete(g.tt);g.dl+=60000;g.len+=60000;g.tt=r.after(Math.max(0,g.dl-Date.now()),g.sf);return'Добавил минуту'},
  end(r){if(r.game==='tycoon'||r.game==='island')return'!Эта игра не кончается';(FIN[r.game]||((L,r)=>r.end()))(r.logic,r);return'Игра закончена'},
  pts(r,a,p){p.score+=100;return`${p.nick}: +100`},
  kick(r,a,p){if(p.uid===a)return'!Себя не выгнать';if(!p.bot)r.hub.push(p.uid,{ev:'kicked'});r.leave(p.uid);return`${p.nick} убран`}},
 whoami:{set(r,a,p,t){if(!t)return'!Впиши персонажа';r.g.role[p.uid]=t;return`${p.nick} теперь ${t}`}},
 words:{life(r,a,p){r.g.life[p.uid]=Math.max(0,r.g.life[p.uid]||0)+1;return`${p.nick}: жизней ${r.g.life[p.uid]}`},word(r,a,p,t){const w=t.toLowerCase().replace(/[^а-яё]/g,'').replace(/ё/g,'е');if(w.length<2||!/[^ьъый]/.test(w))return'!Нужно русское слово';r.g.word=w;r.g.by=null;r.g.used.push(w);r.logic.turn(r);return'Слово: '+w}},
 math:{ans(r,a){const g=r.g;if(g.stage!=='q'||a in g.ans)return'!Подожди следующий пример';r.logic.put(r,r.pl(a),g.v);return'Ответ '+g.v}},
 draw:{let(r){const g=r.g;if(g.stage!=='draw')return'!Сейчас не рисуют';const f=[...g.word].map((_,j)=>j).filter(j=>!g.hint.includes(j));if(f.length<2)return'!Почти всё уже открыто';g.hint.push(f[rnd(f.length)]);return'Открыл букву'},word(r,a,p,t){const g=r.g,w=t.toLowerCase().trim();if(w.length<2)return'!Впиши слово';const me=r.pl(g.order[g.i]);if(!me||me.bot)return'!Сейчас рисует бот, дождись человека';if(g.stage==='pick')r.logic.go(r,w);else if(g.stage==='draw'){g.word=w;g.hint=[]}else return'!Подожди следующий рисунок';return'Загадано: '+w}},
 bomb:{give(r,a,p){const g=r.g;if(g.stage!=='run'||g.out.includes(p.uid))return'!Сейчас нельзя';if(g.it2===p.uid)g.it2=g.it;g.it=p.uid;g.cool=Date.now()+900;return'Бомба у игрока '+p.nick},rev(r,a,p){const g=r.g;if(!g.out.includes(p.uid))return'!Он и так в игре';g.out=g.out.filter(u=>u!==p.uid);return p.nick+' снова в игре'}},
 lie:{truth(r){return'Правда: '+r.g.a}},
 four:{undo(r){const g=r.g;if(g.stage!=='turn'||g.lastc==null)return'!Убирать нечего';g.b[g.lastc]=0;g.lastc=null;g.t=1-g.t;r.logic.turn(r);return'Фишка убрана'},clr(r){const g=r.g;if(g.stage!=='turn')return'!Подожди';g.b.fill(0);g.lastc=null;r.logic.turn(r);return'Поле чистое'}},
 five:{more(r,a,p){const g=r.g;if(g.stage!=='play')return'!Подожди следующее слово';g.t[p.uid]=[];g.ok=g.ok.filter(u=>u!==p.uid);return p.nick+': попытки заново'},let(r){const i=rnd(5);return`${i+1}-я буква: ${r.g.w[i].toUpperCase()}`}},
 spy:{spy(r,a,p){const g=r.g;g.spies=[p.uid];if(g.dbl===p.uid)g.dbl=null;return'Шпион теперь '+p.nick},vote(r){if(!['ask','reply','heard'].includes(r.g.stage))return'!Уже голосуют';r.logic.ballot(r);return'Голосуем'}},
 mafia:{role(r,a,p,t){const g=r.g;if(!PT.ROLES[t])return'!Выбери роль';g.role[p.uid]=t;if(t==='cat')g.life[p.uid]=1;if(g.act)delete g.act[p.uid];if(g.stage!=='role')r.logic.over(r);return`${p.nick}: ${PT.ROLES[t].n}`},kill(r,a,p){const g=r.g;if(g.dead.includes(p.uid))return'!Уже выбыл';g.dead.push(p.uid);r.say(`${p.nick} исчез при странных обстоятельствах`);if(g.stage!=='role')r.logic.over(r);return p.nick+' выбыл'},rev(r,a,p){const g=r.g;if(!g.dead.includes(p.uid))return'!Он жив';g.dead=g.dead.filter(u=>u!==p.uid);r.say(`${p.nick} вернулся. Не спрашивайте как`);return p.nick+' снова жив'}},
 rat:{rat(r,a,p){const g=r.g;if(g.rats.includes(p.uid))return'!Уже крыса';g.rats.push(p.uid);g.cool[p.uid]=Date.now()+8000;r.logic.over(r);return p.nick+' теперь крыса'},ice(r,a,p){const g=r.g;if(g.dead.includes(p.uid))return'!Уже заморожен';g.dead.push(p.uid);g.known.push(p.uid);r.logic.over(r);return p.nick+' заморожен'},rev(r,a,p){const g=r.g;if(!g.dead.includes(p.uid))return'!Он в игре';for(const k of['dead','known'])g[k]=g[k].filter(u=>u!==p.uid);g.body=g.body.filter(b=>b.u!==p.uid);return p.nick+' разморожен'},dark(r){if(r.g.stage!=='run')return'!Идёт собрание';r.logic.dark(r);return'Свет вырублен'}},
 podium:{star(r){const g=r.g;if(g.stage!=='walk')return'!Дождись выхода на подиум';const w=g.q[g.i];g.star[w]={};for(const p of r.players)if(p.uid!==w)g.star[w][p.uid]=5;return'Пятёрки игроку '+nick(r,w)}},
 hide:{show(r,a){const H=r.logic.hid(r);for(const h of H)r.hub.push(a,{ev:'fx',k:'ping',p:r.g.pos[h.uid].slice(0,3)});return H.length?'Жёлтые столбы — это они':'!Прятать некого'},seek(r,a,p){const g=r.g;if(g.seek.includes(p.uid))return'!Он и так водит';g.seek.push(p.uid);g.found=g.found.filter(u=>u!==p.uid);if(!r.logic.hid(r).length&&g.stage!=='res')r.logic.res(r);return p.nick+' тоже водит'},free(r,a,p){const g=r.g;if(!g.found.includes(p.uid))return'!Его ещё не нашли';g.found=g.found.filter(u=>u!==p.uid);return p.nick+' снова прячется'}},
 war:{god(r,a){const s=r.g.st[a];s.god=!s.god;return s.god?'Ты бессмертный':'Ты снова смертный'},cash(r,a,p){r.g.st[p.uid].m+=5000;r.logic.stat(r,p.uid);return p.nick+': +5000'},guns(r,a,p){const s=r.g.st[p.uid];for(const k in F.GUN)if(!s.own.includes(k)){s.own.push(k);s.am[k]=F.GUN[k].mag}return p.nick+' вооружён до зубов'},air(r,a){const s=r.g.st[a];if(r.g.stage!=='run'||s.dead)return'!Сначала оживи';const k=s.sk;s.sk=7;r.logic.streak(r,a);s.sk=k;return'Летят'},crate(r){if(r.g.cr)return'!Ящик уже лежит';r.g.ct=0;return'Сбрасываю'},kill(r,a,p){const s=r.g.st[p.uid];if(s.dead)return'!Уже разобран';s.safe=0;s.ar=0;s.god=0;r.logic.hurt(r,p.uid,9999,p.uid,0,'adm');return p.nick+' разобран'}},
 pizza:{cash(r){r.g.cash+=200;return'В кассе '+r.g.cash},calm(r){const n=Date.now();for(const o of r.g.ord)o.t=n+o.len;return'Все снова добрые'},bad(r){r.g.bad=0;return'Забыто'},bake(r){for(const o of r.g.ov)if(o&&o.p.b===0)o.t=Date.now()-o.len-10;return'Дзынь'}},
 night:{pw(r){if(r.g.out)return'!Поздно, темнота';r.g.pw=100;return'Батарейка полная'},home(r){const g=r.g,n=Date.now();for(const k in g.rb)Object.assign(g.rb[k],{at:FN.BOT[k][1][0],i:0,t:n+8000,kl:0,bk:0,st:0});g.kas=null;return'Разошлись'},six(r){if(r.g.stage!=='run')return'!Смена ещё не идёт';r.logic.win(r);return'Доброе утро'}},
 lift:{fl(r,a,p,t){if(!FN.FL[t]||t==='boss')return'!Выбери обычный этаж';r.g.force=t;return'Следующим будет: '+FN.FL[t][0]},heal(r,a,p){if(r.g.out.includes(p.uid))return'!Сначала верни его';r.g.hp[p.uid]+=3;return`${p.nick}: сердец ${r.g.hp[p.uid]}`},god(r,a){const g=r.g;g.gd=g.gd===a?null:a;return g.gd?'Тебя не задеть':'Снова смертный'},rev(r,a,p){const g=r.g,u=p.uid;if(!g.out.includes(u))return'!Он в игре';g.out=g.out.filter(x=>x!==u);g.gone=g.gone.filter(x=>x!==u);g.hp[u]=1;g.safe[u]=Date.now()+4000;r.logic.back(r,u);return p.nick+' вернулся'}},
 school:{key(r,a){const g=r.g;if(g.stage!=='run')return'!Дождись звонка';const i=Object.keys(g.inv).find(i=>g.inv[i]==='key'&&!g.done.includes(+i));if(i==null)return'!Ключи кончились';r.logic.do_(r,a,{k:'s',i:+i});return`Ключей: ${g.keys} из ${g.need}`},stop(r){const z=r.g.fz;if(!z)return'!Физрука ещё нет';z.st=Date.now()+20000;r.cast({ev:'fx',k:'stun'});return'Спит как младенец'},free(r,a,p){if(!r.g.jail[p.uid])return'!Он на свободе';r.logic.rel(r,p.uid,null);return p.nick+' свободен'},got(r,a,p){if(r.g.stage!=='run'||!r.logic.free(r).includes(p))return'!Сейчас не выйдет';r.logic.catch_(r,p.uid);return p.nick+' у директора'},bag(r,a,p){const i=r.g.it[p.uid];i.en+=5;i.kr+=5;return p.nick+': по 5 штук'}},
 island:{res(r,a,p){const s=r.logic.save_(r,p.uid);for(const k in s.inv)s.inv[k]=Math.min(999,s.inv[k]+100);r.logic.stat(r,p.uid);return p.nick+': +100'},tool(r,a,p){r.logic.save_(r,p.uid).tool={axe:1,pick:1,sword:1,armor:1};return p.nick+' вооружён'},sun(r){r.g.dt=0;return'Секунду'},god(r,a){const g=r.g;g.gd=g.gd===a?null:a;return g.gd?'Крабы тебе не страшны':'Снова смертный'},crab(r){r.g.mb=[];r.cast({ev:'fx',k:'mb',L:[]});return'Крабы ушли'},heal(r,a,p){const g=r.g;g.hp[p.uid]=g.fd[p.uid]=100;r.logic.stat(r,p.uid);return p.nick+' как новенький'}},
 tycoon:{cash(r,a,p){r.g.pl[p.uid].s.cash+=1e5;return p.nick+': +100 000'},next(r,a,p){const s=r.g.pl[p.uid].s,t=F.tyNext(s.own)[0];if(!t)return'!Всё уже построено';s.own.push(t.id);r.hub.dirty();return`${p.nick}: ${t.n}`},crate(r){if(r.g.cr)return'!Ящик уже лежит';r.g.ct=0;return'Сейчас упадёт'}},
 zarub:{god(r,a){const s=r.g.st[a];s.god=!s.god;return s.god?'Ты бессмертный':'Ты снова смертный'},cd(r,a){const s=r.g.st[a];s.nocd=!s.nocd;s.ce=s.cg=0;r.logic.stat(r,a);return s.nocd?'Силы без перезарядки':'Перезарядка вернулась'},heal(r,a,p){const s=r.g.st[p.uid];if(s.dead||!s.h)return'!Он сейчас не в бою';s.hp=HR.HE[s.h].hp;r.logic.stat(r,p.uid);return p.nick+' здоров'},kill(r,a,p){const s=r.g.st[p.uid];if(s.dead||r.g.stage!=='run')return'!Сейчас нельзя';s.safe=s.sh=s.god=0;const k=r.g.st[a],n=k.k;r.logic.hurt(r,p.uid,99999,a,'Рука админа');if(r.phase==='play')k.k=n;return p.nick+' разобран'}}};
const show_={
 go(r,a,p,t){if(!SH.SEA[r.game].includes(t))return'!Выбери испытание';if(r.g.in.length<2)return'!Некому играть';r.logic.go(r,t);return SH.INFO[t].n},
 god(r,a){const g=r.g;g.gd=g.gd===a?null:a;return g.gd?'Тебя не выбить':'Теперь можно и вылететь'},
 pot(r){r.g.pot+=100;return'В копилке '+r.g.pot},
 kill(r,a,p){const g=r.g;if(!g.in.includes(p.uid))return'!Он не в игре';if(!g.k||g.stage==='intro')return'!Дождись начала испытания';if(g.und===p.uid||g.gd===p.uid)return'!Этот бессмертный';const n=g.in.length;r.logic.elim(r,p.uid,'рука админа');if(g.in.length===n)return'!Последнего выбить нельзя';if(g.stage==='play'&&g.in.every(x=>g.ok.includes(x)))r.logic.done(r);return p.nick+' вылетел'},
 rev(r,a,p){const g=r.g,u=p.uid;if(g.in.includes(u)||!g.all.includes(u))return'!Возвращать нечего';g.dead=g.dead.filter(x=>x!==u);g.gone=g.gone.filter(x=>x!==u);g.lost=g.lost.filter(l=>l.u!==u);g.in.push(u);if(!g.ok.includes(u))g.ok.push(u);r.logic.put(r,u,SH.OX[g.k?SH.INFO[g.k].a:'hall'],.1,0,0);return p.nick+' снова в игре'}};
DO.show1=DO.show2=show_;
function run(r,a,m){const k=String(m.a),own=DO[r.game]||{},f=Object.hasOwn(own,k)?own[k]:Object.hasOwn(DO.all,k)?DO.all[k]:null,d=[...(ACT[r.game]||[]),...ALL].find(x=>x[0]===k);if(!f||!d)return'!Не понял команду';if(r.phase!=='play'&&k!=='kick'||!r.g&&k!=='kick')return'!Игра ещё не началась';let p=null;if(d[2]==='p'||d[2]==='pt'||k==='role'){p=r.pl(m.u);if(!p)return'!Выбери игрока'}
  const t=String(m.v==null?'':m.v).replace(/[\u0000-\u001f]/g,' ').trim().slice(0,40),o=f(r,a,p,t);if(r.phase==='play'||r.phase==='end')r.sync();return o}
const opt=(db,g,k)=>{const s=db.cfg.gs&&db.cfg.gs[g],d=GS[g]&&GS[g][k];return s&&s[k]!=null?s[k]:d?d[1]:0};
function set(db,g,v){if(!Object.hasOwn(GS,g))return'!Нет такой игры';const all=db.cfg.gs=db.cfg.gs||{};if(!v){delete all[g];return'Вернул как было'}const s=all[g]={off:v.off?1:0};for(const k in GS[g]){const[,d,a,b]=GS[g][k],n=Math.round(Number(v[k]));if(v[k]!==''&&Number.isFinite(n)){const x=Math.max(a,Math.min(b,n));if(x!==d)s[k]=x}}return'Сохранено, действует со следующей игры'}
const O={GS,ACT,ALL,GP,passOf,run,opt,set};if(node)module.exports=O;else root.TD_ADM=O;
})(this);
