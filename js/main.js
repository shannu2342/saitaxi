import {TOURS,ABROAD,REGIONS,SERVICES,PHONE} from './data.js';
import {Film} from './film.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],rs=n=>'₹'+n.toLocaleString('en-IN');
const still=matchMedia('(prefers-reduced-motion: reduce)').matches||!!navigator.connection?.saveData;
const STOPS={hills:2,himachal:3,agra:4,andaman:5};
const arrow='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg>';

/* ---------- tours ---------- */
$$('.tickets').forEach(box=>box.innerHTML=TOURS.filter(t=>t.stop===box.dataset.stop).map(t=>`<button class="ticket" data-tour="${t.id}"><span class="a"><h3>${t.name}</h3><span class="r">${t.route.join(', ')}</span><span class="d">${t.nights} night${t.nights>1?'s':''}, ${t.days} days</span></span><span class="b"><span><b>${rs(t.price)}</b><small>per person</small></span><span class="go">${arrow}</span></span></button>`).join(''));
const dlg=$('#tour');
document.addEventListener('click',e=>{const b=e.target.closest('[data-tour]');if(!b)return;const t=TOURS.find(x=>x.id===b.dataset.tour);
  dlg.innerHTML=`<button class="x" aria-label="Close">×</button><div class="di" style="background-image:url(img/m-${STOPS[t.stop]}.webp)"><strong>${rs(t.price)}</strong><span>per person, ${t.nights} night${t.nights>1?'s':''} and ${t.days} days</span></div><div class="dd"><h2 id="t-name">${t.name}</h2><p>${t.about}</p><ol>${t.plan.map((d,i)=>`<li><b>Day ${i+1}</b><span>${d}</span></li>`).join('')}</ol><p class="inc">${t.hotel}, breakfast and dinner, taxi or car. Groups of 10 to 20. Guides speak English, Telugu and Hindi.</p><div class="row"><a class="btn" href="#plan" data-want="${t.name}">Plan this trip</a><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/${PHONE}?text=${encodeURIComponent(`Hello SaiVeena, I would like to know more about the "${t.name}" tour.`)}">Ask on WhatsApp</a></div></div>`;
  dlg.showModal();dlg.scrollTop=0});
dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('.x,[data-want]'))dlg.close()});

/* ---------- rest of India ---------- */
const region=r=>`<div class="region">${r.img?`<div class="pic"><img src="img/d/${r.img}.webp" alt="${r.name}" loading="lazy" width="900" height="1125"></div>`:''}<h3>${r.name}</h3><ul>${r.tours.map(t=>`<li><button data-want="${r.name}: ${t}">${t}</button></li>`).join('')}</ul></div>`;
$('#trio').innerHTML=REGIONS.filter(r=>r.img).map(region).join('');$('#regions').innerHTML=REGIONS.filter(r=>!r.img).map(region).join('');

/* ---------- world ---------- */
let world=null;const names=$('#names'),card=$('#card');
names.innerHTML=ABROAD.map((c,i)=>`<button data-i="${i}" aria-pressed="false">${c.short||c.name}</button>`).join('');
function country(i,from){const c=ABROAD[i];[...names.children].forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
  if(from)names.scrollTo?.({left:names.children[i].offsetLeft-names.clientWidth/2+60,behavior:still?'auto':'smooth'});
  card.innerHTML=`<img src="img/d/${c.id}.webp" alt="${c.name}" width="900" height="1125"><div><h3>${c.name}</h3><ul>${c.tours.map(t=>`<li><button data-want="${c.name}: ${t}">${t}</button></li>`).join('')}</ul></div>`}
names.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;country(+b.dataset.i);world?.select(+b.dataset.i,true)});
country(0);
new IntersectionObserver((es,o)=>{if(!es[0].isIntersecting)return;o.disconnect();import('./globe.js').then(m=>m.globe($('#globe'),$('#pin'),ABROAD,i=>country(i,true))).then(w=>world=w).catch(()=>$('.ball').remove())},{rootMargin:'1200px'}).observe($('#world'));

