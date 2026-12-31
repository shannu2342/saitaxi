import SIZE from './sizes.js';
// The film behind the page. Every stop is a sharp still with its place name standing behind the scenery;
// every flight between two stops is a real video, played by the device's own video chip.
// Scrolling into a flight starts it, scrolling on speeds it up. Nothing is drawn by script while the page moves.
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const make=(tag,cls,props={})=>Object.assign(document.createElement(tag),{className:cls},props);

export class Film{
  constructor(root,{keys,onKey,onMeasure,still}){
    Object.assign(this,{root,keys,onKey,onMeasure,still});this.clips=keys.length-2;this.key=-1;this.shown=-1;this.playing=-1;this.files={};
    this.scenes=keys.map(()=>null);this.videos=[0,1].map(()=>{const v=make('video','vid',{muted:true,playsInline:true,preload:'auto'});v.setAttribute('muted','');v.setAttribute('playsinline','');v.disableRemotePlayback=true;root.append(v);return v});
    this.pick();this.measure();
    let w=innerWidth;
    // a phone's address bar changes the height all the time: only a new width counts as a resize
    addEventListener('resize',()=>{if(innerWidth===w&&matchMedia('(pointer:coarse)').matches)return;w=innerWidth;const s=this.set;this.pick();if(s!==this.set)this.reset();this.measure();this.scenes.forEach((s,k)=>s&&this.place(k))});
    let h=0;new ResizeObserver(()=>{const n=document.body.scrollHeight;if(n!==h){h=n;this.measure()}}).observe(document.body);
  }
  pick(){this.set=innerWidth/innerHeight<.8?'m':'w'}
  reset(){this.scenes.forEach(s=>s?.el.remove());this.scenes=this.keys.map(()=>null);this.files={};this.stop();this.shown=this.key=-1;this.update(scrollY)}
  // Read the page once: where each stop and each flight begins
  measure(){
    const y=e=>e.getBoundingClientRect().top+scrollY,vh=this.vh=this.root.offsetHeight,z=[];
    document.querySelectorAll('[data-clip]').forEach((f,i)=>{const t=y(f);z.push({at:i?z.at(-1).end:0,end:t-vh*.72,hold:i},{at:t-vh*.72,end:t+f.offsetHeight-vh*.55,clip:i})});
    const solid=[...document.querySelectorAll('[data-solid]')],mid=solid.length?(y(solid[0])+y(solid.at(-1))+solid.at(-1).offsetHeight)/2:1e9;
    z.push({at:z.at(-1).end,end:mid,hold:this.clips},{at:mid,end:1e9,hold:this.clips+1});this.zones=z;this.onMeasure?.(y,vh);
  }

  /* ---------- loading ---------- */
  async start(tell=()=>{}){
    const k=this.zoneAt(scrollY),first=k.hold??k.clip;let a=0,b=this.still?1:0;const say=()=>tell(a*.45+b*.55);
    const font=document.fonts.load('100px "Castoro Titling"').catch(()=>{});
    const film=this.still||first>=this.clips?null:this.file(first,v=>{b=v;say()}).catch(()=>{});
    await this.scene(first).loaded;a=.8;say();await font;this.place(first);a=1;say();this.update(scrollY);
    await Promise.race([film,wait(2600)]);tell(1);
  }
  scene(k){
    if(this.scenes[k])return this.scenes[k];
    const {word}=this.keys[k],s=this.set,sharp=s==='w'&&innerWidth*Math.min(devicePixelRatio||1,2)>1700?'':'-s',el=make('div','scene'),img=make('img','',{alt:'',decoding:'async',src:`img/${s}-${k}${s==='w'?sharp:''}.webp`});
    el.append(img);const o={el,loaded:img.decode().catch(()=>{})};
    if(word){o.name=make('b','',{textContent:(s==='m'&&word.m.t)||word.t});if(/\n/.test(o.name.textContent))o.name.style.setProperty('--b',87.8);o.name.style.backgroundImage=`linear-gradient(${word.c[0]} 20%,${word.c[1]} 80%)`;const f=make('img','',{alt:'',decoding:'async',src:`img/f-${s}-${k}.webp`});el.append(o.name,f);o.loaded=Promise.all([o.loaded,f.decode().catch(()=>{})])}
    this.root.prepend(el);this.scenes[k]=o;if(word)this.place(k);return o;
  }
  // Stand the place name between sky and scenery, in the same spot of the picture on every screen
  place(k){
    const o=this.scenes[k],{word}=this.keys[k];if(!word||!o)return;const c=this.set==='m'?word.m:word.w,W=this.root.offsetWidth,H=this.vh,r=this.set==='m'?9/16:16/9;
    const w=Math.max(W,H*r),h=w/r,bx=(W-w)/2,by=(H-h)/2,pad=W*.045,x0=Math.max(bx+c.x[0]*w,pad),x1=Math.min(bx+c.x[1]*w,W-pad),n=o.name.style;
    n.fontSize='100px';const size=Math.min(100*(x1-x0)/(o.name.offsetWidth||1),h*(c.max||.42));
    n.fontSize=size+'px';n.left=(x0+x1)/2+'px';n.top=by+c.y*h+'px';
  }
  // The whole clip is fetched first, so a flight never pauses to load
  file(i,tell){
    const id=this.set+i;
    return this.files[id]??=fetch(`film/${id}.mp4`).then(async r=>{
      if(!r.ok)throw 0;if(!tell||!r.body)return r.blob();
      const rd=r.body.getReader(),out=[];let got=0;for(;;){const{done,value}=await rd.read();if(done)return new Blob(out,{type:'video/mp4'});out.push(value);got+=value.length;tell(Math.min(1,got/SIZE[id]))}
    }).then(b=>URL.createObjectURL(b)).catch(e=>{delete this.files[id];throw e});
  }
  ready(i){
    if(this.still||i>=this.clips||i<0)return;const v=this.videos[i%2];if(v.clip===this.set+i)return;
    if(this.playing>=0&&this.playing%2===i%2)return;const id=v.clip=this.set+i;
    this.file(i).then(u=>{if(v.clip===id){v.src=u;v.load()}}).catch(()=>{if(v.clip===id)v.clip=null});
  }

