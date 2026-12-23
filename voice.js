// Голосовой чат: звук идёт напрямую между игроками (WebRTC), сервер только знакомит их друг с другом.
// Кому и когда можно говорить, решает engine.js (voiceRule).
(function(){
const ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun.cloudflare.com:3478']}]};
class Voice{
  // o: me(), send(to,d), onerr(text), vol()
  constructor(o){this.o=o;this.on=false;this.mic=true;this.P=new Map();this.lv={};this.seen=false}
  async start(){if(!navigator.mediaDevices||!window.RTCPeerConnection)throw new Error('Голос работает только по https-ссылке или на localhost');
    try{this.st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,...(this.o.mic&&this.o.mic()?{deviceId:{ideal:this.o.mic()}}:{})}})}catch(e){throw new Error(e.name==='NotAllowedError'?'Браузер не дал микрофон. Разреши его в настройках сайта':e.name==='NotFoundError'?'Микрофон не найден':'Микрофон не включился: возможно, он занят другой программой')}
    this.on=true;this.mic=true;this.seen=false;this.ac=new AudioContext();this.ac.resume();this.meter(this.o.me(),this.st);this.iv=setInterval(()=>this.tick(),120)}
  // колонки или наушники, которые выбрал игрок
  sink(el){const k=this.o.out?this.o.out():'';if(el.setSinkId)el.setSinkId(k||'').catch(()=>{})}
  setOut(){for(const p of this.P.values())if(p.el)this.sink(p.el)}
  // новый микрофон подменяем на ходу, без переподключения
  async setMic(){if(!this.on)return;const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,deviceId:{ideal:this.o.mic()}}}),t=st.getAudioTracks()[0];for(const p of this.P.values())for(const s of p.pc.getSenders())if(s.track&&s.track.kind==='audio')await s.replaceTrack(t);this.st.getTracks().forEach(x=>x.stop());this.st=st;this.meter(this.o.me(),st);this.gate()}
  stop(){if(!this.on)return;this.on=false;clearInterval(this.iv);for(const u of[...this.P.keys()])this.drop(u);this.st.getTracks().forEach(t=>t.stop());this.ac.close();this.lv={};this.an={}}
  meter(u,st){const a=this.ac.createAnalyser();a.fftSize=512;this.ac.createMediaStreamSource(st).connect(a);(this.an=this.an||{})[u]={a,b:new Uint8Array(512)}}
  tick(){for(const u in this.an){const{a,b}=this.an[u];a.getByteTimeDomainData(b);let s=0;for(const v of b)s+=(v-128)**2;const l=Math.sqrt(s/b.length)/128;this.lv[u]=Math.max(l,(this.lv[u]||0)*.7)}if(this.o.near)for(const[u,p]of this.P)if(p.el)p.el.volume=Math.max(0,Math.min(1,this.o.near(u)*this.o.vol()))}
  drop(u){const p=this.P.get(u);if(!p)return;this.P.delete(u);clearTimeout(p.t);p.pc.close();if(p.el){p.el.srcObject=null;p.el.remove()}if(this.an)delete this.an[u];delete this.lv[u]}
  peer(u,k){const pc=new RTCPeerConnection(ICE),p={pc,k,q:[]};this.P.set(u,p);this.st.getTracks().forEach(t=>pc.addTrack(t,this.st));
    pc.onicecandidate=e=>{if(e.candidate)this.o.send(u,{k,c:e.candidate.toJSON()})};
    pc.ontrack=e=>{const el=p.el=document.createElement('audio');el.autoplay=true;el.srcObject=e.streams[0];el.style.display='none';document.body.append(el);this.sink(el);el.play().catch(()=>{});this.meter(u,e.streams[0]);this.gate()};
    pc.onconnectionstatechange=()=>{if(this.P.get(u)!==p)return;if(pc.connectionState==='connected')this.tries=0;if(pc.connectionState==='failed'){this.drop(u);this.tries=(this.tries||0)+1;if(this.tries<4){if(this.o.me()<u)setTimeout(()=>this.on&&this.room&&this.room.voice[u]&&!this.P.has(u)&&this.call(u),1200)}else this.o.onerr('Голос с одним из игроков не соединился: его сеть не пускает')}};return p}
  async call(u){const p=this.peer(u,Math.random().toString(36).slice(2,10));try{await p.pc.setLocalDescription(await p.pc.createOffer());this.o.send(u,{k:p.k,s:p.pc.localDescription.toJSON()})}catch(e){this.drop(u)}}
  async signal(u,d){if(!this.on||!d)return;let p=this.P.get(u);try{
    if(d.s&&d.s.type==='offer'){if(p)this.drop(u);p=this.peer(u,d.k);if(this.early&&this.early.k===d.k)p.q=this.early.q;await p.pc.setRemoteDescription(d.s);await p.pc.setLocalDescription(await p.pc.createAnswer());this.o.send(u,{k:d.k,s:p.pc.localDescription.toJSON()})}
    else if(!p||p.k!==d.k)return;
    else if(d.s)await p.pc.setRemoteDescription(d.s);
    else if(d.c){if(p.pc.remoteDescription)await p.pc.addIceCandidate(d.c);else p.q.push(d.c);return}
    for(const c of p.q.splice(0))await p.pc.addIceCandidate(c)}catch(e){console.warn('голос',e)}}
  // вызывается при каждом обновлении комнаты
  update(room,mutes){this.room=room;this.mutes=mutes;if(!this.on)return;const me=this.o.me(),V=room&&room.voice||{};if(V[me])this.seen=true;else if(this.seen||!room){this.stop();return}
    for(const u of[...this.P.keys()])if(!V[u])this.drop(u);if(V[me])for(const u in V)if(u!==me&&!this.P.has(u)&&me<u)this.call(u);this.gate()}
  gate(){if(!this.on||!this.room)return;const V=this.room.voice||{},m=V[this.o.me()]||{};this.st.getAudioTracks().forEach(t=>t.enabled=this.mic&&!m.w);for(const[u,p]of this.P)if(p.el){const v=V[u]||{};p.el.muted=!!(this.mutes.has(u)||v.w||v.g&&!m.g);if(!this.o.near)p.el.volume=this.o.vol()}}
}
window.TD_VOICE=Voice;
})();
