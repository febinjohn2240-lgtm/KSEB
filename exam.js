// Gemini question sets, mock papers, timers, rough work, laptop/iPhone switch
const GK='kseb-gemini',ROM=['I','II','III','IV','V','VI'],MARKS=[16,20,16,16,16,16];
let cfg={key:'',model:'gemini-3.8-flash'},busy='',emod='I',level='Exam level';
try{Object.assign(cfg,JSON.parse(localStorage.getItem(GK)))}catch(e){}
let view=localStorage.getItem('kseb-view')||(innerWidth<700?'phone':'lap');document.body.className=view;
const E=()=>S.exam;
const mmss=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');

async function ask(m,n){
 const list=D.topics.filter(t=>t.m===m),names=[...new Set(list.map(t=>t.t))];
 const weak=S.tries.filter(t=>!t.ok&&names.includes(t.t)).slice(-10).map(t=>t.t);
 const prompt=`Write ${n} NEW multiple-choice questions for the Kerala PSC Sub Engineer (Electrical), KSEB exam, diploma level, difficulty: ${level}.
Syllabus Module ${m} only: ${list.map(t=>t.s).join('; ')}.
Pick subtopics at random. About 30% numerical problems, the rest recall and concept. ${weak.length?'Give some extra weight to: '+[...new Set(weak)].join(', ')+'.':''}
Each has exactly 4 options and one correct answer. Check every calculation. Plain text units.
Return only a JSON array of {"q":string,"o":[4 strings],"a":0-3,"why":short solution,"t":one of ${JSON.stringify(names)}}.`;
 for(let i=0;;i++){
  const res=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cfg.model)}:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':cfg.key},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{responseMimeType:'application/json'}})});
  if((res.status===429||res.status===503)&&i<3){await new Promise(r=>setTimeout(r,(i+1)*15000));continue}
  if(!res.ok)throw new Error(`Gemini error ${res.status}. ${(await res.json().catch(()=>({}))).error?.message||''}`);
  const j=await res.json(),text=j.candidates?.[0]?.content?.parts?.filter(p=>!p.thought).map(p=>p.text||'').join('');
  const good=JSON.parse(text).filter(x=>x.q&&x.o?.length===4&&x.a>=0&&x.a<4&&Number.isInteger(x.a)).slice(0,n);
  if(!good.length)throw new Error('No usable questions came back. Try again.');
  return good.map(x=>({...x,m,time:0,rough:''}))}
}
function start(name,qs,limit){S.exam={name,qs,i:0,limit,used:0,end:false};save()}
async function build(name,plan,limit){
 if(busy)return;if(!cfg.key)return alert('Add your Gemini API key first (below).');
 if(E()&&!E().end&&!confirm('Discard the unfinished set?'))return;
 let qs=[];
 try{for(const [m,n] of plan){busy=`Generating Module ${m}… ${qs.length} ready`;draw();qs.push(...await ask(m,n))}start(name,qs,limit)}
 catch(e){alert(e.message);if(qs.length&&confirm(`Start with the ${qs.length} questions already made?`))start(name,qs,limit)}
 busy='';draw()}
function offline(){const qs=Array.from({length:10},()=>{makeQuiz();const x={q:quiz.q,o:quiz.o,a:quiz.o.indexOf(quiz.ans),why:quiz.why,t:'Numerical practice',m:'-',time:0,rough:''};quiz=null;return x});start('Offline problems',qs,0)}
function finish(){const e=E();if(!e||e.end)return;e.end=true;e.qs.forEach(q=>{if(q.p!==undefined)S.tries.push({d:today(),t:q.t,ok:q.p===q.a,sec:q.time})});save()}

