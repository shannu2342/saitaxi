// Interactive globe: land drawn as dots only (no political borders), flight arcs from Puttaparthi.
import * as T from '../vendor/three.module.min.js';
const D=Math.PI/180, HOME=[14.17,77.81];
const vec=(la,lo,r=1)=>{const p=(90-la)*D,t=(lo+180)*D;return new T.Vector3(-r*Math.sin(p)*Math.cos(t),r*Math.cos(p),r*Math.sin(p)*Math.sin(t))};

export async function globe(canvas,label,places,onPick,busy=()=>false){
  // The work is done in small steps, each one waiting until the page is not being scrolled
  const breath=async()=>{do await new Promise(r=>requestAnimationFrame(()=>setTimeout(r)));while(busy())};
  await breath();
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,touch=matchMedia('(pointer:coarse)').matches; // phones get a lighter globe
  const R=new T.WebGLRenderer({canvas,antialias:!touch,alpha:true,powerPreference:'low-power'});
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,30),tilt=new T.Group(),spin=new T.Group();tilt.add(spin);scene.add(tilt);
  await breath();let pts=await fetch('js/land.json').then(r=>r.json());if(touch)pts=pts.filter((_,i)=>(i>>1)%2===0);const n=pts.length/2,pos=new Float32Array(n*3),seed=new Float32Array(n);
  for(let i=0;i<n;i++){const v=vec(pts[i*2]/100,pts[i*2+1]/100,1.002);pos.set([v.x,v.y,v.z],i*3);seed[i]=Math.random()}
  const U={uT:{value:0},uPx:{value:4},uSel:{value:vec(...HOME)},uHome:{value:vec(...HOME)}};

  await breath();
  // sea
  spin.add(new T.Mesh(new T.SphereGeometry(.995,touch?48:72,touch?32:48),new T.ShaderMaterial({
    vertexShader:'varying vec3 n,v;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader:'varying vec3 n,v;void main(){float f=1.-max(dot(n,v),0.);float l=max(dot(n,normalize(vec3(.55,.5,.6))),0.);vec3 c=mix(vec3(.012,.06,.12),vec3(.03,.17,.3),l);c+=vec3(.95,.5,.18)*pow(f,3.2)*(.25+.9*l);gl_FragColor=vec4(c,1.);}'})));
  // land
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('s',new T.BufferAttribute(seed,1));
  spin.add(new T.Points(g,new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,
    vertexShader:`attribute float s;uniform float uT,uPx;uniform vec3 uSel,uHome;varying float a;varying vec3 c;void main(){vec3 n=normalize(normalMatrix*normalize(position));vec4 p=modelViewMatrix*vec4(position,1.);float f=dot(n,normalize(-p.xyz));
      float d=distance(normalize(position),uSel),h=distance(normalize(position),uHome);float near=smoothstep(.2,.0,d),ring=smoothstep(.03,.0,abs(d-fract(uT*.22)*.5))*(1.-fract(uT*.22));
      float l=max(dot(n,normalize(vec3(.55,.5,.6))),0.);c=mix(vec3(.36,.6,.74),vec3(1.,.93,.82),l);c=mix(c,vec3(1.,.6,.16),clamp(max(near,smoothstep(.13,.0,h))+ring*.8,0.,1.));
      a=smoothstep(.02,.35,f)*(.55+.45*l)*(.8+.2*sin(uT*1.4+s*40.));gl_PointSize=uPx*(1.+near*.55+ring*.7)*(.55+.45*f);gl_Position=projectionMatrix*p;}`,
    fragmentShader:'varying float a;varying vec3 c;void main(){float r=length(gl_PointCoord-.5);if(r>.5)discard;gl_FragColor=vec4(c,a*smoothstep(.5,.38,r));}'})));
  // atmosphere
  const air=new T.Mesh(new T.SphereGeometry(1.16,64,48),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:'varying vec3 n,v;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
    fragmentShader:'varying vec3 n,v;void main(){float f=max(dot(-n,v),0.);float l=.35+.65*max(dot(-n,normalize(vec3(-.55,-.5,.2))),0.);gl_FragColor=vec4(mix(vec3(.2,.5,.8),vec3(1.,.62,.3),l),pow(f,3.4)*1.5*l);}'}));scene.add(air);
  // flight arcs
  const arcs=[];for(const p of places){await breath();
    const a=vec(...HOME),b=vec(...p.at),ang=a.angleTo(b),h=1+.1+ang*.32,q=[];
    for(let i=0;i<=40;i++){const t=i/40,s=Math.sin(ang),v=a.clone().multiplyScalar(Math.sin((1-t)*ang)/s).add(b.clone().multiplyScalar(Math.sin(t*ang)/s));q.push(v.multiplyScalar(1.004+(h-1)*Math.sin(Math.PI*t)*.8))}
    const curve=new T.CatmullRomCurve3(q),m=new T.ShaderMaterial({uniforms:{uT:U.uT,uOn:{value:0}},transparent:true,depthWrite:false,
      vertexShader:'varying float u;void main(){u=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'varying float u;uniform float uT,uOn;void main(){float d=step(.42,fract(u*22.-uT*.9));vec3 c=mix(vec3(.62,.78,.88),vec3(1.,.6,.16),uOn);gl_FragColor=vec4(c,mix(.2,1.,uOn)*mix(1.,d,uOn*.85));}'});
    const thin=new T.Mesh(new T.TubeGeometry(curve,touch?32:64,.0028,touch?4:6),m);spin.add(thin);
    const pin=new T.Mesh(new T.CircleGeometry(.014,20),new T.MeshBasicMaterial({color:0xffffff}));pin.position.copy(vec(...p.at,1.006));pin.lookAt(pin.position.clone().multiplyScalar(2));spin.add(pin);
    arcs.push({curve,m,pin,v:vec(...p.at,1.02)})}
  await breath();
  const hp=new T.Mesh(new T.CircleGeometry(.02,24),new T.MeshBasicMaterial({color:0xff9a26}));hp.position.copy(vec(...HOME,1.007));hp.lookAt(hp.position.clone().multiplyScalar(2));spin.add(hp);
  // plane
  const sh=new T.Shape();[[0,1],[.13,.72],[.14,.25],[1,-.28],[1,-.46],[.14,-.16],[.1,-.68],[.38,-.9],[.38,-1.02],[0,-.92],[-.38,-1.02],[-.38,-.9],[-.1,-.68],[-.14,-.16],[-1,-.46],[-1,-.28],[-.14,.25],[-.13,.72]].forEach(([x,y],i)=>i?sh.lineTo(x,y):sh.moveTo(x,y));
  const jet=new T.Mesh(new T.ShapeGeometry(sh),new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide}));jet.scale.setScalar(.05);spin.add(jet);

  // draw everything once, piece by piece and tiny, so the first real picture costs nothing
  await R.compileAsync?.(scene,cam).catch(()=>{});await breath();
  {const all=[...spin.children,air];R.setSize(2,2,false);cam.position.z=4.75;all.forEach(o=>o.visible=false);for(const o of all){o.visible=true;R.render(scene,cam);o.visible=false;await breath()}all.forEach(o=>o.visible=true)}
  let sel=0,ry=0,rx=.3,ty=0,tx=.3,vy=0,drag=null,fly=0,show=false,W=0,H=0,grow=0;
  const near=(a,b)=>b+Math.round((a-b)/(2*Math.PI))*2*Math.PI;
  function select(i,quiet){sel=i;fly=0;U.uSel.value=vec(...places[i].at);const m=vec(...HOME).add(vec(...places[i].at).multiplyScalar(1.15)).normalize();
    ty=near(ry,-Math.atan2(m.x,m.z));tx=Math.asin(m.y)*.85;arcs.forEach((a,k)=>a.m.uniforms.uOn.value=k===i?1:0);label.textContent=places[i].name;if(!quiet)onPick?.(i)}
  function size(){const r=canvas.getBoundingClientRect();if(!r.width||(r.width===W&&r.height===H))return;W=r.width;H=r.height;const d=Math.min(devicePixelRatio||1,touch?1.3:2,Math.max(.8,Math.sqrt(1.8e6/(W*H))));R.setPixelRatio(d);R.setSize(W,H,false);cam.aspect=W/H;const s=Math.min(1,W/H);cam.position.z=4.75/s;cam.updateProjectionMatrix();U.uPx.value=Math.min(W,H)*d/(touch?140:185)}
  let last=0;const pr=new T.Vector3,tan=new T.Vector3,up=new T.Vector3;
  // a page being scrolled comes first: the globe waits
  function loop(t){if(!show)return;requestAnimationFrame(loop);if(!drag&&(busy()||touch&&t-last<30))return;size();const dt=Math.max(0,Math.min(.05,(t-last)/1000));last=t;U.uT.value+=reduce?0:dt;
    if(!drag){ty+=vy;vy*=.94;const k=1-Math.exp(-dt*3.2);ry+=(ty-ry)*k;rx+=(tx-rx)*k}
    grow+=(1-grow)*(1-Math.exp(-dt*2.4));if(reduce)grow=1;tilt.scale.setScalar(.72+.28*grow);air.scale.setScalar(.72+.28*grow);
    spin.rotation.y=ry;tilt.rotation.x=rx;
    fly=reduce?.55:(fly+dt/4.2)%1;const c=arcs[sel].curve,e=fly;c.getPointAt(e,jet.position);c.getTangentAt(e,tan);up.copy(jet.position).normalize();
    const x=new T.Vector3().crossVectors(tan,up).normalize(),y=new T.Vector3().crossVectors(up,x);jet.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,up));jet.scale.setScalar(.05*Math.min(1,Math.sin(Math.PI*e)*5));
    R.render(scene,cam);
    pr.copy(arcs[sel].v).applyMatrix4(spin.matrixWorld);const front=pr.z>.15;pr.project(cam);label.style.transform=`translate(${(pr.x*.5+.5)*W}px,${(-pr.y*.5+.5)*H}px)`;label.style.opacity=front?1:0;
  }
  canvas.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY,m:0};canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.m+=Math.abs(dx)+Math.abs(dy);ry+=dx*.005;ty=ry;vy=dx*.005;if(e.pointerType==='mouse'){rx=Math.max(-1,Math.min(1,rx+dy*.004));tx=rx}});
  const end=e=>{if(!drag)return;if(drag.m<6&&e.type==='pointerup'){const r=canvas.getBoundingClientRect(),mx=e.clientX-r.left,my=e.clientY-r.top;let b=-1,bd=34;arcs.forEach((a,i)=>{const v=a.v.clone().applyMatrix4(spin.matrixWorld);if(v.z<.1)return;v.project(cam);const d=Math.hypot((v.x*.5+.5)*W-mx,(-v.y*.5+.5)*H-my);if(d<bd){bd=d;b=i}});if(b>=0)select(b)}drag=null};
  canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
  new IntersectionObserver(([e])=>{const s=e.isIntersecting;if(s&&!show){show=true;last=performance.now();requestAnimationFrame(loop)}else if(!s)show=false},{rootMargin:'80px'}).observe(canvas);
  select(0,true);ry=ty-1.6;
  return{select};
}
