/* VIVA site-wide: Newbie/Pro mode (term lens + pro details), page transitions, keyboard nav,
   hash copy, magnetic buttons, landing git-log rows, product dialog buttons. */
(()=>{
const PAGE=window.VIVA_PAGE||'home', $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ORDER=['origin','pivot','product','ai','impact','team'];
const UP=PAGE==='home'?'':'../';
const href=p=>p==='home'?UP+'index.html':UP+p+'/index.html';

/* ---------- toast ---------- */
const toast=document.createElement('div');toast.className='vtoast';document.body.appendChild(toast);let tt;
function say(html){toast.innerHTML=html;toast.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>toast.classList.remove('on'),2200)}






/* ---------- perf: pause decorative animations that are off screen ---------- */
(function(){if(!window.IntersectionObserver)return;
 const els=$$(PAGE==='home'?'#ch,footer':'.hero,.t6hero,section,.band,.pn,.t6end');
 const io=new IntersectionObserver(es=>es.forEach(e=>{const on=e.isIntersecting;e.target.classList.toggle('voff',!on);
  e.target.querySelectorAll('svg').forEach(s=>{try{on?s.unpauseAnimations():s.pauseAnimations()}catch(_){}})}),{rootMargin:'150px 0px'});
 els.forEach(e=>io.observe(e));
})();



/* ---------- perf: origin water ripple stepped at ~12 fps, only while visible ---------- */
if(PAGE==='origin'&&!RM){const off=document.querySelector('#water feOffset'),ice=document.querySelector('.ice2');
 if(off&&ice){let vis=false,t0=performance.now();new IntersectionObserver(e=>{vis=e[0].isIntersecting}).observe(ice);
  setInterval(()=>{if(!vis||document.hidden)return;const t=(performance.now()-t0)/10000;off.setAttribute('dx',(-60+60*Math.cos(t*Math.PI*2)).toFixed(1))},85);}}

/* ---------- desktop scale: fixed 1440 layout always fills the window ---------- */
if(PAGE!=='home'){const zf=()=>{if(innerWidth<768){document.body.style.setProperty('--z',1);return}
 const w=document.documentElement.clientWidth||innerWidth;document.body.style.setProperty('--z',(w/1440).toFixed(5))};
 zf();addEventListener('resize',zf);addEventListener('load',zf);setTimeout(zf,300);}

/* ---------- mobile (<768): chapter menu + scaled figures ---------- */
const FIT={origin:[['.hero .hv2',1280],['.desk',1280],['.ice2',900],['.two .mc',632]],
 pivot:[['.hero .gh',820]],
 product:[['.hero .stage',1280],['.pl4 .mainapp',968],['.sf2 .dstage',840],['.lf .mach',780]],
 ai:[['.hero .stage',1280],['.pl42 .pdesk2',900]],
 impact:[['.hero .stage',1280]],
 team:[['.t6hv',1280]]};
const MOBQ=matchMedia('(max-width:767px)');
document.documentElement.dataset.page=PAGE;
if(PAGE!=='home'){document.documentElement.classList.add('vch');
 const nav=$('.nav'),row=nav&&nav.querySelector('.row');
 if(row&&!row.querySelector('.mnu')){const mb=document.createElement('button');mb.className='mnu';mb.type='button';mb.setAttribute('aria-label','Chapters');mb.innerHTML='ls <i>▾</i>';row.appendChild(mb);
  mb.addEventListener('click',e=>{e.stopPropagation();nav.classList.toggle('open')});document.addEventListener('click',e=>{if(!nav.contains(e.target))nav.classList.remove('open')});}
 const fits=[];
 (FIT[PAGE]||[]).forEach(([sel,w])=>$$(sel).forEach(el=>fits.push([null,el,w])));
 function fit(){const on=MOBQ.matches;fits.forEach(f=>{let [wr,el,w]=f;
  if(!on){if(wr){wr.parentNode.insertBefore(el,wr);wr.remove();f[0]=null;el.classList.remove('vfi');el.style.width='';el.style.transform=''}return}
  if(!wr){wr=document.createElement('div');wr.className='vfit';el.parentNode.insertBefore(wr,el);wr.appendChild(el);f[0]=wr}
  el.classList.add('vfi');el.style.width=w+'px';const s=wr.clientWidth/w;el.style.transform=`scale(${s})`;wr.style.height=Math.ceil(el.offsetHeight*s)+'px'})}
 fit();addEventListener('resize',fit);addEventListener('load',fit);setTimeout(fit,800);setTimeout(fit,2500);
 if(window.ResizeObserver){const ro=new ResizeObserver(()=>requestAnimationFrame(fit));fits.forEach(f=>ro.observe(f[1]))}
}

/* ---------- PRO technical write-up (B): one popup per chapter ---------- */
const DOC=(window.VIVA_DOCS||{})[PAGE];let docOpen=false;
if(DOC){
 const CH={origin:'01 / Origin',pivot:'02 / Pivot',product:'03 / Product',ai:'04 / AI',impact:'05 / Impact',team:'06 / Team'}[PAGE];
 const m=document.createElement('div');m.className='vdoc';
 m.innerHTML=`<div class="vdw" role="dialog" aria-modal="true" aria-label="Technical notes"><div class="vdt"><i></i><i></i><i></i><span class="m">viva explain --pro · ${CH}</span><button class="vdx m" aria-label="Close">esc ✕</button></div>
 <div class="vdg"><aside class="vda"><div class="vdk m">Contents</div>${DOC.sec.map(s=>`<a data-s="${s[0]}"><span class="m">${s[0]}</span>${s[1]}</a>`).join('')}<div class="vds m">Sources: repo src/main, team presentation, VIVA benchmark</div></aside>
 <div class="vdb"><div class="vdh"><div class="vdk m">Technical notes · ${CH}</div><h2>${DOC.title}</h2><p class="vdl">${DOC.lede}</p></div>${DOC.sec.map(s=>`<section class="vdsec" id="vd-${s[0].replace('.','-')}"><h3><span class="m">${s[0]}</span>${s[1]}</h3>${s[2]}</section>`).join('')}</div></div></div>`;
 document.body.appendChild(m);
 const body=m.querySelector('.vdb'),links=[...m.querySelectorAll('.vda a')];
 const openDoc=sec=>{docOpen=true;m.classList.add('on');document.documentElement.classList.add('vlock');
  const t=sec?m.querySelector('#vd-'+sec.replace('.','-')):null;body.scrollTop=t?t.offsetTop-24:0;spy()};
 const closeDoc=()=>{docOpen=false;m.classList.remove('on');document.documentElement.classList.remove('vlock')};
 function spy(){let cur=links[0];links.forEach(a=>{const t=m.querySelector('#vd-'+a.dataset.s.replace('.','-'));if(t.offsetTop-80<=body.scrollTop)cur=a});links.forEach(a=>a.classList.toggle('on',a===cur))}
 body.addEventListener('scroll',spy,{passive:true});
 links.forEach(a=>a.addEventListener('click',()=>{const t=m.querySelector('#vd-'+a.dataset.s.replace('.','-'));body.scrollTo({top:t.offsetTop-24,behavior:RM?'auto':'smooth'})}));
 m.addEventListener('click',e=>{if(e.target===m||e.target.closest('.vdx'))closeDoc()});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&docOpen)closeDoc()});
 // floating launcher + per-section chips (Pro only)
 const fab=document.createElement('button');fab.className='vfab m';fab.innerHTML='<b>$</b> viva explain --pro <span>↗</span>';fab.addEventListener('click',()=>openDoc());document.body.appendChild(fab);
 $$('section > .sh').forEach((sh,i)=>{const s=DOC.sec[i];if(!s)return;const c=document.createElement('button');c.className='vchip m';c.innerHTML=`explain --pro ${s[0]} ↗`;
  c.addEventListener('click',()=>openDoc(s[0]));const n=sh.querySelector('.n');(n||sh).appendChild(c)});
 window.__vivaOpenDoc=openDoc;
}

