// «Подиум»: голосование за тему, примерочная, показ и оценки. Правила и карта общие для сервера и браузера
(function(root){
const node=typeof module!=='undefined',IT=node?require('./items.js'):root.TD_ITEMS;
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)],f2=v=>+v.toFixed(2),shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
// тема: [название, вещи в тему, цвета]
const THEME=[
['Королевский бал',['h12','h72','p11','p12','p70','s8','s82','s11','s15','r3','r8','r75','o4','o76','a77','b2','b70','t76'],['#dc1f57','#ffc81f','#8c6bff','#ffffff']],
['Пляж',['h15','h21','h71','p3','p10','s4','s16','s77','f5','o5','o74','a3','a6','r2','t4','h76'],['#35b6ff','#ffd02e','#ff8a3d','#ffffff']],
['Хэллоуин',['f6','f8','f73','h9','h79','b6','b75','s14','s53','p6','a4','r4','o3','o75'],['#ff8a1a','#1c1633','#5a2fa0']],
['Космос',['b7','b50','s10','s17','p8','h19','o6','a4','r7','f9','f76','t16','r78'],['#3b1f78','#c4cede','#00e5ff','#ffffff']],
['Спорт',['h3','h50','s7','s77','p3','p4','o1','o2','s4','a7','r5','r73','h14','t9'],['#dc1f57','#2f7bff','#ffffff','#2fd27a']],
['Ферма',['h15','p0','p77','s5','s18','p5','o3','a5','h1','r5','r11','t3','p13','h71'],['#c98b4f','#2fa866','#5c93d8']],
['Рок-концерт',['r4','r7','r76','b3','s78','p1','p77','o3','o75','a2','f5','f8','f73','s14','t13'],['#1c1633','#dc1f57','#c4cede']],
['Сладкая жизнь',['h20','s6','s76','p10','p73','a3','r9','r5','r72','o4','o71','f10','f74','p14','b10','a74'],['#ff8fc4','#ffd9ec','#7df0b4','#fff4d6']],
['Супергерой',['b2','s7','s9','h17','p4','f5','o6','o72','s17','a51','t14'],['#dc1f57','#2f7bff','#ffd02e']],
['Зима',['h4','s13','s19','p1','o3','b1','r3','t6','t71','b71','o75'],['#9fe3ff','#ffffff','#35b6ff']],
['Сказочный лес',['h7','h18','h78','b5','b11','b74','p11','p73','a4','a5','s18','r8','r71','f77','p14'],['#2fa866','#7df0b4','#ff9fe0','#ffe36b']],
['Чаепитие у королевы',['h71','h74','p73','p70','s73','s76','a71','a72','r8','r75','o73','t70','t74'],['#ffd9ec','#ffffff','#9fe3ff','#fff4d6']],
['Городской стиль',['s72','s78','s74','p0','p74','p77','h3','h70','o1','o71','a1','a73','a75','f5'],['#1c1633','#c4cede','#3c5f9e','#ffffff']],
['Офис мечты',['s72','s81','s8','p79','p1','t1','a73','a75','a1','f4','r10','r70','o70'],['#2b3a66','#ffffff','#7c8091']],
['Свадьба',['h73','s73','s15','s8','p70','p73','p1','a5','a76','b70','o4','o70','t2','r75'],['#ffffff','#ffd9ec','#fff4d6']],
['Диско 70-х',['s80','s81','p74','r6','r74','f5','o71','t12','a2','h76'],['#ff8a3d','#c24dff','#ffd02e','#ff4df0']],
['Пираты',['h77','h50','s5','s81','p75','p77','o72','b4','a50','f50','t72'],['#dc1f57','#1c1633','#ffffff','#8a5a3a']],
['Подводное царство',['p71','s70','s80','r71','r78','h72','a77','t70','b73','f74','o50'],['#1f8f8f','#2fb5a8','#9fe3ff','#c9f7ff']],
['Готика',['s71','s78','p70','r3','r70','f73','h73','t76','a76','b75','o72','o75'],['#1c1633','#a1103b','#5c3a8a']],
['Кукольный дом',['s76','p14','p73','r72','r9','h20','f72','f70','o73','o4','t73','b72'],['#ff8fc4','#ff5fa2','#ffffff']],
['Красная дорожка',['p70','p71','p12','s80','s8','s11','o70','o76','a70','f70','r10','r71','t76','b70','t77'],['#dc1f57','#ffc81f','#1c1633']],
['Мафия 30-х',['h8','s8','s72','p79','t1','t3','t12','b71','o1','a70','r70','f50'],['#1c1633','#ffffff','#a1103b']],
['Рыцари и драконы',['s9','t15','h78','b6','a51','b4','h12','p75','o3','r11'],['#8f9bb3','#2fa866','#dc1f57']],
['Школа волшебства',['h79','b75','b2','a4','t6','s13','p72','f4','r3','h7'],['#5a2fa0','#a1103b','#ffc81f']],
['Япония',['s75','a72','a71','r10','r70','h74','f72','p1','o74','h50'],['#dc1f57','#ffffff','#ffb5d8']],
['Цирк',['f75','h6','h8','s82','s4','p75','p78','a7','b8','t2','o71','r12'],['#dc1f57','#ffd02e','#35b6ff']],
['Киберпанк',['f76','s80','s78','r76','r78','p90','o51','o71','t16','b7','a75','h14'],['#00e5ff','#ff4df0','#1c1633']],
['Осень',['h70','t6','t71','s72','s74','p72','o3','a73','a5','r71','r77'],['#c96a2e','#a1103b','#ffc81f','#8a5a3a']],
['Весна',['h18','h74','s16','p73','p9','o73','a5','a76','b11','r8','f72','t74'],['#7df0b4','#ff9fe0','#ffe36b','#ffffff']],
['День рождения',['b8','h20','p78','s6','a3','f74','r12','t10','b72','o71'],['#ff5fa2','#ffd02e','#35b6ff','#7df0b4']],
['Шеф-повар',['h80','t5','s18','a50','a8','s3','p1','p2','o1','f12'],['#ffffff','#dc1f57','#7c8091']],
['Пижамная вечеринка',['f51','s74','s76','p75','p3','o5','a73','h75','h50','r72','r74'],['#8c6bff','#ffb5d8','#9fe3ff']],
['Сафари',['s79','h21','h71','p76','p5','o3','a9','b1','t11','r73'],['#e0a050','#5f6b34','#8a5a3a']],
['Ледяная королева',['h72','s80','p70','p71','b71','b70','a77','r75','o76','f74','t76'],['#9fe3ff','#ffffff','#c9f7ff','#c4cede']],
['Новый год',['h47','s47','s13','p70','p12','a47','b47','t10','f74','o76','t71'],['#dc1f57','#2fa866','#ffc81f','#ffffff']],
['Что попало',[],['#ff5fa2','#2fd27a','#35b6ff','#ffd02e']]];
// изюминка: дополнительное условие показа, за него +0,3 звезды
const cnt=a=>['h','b','a','t','o'].filter(k=>a[k]&&a[k]!==k+'0').length;
const TW=[['Верх и низ одного цвета',a=>!!(a.cl&&a.cl.s&&a.cl.s===a.cl.p)],['Обязательно в шапке',a=>a.h!=='h0'],['Обязательно с вещью в руке',a=>a.a!=='a0'],['Что-нибудь за спиной',a=>a.b!=='b0'],['Одежда с узором',a=>!!(a.cl&&a.cl.pn)],['Скромность: не больше двух аксессуаров',a=>cnt(a)<=2],['Чем больше аксессуаров, тем лучше: четыре и больше',a=>cnt(a)>=4]];
const RANK=[[0,'Новичок'],[12,'Стажёр показа'],[35,'Модель'],[80,'Звезда района'],[160,'Икона стиля'],[300,'Законодатель моды'],[600,'Легенда подиума']],rank=n=>{let i=0;while(i+1<RANK.length&&n>=RANK[i+1][0])i++;return i};
const POSE=[['hip','Рука на бок'],['hips','Руки в боки'],['vogue','Обложка'],['heart','Сердце'],['star','Звезда'],['cross','Крутой'],['point','Вверх'],['twirl','Пируэт'],['kiss','Поцелуй'],['look','Через плечо'],['selfie','Селфи'],['dab','Дэб'],['queen','Реверанс'],['bow','Поклон'],['split','Шпагат'],['flip','Сальто']];
// ── карта: слева по оси x примерочная, справа зал с подиумом ──
const ST=[['s','Верх',-16,-13],['p','Низ и платья',-8.5,-13],['t','Аксессуары',8.5,-13],['b','На спину',16,-13],['r','Причёски',-21,-5],['f','Макияж',-21,5],['h','Шапки',21,-5],['o','Обувь',21,5],['a','В руку',-14,13],['c','Краски и узоры',14,13],['m','Позы',0,1]];
const HX=140,SEAT=i=>[HX+(i%2?1:-1)*6.3,.5,8.6-(i>>1)*2.300,i%2?-1.571:1.571];
const MAP=(()=>{const P=[],b=(x,z,w,d,h,c,y=0,x2={})=>{P.push({k:'block',flat:1,p:[x,y+h/2,z],s:[w,h,d],c,t:0,...x2});return P[P.length-1]};
 // примерочная
 P.push({k:'spawn',flat:1,p:[0,-.5,0],s:[50,1,34],c:'#f7e9f3',t:5});
 b(0,1,30,16,.03,'#ffd9ec',0,{t:5});b(0,1,10,10,.05,'#ff8fc4');
 const W='#ffc4dd',W2='#ff9fc6',H=5.2;b(-14.2,-15.5,21.6,.6,H,W,0,{t:2});b(14.2,-15.5,21.6,.6,H,W,0,{t:2});b(0,-15.5,7,.6,1.2,W,4);b(0,16.5,50,.6,H,W,0,{t:2});b(-24.7,0,.6,33,H,W,0,{t:2});b(24.7,0,.6,33,H,W,0,{t:2});
 for(const[x,z,w,d]of[[0,-15.150,50,.12],[0,16.150,50,.12],[-24.350,0,.12,33],[24.350,0,.12,33]])if(z!==-15.150)b(x,z,w,d,.5,W2);for(const s of[-1,1]){b(s*14.2,-15.150,21.4,.12,.5,W2);b(s*14.2,-15.150,21.4,.14,.14,'#ffe36b',4.700,{e:.8})}b(0,16.150,49,.14,.14,'#ffe36b',4.700,{e:.8});for(const s of[-1,1])b(s*24.350,0,.14,32,.14,'#ffe36b',4.700,{e:.8});
 // зеркало: за рамой комнатка, где стоит отражение
 b(0,-23.500,8,.3,4.6,'#ffe9f4');b(-3.800,-19.500,.4,8,4.6,'#f0d3e6');b(3.800,-19.500,.4,8,4.6,'#f0d3e6');b(0,-19.500,7.4,8,.02,'#fff4fa',0,{t:5});for(const s of[-1,1]){b(s*3.500,-15.300,.5,.9,4.4,'#ffc81f');for(let i=0;i<5;i++)b(s*3.500,-14.750,.3,.2,.3,'#fff4c2',.5+i*.8,{e:1.6})}b(0,-15.300,7.5,.9,.5,'#ffc81f',4.100);b(0,-15.300,7,.5,.12,'#ffc81f');b(0,-15.6,6.6,.06,4,'#ffffff',.1,{glass:1,hid:1});
 // стойки
 const K1=['#dc1f57','#ff8a3d','#ffd02e','#2fd27a','#35b6ff','#8c6bff','#ff5fa2','#ffffff'],rack=(x,z,vert,n,hh,cc)=>{const q=(a,c,w,d,h,col,y,o)=>vert?b(x+c,z+a,d,w,h,col,y,o):b(x+a,z+c,w,d,h,col,y,o);q(0,0,6.200,2,.12,'#c98b4f',0,{t:2});for(const s of[-1,1]){q(s*2.900,0,.16,.16,2.7,'#c4cede');q(s*2.900,0,.3,1.4,.14,'#8f9bb3',.1)}q(0,0,6,.12,.12,'#e6ecf5',2.600);for(let i=0;i<n;i++){const a=-2.500+i*5/(n-1);q(a,0,.08,.08,.3,'#9aa5b8',2.350);q(a,0,.34,1.1,hh+(i%3)*.12,cc[i%cc.length],2.400-hh-(i%3)*.12);if(hh>1.5)q(a,0,.42,1.35,.4,cc[(i+3)%cc.length],.55)}};
 rack(-16,-13.600,0,9,1.15,K1);rack(-8.500,-13.600,0,8,1.6,['#dc1f57','#3c5f9e','#ff8fc4','#2b3a66','#ffc81f','#1f8f8f']);
 const shelf=(x,z,vert,sg,f)=>{const q=(a,c,w,d,h,col,y,o)=>vert?b(x+sg*c,z+a,d,w,h,col,y,o):b(x+a,z+sg*c,w,d,h,col,y,o);q(0,-.500,6.2,.16,3.6,'#a56bff',0);for(const s of[-1,1])q(s*3.050,0,.14,1.2,3.6,'#c9b8ff');for(let i=0;i<3;i++){q(0,0,6,1.1,.12,'#fff4fa',.500+i*1.05);q(0,.500,6,.06,.07,'#ffe36b',.560+i*1.05,{e:.9});f(q,i,.620+i*1.05)}};
 shelf(8.500,-14.300,0,1,(q,i,y)=>{for(let j=0;j<6;j++){const c=K1[(i*3+j)%8],a=-2.400+j*.95;if(j%3===0){q(a,0,.5,.5,.16,c,y);q(a,0,.18,.18,.4,c,y)}else if(j%3===1)q(a,0,.55,.3,.5,c,y);else{q(a,0,.6,.6,.1,'#ffffff',y);q(a,0,.35,.35,.25,c,y+.1)}}});
 shelf(16,-14.300,0,1,(q,i,y)=>{for(let j=0;j<4;j++){const c=K1[(i*2+j*3)%8],a=-2.200+j*1.450;q(a,0,.7,.4,.62,c,y);q(a-.420,0,.3,.14,.42,c,y+.15);q(a+.420,0,.3,.14,.42,c,y+.15)}});
 shelf(22.600,-5,1,-1,(q,i,y)=>{for(let j=0;j<5;j++){const c=K1[(i*2+j)%8],a=-2.300+j*1.150;q(a,0,.7,.7,.08,c,y);q(a,0,.42,.42,.32+(j%2)*.18,c,y)}});
 shelf(22.600,5,1,-1,(q,i,y)=>{for(let j=0;j<6;j++){const c=K1[(i*3+j*2)%8],a=-2.450+j*.98;for(const s of[-.16,.16]){q(a+s,.05,.22,.62,.16,c,y);q(a+s,-.17,.22,.2,.36,c,y)}}});
 // парикмахерская и гримёрка: зеркала с лампочками, столы, кресла
 for(const[z,c]of[[-5,'#7ad7ff'],[5,'#ff8fc4']]){b(-23.300,z,1.1,6.4,1,c);b(-23.300,z,1.2,6.6,.1,'#ffffff',1);for(const s of[-1.6,1.6]){b(-24.200,z+s,.14,2.4,2.1,'#dff4ff',1.500);b(-24.250,z+s,.1,2.8,2.5,'#ffffff',1.300);for(let i=0;i<4;i++)for(const q of[-1.3,1.3])b(-24.100,z+s+q,.18,.18,.18,'#fff4c2',1.500+i*.62,{e:1.8});b(-21.300,z+s,.9,.9,.18,'#1c1633');b(-21.300,z+s,.2,.2,.5,'#c4cede',.1);b(-21.300,z+s,1,1,.25,c==='#7ad7ff'?'#dc1f57':'#8c6bff',.6);b(-20.850,z+s,.2,1,1,c==='#7ad7ff'?'#dc1f57':'#8c6bff',.8)}for(let i=0;i<7;i++)b(-23.200,z-2.700+i*.9,.2,.2,.3+(i%3)*.12,K1[i],1.1)}
 // столик с вещами в руку, стойка с красками
 b(-14,14.500,6.4,1.8,1,'#c9b8ff');b(-14,14.500,6.6,2,.1,'#ffffff',1);for(let i=0;i<7;i++){const x=-16.600+i*.88;b(x,14.400,.3,.3,.5+(i%3)*.2,K1[(i*3)%8],1.1);if(i%2)b(x,14.400,.5,.5,.22,K1[(i*3+2)%8],1.6+(i%3)*.2)}
 b(14,15.700,7,.3,3.6,'#ffffff',.6);for(let i=0;i<6;i++)for(let j=0;j<3;j++)b(11.500+i,15.480,.8,.16,.8,['#dc1f57','#ff8a3d','#ffd02e','#2fd27a','#35b6ff','#8c6bff','#ff8fc4','#7df0b4','#fff4d6','#a1103b','#c98b4f','#1f8f8f','#1c1633','#7c8091','#ffffff','#5a2fa0','#c24dff','#3c5f9e'][j*6+i],1+j*1.05);for(let i=0;i<5;i++){const x=11.800+i*1.1;b(x,14.300,.7,.7,.7,'#c4cede');b(x,14.300,.6,.6,.06,K1[i+1],.7)}
 // круг для поз
 b(0,1,5.200,5.200,.14,'#ffffff');b(0,1,4.400,4.400,.24,'#ff6fb0');b(0,1,3.600,3.600,.32,'#fff4fa');for(let i=0;i<12;i++){const a=i/12*6.283;b(Math.cos(a)*2.350,1+Math.sin(a)*2.350,.24,.24,.2,'#ffe36b',.14,{e:1.4})}
 // диваны, растения, вешалка с сумками
 for(const s of[-1,1]){b(s*5.500,14.200,4,1.5,.5,'#8c6bff');b(s*5.500,15,4,.5,1.3,'#7a59ee');for(const q of[-1,1])b(s*5.500+q*2.100,14.200,.4,1.6,.85,'#7a59ee');b(s*5.500,14.100,3.6,1.2,.16,'#a98bff',.5);b(s*23,14.800,1.2,1.2,.9,'#ffffff');b(s*23,14.800,.3,.3,1.6,'#8a5a3a',.9);b(s*23,14.800,1.9,1.9,1.1,'#2fa866',2);b(s*23,14.800,1.2,1.2,.7,'#3fc27a',3)}b(0,14.200,2.4,1.4,.5,'#ffffff');b(0,14.200,2.6,1.6,.08,'#ffd9ec',.5);b(.5,14.100,.5,.4,.06,'#35b6ff',.58);b(-.5,14.300,.5,.4,.1,'#dc1f57',.58);
 // зал показа
 const X=HX,D='#241640';b(X,0,46,46,.02,D,-.02,{t:5});b(X,-19,46,.8,14,'#170c2e');b(X-23,0,.8,40,14,'#1d1138',0,{t:3});b(X+23,0,.8,40,14,'#1d1138',0,{t:3});b(X,21,46,.8,14,'#170c2e');
 b(X,-4,5,20,.9,'#4b3488');b(X,8.500,9,7,.9,'#4b3488');for(const s of[-1,1]){b(X+s*2.560,-4.500,.14,19,.16,s>0?'#ff4df0':'#00e5ff',.82,{e:2.2});b(X+s*4.560,8.500,.14,7.200,.16,s>0?'#ff4df0':'#00e5ff',.82,{e:2.2});b(X+s*3.550,4.950,2,.14,.16,s>0?'#ff4df0':'#00e5ff',.82,{e:2.2})}b(X,12.060,9.200,.14,.16,'#8c6bff',.82,{e:1.3});
 for(let i=0;i<7;i++)b(X,-12.500+i*2.500,.9,.5,.02,'#8f74dc',.9,{e:.35});
 // ворота, откуда выходят
 for(const s of[-1,1]){b(X+s*3.300,-14,1.2,1.2,6.4,'#3a2470');b(X+s*2.650,-13.500,.14,.3,6,'#ffd02e',.2,{e:1.7});b(X+s*7.500,-15.500,6.4,1,8,'#2d1c5c');for(let i=0;i<4;i++)b(X+s*(5.200+i*1.550),-14.900,.16,.16,7.2,i%2?'#ff4df0':'#00e5ff',.3,{e:1.5})}b(X,-14,7.800,1.2,.9,'#3a2470',5.600);b(X,-13.350,5.4,.14,.2,'#ffd02e',5.800,{e:1.7});b(X,-17,5,6,.9,'#3a2470');
 // трибуны
 for(const s of[-1,1])for(let i=0;i<3;i++)b(X+s*(6.400+i*1.900),1,1.900,18,.5+i*.55,i%2?'#4a2f86':'#3f2776');
 // фермы и прожекторы
 for(const z of[-6,4]){b(X,z,44,.4,.4,'#5c5080',11.4);for(let i=0;i<7;i++)b(X-12+i*4,z,.7,.7,.8,'#1c1633',10.600)}for(const s of[-1,1])b(X+s*12,-1,.4,34,.4,'#5c5080',11.800);
 return{parts:P}})();