  /* ---------- following the page ---------- */
  zoneAt(y){return this.zones.find(z=>y<z.end)||this.zones.at(-1)}
  update(y){
    const z=this.zoneAt(y),down=y>=(this.y??y);this.y=y;
    if(z.hold!=null){
      if(this.playing===z.hold-1&&this.playing>=0)return this.hurry();
      return this.show(z.hold);
    }
    const i=z.clip;if(this.playing===i)return;
    if(this.shown===i&&down)return this.play(i);
    if(this.shown===i+1&&(down||y>(z.at+z.end)/2))return;
    this.show(y>(z.at+z.end)/2?i+1:i);
  }
  mark(k){if(k!==this.key){this.key=k;this.onKey?.(k)}}
  show(k,now){
    if(this.shown===k&&this.playing<0)return;this.stop();this.shown=k;this.mark(k);const s=this.scene(k);
    s.loaded.then(()=>{if(this.shown!==k||this.playing>=0)return;this.scenes.forEach((o,j)=>o?.el.classList.toggle('on',j===k));s.el.classList.toggle('now',!!now);this.videos.forEach(v=>v.classList.remove('on'));requestAnimationFrame(()=>requestAnimationFrame(()=>s.el.classList.add('named')));this.scenes.forEach((o,j)=>j!==k&&o?.el.classList.remove('named'))});
    // get the next flight and the next stop ready while the visitor is looking at this one
    this.ready(k);if(k<=this.clips&&this.moved)this.scene(k+1<this.keys.length-1?k+1:k);
  }
  play(i){
    this.moved=true;const v=this.videos[i%2],next=i+1;this.scene(next);
    if(this.still||v.clip!==this.set+i||v.readyState<3){this.ready(i);return this.show(next)}
    this.playing=i;this.mark(next);const o=this.scenes[i];o?.el.classList.remove('named');v.currentTime=0;v.playbackRate=this.rate=v.duration/3;
    const seen=()=>{if(this.playing===i)v.classList.add('on')};v.requestVideoFrameCallback?v.requestVideoFrameCallback(seen):v.addEventListener('playing',seen,{once:true});
    v.onended=()=>{if(this.playing!==i)return;this.playing=-1;this.shown=-1;this.show(next,true);this.update(this.y)};
    v.play().then(()=>this.ready(next)).catch(()=>{if(this.playing===i){this.still=true;this.playing=-1;this.show(next)}});
  }
  // The visitor is already at the next stop: land within about half a second
  hurry(){const v=this.videos[this.playing%2],r=Math.min(4,Math.max(this.rate,(v.duration-v.currentTime)/.55));if(r>v.playbackRate+.2)v.playbackRate=r}
  stop(){if(this.playing>=0){const v=this.videos[this.playing%2];v.onended=null;v.pause()}this.playing=-1}
}
