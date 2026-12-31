import {TOURS,ABROAD,REGIONS,PHONE} from './data.js';
import {Film} from './film.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],rs=n=>'₹'+n.toLocaleString('en-IN');
const still=matchMedia('(prefers-reduced-motion: reduce)').matches||!!navigator.connection?.saveData;
const go=el=>el.scrollIntoView({behavior:still?'auto':'smooth'}),nights=t=>`${t.nights} night${t.nights>1?'s':''}, ${t.days} days`;
const say=(k,v)=>{if(document.body.dataset[k]!==v)document.body.dataset[k]=v},cl=v=>Math.max(0,Math.min(1,v));
const slug=s=>s.toLowerCase().replace(/[^a-z]+/g,'-'),arrow='<svg aria-hidden="true"><use href="#i-go"/></svg>',wa=t=>`https://wa.me/${PHONE}?text=${encodeURIComponent(t)}`;
// Photos come in three widths; the browser takes the smallest one that still looks sharp
const small=matchMedia('(max-width:760px)').matches,big=p=>`${p}-900.webp`;
const photo=(p,sizes,alt='')=>`<img src="${p}-640.webp" srcset="${p}-480.webp 480w,${p}-640.webp 640w,${p}-900.webp 900w" sizes="${sizes}" alt="${alt}" loading="lazy" decoding="async" width="900" height="1125">`;
const near=(el,fn,margin='900px')=>new IntersectionObserver((e,o)=>{if(e.some(x=>x.isIntersecting)){o.disconnect();fn()}},{rootMargin:margin}).observe(el);
// A label that reads as text but opens the phone's own picker
const spoken=(select,label)=>{const f=()=>label.textContent=select.selectedOptions[0].textContent;select.addEventListener('change',f);f();return f};