/* ---------- term lens (A) ---------- */
const TERMS={'Save Progress':'git commit','Get Updates':'git pull','Upload':'git push','New Version':'git branch','Link a Project':'git remote add','Set up this Project':'git init','Keep Mine':'checkout --ours','Keep Theirs':'checkout --theirs','Pull Preview':'git log ..origin','Review untracked':'git status -u'};
const RX=new RegExp('\\b('+Object.keys(TERMS).sort((a,b)=>b.length-a.length).map(s=>s.replace(/[+]/g,'\\+')).join('|')+')\\b','g');
function wrapTerms(root){const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode(n){const p=n.parentElement;
  if(!p||p.closest('script,style,svg,nav,.tog,[data-k],.vtg,.vt,.vdoc,textarea,input,pre,code'))return 2;RX.lastIndex=0;return RX.test(n.data)?1:2}});
 const ns=[];while(w.nextNode())ns.push(w.currentNode);
 ns.forEach(n=>{const f=document.createDocumentFragment();let last=0;n.data.replace(RX,(m,_,i)=>{f.append(n.data.slice(last,i));
  const s=document.createElement('span');s.className='vt';s.dataset.n=m;s.dataset.p=TERMS[m];s.innerHTML=`<span class="vtx">${m}</span>`;f.append(s);last=i+m.length});
  f.append(n.data.slice(last));n.replaceWith(f)})}
