const KEY='kseb-v1',$=s=>document.querySelector(s);
let D,S,tab='Home',mod='I',find='',card=null,quiz=null;
const blank=()=>({st:{},note:{},mark:{},tries:[],weeks:[]});
try{S={...blank(),...JSON.parse(localStorage.getItem(KEY))}}catch(e){S=blank()}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){alert('Could not save. Export a backup now.')}};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const today=()=>new Date().toLocaleDateString('en-CA');
const age=d=>Math.round((new Date(today())-new Date(d))/864e5);
const pct=(a,b)=>b?Math.round(100*a/b):0;
const btn=(label,act,arg='',on)=>`<button class="${on?'on':''}" data-a="${act}" data-x="${esc(arg)}">${label}</button>`;
const box=h=>`<div class="c">${h}</div>`;
const done=t=>S.st[t.id]?.s==='Completed';
// revision due after 1, 7 and 30 days
const due=t=>{const x=S.st[t.id];return x?.d&&done(t)&&[1,7,30].some((n,i)=>i===x.r&&age(x.d)>=n)};

const views={
Home(){const n=D.topics.length,c=D.topics.filter(done).length,d=D.topics.filter(due),ok=S.tries.filter(x=>x.ok).length;
 const weak={};S.tries.filter(x=>!x.ok).forEach(x=>weak[x.t]=(weak[x.t]||0)+1);
 return `<h2>Progress</h2>`+box(`${c} of ${n} subtopics (${pct(c,n)}%)<progress max="${n}" value="${c}"></progress>Accuracy: ${S.tries.length?pct(ok,S.tries.length)+'%':'no attempts yet'}<br>Formulas memorised: ${D.formulas.filter(f=>S.mark[f.id]).length}/${D.formulas.length}`)+
 box(['I','II','III','IV','V','VI'].map(m=>{const a=D.topics.filter(t=>t.m===m),k=a.filter(done).length;return `Module ${m}: ${k}/${a.length}<progress max="${a.length}" value="${k}"></progress>`}).join(''))+
 box(`<b>Revision due (${d.length})</b>`+d.map(t=>`<p>${esc(t.s)} ${btn('Revised','rev',t.id)}</p>`).join(''))+
 box('<b>Weak topics</b><br>'+(Object.entries(weak).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([t,k])=>esc(t)+' ('+k+' wrong)').join('<br>')||'None recorded'))},
Syllabus(){return `<h2>Syllabus</h2>`+['I','II','III','IV','V','VI'].map(m=>btn(m,'mod',m,m===mod)).join('')+
 D.topics.filter(t=>t.m===mod).map(t=>box(`<small>${esc(t.t)}</small><br><b>${esc(t.s)}</b><br>${esc(t.w)}<br><select data-st="${t.id}">${['Not Started','In Progress','Completed'].map(o=>`<option ${o===(S.st[t.id]?.s||'Not Started')?'selected':''}>${o}</option>`).join('')}</select> ${btn('★','mark',t.id,S.mark[t.id])}<small> ${S.st[t.id]?.d||''}</small><textarea data-note="${t.id}" placeholder="Notes">${esc(S.note[t.id])}</textarea>`)).join('')},
Formulas(){return `<h2>Formulas</h2><input id="find" placeholder="Search" value="${esc(find)}"><div id="list">${flist()}</div>`},
Practice(){let h=`<h2>Practice</h2>${btn('2023 recall','recall')}${btn('Numerical MCQ','num')}${btn('Missed only','missed')}`;
 if(card)h+=box(`<small>013/2023 Q${card.no} · ${esc(card.t)}</small><p><b>${esc(card.q)}</b></p>`+(card.show?`<p>Official answer: ${esc(card.a)}</p>${btn('I got it','got',1)}${btn('I missed it','got',0)}`:btn('Show answer','show')));
 if(quiz)h+=box(`<p><b>${quiz.q}</b></p>`+quiz.o.map(o=>btn(o,'pick',o,quiz.p===o)).join(' ')+(quiz.p!==undefined?`<p>${quiz.p===quiz.ans?'Correct':'Wrong. Answer: '+quiz.ans}<br>${quiz.why}</p>`:''));
 return h},
Review(){return `<h2>Weekly review</h2>`+box(`<input id="h" type="number" placeholder="Study hours"><input id="sc" type="number" placeholder="Test marks"><input id="nx" placeholder="Difficult areas and next targets">${btn('Save week','week')}`)+
 S.weeks.slice().reverse().map(w=>box(`${w.d}: ${esc(w.h)} h, marks ${esc(w.sc)}<br>${esc(w.nx)}`)).join('')+
 box(`<b>Backup and export</b><br>${btn('Backup (JSON)','json')}${btn('Export CSV','csv')}<p>Restore from a backup:</p><input type="file" id="imp" accept=".json">`)}};