/* ---------- journeys: collection, filter, order ---------- */
const FILTERS=[['','All'],['hills','Ooty and Munnar'],['himachal','Himachal'],['agra','Taj Mahal'],['andaman','Andaman'],['honeymoon','Honeymoon'],['budget','Under ₹20,000']];
const fits=(t,f)=>!f||(f==='honeymoon'?/honeymoon/i.test(t.name):f==='budget'?t.price<20000:t.stop===f);
let filter='';const chips=$('#chips'),cards=$('#cards'),sort=$('#sort'),meter=$('#meter');
// on phones the filter is a sentence: show every journey, lowest price first
const fSay=$('#f-say'),ASK={'':'every journey',agra:'the Taj Mahal',andaman:'the Andamans',honeymoon:'honeymoons',budget:'journeys under ₹20,000'};fSay.innerHTML=FILTERS.map(([k,n])=>`<option value="${k}">${ASK[k]||n}</option>`).join('');
fSay.addEventListener('change',()=>{filter=fSay.value;showTours()});
chips.innerHTML=FILTERS.map(([k,n])=>`<button data-f="${k}">${n}</button>`).join('');
function showTours(){
  const o={low:(a,b)=>a.price-b.price,short:(a,b)=>a.nights-b.nights,long:(a,b)=>b.nights-a.nights}[sort.value],list=TOURS.filter(t=>fits(t,filter));if(o)list.sort(o);
  [...chips.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===filter));cards.classList.toggle('all',!filter);fSay.value=filter;$('#s-f').textContent=fSay.selectedOptions[0].textContent;
  cards.innerHTML=list.map((t,i)=>`<button class="trip" data-tour="${t.id}"><span class="fr">${photo('img/t/'+t.img,!i&&!filter?'(max-width:1060px) 300px, 46vw':'(max-width:1060px) 300px, 23vw')}</span><strong>${t.name}</strong><small>${t.route.join(', ')}</small><span class="pr">${nights(t)}, ${rs(t.price)} per person</span></button>`).join('');
  cards.scrollLeft=0;requestAnimationFrame(gauge);
}
let mDue=false;
function gauge(){
  mDue=false;const c=cards.firstElementChild;if(!c)return;const n=cards.children.length,step=n>1?cards.children[1].offsetLeft-c.offsetLeft:1,i=Math.min(n,Math.round(cards.scrollLeft/step)+1),end=cards.scrollLeft+cards.clientWidth>=cards.scrollWidth-4,k=end?n:i;
  const seen=Math.max(1,Math.floor((cards.clientWidth-c.offsetLeft)/step+.06)),first=end?Math.max(1,n-seen+1):i,wide=seen>1;
  meter.hidden=n<2||cards.scrollWidth<=cards.clientWidth+4;$('#meter i').style.setProperty('--w',(wide?Math.min(n,first+seen-1):k)/n);$('#meter span').textContent=wide?`${first} to ${Math.min(n,first+seen-1)} of ${n}`:`${k} of ${n}`;
  $('.ar[data-dir="-1"]').disabled=cards.scrollLeft<4;$('.ar[data-dir="1"]').disabled=end;
}
cards.addEventListener('scroll',()=>{if(!mDue){mDue=true;requestAnimationFrame(gauge)}},{passive:true});
const pace=()=>cards.children.length>1?cards.children[1].offsetLeft-cards.children[0].offsetLeft:cards.clientWidth,glide=x=>cards.scrollTo({left:x,behavior:still?'auto':'smooth'});
meter.addEventListener('click',e=>{const b=e.target.closest('.ar');if(b)glide((Math.round(cards.scrollLeft/pace())+b.dataset.dir*2)*pace())});
{ // with a mouse the deck can be dragged and thrown; a drag never counts as a click
  let d=null;
  cards.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&!e.button)d={x:e.clientX,s:cards.scrollLeft,v:0,t:e.timeStamp,l:e.clientX,on:false}});
  cards.addEventListener('pointermove',e=>{if(!d)return;const m=e.clientX-d.x;if(!d.on&&Math.abs(m)>6){d.on=true;cards.setPointerCapture(e.pointerId);cards.classList.add('drag')}if(d.on){d.v=.6*d.v+.4*(e.clientX-d.l)/Math.max(1,e.timeStamp-d.t);d.l=e.clientX;d.t=e.timeStamp;cards.scrollLeft=d.s-m}});
  const drop=()=>{if(d?.on){const x=Math.round((cards.scrollLeft-d.v*260)/pace())*pace();glide(x);setTimeout(()=>cards.classList.remove('drag'),still?0:520);const stop=e=>{e.stopPropagation();e.preventDefault()};addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>removeEventListener('click',stop,true),60)}d=null};
  cards.addEventListener('pointerup',drop);cards.addEventListener('pointercancel',drop);cards.addEventListener('dragstart',e=>e.preventDefault());
}
chips.addEventListener('click',e=>{const b=e.target.closest('button');if(b){filter=b.dataset.f;showTours();b.scrollIntoView({behavior:still?'auto':'smooth',inline:'center',block:'nearest'})}});
sort.addEventListener('change',showTours);spoken(sort,$('#s-sort'));showTours();
// each destination in the film offers its own journeys, lowest price first
$$('[data-picks]').forEach(box=>{
  const stop=box.dataset.picks,l=TOURS.filter(t=>t.stop===stop).sort((a,b)=>a.price-b.price);
  box.innerHTML=`<div class="ph1"><b>${l.length} journeys from ${rs(l[0].price)}</b><a href="#tours" data-filter="${stop}">Compare all</a></div><div class="rail">${l.map(t=>`<button class="pick" data-tour="${t.id}"><img src="img/t/${t.img}-480.webp" alt="" width="96" height="120" loading="lazy" decoding="async"><span><b>${t.name}</b><small>${t.nights} night${t.nights>1?'s':''}, <strong>${rs(t.price)}</strong></small></span></button>`).join('')}</div>`;
});
$$('[data-filter]').forEach(a=>a.addEventListener('click',()=>{filter=a.dataset.filter;showTours()}));