const need=(g,u)=>{const L=g.look[u],h=g.t[1].filter(i=>Object.values(L).includes(i)).length,c=L.cl||{},q=['s','p','r','h','o'].filter(k=>c[k]&&g.t[2].includes(c[k])).length;return{h,q}};
// бот собирает образ: чем он сильнее, тем точнее попадает в тему
function dress(t,k,tw){const a=IT.rand(),C=t[2];a.c='c0';for(const q of['b','a','h','t'])if(Math.random()<.55)a[q]=q+'0';const got={};for(const i of shuffle(t[1])){const x=IT.ALL[i];if(!x||got[x.k]||x.c<0||Math.random()>k)continue;a[x.k]=i;got[x.k]=1}
 if(!['f0','f1'].includes(a.f)&&!got.f&&Math.random()<.6)a.f='f1';const cl={},m=pick(C),n=pick(C);if(Math.random()<k+.1){cl.s=m;cl.p=Math.random()<.5?m:n;if(Math.random()<.35)cl.h=n;if(Math.random()<.35)cl.o=n;if(Math.random()<.22){cl.pn=1+rnd(IT.PN.length-1);cl.pc=n===m?'#ffffff':n}}
 if(tw!=null&&Math.random()<k){if(tw===0){cl.s=cl.p=m}if(tw===4){cl.pn=1+rnd(IT.PN.length-1);cl.pc=cl.pc||'#ffffff'}for(const[i,q]of[[1,'h'],[2,'a'],[3,'b']])if(tw===i&&a[q]===q+'0')a[q]=pick(IT.I[q].filter(x=>x[2]>0&&x[2]<700))[0];if(tw===5)for(const q of['h','b','a','t'])if(cnt(a)>2)a[q]=q+'0';if(tw===6)for(const q of['h','b','a','t'])if(cnt(a)<4&&a[q]===q+'0')a[q]=pick(IT.I[q].filter(x=>x[2]>0&&x[2]<700))[0]}
 return fix({...a,cl})}
