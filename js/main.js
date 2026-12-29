import {TOURS,ABROAD,REGIONS,SERVICES,PHONE} from './data.js';
import {Film} from './film.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],rs=n=>'₹'+n.toLocaleString('en-IN');
const still=matchMedia('(prefers-reduced-motion: reduce)').matches||!!navigator.connection?.saveData;
let glide=null,asked=null;
const go=el=>{asked=[el,performance.now()];glide?glide.scrollTo(Math.round(el.getBoundingClientRect().top+scrollY),{duration:1.3}):el.scrollIntoView({behavior:still?'auto':'smooth'})},nights=t=>`${t.nights} night${t.nights>1?'s':''}, ${t.days} days`;
const arrow='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg>';

// Photos come in three widths; the browser takes the smallest one that still looks sharp
const small=matchMedia('(max-width:760px)').matches,big=p=>`${p}-${small?640:900}.webp`;
const photo=(p,sizes,alt='')=>`<img src="${p}-640.webp" srcset="${p}-480.webp 480w,${p}-640.webp 640w,${p}-900.webp 900w" sizes="${sizes}" alt="${alt}" loading="lazy" decoding="async" width="900" height="1125">`;
const near=(el,fn,margin='900px')=>new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){o.disconnect();fn()}},{rootMargin:margin}).observe(el);

/* ---------- tours: photo cards, filter, sort ---------- */
const FILTERS=[['','All 13'],['hills','Ooty and Munnar'],['himachal','Himachal'],['agra','Taj Mahal'],['andaman','Andaman'],['honeymoon','Honeymoon'],['budget','Under ₹20,000']];
const fits=(t,f)=>!f||(f==='honeymoon'?/honeymoon/i.test(t.name):f==='budget'?t.price<20000:t.stop===f);
let filter='';const chips=$('#chips'),cards=$('#cards'),sort=$('#sort');
chips.innerHTML=FILTERS.map(([k,n])=>`<button data-f="${k}">${n}</button>`).join('');
function showTours(){
  const o={low:(a,b)=>a.price-b.price,short:(a,b)=>a.nights-b.nights,long:(a,b)=>b.nights-a.nights}[sort.value],list=TOURS.filter(t=>fits(t,filter));if(o)list.sort(o);
  [...chips.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===filter));
  cards.innerHTML=list.map((t,i)=>`<button class="trip" data-tour="${t.id}" style="animation-delay:${Math.min(i,5)*50}ms">${photo('img/t/'+t.img,!i&&!filter?'(max-width:1000px) 210px, 46vw':'(max-width:1000px) 210px, 23vw')}<span><strong>${t.name}</strong><small>${nights(t)}</small><em><span><b>${rs(t.price)}</b><i>per person</i></span><u>${arrow}</u></em></span></button>`).join('');
  cards.classList.toggle('all',!filter);cards.scrollLeft=0;
}
chips.addEventListener('click',e=>{const b=e.target.closest('button');if(b){filter=b.dataset.f;showTours()}});
sort.onchange=showTours;showTours();
$$('[data-filter]').forEach(a=>{
  const l=TOURS.filter(t=>t.stop===a.dataset.filter);
  a.textContent=`See ${l.length} tours from ${rs(Math.min(...l.map(t=>t.price)))}`;
  a.addEventListener('click',()=>{filter=a.dataset.filter;showTours()});
});
// cards lean towards the pointer
if(!still&&matchMedia('(hover:hover)').matches){
  const lean=(c,x,y)=>{const s=c.style;s.setProperty('--ry',(x*9).toFixed(1)+'deg');s.setProperty('--rx',(-y*7).toFixed(1)+'deg');s.setProperty('--mx',(-x*14).toFixed(0)+'px');s.setProperty('--my',(-y*14).toFixed(0)+'px')};
  cards.addEventListener('pointermove',e=>{const c=e.target.closest('.trip');if(!c)return;const r=c.getBoundingClientRect();lean(c,(e.clientX-r.left)/r.width-.5,(e.clientY-r.top)/r.height-.5)});
  cards.addEventListener('pointerout',e=>{const c=e.target.closest('.trip');if(c&&!c.contains(e.relatedTarget))lean(c,0,0)});
}