/* ---------- a journey, full screen ---------- */
// The tapped photo grows into the page; the phone's Back button closes it; every journey has its own link
const dlg=$('#tour'),pic=r=>['kerala','kashmir','rajasthan'].includes(r.img)?'img/d/'+r.img:'img/t/'+r.img;
let from=null,pushed=false,closing=false;
// a newer transition may replace a running one; that is fine and not an error
const move=change=>{const t=document.startViewTransition(change);t.ready.catch(()=>{});t.finished.catch(()=>{});return t},plain=still||!document.startViewTransition;
function morph(img,change){
  if(plain)return change();
  if(img)img.style.viewTransitionName='journey';
  move(()=>{if(img)img.style.viewTransitionName='';change()});
}
const seenOn=img=>{if(!img?.isConnected)return null;const r=img.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth?img:null};
function page(html,hash,img){
  if(closing)return;
  const fill=()=>{dlg.innerHTML=html;if(!dlg.open)dlg.showModal();dlg.scrollTop=0;dlg.querySelector('.dd').scrollTop=0;dlg.querySelector('.x').blur()};
  if(dlg.open){history.replaceState({j:1},'','#'+hash);return fill()}
  from=img;history.pushState({j:1},'','#'+hash);pushed=true;
  morph(img,()=>{if(location.hash==='#'+hash)fill()}); // unless Back was pressed in the same moment
}
function shut(back=true){
  if(!dlg.open||closing)return;
  if(plain)dlg.close();
  else{
    closing=true;const target=seenOn(from),hero=dlg.querySelector('.di img');
    move(()=>{if(hero)hero.style.viewTransitionName='none';dlg.close();closing=false;if(target)target.style.viewTransitionName='journey'}).finished.finally(()=>{if(target)target.style.viewTransitionName=''}).catch(()=>{});
  }
  const p=pushed;pushed=false;if(back&&p)history.back();else if(back)history.replaceState(null,'',location.pathname);
}
addEventListener('popstate',()=>{if(dlg.open&&!closing){pushed=false;shut(false)}});
dlg.addEventListener('cancel',e=>{e.preventDefault();shut()});
function journey(id,img){
  const t=TOURS.find(x=>x.id===id);if(!t)return;const at=TOURS.indexOf(t),next=TOURS[(at+1)%TOURS.length],prev=TOURS.at(at-1);
  page(`<button class="x" aria-label="Close"></button><div class="di"><img src="${big('img/t/'+t.img)}" alt=""></div><div class="dd"><h2 id="t-name">${t.name}</h2><p>${t.about}</p>
    <dl class="key"><div><dt>Length</dt><dd>${nights(t)}</dd></div><div><dt>Stay</dt><dd>${t.hotel}</dd></div><div><dt>Party</dt><dd>10 to 20 people</dd></div></dl>
    <h3>Day by day</h3><ol>${t.plan.map((d,i)=>`<li><b>${i+1}</b><span>${d}</span></li>`).join('')}</ol>
    <p class="inc">Breakfast and dinner, a car, and a guide who speaks English, Telugu and Hindi are included.</p>
    <button class="next" data-next="${next.id}" data-prev="${prev.id}"><span>Next journey<b>${next.name}</b></span><img src="img/t/${next.img}-480.webp" alt="" width="150" height="110" loading="lazy" decoding="async"></button>
    <div class="bar"><p><b>${rs(t.price)}</b><small>per person</small></p><a class="btn line" target="_blank" rel="noopener" aria-label="Ask on WhatsApp" href="${wa(`Hello SaiVeena, I would like to know more about the "${t.name}" tour.`)}"><svg class="g" aria-hidden="true"><use href="#i-wa"/></svg>Ask</a><a class="btn dark" href="#plan" data-want="${t.name}">Enquire</a></div></div>`,'tour-'+t.id,img);
}
function region(name,img){
  const r=REGIONS.find(x=>x.name===name);if(!r)return;
  page(`<button class="x" aria-label="Close"></button><div class="di"><img src="${r.img?big(pic(r)):'img/w-0-s.webp'}" alt=""></div><div class="dd"><h2 id="t-name">${r.name}</h2><p>Choose a route and we will send you a price and a day-by-day plan for your dates.</p><ul class="rl">${r.tours.map(t=>`<li><button data-want="${r.name}: ${t}">${t}</button></li>`).join('')}</ul></div>`,'place-'+slug(r.name),img);
}
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-tour]'),r=e.target.closest('[data-region]');if(t)journey(t.dataset.tour,t.querySelector('img'));if(r)region(r.dataset.region,r.querySelector('img'));
});
addEventListener('keydown',e=>{const n=dlg.open&&dlg.querySelector('.next');if(n&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();morph(null,()=>journey(e.key==='ArrowRight'?n.dataset.next:n.dataset.prev))}});
dlg.addEventListener('click',e=>{if(e.target.closest('.x'))shut();const n=e.target.closest('[data-next]');if(n)morph(null,()=>journey(n.dataset.next))});