wrapTerms(document.body);
const tip=document.createElement('div');tip.className='vtip m';document.body.appendChild(tip);
document.addEventListener('mouseover',e=>{const t=e.target.closest('.vt');if(!t)return;const pro=document.documentElement.dataset.mode==='pro';
 tip.innerHTML=pro?`<i>newbie</i> ${t.dataset.n}`:`<i>pro</i> ${t.dataset.p}`;const r=t.getBoundingClientRect();
 tip.style.left=(r.left+r.width/2)+'px';tip.style.top=(r.top-8)+'px';tip.classList.add('on')});
document.addEventListener('mouseout',e=>{if(e.target.closest('.vt'))tip.classList.remove('on')});

/* ---------- mode switch ---------- */
const pr=$('.row .pr');
function setMode(m,anim){const pro=m==='p';document.documentElement.dataset.mode=pro?'pro':'newbie';try{localStorage.setItem('vivaMode',m)}catch(e){}
 $$('.vt').forEach((t,i)=>{const go=()=>{t.querySelector('.vtx').textContent=pro?t.dataset.p:t.dataset.n;t.classList.toggle('isp',pro)};
  if(anim&&!RM){t.classList.add('flip');setTimeout(go,170+Math.min(i,20)*18);setTimeout(()=>t.classList.remove('flip'),420+Math.min(i,20)*18)}else go()});
 if(pr)pr.textContent=(pro?'git':'viva')+' ~/case $';
 // chapter toggles (spans) + landing toggle (buttons)
 $$('.tog').forEach(g=>{const it=[...g.children].filter(c=>/newbie|pro/.test(c.textContent.trim()));it.forEach(c=>{const on=(c.textContent.trim()==='pro')===pro;c.classList.toggle('on',on);c.classList.toggle('off',!on)})});
 if(PAGE==='home'){const b=$(`.tog button[data-mode="${m}"]`);if(b&&!b._v){b._v=1;b.click();b._v=0}}
 // product in-app toggles follow the site mode
 $$('.vtg[data-g="mode"]').forEach(g=>{const s=g.querySelectorAll('span')[pro?1:0];if(s&&!s.classList.contains('on'))s.click()});
 if(anim)say(pro?'<b>--mode pro</b> · Git terms on · technical notes unlocked':'<b>--mode newbie</b> · plain words');}
$$('.tog').forEach(g=>{[...g.children].forEach(c=>{const t=c.textContent.trim();if(t!=='newbie'&&t!=='pro')return;c.style.cursor='pointer';
 c.addEventListener('click',()=>{if(c._v)return;setMode(t==='pro'?'p':'n',true)})})});
let saved='n';try{saved=localStorage.getItem('vivaMode')||'n'}catch(e){}
setMode(saved,false);

/* ---------- 1. page transition ---------- */
const ov=document.createElement('div');ov.className='vgo m';ov.innerHTML='<span></span><i></i>';document.body.appendChild(ov);
function go(url,label){if(RM){location.href=url;return}const s=ov.firstChild;const cmd=`cd ${label}`;s.textContent='';ov.classList.add('on');
 let i=0;const step=()=>{s.innerHTML='<b>$</b> '+cmd.slice(0,++i);if(i<cmd.length)setTimeout(step,Math.max(12,260/cmd.length));else setTimeout(()=>location.href=url,140)};setTimeout(step,60)}
