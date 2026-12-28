import SIZE from './sizes.js';
// Scroll-driven film. Each "fly" section scrubs one clip; each "stop" section holds one sharp still.
// Place names are drawn between the sky and the landscape, using a mask of everything in front of the sky.
const lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)), ease=t=>t*t*(3-2*t);
const load=src=>new Promise((ok,no)=>{const i=new Image();i.decoding='async';i.onload=()=>ok(i);i.onerror=no;i.src=src});

export class Film{
  constructor(canvas,{keys,focus,onKey,still}){
    this.count=k=>[0,1,2,3,4,5].map(i=>SIZE[k+i]);
    Object.assign(this,{canvas,keys,focus,onKey,still,clips:this.count('w')});
    this.ctx=canvas.getContext('2d',{alpha:false});
    this.stills={};this.front={};this.frames=this.clips.map(()=>({blob:[],bmp:new Map,busy:new Set}));
    this.sy=scrollY;this.rise=0;this.last=0;this.key=-1;this.inflight=0;
    this.pick();this.resize();
    addEventListener('resize',()=>{const s=this.set;this.pick();if(s!==this.set)this.reset();this.resize();this.measure()});
    new ResizeObserver(()=>this.measure()).observe(document.body);
    this.measure();
  }
  pick(){this.set=innerWidth/innerHeight<.8?'m':'w';this.clips=this.count(this.set)}
  reset(){this.stills={};this.front={};for(const f of this.frames){f.bmp.forEach(b=>b.close());f.bmp.clear();f.blob=[];f.busy.clear()}this.key=-1;this.start()}
  resize(){
    const r=this.canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,this.set==='m'?2:1.75);
    let w=r.width*d,h=r.height*d;const k=Math.min(1,2400/Math.max(w,h));w=Math.round(w*k);h=Math.round(h*k);
    if(w===this.W&&h===this.H)return;this.canvas.width=this.W=w;this.canvas.height=this.H=h;this.dirty=true;
  }
  // Read the page: where every hold and every clip begins and ends
  measure(){
    const y=e=>e.getBoundingClientRect().top+scrollY,vh=innerHeight,seg=[];
    const stops=[...document.querySelectorAll('[data-key]')],flys=[...document.querySelectorAll('[data-clip]')];
    let a=0;
    flys.forEach((f,i)=>{const t=y(f),s=t-vh*.85,e=t+f.offsetHeight-vh*.35;seg.push({hold:i,a,b:s},{clip:+f.dataset.clip,a:s,b:e});a=e});
    this.solids=[...document.querySelectorAll('[data-solid]')].map(e=>[y(e),y(e)+e.offsetHeight]);
    const mid=this.solids.length?(this.solids[0][0]+this.solids.at(-1)[1])/2:1e9;
    seg.push({hold:flys.length,a,b:mid},{hold:flys.length+1,a:mid,b:1e9});
    this.seg=seg;this.tops={};stops.forEach(s=>this.tops[s.dataset.key]=y(s));
    this.steps=[...document.querySelectorAll('[data-step]')].map(e=>[y(e),e.offsetHeight]);
    this.dirty=true;
  }
  async start(onProgress=()=>{}){
    const set=this.set,s=this.now(scrollY),k=s.hold??s.clip,c0=Math.min(k,this.clips.length-1);let a=0,b=0;const tell=()=>onProgress(this.still?a:a*.25+b*.75);
    const fonts=document.fonts.load('800 100px Anek').then(()=>this.dirty=true).catch(()=>{});
    this.at=c0;this.queue=this.still?[]:this.clips.flatMap((_,c)=>[[c,'a'],[c,'b']]);this.first=v=>{b=Math.max(b,v);tell()};
    const film=this.still?null:new Promise(r=>{this.ready=r;setTimeout(r,8000)});this.pump(set);
    await this.getStill(k).catch(()=>{});a=1;tell();this.dirty=true;await fonts;await film;b=1;tell();onProgress(1);
  }
  // Fetch only the clips around the viewer: rough frames first, then the ones in between
  pump(set){
    while(this.inflight<3&&this.queue.length&&set===this.set){
      const c=this.at??0,rank=([q,p])=>(q===c?0:q===c+1?2:q===c-1?3:99)+(p==='b'?1.5:0);
      let i=0;this.queue.forEach((q,j)=>{if(rank(q)<rank(this.queue[i]))i=j});if(rank(this.queue[i])>=99)return;
      const [cl,p]=this.queue.splice(i,1)[0],id=`${set}${cl}${p}`,lead=p==='a'&&cl===c&&this.ready;this.inflight++;
      this.pack(`film/${id}.json`,SIZE[id],lead?this.first:null).then(d=>{if(set!==this.set)return;const f=this.frames[cl];for(const n in d)f.blob[n]=d[n];this.dirty=true}).catch(()=>{}).finally(()=>{this.inflight--;if(lead){this.ready();this.ready=null}this.pump(set)});
    }
  }
  async pack(url,size,tell){
    const r=await fetch(url);if(!r.ok)throw 0;if(!tell||!r.body)return r.json();
    const rd=r.body.getReader(),out=[];let got=0;for(;;){const{done,value}=await rd.read();if(done)break;out.push(value);got+=value.length;tell(Math.min(1,got/size))}
    return JSON.parse(await new Blob(out).text());
  }
  getStill(k){
    if(k<0||k>=this.keys.length)return Promise.resolve();
    const set=this.set,id=set+k;
    return this.stills[k]??=load(`img/${set}-${k}.webp`).then(async im=>{
      const o={im};this.dirty=true;
      if(this.keys[k].word){try{
        const m=await load(`img/mask-${set}-${k}.webp`),c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d');
        x.imageSmoothingQuality='high';x.drawImage(m,0,0,c.width,c.height);x.globalCompositeOperation='source-in';x.drawImage(im,0,0);o.front=c}catch{}}
      this.dirty=true;return o}).then(o=>(this.front[id]=o));
  }
  bitmap(c,i){
    const f=this.frames[c],n=this.clips[c];let hit=null;
    for(let d=0;d<n;d++){for(const j of d?[i-d,i+d]:[i]){if(j>=0&&j<n&&f.bmp.has(j)){hit=f.bmp.get(j);break}}if(hit)break}
    for(let d=0;d<=5;d++)for(const j of d?[i+d,i-d]:[i])if(j>=0&&j<n&&f.blob[j]&&!f.bmp.has(j)&&!f.busy.has(j)&&f.busy.size<6){
      f.busy.add(j);createImageBitmap(new Blob([Uint8Array.from(atob(f.blob[j]),c=>c.charCodeAt(0))],{type:'image/webp'})).then(b=>{f.busy.delete(j);f.bmp.set(j,b);this.dirty=true;
        if(f.bmp.size>26){let far=-1,fd=0;for(const k of f.bmp.keys()){const q=Math.abs(k-(this.want??0));if(q>fd){fd=q;far=k}}if(far>=0){f.bmp.get(far).close();f.bmp.delete(far)}}}).catch(()=>f.busy.delete(j))}
    return hit;
  }
  now(y){return this.seg.find(s=>y<s.b)||this.seg.at(-1)}
  box(iw,ih,fx,fy,z){const s=Math.max(this.W/iw,this.H/ih)*z,w=iw*s,h=ih*s;return[clamp(this.W/2-fx*w,this.W-w,0),clamp(this.H/2-fy*h,this.H-h,0),w,h]}
  put(im,fx,fy,z,a=1){const iw=im.naturalWidth||im.width,ih=im.naturalHeight||im.height,b=this.box(iw,ih,fx,fy,z);this.ctx.globalAlpha=a;this.ctx.drawImage(im,...b);this.ctx.globalAlpha=1;return b}
  word(k,b,rise,lift){
    const w=this.keys[k].word,c=this.set==='m'?w.m:w.w,x=this.ctx,[bx,by,bw,bh]=b,pad=this.W*.045;
    const x0=Math.max(bx+c.x[0]*bw,pad),x1=Math.min(bx+c.x[1]*bw,this.W-pad),st=c.narrow?'condensed ':'';
    x.font=`800 ${st}200px Anek, sans-serif`;const m=x.measureText(w.t),size=Math.min(200*(x1-x0)/m.width,bh*(c.max||.42));
    x.font=`800 ${st}${size}px Anek, sans-serif`;const y=by+c.y*bh+(1-ease(rise))*size*.75-lift*this.H*.22;
    const g=x.createLinearGradient(0,y-size*.7,0,y+size*.1);g.addColorStop(0,w.c[0]);g.addColorStop(1,w.c[1]);
    x.fillStyle=g;x.globalAlpha=clamp(rise*1.4)*clamp(1.15-lift*1.3);x.textAlign='center';x.textBaseline='alphabetic';x.fillText(w.t,(x0+x1)/2,y);x.globalAlpha=1;
  }
  frame(t){
    const dt=Math.max(0,Math.min(.05,(t-this.last)/1000||.016));this.last=t;
    const d=scrollY-this.sy;if(Math.abs(d)>innerHeight*4)this.sy=scrollY;else if(Math.abs(d)>.3){this.sy+=d*(1-Math.exp(-dt*(this.still?60:9)));this.dirty=true}
    const y=this.sy,s=this.now(y),vh=innerHeight,p=clamp((y-s.a)/(s.b-s.a));
    const k=s.hold??(p<.5?s.clip:s.clip+1);if(k!==this.key){this.key=k;this.onKey?.(k);[k,k+1,k+2].forEach(i=>this.getStill(i))}
    const at=Math.min(this.clips.length-1,s.clip??s.hold);if(at!==this.at){this.at=at;this.queue&&this.pump(this.set)}
    const r=s.hold!=null&&s.b>s.a?1:0;if(Math.abs(r-this.rise)>.002){this.rise=r?Math.min(1,this.rise+dt/1.15):0;this.dirty=true}
    this.progress=y;
    if(!this.dirty||this.solids.some(([a,b])=>y>=a&&y+vh<=b))return;this.dirty=false;
    const F=this.keys,front=k=>this.front[this.set+k];
    if(s.hold!=null){
      const o=front(s.hold);if(!o){this.getStill(s.hold);return}
      let fx=F[s.hold].x,fy=.5,z=1;
      if(s.hold===this.focus.key&&this.steps.length){
        const f=this.focus[this.set],n=Math.max(0,this.steps.findLastIndex(([t])=>y>=t)),i=clamp(n+(y-this.steps[n][0])/this.steps[n][1],0,f.length-1),a=f[Math.floor(i)],b=f[Math.min(f.length-1,Math.floor(i)+1)],q=ease(clamp((i%1-.3)/.55));
        fx=lerp(a[0],b[0],q);fy=lerp(a[1],b[1],q);z=lerp(a[2],b[2],q);
      }else if(s.hold===F.length-1&&this.set==='w'){z=1.12;fx=.44;fy=.4}
      const b=this.put(o.im,fx,fy,z);
      if(F[s.hold].word){const top=this.tops[s.hold]??0,lift=clamp((y-top)/(vh*.9));this.word(s.hold,b,this.rise,lift);if(o.front)this.ctx.drawImage(o.front,...b)}
      return;
    }
    const c=s.clip,A=front(c),B=front(c+1),e=p,fx=lerp(F[c].x,F[c+1].x,ease(e));if(!A)this.getStill(c);if(!B)this.getStill(c+1);
    if(this.still){if(A)this.put(A.im,F[c].x,.5,1);if(B)this.put(B.im,F[c+1].x,.5,1,ease(clamp((p-.3)/.4)));return}
    const n=this.clips[c],q=e*(n-1),i=Math.floor(q);this.want=i;const m=this.bitmap(c,i),m2=i+1<n?this.frames[c].bmp.get(i+1):null;
    if(!m){if(A)this.put(A.im,F[c].x,.5,1);if(B)this.put(B.im,F[c+1].x,.5,1,A?ease(clamp((p-.3)/.4)):1);return}
    this.put(m,fx,.5,1);if(m2&&m2!==m&&this.frames[c].bmp.has(i))this.put(m2,fx,.5,1,q-i);
    if(p<.05&&A)this.put(A.im,F[c].x,.5,1,1-p/.05);if(p>.95&&B)this.put(B.im,F[c+1].x,.5,1,(p-.95)/.05);
  }
}