/* ---------- more of India ---------- */
$('#places').innerHTML=REGIONS.filter(r=>r.img).map(r=>`<button class="place" data-region="${r.name}">${photo(pic(r),'(max-width:760px) 270px, 30vw')}<span><b>${r.name}</b><small>${r.tours.length} routes</small><em>${r.tours.join(', ')}</em></span></button>`).join('');
$('#places').insertAdjacentHTML('afterend',`<div class="also">${REGIONS.filter(r=>!r.img).map(r=>`<button data-region="${r.name}">${r.name}</button>`).join('')}</div>`);

/* ---------- services ---------- */
const SV=[['Flights','Flight tickets','flight','Domestic and international, with help when dates change'],['Trains','Train tickets','train','Sleeper and AC e-tickets, and help with Tatkal'],['Hotels','Hotel booking','hotel','From homestays to luxury resorts'],['Coaches','Coach or bus','coach','A few seats, or the whole coach for your group'],['Cars','Taxi','car','Airport pickups, day hire and long journeys'],['Money exchange','Money exchange','','Western Union requests at our Puttaparthi office']];
$('#sv').innerHTML=SV.map(([n,w,,d],k)=>`<li><a href="#plan" data-want="${w}" data-k="${k}"><b>${n}</b><span>${d}</span>${arrow}</a></li>`).join('');
{
  // wide screens: point at a service to see it. Phones: one full-screen picture that moves through the services until you choose
  const mq=matchMedia('(max-width:760px)'),box=$('#sv-pic'),list=$('#sv'),rows=[...list.querySelectorAll('a')],cta=$('#sv-go');let at=-1,timer=0,chosen=false;
  box.innerHTML=SV.map(([,,i])=>`<img alt="" decoding="async" data-src="${i?big('img/t/'+i):mq.matches?'img/m-1.webp':'img/w-1-s.webp'}">`).join('');const im=[...box.children],load=k=>{const x=im[k%im.length];if(x.dataset.src){x.src=x.dataset.src;delete x.dataset.src}return x};
  const on=k=>{if(k===at)return;at=k;const x=load(k);(x.complete?Promise.resolve():x.decode().catch(()=>{})).then(()=>{if(at===k)im.forEach((y,j)=>y.classList.toggle('on',j===k))});rows.forEach((r,j)=>r.classList.toggle('on',j===k));cta.dataset.want=SV[k][1];cta.innerHTML=`Arrange ${SV[k][0].toLowerCase()}${arrow}`};
  cta.innerHTML=`Arrange flights${arrow}`;near($('#services'),()=>on(0));
  const f=e=>{const a=e.target.closest('[data-k]');if(a&&!mq.matches)on(+a.dataset.k)};list.addEventListener('pointerover',f);list.addEventListener('focusin',f);
  list.addEventListener('click',e=>{const a=e.target.closest('[data-k]');if(!a||!mq.matches)return;e.preventDefault();e.stopPropagation();chosen=true;clearInterval(timer);on(+a.dataset.k)});
  new IntersectionObserver(([e])=>{clearInterval(timer);if(e.isIntersecting&&mq.matches&&!chosen&&!still)timer=setInterval(()=>{on((at+1)%SV.length);load(at+1)},3400)},{threshold:.5}).observe($('#services'));
}