function label(u){const m=u.match(/(?:^|\/)(\w+)\/index\.html/);if(!m||u.replace(/^\.\.\//,'')==='index.html')return PAGE==='home'?'~':'..';return (PAGE==='home'?'./':'../')+m[1]}
document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||a.target==='_blank')return;
 const h=a.getAttribute('href');if(!/index\.html(#.*)?$/.test(h))return;e.preventDefault();go(h,label(h))});
addEventListener('pageshow',()=>ov.classList.remove('on'));

/* ---------- 2. keyboard ---------- */
addEventListener('keydown',e=>{if(docOpen)return;if(e.metaKey||e.ctrlKey||e.altKey||/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;
 if(/^[1-6]$/.test(e.key)){const p=ORDER[+e.key-1];if(p!==PAGE)go(href(p),(PAGE==='home'?'./':'../')+p)}
 else if(e.key==='0'||e.key==='h'){if(PAGE!=='home')go(href('home'),'..')}
 else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){const i=ORDER.indexOf(PAGE),j=e.key==='ArrowRight'?(PAGE==='home'?0:i+1):i-1;
  if(PAGE==='home'&&e.key==='ArrowLeft')return;const p=j<0?'home':ORDER[j];if(!p)return;go(href(p),p==='home'?'..':(PAGE==='home'?'./':'../')+p)}
 else if(e.key==='?')hint(true)});
const hb=document.createElement('div');hb.className='vkey m';hb.innerHTML='<b>1–6</b> chapters · <b>← →</b> prev / next · <b>0</b> overview · <b>?</b> help';document.body.appendChild(hb);
function hint(force){hb.classList.add('on');clearTimeout(hb._t);hb._t=setTimeout(()=>hb.classList.remove('on'),force?4000:3200)}
setTimeout(()=>hint(false),1400);

/* ---------- 3. hash copy ---------- */
const HX=/\b(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{7}\b/g;
(function(){const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode(n){const p=n.parentElement;if(!p||p.closest('script,style,.vdoc,.vhash'))return 2;HX.lastIndex=0;return HX.test(n.data)?1:2}});
 const ns=[];while(w.nextNode())ns.push(w.currentNode);
 ns.forEach(n=>{const p=n.parentElement;if(p.closest('svg')){p.classList.add('vhash');p.dataset.h=n.data.match(HX)[0];return}
  const f=document.createDocumentFragment();let last=0;n.data.replace(HX,(m,i)=>{f.append(n.data.slice(last,i));const s=document.createElement('span');s.className='vhash';s.dataset.h=m;s.textContent=m;f.append(s);last=i+m.length});f.append(n.data.slice(last));n.replaceWith(f)})})();
document.addEventListener('click',e=>{const h=e.target.closest('.vhash');if(!h)return;e.preventDefault();e.stopPropagation();const v=h.dataset.h;
 (navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).catch(()=>{const t=document.createElement('textarea');t.value=v;document.body.appendChild(t);t.select();try{document.execCommand('copy')}catch(_){}t.remove()})
 .finally(()=>{say(`<b>copied</b> ${v}`);h.classList.add('cp');setTimeout(()=>h.classList.remove('cp'),600)})},true);

/* ---------- 4. magnetic buttons ---------- */
if(!RM&&matchMedia('(hover:hover)').matches)$$('.b,.pc,.vmag').forEach(el=>{el.classList.add('vm');
 el.addEventListener('mousemove',e=>{const r=el.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,k=el.classList.contains('pc')?.04:.18;
  el.style.setProperty('--mx',x+'px');el.style.setProperty('--my',y+'px');el.style.transform=`translate(${(x-r.width/2)*k}px,${(y-r.height/2)*k}px)`});
 el.addEventListener('mouseleave',()=>{el.style.transform=''})});

/* ---------- 5. landing git log rows ---------- */
if(PAGE==='home'){const DET=[['Brief: help new engineers learn an undocumented repo.','origin'],['Onboarding Buddy (Repo Chat) + Usage Tracking subteams.','origin'],['A mentor line we kept coming back to.','pivot'],['No budget, cold start, already solved, hard to capture.','pivot'],['The question that reset the target user.','pivot'],['First draft commit 2754509 on Apr 2.','product'],['Auto commit message, with a 5 s fallback.','ai'],['Linking never runs git init without asking.','product'],['Main process split into git, db, ipc and ai.','product'],['Every label written four ways: EN/KO × Newbie/Pro.','product'],['Keep mine / keep theirs, with an AI suggestion.','ai'],['Tagged May 8; v0.2.0 release build on May 14.','impact'],['Beyond the Terminal, on 99P Labs.','team'],['Every Git step sits behind a plain button.','product']];
 const rows=$$('#rc .l');rows.forEach((r,i)=>{const d=DET[i];if(!d)return;r.classList.add('vrow');
  const x=document.createElement('div');x.className='vdet';x.innerHTML=`<span>${d[0]}</span><b>cd ./${d[1]} →</b>`;r.appendChild(x);
  r.addEventListener('click',()=>go(href(d[1]),'./'+d[1]))})}

/* ---------- 6. product dialog buttons ---------- */
if(PAGE==='product'){$$('.bigdlg').forEach(dl=>{const k=dl.dataset.d;
 $$('.opt',dl).forEach(o=>o.addEventListener('click',()=>{$$('.opt',dl).forEach(x=>x.classList.remove('sel'));o.classList.add('sel')}));
 const rk=$('.risky',dl);if(rk)rk.addEventListener('click',()=>{rk.classList.toggle('open');say(rk.classList.contains('open')?'<b>risky option shown</b> · still needs danger-mode confirmation':'risky option hidden')});
 $$('.bt2 span',dl).forEach(b=>{b.addEventListener('click',e=>{e.stopPropagation();b.classList.add('prs');setTimeout(()=>b.classList.remove('prs'),180);
  if(!b.classList.contains('pb')&&!b.classList.contains('pk')){say('<b>Cancelled</b> · nothing changed');return}
  const sel=($('.opt.sel b',dl)||{}).textContent||'';
  say({0:`<b>Upload target saved</b> · ${/existing/i.test(sel)?'existing safe branch':'new review branch'}`,1:'<b>Nothing deleted</b> · “main” stays protected',2:'<b>Merged</b> feature → main',3:'<b>Project set up</b> · ready to Save Progress'}[k])})})})}
})();