/* ---------- details window ---------- */
const dlg=$('#tour'),wa=t=>`https://wa.me/${PHONE}?text=${encodeURIComponent(t)}`;
const open=(img,big,small,body)=>{dlg.innerHTML=`<button class="x" aria-label="Close">×</button><div class="di" style="background-image:url(${img})"><strong>${big}</strong><span>${small}</span></div><div class="dd">${body}</div>`;dlg.showModal();dlg.scrollTop=0};
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-tour]');if(!b)return;const t=TOURS.find(x=>x.id===b.dataset.tour);
  open(big('img/t/'+t.img),rs(t.price),`per person, ${nights(t)}`,`<h2 id="t-name">${t.name}</h2><p>${t.about}</p><ol>${t.plan.map((d,i)=>`<li><b>Day ${i+1}</b><span>${d}</span></li>`).join('')}</ol><p class="inc">${t.hotel}, breakfast and dinner, and a car. Groups of 10 to 20. Guides speak English, Telugu and Hindi.</p><div class="row"><a class="btn" href="#plan" data-want="${t.name}">Plan this trip</a><a class="btn wa" target="_blank" rel="noopener" href="${wa(`Hello SaiVeena, I would like to know more about the "${t.name}" tour.`)}">Ask on WhatsApp</a></div>`);
});
dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('.x,[data-want]'))dlg.close()});

/* ---------- more of India ---------- */
const pic=r=>['kerala','kashmir','rajasthan'].includes(r.img)?'img/d/'+r.img:'img/t/'+r.img;
$('#places').innerHTML=REGIONS.filter(r=>r.img).map(r=>`<button class="place" data-region="${r.name}">${photo(pic(r),'(max-width:760px) 200px, 24vw')}<span>${r.name}<small>${r.tours.length} routes</small></span></button>`).join('');
$('#places').insertAdjacentHTML('afterend',`<div class="also">${REGIONS.filter(r=>!r.img).map(r=>`<button data-region="${r.name}">${r.name}</button>`).join('')}</div>`);
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-region]');if(!b)return;const r=REGIONS.find(x=>x.name===b.dataset.region);
  open(r.img?big(pic(r)):'img/w-0-s.webp',r.name,`${r.tours.length} routes, priced for your dates`,`<h2 id="t-name">Routes in ${r.name}</h2><p>Choose one and we will send you a price and a day-by-day plan.</p><ul class="rl">${r.tours.map(t=>`<li><button data-want="${r.name}: ${t}">${t}</button></li>`).join('')}</ul>`);
});

/* ---------- world ---------- */
let world=null;const names=$('#names'),card=$('#card');
names.innerHTML=ABROAD.map((c,i)=>`<button data-i="${i}" aria-pressed="false">${c.short||c.name}</button>`).join('');
function country(i,from){const c=ABROAD[i];[...names.children].forEach((b,k)=>b.setAttribute('aria-pressed',k===i));
  if(from)names.scrollTo?.({left:names.children[i].offsetLeft-names.clientWidth/2+60,behavior:still?'auto':'smooth'});
  card.innerHTML=`${photo('img/d/'+c.id,'(max-width:760px) 130px, 300px',c.name)}<div><h3>${c.name}</h3><ul>${c.tours.map(t=>`<li><button data-want="${c.name}: ${t}">${t}</button></li>`).join('')}</ul></div>`}
names.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;country(+b.dataset.i);world?.select(+b.dataset.i,true)});
country(0);
new IntersectionObserver((es,o)=>{if(!es[0].isIntersecting)return;o.disconnect();import('./globe.js').then(m=>m.globe($('#globe'),$('#pin'),ABROAD,i=>country(i,true))).then(w=>world=w).catch(()=>$('.ball').remove())},{rootMargin:'1200px'}).observe($('#world'));