/* ---------- beyond India ---------- */
let world=null,moved=0;const names=$('#names'),card=$('#card');
names.innerHTML=ABROAD.map((c,i)=>`<button data-i="${i}" aria-pressed="false">${c.name}</button>`).join('');
// Phones: the names are a wheel. Swipe it, the name in the middle is chosen and the globe turns to it
const wheel=matchMedia('(max-width:760px)');let now=0,aim=null,settle=0,mids=null;
const light=i=>[...names.children].forEach((x,k)=>x.setAttribute('aria-pressed',k===i)),middle=()=>mids??=[...names.children].map(b=>b.offsetLeft+b.offsetWidth/2);
addEventListener('resize',()=>mids=null);document.fonts?.ready.then(()=>mids=null);
function country(i,follow){
  const c=ABROAD[i],b=names.children[i];now=i;light(i);
  if(follow&&names.scrollWidth>names.clientWidth){aim=i;names.scrollTo({left:wheel.matches?middle()[i]-names.clientWidth/2:b.offsetLeft-22,behavior:still?'auto':'smooth'})}
  card.innerHTML=`${photo('img/d/'+c.id,'(max-width:760px) 150px, (max-width:1060px) 370px, 330px',c.name)}<div><h3>${c.name}</h3><ul>${c.tours.map(t=>`<li><button data-want="${c.name}: ${t}">${t}</button></li>`).join('')}</ul></div>`;
}
names.addEventListener('pointerdown',()=>aim=null);
{let t=0;names.addEventListener('pointerover',e=>{clearTimeout(t);const b=e.target.closest('button');if(!b||e.pointerType!=='mouse'||wheel.matches)return;const i=+b.dataset.i;if(i!==now)t=setTimeout(()=>{country(i);world?.select(i,true)},130)});names.addEventListener('pointerleave',()=>clearTimeout(t))}
names.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;country(+b.dataset.i,true);world?.select(+b.dataset.i,true)});
names.addEventListener('scroll',()=>{
  if(!wheel.matches)return;const x=names.scrollLeft+names.clientWidth/2;let k=0,d=1e9;middle().forEach((m,i)=>{const v=Math.abs(m-x);if(v<d){d=v;k=i}});if(aim===null)light(k);
  clearTimeout(settle);settle=setTimeout(()=>{if(aim!==null){aim=null;return}if(k!==now){country(k);world?.select(k,true)}},140);
},{passive:true});
country(0);
near($('#world'),async()=>{
  // the globe is heavy to start: wait for a moment when nobody is scrolling
  while(performance.now()-moved<220)await new Promise(r=>setTimeout(r,120));
  import('./globe.js').then(m=>m.globe($('#globe'),$('#pin'),ABROAD,i=>country(i,true),()=>performance.now()-moved<90)).then(w=>world=w).catch(()=>$('.ball').remove());
},'1400px');