views.Exam=()=>{
 let h=`<h2>Exam room</h2>`+(busy?box(esc(busy)):'');
 h+=box(`<b>Sets of 10</b><br>Module <select id="emod">${ROM.map(m=>`<option ${m===emod?'selected':''}>${m}</option>`).join('')}</select> <select id="lvl">${['Easy','Exam level','Hard'].map(l=>`<option ${l===level?'selected':''}>${l}</option>`).join('')}</select><br>${btn('Random 10','r10')}${btn('Module 10','m10')}${btn('Offline problems','off')}<br><b>Question papers (90-minute style)</b><br>${btn('Full mock: 100','mock')}${btn('Module paper: 30','mpaper')}<br><small>AI-written questions can be wrong. Check doubtful answers.</small>`);
 const e=E();
 if(e){const q=e.qs[e.i],answered=e.qs.filter(x=>x.p!==undefined).length;
  if(e.end){const ok=e.qs.filter(x=>x.p===x.a).length,bad=answered-ok;
   h+=box(`<b>${esc(e.name)}: result</b><br>Correct ${ok}, wrong ${bad}, unanswered ${e.qs.length-answered}<br>Marks ${(ok-bad/3).toFixed(2)} of ${e.qs.length} (⅓ negative)<br>Time used ${mmss(e.used)}`)}
  h+=box(`<small>${esc(e.name)} · Set ${(e.i/10|0)+1} · Q${e.i+1} of ${e.qs.length} · Module ${q.m} · ${esc(q.t)}</small><br>⏱ <b id="qt">${mmss(q.time)}</b> this question${e.limit&&!e.end?` · <b id="left">${mmss(Math.max(0,e.limit-e.used))}</b> left`:''}
  <div class="split"><div><p><b>${esc(q.q)}</b></p>${q.o.map((o,k)=>`<button class="opt ${q.p===k?'on':''}" data-a="opt" data-x="${k}">${'ABCD'[k]}. ${esc(o)}${e.end&&k===q.a?' ✓':''}</button>`).join('')}${e.end?`<p>${esc(q.why)}</p>`:''}</div>
  <textarea id="rough" rows="10" placeholder="Rough work">${esc(q.rough)}</textarea></div>
  ${btn('Previous','go',-1)}${btn('Next','go',1)}${btn('Next 10','go',10)}${e.end?'':btn('Submit','submit')}`)}
 h+=box(`<b>Gemini settings</b><input id="gkey" type="password" placeholder="API key from Google AI Studio" value="${esc(cfg.key)}"><input id="gmodel" value="${esc(cfg.model)}"><small>The key stays on this device and is not part of backups.</small>`);
 return h};

Object.assign(acts,{
r10:()=>{build("Random 10",[...ROM].sort(()=>Math.random()-.5).slice(0,2).map(m=>[m,5]),0)},
m10:()=>{build(`Module ${emod} set`,[[emod,10]],0)},
mock:()=>{build('Full mock paper',ROM.map((m,i)=>[m,MARKS[i]]),5400)},
mpaper:()=>{build(`Module ${emod} paper`,[[emod,30]],1620)},
off:()=>{offline()},
opt:k=>{if(!E().end){const q=E().qs[E().i];q.p=q.p===+k?undefined:+k}},
go:n=>{const e=E();e.i=Math.min(e.qs.length-1,Math.max(0,e.i+ +n))},
submit:()=>{if(confirm('Submit and see the answers?'))finish()},
view:()=>{view=view==='lap'?'phone':'lap';document.body.className=view;localStorage.setItem('kseb-view',view)}});

const base=draw;
draw=function(){base();$('#v').insertAdjacentHTML('afterbegin',`<label class="sw"><input type="checkbox" id="vw" ${view==='phone'?'checked':''}> iPhone 16 layout</label>`)};
document.addEventListener('change',e=>{const t=e.target;
 if(t.id==='vw'){acts.view();draw()}
 if(t.id==='emod')emod=t.value;if(t.id==='lvl')level=t.value;
 if(t.id==='gkey'||t.id==='gmodel'){cfg[t.id==='gkey'?'key':'model']=t.value.trim();localStorage.setItem(GK,JSON.stringify(cfg))}});
document.addEventListener('input',e=>{if(e.target.id==='rough'){E().qs[E().i].rough=e.target.value;save()}});
setInterval(()=>{const e=S.exam;if(!e||e.end||tab!=='Exam'||document.hidden||!D)return;
 const q=e.qs[e.i];q.time++;e.used++;save();
 if($('#qt'))$('#qt').textContent=mmss(q.time);if($('#left'))$('#left').textContent=mmss(Math.max(0,e.limit-e.used));
 if(e.limit&&e.used>=e.limit){finish();draw();alert('Time is up.')}},1000);
