// Тусодром: ставится как приложение и открывается без интернета.
// Сначала сеть (чтобы обновления приходили сразу), если сети нет, берём из памяти.
const V='td-v26',FILES=["adm.js", "adv.js", "advui.js", "app.js", "blind.js", "blindui.js", "blog.js", "club.js", "config.js", "data.js", "draw.js", "engine.js", "fight.js", "fightui.js", "fun.js", "funui.js", "hero.js", "heroui.js", "icon-192.png", "icon-512.png", "index.html", "items.js", "manifest.webmanifest", "market.js", "mini.js", "party.js", "partyui.js", "phys.js", "quest.js", "questui.js", "resale.js", "show.js", "showui.js", "solo.js", "td.js", "tdview.js", "studio.js", "three.min.js", "voice.js", "words.js", "world.js"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin||u.pathname==='/link'||u.pathname==='/ping')return;
e.respondWith(fetch(r).then(x=>{if(x.ok){const y=x.clone();caches.open(V).then(c=>c.put(r,y))}return x}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==='navigate'?caches.match('index.html'):Response.error()))))});