/* ---------- enquiry ---------- */
const to=$('#f-to'),opt=(v,l=v)=>`<option value="${v}">${l}</option>`,group=(l,o)=>`<optgroup label="${l}">${o}</optgroup>`;
to.innerHTML=group('Journeys with a price',TOURS.map(t=>opt(t.name)).join(''))+group('More of India',REGIONS.flatMap(r=>r.tours.map(t=>opt(`${r.name}: ${t}`))).join(''))+group('Beyond India',ABROAD.flatMap(r=>r.tours.map(t=>opt(`${r.name}: ${t}`))).join(''))+group('Services',SV.map(s=>opt(s[1])).join(''))+opt('Something else');
{const d=new Date;d.setDate(1);$('#f-when').innerHTML=opt('Any time')+Array.from({length:12},()=>{const o=opt(d.toLocaleDateString('en-IN',{month:'long',year:'numeric'}));d.setMonth(d.getMonth()+1);return o}).join('')}
let people=2,seen=false;const F={when:$('#f-when'),name:$('#f-name'),from:$('#f-from'),note:$('#f-note')};
function pass(){
  const v=to.value,t=TOURS.find(x=>x.name===v),head=v.split(':')[0],ab=ABROAD.find(c=>c.name===head),rg=REGIONS.find(c=>c.name===head),sv=SV.find(s=>s[1]===v)?.[2],name=v.includes(': ')?v.split(': ')[1]:v,has=k=>F[k].value.trim(),party=`${people} ${people>1?'people':'person'}`;
  if(seen)$('#p-img').style.backgroundImage=`url(${t?big('img/t/'+t.img):ab?big('img/d/'+ab.id):rg?.img?big(pic(rg)):sv?big('img/t/'+sv):'img/w-0-s.webp'})`;
  $('#p-to').textContent=name;$('#p-from').textContent=has('from')||'Your city';$('#p-when').textContent=F.when.value;$('#p-n').textContent=party;$('#f-n').textContent=people;$('#p-len').textContent=t?nights(t):'As you wish';
  $('#p-label').textContent=t?`Listed price for ${people}`:'Price';$('#p-price').textContent=$('#d-price').textContent=t?rs(t.price*people):'On request';$('#p-each').textContent=t?`${rs(t.price)} per person. We confirm the final price.`:'We reply with a price for your dates.';$('#d-note').textContent=`${name}, ${party}`;
  $('#send').href=$('#d-send').href=wa([`Hello SaiVeena, I would like to plan a trip.`,`Trip: ${v}`,`When: ${F.when.value}`,`Travellers: ${people}`,has('from')&&`From: ${has('from')}`,has('name')&&`Name: ${has('name')}`,has('note')&&`Notes: ${has('note')}`].filter(Boolean).join('\n'));
}
near($('#plan'),()=>{seen=true;pass()});
$('#form').addEventListener('input',pass);$('#form').addEventListener('submit',e=>e.preventDefault());
$('#less').onclick=()=>{people=Math.max(1,people-1);pass()};$('#plus').onclick=()=>{people=Math.min(60,people+1);pass()};
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-want]');if(!b)return;to.value=b.dataset.want;pass();e.preventDefault();
  if(dlg.open){pushed=false;from=null;history.replaceState(null,'','#plan');dlg.close();$('#plan').scrollIntoView()}else go($('#plan'));
});
// keep a half-filled form when the page is refreshed by a new version
const hot=self.claude?.hot,boot=d=>{if(d?.to){to.value=d.to;people=d.people;for(const k in F)if(d[k])F[k].value=d[k]}pass()};
hot?.snapshot?.(()=>({to:to.value,people,when:F.when.value,name:F.name.value,from:F.from.value,note:F.note.value}));hot?.ready?hot.ready(boot):boot(hot?.data);

/* ---------- the opening sentence: take the two of us to ... ---------- */
const PARTY=[[1,'me'],[2,'the two of us'],[3,'the three of us'],[4,'the four of us'],[5,'the five of us'],[6,'the six of us'],[8,'our group of 8'],[10,'our group of 10'],[15,'our group of 15'],[20,'our group of 20']],THE={agra:'the Taj Mahal',andaman:'the Andamans',Maldives:'the Maldives'};
const q=$('#q-to'),qn=$('#q-n');qn.innerHTML=PARTY.map(([n,l])=>opt(n,l)).join('');qn.value=2;
q.innerHTML=group('India, with prices',FILTERS.slice(1,5).map(([k,n])=>opt('f:'+k,THE[k]||n)).join(''))+group('More of India',REGIONS.map(r=>opt('r:'+r.name,r.name)).join(''))+group('Beyond India',ABROAD.map((c,i)=>opt('w:'+i,THE[c.name]||c.name)).join(''));
q.value='f:himachal';spoken(q,$('#s-to'));spoken(qn,$('#s-n'));
$('#find').addEventListener('submit',e=>{
  e.preventDefault();people=+qn.value;const k=q.value[0],v=q.value.slice(2);
  if(k==='f'){filter=v;showTours();go($('#tours'))}
  if(k==='w'){country(+v,true);world?.select(+v,true);go($('#world'))}
  if(k==='r')region(v);
  pass();
});

