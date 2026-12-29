import SIZE from './sizes.js';
// Scroll-driven film. Each "fly" section scrubs one clip; each "stop" section holds one sharp still.
// Place names are drawn between the sky and the landscape, using a mask of everything in front of the sky.
const lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), ease=t=>t*t*(3-2*t);
// Pictures are fetched and decoded off the main thread, so scrolling never waits for them
const picture=u=>fetch(u).then(r=>r.ok?r.blob():Promise.reject(u)).then(b=>createImageBitmap(b));
const CLIPS=[0,1,2,3,4];

export class Film{
  constructor(canvas,{keys,onKey,onMeasure,still,follow=11}){
    Object.assign(this,{canvas,keys,onKey,onMeasure,still,follow});
    this.ctx=canvas.getContext('2d',{alpha:false});this.stage=canvas.parentElement;
    this.sy=scrollY;this.rise=0;this.last=0;this.key=-1;this.inflight=0;this.dir=1;
    this.clear();this.pick();this.resize();this.measure();
    let w=innerWidth;
    // A phone's address bar changes the height all the time while scrolling: only a new width counts as a resize
    addEventListener('resize',()=>{if(innerWidth===w&&matchMedia('(pointer:coarse)').matches)return;w=innerWidth;const s=this.set;this.pick();if(s!==this.set){this.clear();this.start()}this.resize();this.measure()});
    let h=0;new ResizeObserver(()=>{const n=document.body.scrollHeight;if(n!==h){h=n;this.measure()}}).observe(document.body);
  }
  clear(){for(const f of this.frames||[]){f.bmp.forEach(b=>b.close());f.bmp.clear()}this.frames=CLIPS.map(()=>({blob:[],bmp:new Map,busy:new Set}));this.stills={};this.ready={};this.key=-1}
  pick(){this.set=innerWidth/innerHeight<.8?'m':'w';this.count=CLIPS.map(i=>SIZE[this.set+i])}
  resize(){
    const r=this.canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,this.set==='m'?2:1.75);
    let w=r.width*d,h=r.height*d;const k=Math.min(1,2400/Math.max(w,h));w=Math.round(w*k);h=Math.round(h*k);
    if(w!==this.W||h!==this.H){this.canvas.width=this.W=w;this.canvas.height=this.H=h;this.dirty=true}
  }
  // Read the page once: where every hold and every clip begins and ends
  measure(){
    const y=e=>e.getBoundingClientRect().top+scrollY,vh=this.vh=this.stage.offsetHeight,seg=[];let a=0;
    const flys=[...document.querySelectorAll('[data-clip]')];
    flys.forEach((f,i)=>{const t=y(f),s=t-vh*.8,e=t+f.offsetHeight-vh*.3;seg.push({hold:i,a,b:s},{clip:i,a:s,b:e});a=e});
    this.solids=[...document.querySelectorAll('[data-solid]')].map(e=>[y(e),y(e)+e.offsetHeight]);
    const mid=this.solids.length?(this.solids[0][0]+this.solids.at(-1)[1])/2:1e9;
    seg.push({hold:flys.length,a,b:mid},{hold:flys.length+1,a:mid,b:1e9});this.seg=seg;
    this.tops={};document.querySelectorAll('[data-key]').forEach(s=>this.tops[s.dataset.key]=y(s));
    this.dirty=true;this.onMeasure?.(y,vh);
  }
  now(y){return this.seg.find(s=>y<s.b)||this.seg.at(-1)}

  /* ---------- loading ---------- */
  async start(onProgress=()=>{}){
    const set=this.set,s=this.now(scrollY),k=s.hold??s.clip,lead=Math.min(k,CLIPS.length-1);let a=0,b=0;const tell=()=>onProgress(this.still?a:a*.3+b*.7);
    const font=document.fonts.load('800 100px Anek').then(()=>this.dirty=true).catch(()=>{});
    this.at=lead;this.queue=this.still?[]:CLIPS.flatMap(c=>[[c,'a'],[c,'b']]);this.first=v=>{b=Math.max(b,v);tell()};
    const film=this.still?null:new Promise(r=>{this.leadDone=r;setTimeout(r,6000)});this.pump();
    await this.scene(k)?.catch(()=>{});a=1;tell();await font;await film;b=1;tell();onProgress(1);
  }
  // Only the clips around the viewer are fetched: a rough set of frames first, then the ones in between.
  // The next clip waits until the visitor has started to scroll.
  pump(){
    const set=this.set;
    while(this.inflight<2&&this.queue.length){
      const c=this.at,rank=([q,p])=>(q===c?0:q===c+1&&this.moved?1:q===c-1&&this.moved?4:99)+(p==='b'?1.5:0);
      let i=0;this.queue.forEach((q,j)=>{if(rank(q)<rank(this.queue[i]))i=j});if(rank(this.queue[i])>=99)return;
      const [cl,p]=this.queue.splice(i,1)[0],id=set+cl+p,lead=p==='a'&&cl===c&&this.leadDone;this.inflight++;
      this.pack(`film/${id}.bin`,SIZE[id],lead?this.first:null).then(async blob=>{
        const n=new DataView(await blob.slice(0,4).arrayBuffer()).getUint32(0,true),h=new DataView(await blob.slice(4,4+n*8).arrayBuffer());let o=4+n*8;if(set!==this.set)return;
        for(let j=0;j<n;j++){const len=h.getUint32(j*8+4,true);this.frames[cl].blob[h.getUint32(j*8,true)]=blob.slice(o,o+len,'image/avif');o+=len}
        this.decode();
      }).catch(()=>{}).finally(()=>{this.inflight--;if(lead){this.leadDone();this.leadDone=null}if(set===this.set)this.pump()});
    }
  }
  async pack(url,size,tell){
    const r=await fetch(url);if(!r.ok)throw 0;if(!tell||!r.body)return r.blob();
    const rd=r.body.getReader(),out=[];let got=0;for(;;){const{done,value}=await rd.read();if(done)return new Blob(out);out.push(value);got+=value.length;tell(Math.min(1,got/size))}
  }
  scene(k){
    if(k<0||k>=this.keys.length)return;
    const set=this.set,small=set==='w'&&this.W<=1600?'-s':'';
    return this.stills[k]??=Promise.all([picture(`img/${set}-${k}${small}.webp`),this.keys[k].word?picture(`img/mask-${set}-${k}.webp`).catch(()=>null):null]).then(([im,mask])=>{
      const o={im};
      if(mask){const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(mask,0,0,c.width,c.height);x.globalCompositeOperation='source-in';x.drawImage(im,0,0);mask.close();o.front=c}
      if(set===this.set){this.ready[k]=o;this.dirty=true}
    });
  }

  /* ---------- frames ---------- */
  // Keep every 4th frame of the clips nearby, plus all frames just ahead of the viewer
  decode(){
    if(this.still)return;const c=this.at,q=this.want??0,jobs=[];
    for(const cl of[c,c+1,c-1]){
      const f=this.frames[cl];if(!f)continue;const n=this.count[cl];
      for(let i=0;i<n;i++){
        if(!f.blob[i]||f.bmp.has(i)||f.busy.has(i))continue;
        const d=(i-q)*this.dir,near=cl===c&&d>-4&&d<9,rough=i%4===0||i===n-1;
        if(near)jobs.push([Math.abs(d)+(d<0?3:0),cl,i]);else if(rough)jobs.push([(cl===c?20:cl===c+this.dir?40:70)+Math.abs(i-(cl===c?q:cl>c?0:n)),cl,i]);
      }
    }
    jobs.sort((a,b)=>a[0]-b[0]);this.open??=0;
    for(const[,cl,i]of jobs){
      if(this.open>=4)break;const f=this.frames[cl];f.busy.add(i);this.open++;
      createImageBitmap(f.blob[i]).then(b=>{if(this.frames[cl]!==f)return b.close();f.bmp.set(i,b);this.dirty=true},()=>{f.blob[i]=null;if(!f.bmp.size&&!this.seen)this.still=true}).finally(()=>{f.busy.delete(i);this.open--;this.seen||=f.bmp.size>0;this.trim();this.decode()});
    }
  }
  trim(){
    const q=this.want??0;
    this.frames.forEach((f,cl)=>{const far=Math.abs(cl-this.at)>1;for(const[i,b]of f.bmp){const rough=i%4===0||i===this.count[cl]-1;if(far||(!rough&&(cl!==this.at||Math.abs(i-q)>12))){b.close();f.bmp.delete(i)}}});
  }
  // The two closest frames on either side of the exact position, so motion is always blended, never stepped
  pair(c,q){
    const m=this.frames[c].bmp,n=this.count[c];let a=-1,b=-1;
    for(let i=Math.floor(q);i>=0;i--)if(m.has(i)){a=i;break}
    for(let i=Math.ceil(q);i<n;i++)if(m.has(i)){b=i;break}
    return a<0&&b<0?null:a<0?[m.get(b),null,0]:b<0||a===b?[m.get(a),null,0]:[m.get(a),m.get(b),(q-a)/(b-a)];
  }

  /* ---------- drawing ---------- */
  box(iw,ih,fx,z){const s=Math.max(this.W/iw,this.H/ih)*z,w=iw*s,h=ih*s;return[clamp(this.W/2-fx*w,this.W-w,0),(this.H-h)/2,w,h]}
  put(im,fx,z=1,a=1){const b=this.box(im.width,im.height,fx,z),x=this.ctx;x.globalAlpha=a;x.drawImage(im,...b);x.globalAlpha=1;return b}
  word(k,b,rise,lift){
    const w=this.keys[k].word,c=this.set==='m'?w.m:w.w,x=this.ctx,[bx,by,bw,bh]=b,pad=this.W*.045;
    const x0=Math.max(bx+c.x[0]*bw,pad),x1=Math.min(bx+c.x[1]*bw,this.W-pad),st=c.narrow?'condensed ':'',id=this.set+k;
    this.widths??={};if(!this.widths[id]){x.font=`800 ${st}200px Anek, sans-serif`;const m=x.measureText(w.t).width;if(!document.fonts.check('800 100px Anek'))return;this.widths[id]=m}
    const size=Math.min(200*(x1-x0)/this.widths[id],bh*(c.max||.42));x.font=`800 ${st}${size}px Anek, sans-serif`;
    const y=by+c.y*bh+(1-ease(rise))*size*.75-lift*this.H*.22,g=x.createLinearGradient(0,y-size*.7,0,y+size*.1);g.addColorStop(0,w.c[0]);g.addColorStop(1,w.c[1]);
    x.fillStyle=g;x.globalAlpha=clamp(rise*1.4)*clamp(1.15-lift*1.3);x.textAlign='center';x.fillText(w.t,(x0+x1)/2,y);x.globalAlpha=1;
  }
  frame(t){
    const dt=clamp((t-this.last)/1000||.016,.001,.05),vh=this.vh;this.last=t;
    const target=scrollY,d=target-this.sy;
    if(Math.abs(d)>vh*5||this.still)this.sy=target;else if(Math.abs(d)>.2)this.sy+=d*(1-Math.exp(-dt*this.follow));else this.sy=target;
    if(d){this.dirty=true;this.dir=d>0?1:-1;if(!this.moved&&target>30){this.moved=true;this.queue&&this.pump()}}
    const y=this.sy,s=this.now(y),p=clamp((y-s.a)/(s.b-s.a)),k=s.hold??(p<.5?s.clip:s.clip+1);
    if(k!==this.key){this.key=k;this.onKey?.(k);if(this.moved)[k,k+1,k+2].forEach(i=>this.scene(i)?.catch(()=>{}))}
    const at=Math.min(CLIPS.length-1,s.clip??s.hold);if(at!==this.at){this.at=at;this.want=s.hold!=null?0:p*(this.count[at]-1);this.queue&&this.pump();this.decode()}
    const on=s.hold!=null?1:0;if(this.rise!==on){this.rise=on?Math.min(1,this.rise+dt/1.1):0;this.dirty=true}
    if(!this.dirty)return;this.dirty=false;
    if(this.solids.some(([a,b])=>y>=a&&y+vh<=b))return;
    const F=this.keys,R=this.ready;
    if(s.hold!=null){
      const o=R[s.hold];if(!o){this.scene(s.hold)?.catch(()=>{});return}
      const z=s.hold===F.length-1?1.04:this.still?1:1+.05*Math.sin(Math.PI*p),b=this.put(o.im,F[s.hold].x,z);
      if(F[s.hold].word){this.word(s.hold,b,this.rise,clamp((y-(this.tops[s.hold]??0))/(vh*.9)));if(o.front)this.ctx.drawImage(o.front,...b)}
      return;
    }
    const c=s.clip,A=R[c],B=R[c+1],fx=lerp(F[c].x,F[c+1].x,ease(p));if(!A)this.scene(c)?.catch(()=>{});if(!B)this.scene(c+1)?.catch(()=>{});
    const q=p*(this.count[c]-1),f=this.still?null:this.pair(c,q);if(Math.abs(q-(this.want??-9))>.6){this.want=q;this.decode()}
    if(!f){if(A)this.put(A.im,F[c].x);if(B)this.put(B.im,F[c+1].x,1,A?ease(clamp((p-.25)/.5)):1);return}
    this.put(f[0],fx);if(f[1])this.put(f[1],fx,1,f[2]);
    if(p<.05&&A)this.put(A.im,F[c].x,1,1-p/.05);if(p>.95&&B)this.put(B.im,F[c+1].x,1,(p-.95)/.05);
  }
}