/* ---------- planner ---------- */
const to=$('#f-to'),opt=(v,l=v)=>`<option value="${v}">${l}</option>`;
to.innerHTML=`<optgroup label="Priced tours">${TOURS.map(t=>opt(t.name,`${t.name}, ${rs(t.price)}`)).join('')}</optgroup><optgroup label="More of India">${REGIONS.flatMap(r=>r.tours.map(t=>opt(`${r.name}: ${t}`))).join('')}</optgroup><optgroup label="Abroad">${ABROAD.flatMap(r=>r.tours.map(t=>opt(`${r.name}: ${t}`))).join('')}</optgroup><optgroup label="Services">${SERVICES.map(s=>opt(s)).join('')}</optgroup>${opt('Something else')}`;
let people=2,seen=false;near($('#plan'),()=>{seen=true;pass()});near($('.bento'),()=>$('.bento').classList.add('on'));const F={date:$('#f-date'),name:$('#f-name'),from:$('#f-from'),note:$('#f-note')};
{const d=new Date;F.date.min=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function pass(){
  const v=to.value,t=TOURS.find(x=>x.name===v),head=v.split(':')[0],ab=ABROAD.find(c=>c.name===head),rg=REGIONS.find(c=>c.name===head);
  const sv={'Taxi':'car','Coach or bus':'coach','Train tickets':'train','Flight tickets':'flight','Hotel booking':'hotel'}[v];
  const img=t?big('img/t/'+t.img):ab?big('img/d/'+ab.id):rg?.img?big(pic(rg)):sv?big('img/t/'+sv):'img/w-0-s.webp';
  $('#p-img').dataset.src=img;if(seen)$('#p-img').style.backgroundImage=`url(${img})`;$('#p-to').textContent=v.includes(': ')?v.split(': ')[1]:v;$('#p-from').textContent=F.from.value.trim()||'Your city';
  const d=F.date.value?new Date(F.date.value+'T00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}):'Any date';
  $('#p-date').textContent=d;$('#p-n').textContent=$('#f-n').textContent=people;$('#p-len').textContent=t?`${t.nights}N / ${t.days}D`:'You decide';
  $('#p-label').textContent=t?`Listed price for ${people}`:'Price';$('#p-price').textContent=t?rs(t.price*people):'On request';$('#p-each').textContent=t?`${rs(t.price)} per person. We confirm the final price.`:'We reply with a price for your dates.';
  const m=[`Hello SaiVeena, I would like to plan a trip.`,`Trip: ${v}`,`Date: ${d}`,`Travellers: ${people}`,F.from.value.trim()&&`From: ${F.from.value.trim()}`,F.name.value.trim()&&`Name: ${F.name.value.trim()}`,F.note.value.trim()&&`Notes: ${F.note.value.trim()}`].filter(Boolean).join('\n');
  $('#send').href=`https://wa.me/${PHONE}?text=${encodeURIComponent(m)}`;
}
$('#form').addEventListener('input',pass);$('#form').addEventListener('submit',e=>e.preventDefault());
$('#less').onclick=()=>{people=Math.max(1,people-1);pass()};$('#plus').onclick=()=>{people=Math.min(60,people+1);pass()};
document.addEventListener('click',e=>{const b=e.target.closest('[data-want]');if(!b)return;to.value=b.dataset.want;pass();if(b.tagName==='BUTTON')go($('#plan'))});
// keep a half-filled form when the page is refreshed by a new version
const hot=self.claude?.hot,boot=d=>{if(d?.to){to.value=d.to;people=d.people;for(const k in F)F[k].value=d[k]||''}pass()};
hot?.snapshot?.(()=>({to:to.value,people,date:F.date.value,name:F.name.value,from:F.from.value,note:F.note.value}));hot?.ready?hot.ready(boot):boot(hot?.data);

/* ---------- trip finder in the hero ---------- */
const q=$('#q-to');
q.innerHTML=`<optgroup label="India, with prices">${FILTERS.slice(1,5).map(([k,n])=>opt('f:'+k,n)).join('')}</optgroup><optgroup label="More of India">${REGIONS.map(r=>opt('r:'+r.name,r.name)).join('')}</optgroup><optgroup label="Abroad">${ABROAD.map((c,i)=>opt('w:'+i,c.name)).join('')}</optgroup>`;
$('#find').addEventListener('submit',e=>{
  e.preventDefault();people=+$('#q-n').value;const k=q.value[0],v=q.value.slice(2);
  if(k==='f'){filter=v;showTours();go($('#tours'))}
  if(k==='w'){country(+v,true);world?.select(+v,true);go($('#world'))}
  if(k==='r'){go($('#more'));setTimeout(()=>$(`[data-region="${v}"]`).click(),still?0:900)}
  pass();
});

/* ---------- menu ---------- */
const menu=$('#menu'),nav=o=>{document.body.classList.toggle('nav-open',o);menu.setAttribute('aria-expanded',o);menu.textContent=o?'Close':'Menu'};
menu.onclick=()=>nav(!document.body.classList.contains('nav-open'));$('#nav').addEventListener('click',e=>e.target.closest('a')&&nav(false));addEventListener('keydown',e=>e.key==='Escape'&&nav(false));

/* ---------- film ---------- */
const W=(t,c,w,m)=>({t,c,w,m});
const KEYS=[
  {name:'Above the clouds',x:.62,shade:.3},
  {name:'Puttaparthi',x:.6,shade:.8,word:W('Puttaparthi',['#ffe6cf','#ffb58a'],{x:[.03,.97],y:.47,max:.4},{x:[.03,.97],y:.5,narrow:1})},
  {name:'Ooty and Munnar',x:.55,shade:1,word:W('Ooty & Munnar',['#1d5a33','#3f7d4c'],{x:[.03,.655],y:.4,max:.4},{x:[.03,.97],y:.36,narrow:1})},
  {name:'Himachal',x:.45,shade:.9,word:W('Himachal',['#ffffff','#d6ecfa'],{x:[.03,.45],y:.212,max:.3},{x:[.03,.97],y:.35,narrow:1})},
  {name:'Agra',x:.4,shade:.95,word:W('Agra',['#a34d17','#d98a4a'],{x:[.3,.97],y:.5,max:.62},{x:[.1,.9],y:.4})},
  {name:'Andaman',x:.5,shade:.85,word:W('Andaman',['#fff6e6','#ffd3a8'],{x:[.05,.71],y:.288,max:.3},{x:[.04,.96],y:.395,narrow:1})},
  {name:'Home again',x:.62,shade:.9},
];
const route=$('#route');const ids=['clouds','puttaparthi','hills','himachal','agra','andaman','contact'];
route.innerHTML=KEYS.map((k,i)=>`<a href="#${ids[i]}"><span>${k.name}</span><i></i></a>`).join('');
document.body.classList.add('names-drawn');
const film=new Film($('#film'),{keys:KEYS,still,
  onKey(k){[...route.children].forEach((a,i)=>i===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));$('.shade').style.setProperty('--shade',KEYS[k].shade);}});
const solids=$$('[data-solid]');
// the header steps aside while you fly forward and comes back, on a solid bar, when you scroll up
let ly=scrollY;addEventListener('scroll',()=>{const y=scrollY,d=y-ly;if(y<innerHeight*.5){document.body.dataset.bar='open'}else if(Math.abs(d)>5)document.body.dataset.bar=d>0?'away':'solid';if(Math.abs(d)>5)ly=y},{passive:true});
// Everything the scroll loop needs is measured once and remembered, so scrolling never asks the page to lay itself out
document.body.dataset.dock='off';
let P={vh:innerHeight,flies:[],notes:[],solids:[],plan:[0,0],tours:0},done=-1;
function remember(y,vh){
  const box=e=>[y(e),e.offsetHeight];
  P={vh,flies:$$('.fly').map(e=>[...box(e),e.firstElementChild]),notes:$$('.stop:not(.hero):not(.home) .arrive').map(e=>[...box(e),e]),solids:solids.map(e=>[...box(e),e.id==='world'?'night':'page']),plan:box($('#plan')),tours:y($('#tours'))};done=-1;
}
const say=(k,v)=>{if(document.body.dataset[k]!==v)document.body.dataset[k]=v},cl=v=>Math.max(0,Math.min(1,v));
function follow(y){
  const vh=P.vh;
  for(const f of P.flies){const p=(vh*.5+y-f[0])/f[1],o=p<-.2||p>1.2?0:cl(Math.min((p-.16)*7,(.8-p)*7));if(f[3]!==o){f[3]=o;f[2].style.opacity=o}}
  for(const n of P.notes){const b=(n[0]+n[1]-y)/vh,o=b<-.1||b>2.2?0:cl(Math.min((b-.56)*4,(1.75-b)*2.2));if(n[3]!==o){n[3]=o;n[2].style.opacity=o}}
  const at=y+vh*.42,s=P.solids.find(s=>s[0]<=at&&s[0]+s[1]>at);say('tone',s?s[2]:'light');
  const [t,h]=P.plan;say('dock',P.tours-y>vh*.5||(t-y<vh*.6&&t+h-y>vh*.4)?'off':'on');
}
film.onMeasure=remember;film.measure();
(function loop(t){glide?.raf(t);film.frame(t||0);const y=scrollY;if(y!==done){done=y;follow(y)}requestAnimationFrame(loop)})();
if(!still&&matchMedia('(hover:hover) and (pointer:fine)').matches)import('../vendor/lenis.mjs').then(({default:Lenis})=>{
  glide=new Lenis({lerp:.095,wheelMultiplier:1,prevent:n=>!!n.closest?.('dialog')});film.follow=22;
  if(asked&&performance.now()-asked[1]<1500)go(asked[0]); // a jump was already under way: finish it
  dlg.addEventListener('close',()=>glide.start());new MutationObserver(()=>dlg.open&&glide.stop()).observe(dlg,{attributes:true,attributeFilter:['open']});
  document.addEventListener('click',e=>{const l=e.target.closest('a[href^="#"]'),to=l&&$(l.getAttribute('href'));if(!to||e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();history.pushState(null,'',l.getAttribute('href'));requestAnimationFrame(()=>go(to))});
}).catch(()=>{});
const path=$('#lp0'),L=path.getTotalLength(),jet=$('#lj'),bar=$('#lp1');let shown=0,goal=0;
const fin=()=>document.body.classList.add('ready');
film.start(v=>goal=Math.max(goal,v)).catch(()=>goal=1);
(function fly(){shown+=(goal-shown)*.09+.0015;shown=Math.min(shown,goal);if(goal===1&&shown>.985)shown=1;const a=path.getPointAtLength(L*shown),b=path.getPointAtLength(Math.min(L,L*shown+1)),c=path.getPointAtLength(Math.max(0,L*shown-1));bar.style.strokeDasharray=`${shown} 1`;jet.setAttribute('transform',`translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y-c.y,b.x-c.x)*57.3}) scale(1.2)`);
  if(shown>=1)fin();else requestAnimationFrame(fly)})();
setTimeout(fin,9000);
window.__film=film; // handy for checking the film from the console