const fix=a=>{const o=IT.clean(a,null),c=IT.cols(a);o.c='c0';if(c)o.cl=c;return o};
const L={
  start(r){const g=r.g;g.n=0;g.of=r.o('n');g.bag=shuffle(THEME);g.pos={};g.look={};g.fin={};g.ps={};g.sum={};g.rk={};g.seat=0;for(const p of r.players){const u=r.hub.db.users[p.uid];g.rk[p.uid]=u?u.pst||0:rnd(200);g.look[p.uid]=fix({sk:p.av.sk,r:p.av.r,f:p.av.f})}this.pick(r)},
  pick(r){const g=r.g;if(g.n>=g.of||r.players.length<1)return r.end();g.n++;if(g.bag.length<3)g.bag=shuffle(THEME);g.opt=g.bag.splice(0,3);g.pv={};g.t=null;g.tw=null;g.rdy=[];g.star={};g.fl={};g.top=null;this.spawn(r);r.stage('pick',9000,()=>this.go(r));this.loop(r);r.bots().forEach(b=>r.after(900+rnd(4500),()=>{if(g.stage==='pick'){g.pv[b.uid]=rnd(3);r.sync();this.all(r)}}))},
  all(r){const g=r.g;if(g.stage==='pick'&&!g.fast&&r.players.filter(p=>p.on||p.bot).every(p=>g.pv[p.uid]!=null)){g.fast=1;r.stage('pick',1500,()=>this.go(r));this.loop(r);r.sync()}},
  spawn(r){const g=r.g;g.seat++;g.at={};r.players.forEach((p,i)=>{const a=(i-(r.players.length-1)/2)*1.500;g.at[p.uid]=g.pos[p.uid]=[f2(a),.1,6.500,3.14,0]})},
  go(r){const g=r.g;g.fast=0;const v=[0,0,0];for(const u in g.pv)v[g.pv[u]]++;const m=Math.max(...v);g.t=g.opt[pick([0,1,2].filter(i=>v[i]===m))];g.tw=g.n>1&&Math.random()<.6||Math.random()<.25?rnd(TW.length):null;
    r.players.forEach(p=>{const o=g.look[p.uid]||{};g.look[p.uid]=fix({sk:o.sk,r:p.av.r,f:p.av.f,s:'s3',p:'p2'});if(!g.ps[p.uid])g.ps[p.uid]=shuffle(POSE.map((_,i)=>i)).slice(0,3)});g.bp={};const k=r.df(.32,.6,.88);
    r.bots().forEach(b=>{const a=dress(g.t,k,g.tw),q=shuffle('sprhfobat'.split('')).filter(c=>a[c]!==g.look[b.uid][c]);if(a.cl)q.push('c');g.bp[b.uid]={a,q,w:Date.now()+800+rnd(2500)};g.ps[b.uid]=shuffle(POSE.map((_,i)=>i)).slice(0,3)});
    r.say(`Тема показа: ${g.t[0]}`,null,'win');r.stage('dress',r.o('sec')*1000,()=>this.walk(r));this.loop(r);r.sync()},
  loop(r){const g=r.g;clearTimeout(g.lt);g.lt=r.after(400,()=>{if(!r.g||r.phase!=='play'||!['pick','dress'].includes(r.g.stage))return;if(r.g.stage==='dress')this.bots(r);this.loop(r)})},
  // боты ходят от стойки к стойке и одеваются по одной вещи
  bots(r){const g=r.g,now=Date.now();for(const b of r.bots()){const B=g.bp&&g.bp[b.uid];if(!B||g.rdy.includes(b.uid))continue;const o=g.pos[b.uid];if(now<B.w)continue;if(!B.q.length){this.ready(r,b.uid);r.sync();if(g.stage!=='dress')return;continue}const c=B.q[0],s=ST.find(q=>q[0]===c),tx=s[2]*(Math.abs(s[2])>20?.86:1),tz=s[3]*(Math.abs(s[3])>12?.82:1),dx=tx-o[0],dz=tz-o[2],d=Math.hypot(dx,dz);
      if(d<1.4){B.q.shift();const L=g.look[b.uid];if(c==='c')L.cl=B.a.cl;else L[c]=B.a[c];o[3]=f2(Math.atan2(s[2]-o[0],s[3]-o[2]));B.w=now+700+rnd(1700);r.cast({ev:'pos',u:b.uid,p:o});r.cast({ev:'fx',k:'look',u:b.uid,v:L});continue}
      const k=Math.min(1,2.300/d);let nx=o[0]+dx*k,nz=o[2]+dz*k;const m=Math.hypot(nx,nz-1);if(m<3.200&&m>.01){nx=nx/m*3.200;nz=1+(nz-1)/m*3.200}o[0]=f2(nx);o[2]=f2(nz);o[1]=.05;o[3]=f2(Math.atan2(dx,dz));r.cast({ev:'pos',u:b.uid,p:o})}},
  ready(r,u){const g=r.g;if(g.stage!=='dress')return;if(!g.rdy.includes(u))g.rdy.push(u);const H=r.players.filter(p=>!p.bot&&p.on);if(H.length&&H.every(p=>g.rdy.includes(p.uid))||r.players.every(p=>g.rdy.includes(p.uid)||!p.on&&!p.bot))this.walk(r)},
  walk(r){const g=r.g;for(const b of r.bots())if(g.bp&&g.bp[b.uid])g.look[b.uid]=g.bp[b.uid].a;g.q=shuffle(r.players.map(p=>p.uid));g.i=-1;g.seats=r.players.map(p=>p.uid);this.step(r);r.sync()},
  step(r){const g=r.g;do g.i++;while(g.i<g.q.length&&!r.pl(g.q[g.i]));if(g.i>=g.q.length)return this.res(r);const w=g.q[g.i],me=r.pl(w);g.star[w]=g.star[w]||{};g.fl[w]=0;g.pz=0;r.stage('walk',(r.o('wk')||13)*1000,()=>{this.step(r);r.sync()});const{h,q}=need(g,w),ok=g.tw!=null&&TW[g.tw][1](g.look[w]);
    if(me.bot&&Math.random()<.6)r.after(5200+rnd(2500),()=>{if(g.stage==='walk'&&g.q[g.i]===w)r.cast({ev:'fx',k:'pose',v:rnd(POSE.length)})});
    r.bots().filter(b=>b.uid!==w).forEach(b=>{r.after(3200+rnd(5500),()=>{if(g.stage!=='walk'||g.q[g.i]!==w)return;const s=g.t[1].length?1.2+Math.min(4,h)*.52+Math.min(3,q)*.28:1.9+q*.3;g.star[w][b.uid]=Math.max(1,Math.min(5,Math.round(s+(ok?.3:0)+Math.random()*1.700)));r.cast({ev:'fx',k:'st',n:Object.keys(g.star[w]).length});r.sync()});if(Math.random()<.35+h*.08)r.after(4500+rnd(4500),()=>{if(g.stage==='walk'&&g.q[g.i]===w){g.fl[w]++;r.cast({ev:'fx',k:'fl',u:b.uid})}})})},
  res(r){const g=r.g;g.top=r.players.map(p=>{const v=Object.values(g.star[p.uid]||{}),ok=g.tw!=null&&TW[g.tw][1](g.look[p.uid]),s=v.length?v.reduce((a,b)=>a+b,0)/v.length+(r.has(p.uid,'g_podium')?.4:0)+(ok?.3:0):0;return{u:p.uid,s:+s.toFixed(1),look:g.look[p.uid],f:g.fl[p.uid]||0,tw:ok?1:0,ps:(g.ps[p.uid]||[0])[0]}}).sort((a,b)=>b.s-a.s||b.f-a.f);
    const mf=g.top.slice().sort((a,b)=>b.f-a.f)[0];if(mf&&mf.f>0)mf.love=1;g.top.forEach((t,i)=>{const p=r.pl(t.u),u=r.hub.db.users[t.u];p.score+=Math.round(t.s*20)+(i<3&&t.s>0?[40,20,10][i]:0);g.fin[t.u]=t.look;const o=g.rk[t.u]||0;t.o=o;g.rk[t.u]=t.n=o+Math.round(t.s)+(i===0&&t.s>0?2:0);if(u){u.pst=t.n;r.hub.dirty();r.hub.xp(t.u,5+Math.round(t.s)*2);if(rank(t.n)>rank(o))r.say(`${p.nick} получает звание «${RANK[rank(t.n)][1]}»`,null,'win')}});
    r.stage('res',12000,()=>{this.pick(r);if(r.phase==='play')r.sync()});r.sync()},
  move(r,u,p){const g=r.g;if(!['pick','dress'].includes(g.stage)||Math.abs(p[0])>25||Math.abs(p[2])>17||p[1]<-3||p[1]>9)return;g.pos[u]=p;r.cast({ev:'pos',u,p},u)},
  act(r,p,m){const g=r.g,u=p.uid;
    if(m.a==='pv'&&g.stage==='pick'){const v=m.v|0;if(v>=0&&v<3){g.pv[u]=v;r.sync();this.all(r)}return}
    if(m.a==='look'&&g.stage==='dress'){const q=r.hub.db.users[u],a=fix(m.v&&typeof m.v==='object'?m.v:{});for(const k in IT.CAT){const x=IT.ALL[a[k]];if(x&&x.c<0&&!(q&&q.inv.includes(x.id)))a[k]=IT.DEF[k]}g.look[u]=a;r.cast({ev:'fx',k:'look',u,v:a},u);return}
    if(m.a==='ps'&&Array.isArray(m.v)){const v=m.v.slice(0,3).map(i=>i|0).filter(i=>i>=0&&i<POSE.length);if(v.length===3)g.ps[u]=v;return}
    if(m.a==='ready'&&g.stage==='dress'){if(g.rdy.includes(u))g.rdy=g.rdy.filter(x=>x!==u);else this.ready(r,u);r.sync();return}
    if(m.a==='pose'&&g.stage==='walk'&&g.q[g.i]===u){const now=Date.now(),v=m.v|0;if(now-(g.pz||0)<900||v<0||v>=POSE.length)return;g.pz=now;r.cast({ev:'fx',k:'pose',v});return}
    if(m.a==='star'&&g.stage==='walk'){const w=g.q[g.i];if(w===u)return'За себя голосовать нельзя, хитрюга';const v=Math.max(1,Math.min(5,Math.round(+m.v)||3)),nw=!g.star[w][u];g.star[w][u]=v;if(nw)r.cast({ev:'fx',k:'st',n:Object.keys(g.star[w]).length});r.sync();return}
    if(m.a==='fl'&&g.stage==='walk'){const w=g.q[g.i],now=Date.now();g.fc=g.fc||{};if(w===u||now-(g.fc[u]||0)<900)return;g.fc[u]=now;g.fl[w]=(g.fl[w]||0)+1;r.cast({ev:'fx',k:'fl',u})}},
  left(r,p){const g=r.g;delete g.pos[p.uid];if(g.stage==='dress'){const H=r.players.filter(q=>q.uid!==p.uid&&!q.bot&&q.on);if(H.length&&H.every(q=>g.rdy.includes(q.uid)))this.walk(r)}else if(g.stage==='walk'&&g.q[g.i]===p.uid)this.step(r)},
  view(r,id){const g=r.g,w=g.stage==='walk'?g.q[g.i]:null,e=r.phase==='end';return{n:g.n,of:g.of,opt:g.stage==='pick'?g.opt.map(t=>t[0]):null,pv:g.pv,th:g.t?g.t[0]:'',ti:g.t?g.t[1]:[],tc:g.t?g.t[2]:[],tw:g.tw,looks:e?{}:g.look,rdy:g.rdy,who:w,ps:w?g.ps[w]:g.ps[id],my:w?(g.star[w]||{})[id]:null,vc:w?Object.keys(g.star[w]||{}).length:0,fl:w?g.fl[w]:0,q:g.q&&g.stage==='walk'?[g.i+1,g.q.length]:null,seats:g.seats||[],top:g.stage==='res'||e?g.top:null,fin:e?g.fin:null,rk:g.rk,pos:g.pos,at:g.at[id],seat:g.seat,key2:g.n+':'+g.stage+':'+(w?g.i:'')}}
};
const O={THEME,TW,RANK,rank,POSE,ST,HX,SEAT,MAP,L,dress,fix,cnt};if(typeof module!=='undefined')module.exports=O;else root.TD_RUNWAY=O;
})(this);