/* ---------- planner ---------- */
const to=$('#f-to'),opt=(v,l=v)=>`<option value="${v}">${l}</option>`;
to.innerHTML=`<optgroup label="Priced tours">${TOURS.map(t=>opt(t.name,`${t.name}, ${rs(t.price)}`)).join('')}</optgroup><optgroup label="More of India">${REGIONS.flatMap(r=>r.tours.map(t=>opt(`${r.name}: ${t}`))).join('')}</optgroup><optgroup label="Abroad">${ABROAD.flatMap(r=>r.tours.map(t=>opt(`${r.name}: ${t}`))).join('')}</optgroup><optgroup label="Services">${SERVICES.map(s=>opt(s)).join('')}</optgroup>${opt('Something else')}`;
let people=2;const F={date:$('#f-date'),name:$('#f-name'),from:$('#f-from'),note:$('#f-note')};
{const d=new Date;F.date.min=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function pass(){
  const v=to.value,t=TOURS.find(x=>x.name===v),head=v.split(':')[0],ab=ABROAD.find(c=>c.name===head),rg=REGIONS.find(c=>c.name===head);
  const img=t?`img/w-${STOPS[t.stop]}.webp`:ab?`img/d/${ab.id}.webp`:rg?.img?`img/d/${rg.img}.webp`:SERVICES.includes(v)?'img/w-6.webp':'img/w-0.webp';
  $('#p-img').style.backgroundImage=`url(${img})`;$('#p-to').textContent=v.includes(': ')?v.split(': ')[1]:v;$('#p-from').textContent=F.from.value.trim()||'Your city';
  const d=F.date.value?new Date(F.date.value+'T00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}):'Any date';
  $('#p-date').textContent=d;$('#p-n').textContent=$('#f-n').textContent=people;$('#p-len').textContent=t?`${t.nights}N / ${t.days}D`:'You decide';
  $('#p-label').textContent=t?`Listed price for ${people}`:'Price';$('#p-price').textContent=t?rs(t.price*people):'On request';$('#p-each').textContent=t?`${rs(t.price)} per person. We confirm the final price.`:'We reply with a price for your dates.';
  const m=[`Hello SaiVeena, I would like to plan a trip.`,`Trip: ${v}`,`Date: ${d}`,`Travellers: ${people}`,F.from.value.trim()&&`From: ${F.from.value.trim()}`,F.name.value.trim()&&`Name: ${F.name.value.trim()}`,F.note.value.trim()&&`Notes: ${F.note.value.trim()}`].filter(Boolean).join('\n');
  $('#send').href=`https://wa.me/${PHONE}?text=${encodeURIComponent(m)}`;
}
$('#form').addEventListener('input',pass);$('#form').addEventListener('submit',e=>e.preventDefault());
$('#less').onclick=()=>{people=Math.max(1,people-1);pass()};$('#plus').onclick=()=>{people=Math.min(60,people+1);pass()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-want]');if(!b)return;to.value=b.dataset.want;pass();if(b.tagName==='BUTTON')$('#plan').scrollIntoView({behavior:still?'auto':'smooth'})});
// keep a half-filled form when the page is refreshed by a new version
const hot=self.claude?.hot,boot=d=>{if(d?.to){to.value=d.to;people=d.people;for(const k in F)F[k].value=d[k]||''}pass()};
hot?.snapshot?.(()=>({to:to.value,people,date:F.date.value,name:F.name.value,from:F.from.value,note:F.note.value}));hot?.ready?hot.ready(boot):boot(hot?.data);

/* ---------- menu ---------- */
const menu=$('#menu'),nav=o=>{document.body.classList.toggle('nav-open',o);menu.setAttribute('aria-expanded',o);menu.textContent=o?'Close':'Menu'};
menu.onclick=()=>nav(!document.body.classList.contains('nav-open'));$('#nav').addEventListener('click',e=>e.target.closest('a')&&nav(false));addEventListener('keydown',e=>e.key==='Escape'&&nav(false));

/* ---------- film ---------- */
const W=(t,c,w,m)=>({t,c,w,m});
const KEYS=[
  {name:'Above the clouds',x:.62,tone:'light',shade:.25},
  {name:'Puttaparthi',x:.62,tone:'light',shade:.75,word:W('Puttaparthi',['#ffe6cf','#ffb58a'],{x:[.03,.95],y:.405,max:.4},{x:[.03,.97],y:.5,narrow:1})},
  {name:'Ooty and Munnar',x:.6,tone:'dark',shade:.95,word:W('Ooty & Munnar',['#1d5a33','#3f7d4c'],{x:[.03,.655],y:.4,max:.4},{x:[.03,.97],y:.36,narrow:1})},
  {name:'Himachal',x:.5,tone:'light',shade:.9,word:W('Himachal',['#ffffff','#d6ecfa'],{x:[.03,.45],y:.212,max:.3},{x:[.03,.97],y:.35,narrow:1})},
  {name:'Agra',x:.5,tone:'dark',shade:.95,word:W('Agra',['#a34d17','#d98a4a'],{x:[.3,.99],y:.5,max:.62},{x:[.1,.9],y:.4})},
  {name:'Andaman',x:.5,tone:'light',shade:.85,word:W('Andaman',['#fff6e6','#ffd3a8'],{x:[.05,.71],y:.288,max:.3},{x:[.04,.96],y:.395,narrow:1})},
  {name:'Services',x:.5,tone:'light',shade:.95},
  {name:'Home again',x:.62,tone:'light',shade:.9},
];
const route=$('#route');const ids=['clouds','puttaparthi','hills','himachal','agra','andaman','services','contact'];
route.innerHTML=KEYS.map((k,i)=>`<a href="#${ids[i]}"><span>${k.name}</span><i></i></a>`).join('');
document.body.classList.add('names-drawn');
const film=new Film($('#film'),{keys:KEYS,still,
  // where to look for each service: [x, y, zoom]
  focus:{key:6,w:[[.5,.5,1],[.55,.78,1.75],[.04,.62,1.7],[.82,.25,1.8],[.555,.12,2.3],[.22,.55,2.3],[.5,.5,1.06]],m:[[.5,.5,1],[.72,.66,1.6],[.08,.55,1.6],[.85,.42,1.7],[.68,.22,1.9],[.33,.58,2.2],[.5,.5,1.08]]},
  onKey(k){[...route.children].forEach((a,i)=>i===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));$('.shade').style.setProperty('--shade',KEYS[k].shade);tone()}});
const solids=$$('[data-solid]');
// the header steps aside while you fly forward and comes back, on a solid bar, when you scroll up
let ly=scrollY;addEventListener('scroll',()=>{const y=scrollY,d=y-ly;if(y<innerHeight*.5){document.body.dataset.bar='open'}else if(Math.abs(d)>5)document.body.dataset.bar=d>0?'away':'solid';if(Math.abs(d)>5)ly=y},{passive:true});
function tone(){const y=innerHeight*.42,s=solids.find(e=>{const r=e.getBoundingClientRect();return r.top<=y&&r.bottom>y});const v=s?(s.id==='world'?'night':'page'):KEYS[Math.max(0,film?.key??0)].tone;if(document.body.dataset.tone!==v)document.body.dataset.tone=v}
const flies=$$('.fly').map(e=>({e,p:e.firstElementChild})),pics=$$('.pic');
(function loop(t){film.frame(t||0);tone();
  const vh=innerHeight;for(const f of flies){const r=f.e.getBoundingClientRect();if(r.bottom<-50||r.top>vh+50)continue;const p=(vh*.5-r.top)/r.height;f.p.style.setProperty('--o',Math.max(0,Math.min(1,Math.min((p-.1)*7,(.86-p)*7))).toFixed(3))}
  if(!still)for(const p of pics){const r=p.getBoundingClientRect();if(r.bottom>0&&r.top<vh)p.style.setProperty('--p',((r.top+r.height/2)/vh-.5).toFixed(3))}
  requestAnimationFrame(loop)})();
const path=$('#lp0'),L=path.getTotalLength(),jet=$('#lj'),bar=$('#lp1');let shown=0,goal=0;
const fin=()=>document.body.classList.add('ready');
film.start(v=>goal=Math.max(goal,v)).catch(()=>goal=1);
(function fly(){shown+=(goal-shown)*.09+.0015;shown=Math.min(shown,goal);if(goal===1&&shown>.985)shown=1;const a=path.getPointAtLength(L*shown),b=path.getPointAtLength(Math.min(L,L*shown+1)),c=path.getPointAtLength(Math.max(0,L*shown-1));bar.style.strokeDasharray=`${shown} 1`;jet.setAttribute('transform',`translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y-c.y,b.x-c.x)*57.3}) scale(1.2)`);
  if(shown>=1)fin();else requestAnimationFrame(fly)})();
setTimeout(fin,9000);
window.__film=film; // handy for checking the film from the console