/* ---------- menu ---------- */
const menu=$('#menu'),nav=o=>{document.body.classList.toggle('nav-open',o);menu.setAttribute('aria-expanded',o);menu.setAttribute('aria-label',o?'Close menu':'Menu')};
menu.onclick=()=>nav(!document.body.classList.contains('nav-open'));$('#nav').addEventListener('click',e=>e.target.closest('a')&&nav(false));addEventListener('keydown',e=>e.key==='Escape'&&nav(false));

/* ---------- film ---------- */
const W=(t,c,w,m)=>({t,c,w,m});
const KEYS=[
  {name:'Above the clouds',shade:.55},
  {name:'Puttaparthi',shade:.9,word:W('PUTTAPARTHI',['#fffaf3','#ffdcbd'],{x:[.03,.95],y:.375},{x:[.03,.97],y:.47})},
  {name:'Ooty and Munnar',shade:1,word:W('OOTY & MUNNAR',['#174a2b','#2f6d3f'],{x:[.03,.615],y:.36},{x:[.05,.95],y:.352,t:'OOTY &\nMUNNAR'})},
  {name:'Himachal',shade:.95,word:W('HIMACHAL',['#ffffff','#e2f1fb'],{x:[.03,.47],y:.18},{x:[.03,.97],y:.3})},
  {name:'Agra',shade:1,word:W('AGRA',['#8f3f10','#c9793c'],{x:[.37,.94],y:.45},{x:[.08,.92],y:.375})},
  {name:'Andaman',shade:.9,word:W('ANDAMAN',['#fffaf0','#ffe0bd'],{x:[.05,.71],y:.284},{x:[.04,.96],y:.38})},
  {name:'Home again',shade:.6},
];
const route=$('#route'),ids=['clouds','puttaparthi','hills','himachal','agra','andaman','contact'];
route.innerHTML=KEYS.map((k,i)=>`<a href="#${ids[i]}"><span>${k.name}</span><i></i></a>`).join('');
document.body.classList.add('names-drawn');
const film=new Film($('#film'),{keys:KEYS,still,onKey(k){[...route.children].forEach((a,i)=>i===k?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));$('.shade').style.setProperty('--shade',KEYS[k].shade)}});

// With a mouse, the place name drifts a little behind the scenery as you move: the scene gains depth
if(!still&&matchMedia('(hover:hover) and (pointer:fine)').matches){
  const el=$('#film').style;let tx=0,ty=0,x=0,y=0,run=false;
  const drift=()=>{x+=(tx-x)*.07;y+=(ty-y)*.07;if(document.body.dataset.tone==='light'){el.setProperty('--dx',x.toFixed(3));el.setProperty('--dy',y.toFixed(3))}if(Math.abs(tx-x)+Math.abs(ty-y)>.004)requestAnimationFrame(drift);else run=false};
  addEventListener('pointermove',e=>{if(document.body.dataset.tone!=='light')return;tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;if(!run){run=true;requestAnimationFrame(drift)}},{passive:true});
}