const flist=()=>D.formulas.filter(f=>(f.n+f.sub+f.f).toLowerCase().includes(find.toLowerCase())).map(f=>box(`<small>${f.id} · ${esc(f.sub)}</small><br><b>${esc(f.n)}</b><br><code>${esc(f.f)}</code><br>${esc(f.u)}<br><small>${esc(f.c)}</small><br>${btn('Memorised','mark',f.id,S.mark[f.id])}`)).join('');

const r=a=>a[Math.random()*a.length|0];
// each generator returns [question, answer, unit, working, wrong values]
const gen=[
()=>{const R=r([5,10,20,25]),I=r([2,3,4,6]);return[`${R*I} V across ${R} Ω. Current?`,I,'A','I = V/R',[I*2,I+1,R]]},
()=>{const P=r([1,2,3]),h=r([4,5,6]),d=r([10,30]);return[`A ${P} kW load runs ${h} h a day for ${d} days. Energy?`,P*h*d,'kWh','E = P × t',[P*h,h*d*P*2,P*d]]},
()=>{const p=r([4,6,8]),f=50;return[`Synchronous speed of a ${p}-pole, ${f} Hz machine?`,120*f/p,'rpm','Ns = 120f/P',[60*f/p,240*f/p,120*f/p-40]]},
()=>{const s=r([2,3,4,5]);return[`Induction motor slip is ${s}% on 50 Hz. Rotor frequency?`,s/2,'Hz','fr = s × f',[s,s*2,50-s/2]]},
()=>{const C=r([10,20,50]),V=r([100,200]);return[`Energy stored in a ${C} µF capacitor at ${V} V?`,C*V*V/2e6,'J','W = ½CV²',[C*V*V/1e6,C*V/2e6,C*V*V/4e6]]},
()=>{const I=r([400,900,1600]),h=r([2,4,5]);return[`${I} cd lamp ${h} m above a table. Illuminance directly below?`,I/h**2,'lux','E = I/d²',[I/h,I*h,I/(2*h*h)]]}];
function makeQuiz(){const [q,a,u,why,w]=r(gen)(),f=v=>+v.toFixed(4)+' '+u;
 const o=[...new Set([a,...w].map(f))].sort(()=>Math.random()-.5);quiz={q,ans:f(a),o,why}}

function download(name,text){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text]));a.download=name;a.click()}
const acts={
tab:x=>{tab=x},mod:x=>{mod=x},mark:x=>{S.mark[x]=!S.mark[x]},rev:x=>{S.st[x].r++},
recall:()=>{quiz=null;card={...r(D.pyq)}},
missed:()=>{quiz=null;const m=D.pyq.filter(q=>S.tries.filter(t=>t.no===q.no).at(-1)?.ok===false);card=m.length?{...r(m)}:null;if(!m.length)alert('No missed questions.')},
show:()=>{card.show=1},got:x=>{S.tries.push({d:today(),no:card.no,t:card.t,ok:x==='1'});card={...r(D.pyq)}},
num:()=>{card=null;makeQuiz()},
pick:x=>{if(quiz.p!==undefined)return;quiz.p=x;S.tries.push({d:today(),t:'Numerical practice',ok:x===quiz.ans})},
week:()=>{S.weeks.push({d:today(),h:$('#h').value,sc:$('#sc').value,nx:$('#nx').value})},
json:()=>download(`kseb-backup-${today()}.json`,JSON.stringify(S)),
csv:()=>download(`kseb-progress-${today()}.csv`,['ID,Module,Topic,Subtopic,Status,Date',...D.topics.map(t=>[t.id,t.m,t.t,t.s,S.st[t.id]?.s||'Not Started',S.st[t.id]?.d||''].map(v=>`"${v}"`).join(','))].join('\n'))};

function draw(){$('#v').innerHTML=views[tab]();$('#n').innerHTML=Object.keys(views).map(k=>btn(k,'tab',k,k===tab)).join('')}
document.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;acts[b.dataset.a](b.dataset.x);save();draw();if(b.dataset.a==='tab')scrollTo(0,0)};
document.oninput=e=>{const t=e.target;if(t.id==='find'){find=t.value;$('#list').innerHTML=flist()}if(t.dataset.note){S.note[t.dataset.note]=t.value;save()}};
document.onchange=async e=>{const t=e.target;
 if(t.dataset.st){const s=t.value;S.st[t.dataset.st]={s,d:s==='Completed'?today():'',r:0};save();draw()}
 if(t.id==='imp'){try{const x=JSON.parse(await t.files[0].text());if(!x.st||!x.tries)throw 0;if(confirm('Replace progress on this device?')){S={...blank(),...x};save();draw()}}catch(err){alert('Not a valid backup file.')}}};
fetch('data.json').then(x=>x.json()).then(x=>{D=x;draw()});
navigator.serviceWorker?.register('sw.js');
navigator.storage?.persist?.();
