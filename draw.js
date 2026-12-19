// Холст для рисования: один и тот же для рисовалки в одиночку и общего холста с друзьями.
// Рисунок хранится списком штрихов, поэтому отмена и общий холст работают просто.
(function(){
const W=800,H=600,COL=['#1c1633','#ffffff','#8a8f9e','#dc1f57','#ff7a1a','#ffd02e','#7ed957','#12804a','#7ad7ff','#2f5fd8','#8c6bff','#ff8fb1','#f2c9a1','#8a5a3a'];
const TOOLS=[['l','Кисть','M4 20c4 0 5-2 5-4l10-11 2 2L11 18c-2 0-2 3-7 2z'],['e','Ластик','M8 20h12M5 15 14 5l6 6-8 9H9z'],['f','Заливка','M5 12 12 4l8 8-8 7zM21 15c2 3 1 5 0 5s-2-2 0-5z'],['n','Линия','M5 19 19 5'],['r','Квадрат','M4 6h16v12H4z'],['o','Круг','M12 5a8 7 0 1 0 .1 0z']];
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
class Board{
  // o: me, op(op) — отправить штрих, undo(s), clear(), ops — начальные штрихи, can — можно ли стирать всё
  constructor(el,o={}){this.o=o;this.me=o.me||'me';this.ops=(o.ops||[]).slice();this.redoL=[];this.tool='l';this.c=COL[0];this.w=6;this.n=0;const ic=d=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
    el.innerHTML=`<div class="bdc"><canvas width="${W}" height="${H}" aria-label="Холст"></canvas><canvas width="${W}" height="${H}" class="top" aria-hidden="true"></canvas></div><div class="bdt"><div class="sw">${TOOLS.map(([k,n,d])=>`<button type="button" data-t="${k}" aria-label="${n}" title="${n}">${ic(d)}</button>`).join('')}<button type="button" data-a="undo" aria-label="Отменить" title="Отменить">${ic('M8 5 3 10l5 5M3 10h11a6 6 0 0 1 0 12h-3')}</button><button type="button" data-a="redo" aria-label="Вернуть" title="Вернуть">${ic('m16 5 5 5-5 5M21 10H10a6 6 0 0 0 0 12h3')}</button></div><div class="sw">${COL.map(c=>`<button type="button" data-c="${c}" style="background:${c}" aria-label="Цвет ${c}"></button>`).join('')}<label class="pick" title="Свой цвет"><input type="color" value="#35b6ff" aria-label="Свой цвет"></label></div><label class="wd2">Толщина<input type="range" min="1" max="60" value="6"></label></div>`;
    [this.cv,this.top]=el.querySelectorAll('canvas');this.x=this.cv.getContext('2d',{willReadFrequently:true});this.tx=this.top.getContext('2d');this.el=el;const bt=el.querySelector('.bdt');
    bt.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.t)this.tool=d.t;if(d.c){this.c=d.c;if(this.tool==='e')this.tool='l'}if(d.a)this[d.a]();this.ui()});
    const ci=bt.querySelector('input[type=color]');ci.addEventListener('input',()=>{this.c=ci.value;if(this.tool==='e')this.tool='l';this.ui()});bt.querySelector('input[type=range]').addEventListener('input',e=>{this.w=+e.target.value});
    const T=this.top,xy=e=>{const b=T.getBoundingClientRect();return[Math.round((e.clientX-b.left)/b.width*W),Math.round((e.clientY-b.top)/b.height*H)]};let a=null,id=null;
    T.addEventListener('pointerdown',e=>{if(id!=null||e.button>0)return;e.preventDefault();try{T.setPointerCapture(e.pointerId)}catch(_){}id=e.pointerId;const p=xy(e);this.redoL=[];const s=this.s=Date.now().toString(36)+(this.n++);if(this.tool==='f'){this.emit({k:'f',s,c:this.c,w:1,p});id=null;return}a=p;if(this.tool==='l'||this.tool==='e'){this.buf=p.slice();this.seg(this.x,this.pen(),p);this.iv=setInterval(()=>this.flush(),70)}});
    T.addEventListener('pointermove',e=>{if(e.pointerId!==id||!a)return;if(this.tool==='l'||this.tool==='e'){for(const q of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){const p=xy(q),l=this.buf.slice(-2);if(Math.hypot(p[0]-l[0],p[1]-l[1])<2)continue;this.buf.push(...p);this.seg(this.x,this.pen(),[...l,...p]);if(this.buf.length>180)this.flush()}}else{this.tx.clearRect(0,0,W,H);this.draw(this.tx,{k:this.tool,c:this.c,w:this.w,p:[...a,...xy(e)]})}});
    const up=e=>{if(e.pointerId!==id)return;id=null;if(this.tool==='l'||this.tool==='e'){clearInterval(this.iv);this.flush(true)}else if(a){this.tx.clearRect(0,0,W,H);const p=[...a,...xy(e)];if(e.type==='pointerup')this.emit({k:this.tool,s:this.s,c:this.c,w:this.w,p})}a=null};T.addEventListener('pointerup',up);T.addEventListener('pointercancel',up);
    this.ui();this.replay()}
  pen(){return{c:this.tool==='e'?'#ffffff':this.c,w:this.w}}
  flush(end){const b=this.buf;if(!b)return;if(b.length>2||end&&!this.sent){const op={k:'l',s:this.s,...this.pen(),p:b};op.u=this.me;this.ops.push(op);this.sent=true;this.o.op&&this.o.op(op);this.buf=b.slice(-2)}if(end){this.buf=null;this.sent=false}}
  emit(op){op.u=this.me;this.ops.push(op);this.draw(this.x,op);this.o.op&&this.o.op(op)}
  add(op){this.ops.push(op);this.draw(this.x,op)}
  seg(x,{c,w},p){x.lineCap=x.lineJoin='round';x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(p[0],p[1]);if(p.length<4)x.lineTo(p[0]+.1,p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.stroke()}
  draw(x,{k,c,w,p}){if(k==='l'||k==='n')return this.seg(x,{c,w},p);if(k==='f')return this.fill(p[0],p[1],c);x.strokeStyle=c;x.lineWidth=w;x.lineJoin='round';x.beginPath();const[a,b,d,e]=p;if(k==='r')x.rect(Math.min(a,d),Math.min(b,e),Math.abs(d-a),Math.abs(e-b));else x.ellipse((a+d)/2,(b+e)/2,Math.abs(d-a)/2,Math.abs(e-b)/2,0,0,7);x.stroke()}
  fill(px,py,c){if(px<0||py<0||px>=W||py>=H)return;const im=this.x.getImageData(0,0,W,H),d=im.data,i0=(py*W+px)*4,t=[d[i0],d[i0+1],d[i0+2]],n=hex(c);if(t.every((v,i)=>Math.abs(v-n[i])<4))return;const ok=i=>Math.abs(d[i]-t[0])+Math.abs(d[i+1]-t[1])+Math.abs(d[i+2]-t[2])<110,seen=new Uint8Array(W*H),st=[py*W+px];
    while(st.length){let q=st.pop(),y=q/W|0,x=q%W;while(x>=0&&!seen[y*W+x]&&ok((y*W+x)*4))x--;x++;let U=false,D=false;for(;x<W&&!seen[y*W+x]&&ok((y*W+x)*4);x++){const j=y*W+x;seen[j]=1;if(y>0){const g=!seen[j-W]&&ok((j-W)*4);if(g&&!U)st.push(j-W);U=g}if(y<H-1){const g=!seen[j+W]&&ok((j+W)*4);if(g&&!D)st.push(j+W);D=g}}}
    // на пиксель шире, чтобы не оставалось светлой каёмки у линий
    for(let j=0;j<W*H;j++)if(seen[j]||(j%W&&seen[j-1])||(j%W<W-1&&seen[j+1])||seen[j-W]||seen[j+W]){const i=j*4;d[i]=n[0];d[i+1]=n[1];d[i+2]=n[2];d[i+3]=255}this.x.putImageData(im,0,0)}
  replay(){this.x.fillStyle='#ffffff';this.x.fillRect(0,0,W,H);for(const o of this.ops)this.draw(this.x,o)}
  cut(u,s){const g=this.ops.filter(o=>o.u===u&&o.s===s);if(!g.length)return g;this.ops=this.ops.filter(o=>!g.includes(o));this.replay();return g}
  undo(){const l=this.ops.filter(o=>o.u===this.me).at(-1);if(!l||this.buf)return;this.redoL.push(this.cut(this.me,l.s));this.o.undo&&this.o.undo(l.s)}
  redo(){const g=this.redoL.pop();if(g)for(const o of g){this.add(o);this.o.op&&this.o.op(o)}}
  wipe(){this.ops=[];this.redoL=[];this.replay()}
  ui(){this.el.querySelectorAll('[data-t]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t===this.tool));this.el.querySelectorAll('[data-c]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===this.c&&this.tool!=='e'))}
  jpg(){const c=document.createElement('canvas');c.width=480;c.height=360;c.getContext('2d').drawImage(this.cv,0,0,480,360);let q=.85,s;do{s=c.toDataURL('image/jpeg',q);q-=.15}while(s.length>60000&&q>.2);return s}
}
window.TD_BOARD=Board;
})();