/* ---------- following the page ---------- */
// Everything the scroll loop needs is measured once and remembered, so scrolling never asks the page to lay itself out
const solids=$$('[data-solid]');let P={vh:innerHeight,flies:[],notes:[],solids:[],plan:[0,0],send:0,tours:0},ly=scrollY;
film.onMeasure=(y,vh)=>{
  const box=e=>[y(e),e.offsetHeight],sent=$('#send').getBoundingClientRect().top+scrollY;
  P={vh,flies:$$('.fly').map(e=>[...box(e),e.firstElementChild]),notes:$$('.stop:not(.hero):not(.home) .arrive').map(e=>[...box(e),e]),solids:solids.map(e=>[...box(e),/world|plan/.test(e.id)?'night':'page']),plan:box($('#plan')),home:y($('#reach'))-vh*.5,svc:wheel.matches?box($('#services')):null,send:sent,tours:y($('#tours'))};
};
film.measure();
function follow(y){
  const vh=P.vh,d=y-ly;
  // the header steps aside while you travel forward, returns when you scroll up, and never covers a title after a jump
  if(y<vh*.5)say('bar','open');else if(Math.abs(d)>5)say('bar',d>0||d<-vh*.7?'away':'solid');if(Math.abs(d)>5)ly=y;
  for(const f of P.flies){const p=(vh*.5+y-f[0])/f[1],o=p<-.2||p>1.2?0:cl(Math.min((p-.16)*7,(.8-p)*7));if(f[3]!==o){f[3]=o;f[2].style.opacity=o}}
  for(const n of P.notes){const b=(n[0]+n[1]-y)/vh,o=b<-.1||b>2.2?0:cl(Math.min((b-.56)*4,(1.75-b)*2.2));if(n[3]!==o){n[3]=o;n[2].style.opacity=o;n[2].style.visibility=o?'':'hidden'}}
  const at=y+vh*.42,s=P.solids.find(s=>s[0]<=at&&s[0]+s[1]>at);say('tone',s?s[2]:'light');
  // phone bar: hidden during the film, contact after it, a running price while the enquiry is filled in
  const [t,h]=P.plan,inPlan=t-y<vh*.55&&t+h-y>vh*.35;const v=P.svc,full=v&&v[0]-y<vh*.4&&v[0]+v[1]-y>vh*.6; // the services screen has its own button
  say('dock',P.tours-y>vh*.5||full||P.home-y<vh*.45?'off':inPlan?(P.send-y<vh-40?'off':'plan'):'on');
}
let due=false;const tick=()=>{due=false;const y=scrollY;film.update(y);follow(y)};
addEventListener('scroll',()=>{moved=performance.now();if(!due){due=true;requestAnimationFrame(tick)}},{passive:true});tick();
const rise=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle('in',e.isIntersecting)),{rootMargin:'0px 0px -22% 0px',threshold:.3});$$('.stop:not(.home) .arrive').forEach(a=>rise.observe(a));
const enter=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');enter.unobserve(e.target)}}),{rootMargin:'0px 0px -9% 0px'});$$('.rv,.un').forEach(a=>enter.observe(a));

/* ---------- take-off ---------- */
const path=$('#lp0'),L=path.getTotalLength(),jet=$('#lj'),bar=$('#lp1');let shown=0,goal=0;
const fin=()=>document.body.classList.add('ready');
film.start(v=>goal=Math.max(goal,v)).catch(()=>goal=1);
(function fly(){
  shown=Math.min(goal,shown+(goal-shown)*.09+.0015);if(goal===1&&shown>.985)shown=1;
  const at=k=>path.getPointAtLength(Math.max(0,Math.min(L,L*shown+k))),a=at(0),b=at(1),c=at(-1);bar.style.strokeDasharray=`${shown} 1`;jet.setAttribute('transform',`translate(${a.x} ${a.y}) rotate(${Math.atan2(b.y-c.y,b.x-c.x)*57.3}) scale(1.1)`);
  if(shown>=1)fin();else requestAnimationFrame(fly);
})();
setTimeout(fin,9000);
// a shared link such as #tour-himachal opens that journey
if(location.hash.startsWith('#tour-'))journey(location.hash.slice(6));
if(location.hash.startsWith('#place-')){const r=REGIONS.find(r=>'#place-'+slug(r.name)===location.hash);if(r)region(r.name)}
window.__film=film; // handy for checking the film from the console
