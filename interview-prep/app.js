const $=id=>document.getElementById(id), main=$('main'), box=$('dialog')
const paths={
 home:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 plan:'M5 5H19Q21 5 21 7V19Q21 21 19 21H5Q3 21 3 19V7Q3 5 5 5ZM7 3v4M17 3v4M3 10h18M8 14h.1M12 14h.1M16 14h.1M8 17h.1M12 17h.1',
 code:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
 ask:'M20 12a8.5 8.5 0 0 1-8.5 8.5A9 9 0 0 1 7 19.4L2 21l1.5-5A8.5 8.5 0 1 1 20 12ZM9 9a2.6 2.6 0 1 1 3 2.6v1.1m0 3h.01',
 mock:'M9 5a3 3 0 1 1 6 0v7a3 3 0 0 1-6 0zM5 11v1a7 7 0 0 0 14 0v-1M12 19v3m-3 0h6',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
 notes:'M4 4q0-1 2-1h12q2 0 2 2v10l-6 6H6q-2 0-2-2ZM14 21v-6h6M8 8h8M8 12h4',
 mark:'M5 5q0-2 2-2h10q2 0 2 2v16l-7-5-7 5Z',
 flame:'M12 2c1 7-6 7-4 12-2-1-2-3-2-4-7 12 13 17 13 3 0-4-3-8-7-11Z',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
 play:'M6 4v16l14-8Z',next:'m9 6 6 6-6 6',down:'m6 9 6 6 6-6',close:'M6 6l12 12M6 18 18 6',
 check:'M4 12l5 5L20 6',plus:'M5 12h14M12 5v14',bolt:'M14 2 4 14h7l-1 8L20 9h-7z',
 tree:'M9 3h6v5H9zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4m-6 4v-4h12v4',
 db:'M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0ZM4 6v12a8 3 0 1 0 16 0V6M4 12a8 3 0 1 0 16 0',
 cloud:'M6 18a4 4 0 0 1-.5-8 6.5 6.5 0 0 1 13-.5 4.4 4.4 0 0 1-.5 8.5Z',
 shield:'m12 2 8 4v6q0 6-8 10-8-4-8-10V6zM9 12l2 2 4-4',
 pulse:'M2 12h5l3-8 4 16 3-8h5',chart:'M5 19v-5m7 5V5m7 14V9',
 layers:'m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 target:'M21 12a9 9 0 1 1-9-9m4 9a4 4 0 1 1-4-4m0 4L21 3m-4 4V3l3-2v3h3l-2 3z',
 more:'M5 12h.01M12 12h.01M19 12h.01',book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
 filter:'M3 6h18M6 12h12M9 18h6',copy:'M9 9h12v12H9zM5 15H3V3h12v2',
 cube:'M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5m-9 5v10',
 settings:'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z'
}
function icon(k,size=20,filled=false){return '<svg aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="'+(filled?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(k==='more'?3.5:1.85)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
function logo(t){
 const py='<svg width="27" height="27" viewBox="0 0 32 32"><path id="p" fill="#3978ab" d="M16 2Q9 2 9 6v4h7v1H6q-5 0-5 6t4 6h3v-4q0-4 5-4h6q4 0 4-4V6q0-4-7-4Z"/><path fill="#ffbf28" transform="rotate(180 16 16)" d="M16 2Q9 2 9 6v4h7v1H6q-5 0-5 6t4 6h3v-4q0-4 5-4h6q4 0 4-4V6q0-4-7-4Z"/><g fill="white"><circle cx="12.5" cy="6" r="1.45"/><circle cx="19.5" cy="26" r="1.45"/></g></svg>'
 return '<span class="logo color'+(t%6)+'">'+(t===0?py:t===2?'<svg width="25" height="25" viewBox="0 0 26 26"><circle cx="13" cy="13" r="12" fill="#009c89"/><path fill="white" d="M15 4 6 14h6l-1 8 9-11h-6Z"/></svg>':icon(['code','tree','bolt','db','layers','cube','tree','pulse','cloud','cube','check','shield','chart','pulse','mock'][t],23))+'</span>'
}
const nav={home:'Dashboard',learn:'Learn',plan:'Study plan',code:'Code lab',ask:'Questions',mock:'Mock interviews'}
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const key='prepstack.v1', def=()=>({done:{},flags:{},notes:{},drafts:{},dates:{},history:[],mock:null})
let state=def(), synced=true, timer, filter='all', fl={}, job
try{Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{synced=false}
function today(n=0){let d=new Date();d.setDate(d.getDate()-n);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function save(active=false){
 if(active)state.dates[today()]=1
 try{localStorage.setItem(key, JSON.stringify(state));synced=true}catch{synced=false;notice('Storage unavailable. Export a backup before leaving.')}
}
function notice(s){$('toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',3200)}
function btn(act,label,cls='plain',title=''){return '<button data-act="'+act+'" class="'+cls+'" '+(title?'title="'+esc(title)+'" aria-label="'+esc(title)+'"':'')+'>'+label+'</button>'}
const tool=(a,k,title,on=false)=>btn(a,icon(k,20,on),'iconbtn'+(on?' active':''),title)
const link=(to,txt,c='')=>'<a href="#'+to+'" class="'+c+'">'+txt+'</a>'
const mark=id=>tool('flag:'+id,'mark',state.flags[id]?'Remove from review':'Save for review',!!state.flags[id])
const note=id=>tool('note:'+id,'notes',state.notes[id]?'Edit note':'Add note',!!state.notes[id])
const dayIds=i=>days[i].qs.map(q=>'q'+q.id).concat(['c'+2*i,'c'+(2*i+1),'c'+(60+i)])
const count=ids=>ids.filter(id=>state.done[id]).length
const dc=i=>count(dayIds(i))
const topicDays=t=>days.map((d,i)=>d.t===t?i:-1).filter(i=>i>=0)
const qnum=()=>count(questions.map(q=>'q'+q.id)),cnum=()=>count(labs.map(l=>'c'+l.id))
const pct=(a,b)=>a===b?100:a===0?0:Math.max(0.1,Math.floor(1000*a/b)/10)
const dim=s=>'<span class="muted">'+s+'</span>'
const badge=(s,l=0)=>'<span class="badge b'+l+'">'+s+'</span>'
const diff=['Easy','Medium','Hard']
const bar=p=>'<div class="bar"><i style="width:'+p+'%"></i></div>'
const wrap=(s,c='')=>'<section class="card '+c+'">'+s+'</section>'
const head=(s,side='')=>'<div class="between"><h2>'+s+'</h2>'+side+'</div>'
const select=(id,values,selected)=>'<select id="'+id+'" aria-label="'+({filter:'Topic status',area:'Topic',level:'Difficulty',kind:'Filter',round:'Interview focus',subject:'Subject',order:'Lesson order or status'}[id])+'">'+values.map(([v,l])=>'<option value="'+v+'" '+(String(v)===String(selected)?'selected':'')+'>'+l+'</option>').join('')+'</select>'
const statrow=(k,a,n,total)=>'<div class="stat">'+icon(k,18)+a+'<b>'+n+' <span>/ '+total+'</span></b></div>'
function home(){
 const next=days.findIndex((_,i)=>dc(i)<8),i=next<0?29:next,d=days[i],p=pct(qnum()+cnum(),280)
 let streak=0,b=state.dates[today()]?0:1
 while(state.dates[today(b+streak)])streak++
 const challenge=labs.find(l=>l.d===i&&!state.done['c'+l.id])||labs.find(l=>!state.done['c'+l.id])||labs[0]
 return '<div class="title between"><h1>Study dashboard</h1><div class="date"><span>'+icon('flame',18,true)+streak+' day streak</span><span>'+icon('plan',17)+new Date().toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'})+'</span></div></div><div class="dash">'+
 '<section class="hero"><div class="heroText"><div class="eyebrow">'+icon('target',18)+' '+(next<0?'Plan complete':'Today’s focus')+'<i></i>Day '+(i+1)+' of 30</div><h2>'+d.name+'</h2><p>'+d.desc+'</p><div class="line">'+link('day/'+i,icon('play',15,true)+(next<0?'Review session':dc(i)?'Resume session':'Start session'),'primary') +link('lesson/'+resume(chapterLessons[i]),icon('book',17)+'Read lessons','heroLesson')+'</div></div></section>'+
 wrap(head('Overall progress',icon('chart',21))+'<div class="progress"><div class="ring" style="--p:'+p+'%"><div><strong>'+p+'%</strong>Complete</div></div><div class="stats">'+statrow('plan','Study days',days.filter((_,i)=>dc(i)===8).length,30)+statrow('code','Problems',cnum(),100)+statrow('ask','Questions',qnum(),180)+'</div></div>','progressCard')+
 wrap(head('Topic roadmap',select('filter',[['all','All topics'],['active','In progress'],['new','Not started'],['done','Completed'],['saved','Saved']],filter))+'<div id="road">'+roadmap()+'</div>','roadmap')+
 '<aside>'+wrap(head('<span class="yellow">'+icon('bolt',20,true)+'</span> Coding challenge',badge(diff[challenge.l],challenge.l))+'<h3>'+challenge.name+'</h3><p>'+challenge.task+'</p><pre class="snippet"><span>def</span> '+esc(challenge.sig)+':</pre>'+link('lab/'+challenge.id,icon('code',18)+'Solve problem','secondary wide'),'challenge')+
 wrap(head('My workspace')+[['learn','book','Lessons studied',completed(lessons)+'/'+lessons.length],['project','cube','Checkout project',''],['review','mark','Review list',Object.keys(state.flags).length],['notes','notes','My notes',Object.keys(state.notes).length],['mock','mock','Mock interviews',state.history.length]].map(([to,k,s,n])=>link(to,icon(k)+s+'<span>'+n+'</span>'+icon('next',16),'spaceRow')).join(''),'workspace')+'</aside></div>'
}
function roadmap(){
 return topics.map(([label,name],t)=>{
 const ds=topicDays(t),p=pct(ds.reduce((sum,i)=>sum+dc(i)+count(['q'+(150+i)]),0)+count(labs.slice(90).filter(x=>days[x.d].t===t).map(x=>'c'+x.id)),ds.length*6+labs.filter(x=>days[x.d].t===t).length)
 if(!({all:true,new:p===0,active:p>0&&p<100,done:p===100,saved:state.flags['t'+t]}[filter]))return ''
 return '<div class="topic">'+link('topic/'+t,logo(t)+'<div class="grow"><b>'+name+'</b><small>'+ds.reduce((n,j)=>n+chapterLessons[j].length,0)+' lessons'+' · '+ds.length*6+' questions · '+labs.filter(x=>days[x.d].t===t).length+' problems</small></div><div class="meter">'+bar(p)+'<span>'+p+'%</span></div>','topiclink')+mark('t'+t)+link('topic/'+t,icon('next',17), 'chev" aria-label="Open '+name)+'</div>'
 }).join('')||empty('No matching topics. Try a different status.')
}
function empty(s){return '<p class="empty">'+s+'</p>'}
const title=(h,desc,side='')=>'<div class="title between"><div><h1>'+h+'</h1><p>'+desc+'</p></div>'+side+'</div>'
function crumb(route,name){return '<div class="crumb">'+link('home','Dashboard')+icon('next',15)+link(route,name)+'</div>'}
function plan(t){
 let ds=t==null?days.map((_,i)=>i):topicDays(t)
 return (t==null?title('30-day study plan','Python backend engineering · 5 years of experience · 3 hours per day'):crumb('plan','Study plan')+title(topics[t][1],ds.length+' sessions · '+ds.length*8+' core activities','<div class="line">'+note('t'+t)+mark('t'+t)+'<a class="secondary" href="'+topics[t][2]+'" target="_blank" rel="noopener noreferrer">'+icon('book')+'Reading</a></div>'))+
 (t==null?'':guideLink(ds.find(j=>completed(chapterLessons[j])<chapterLessons[j].length)??ds[0]))+wrap(ds.map(i=>{const d=days[i];return link('day/'+i,'<b class="dayno">Day '+(i+1)+'</b>'+logo(d.t)+'<div class="grow"><b>'+d.name+'</b><small>'+d.desc+'</small></div>'+badge(levels[d.l],d.l)+'<span class="status">'+(dc(i)===8?icon('check'):dc(i)+' / 8')+'</span>'+icon('next',17),'listrow')}).join(''),'list')
}
const donebtn=id=>btn('done:'+id,icon('check',16)+(state.done[id]?'Completed':'Mark complete'),state.done[id]?'secondary':'primary')
function entry(id){
 const i=+id.slice(1)
 switch(id[0]){
 case 'l':return ['lesson/'+i,lessons[i].name,'Lesson']
 case 't':return ['topic/'+i,topics[i][1],'Topic']
 case 'd':return ['day/'+i,days[i].name,'Day '+(i+1)]
 case 'q':return ['question/'+i,questions[i].q,questions[i].scenario?'Scenario':'Question']
 case 'c':return ['lab/'+i,labs[i].name,'Code lab']
 default:return ['notes','General notes','Notebook']
 }
}
function row(id){
 const [to,name,tag]=entry(id)
 return '<div class="activity">'+btn('done:'+id,state.done[id]?icon('check',16):'',state.done[id]?'tick yes':'tick',state.done[id]?'Mark incomplete':'Mark complete')+link(to,name,'grow')+note(id)+mark(id)+link(to,icon('next',16),'chev" aria-label="Open activity')+'</div>'
}
function day(i){
 const d=days[i],ids=dayIds(i)
 return crumb('plan','Study plan')+title('Day '+(i+1)+' · '+d.name,d.desc,'<div class="line">'+note('d'+i)+mark('d'+i)+'</div>')+
 '<div class="split"><div class="stack">'+wrap(head('Concepts & questions',dim('60 min'))+guideLink(i)+ids.slice(0,4).map(row).join(''))+wrap(head('Coding practice',dim('75 min'))+ids.slice(5).map(row).join(''))+wrap(head('Interview scenario',dim('45 min'))+row(ids[4]))+wrap(head('Extra practice',dim('Optional'))+row('q'+(150+i))+labs.slice(90).filter(x=>x.d===i).map(x=>row('c'+x.id)).join(''))+'</div><aside>'+
 wrap(head('Session progress',dc(i)+' / 8')+bar(pct(dc(i),8))+'<p>Answer aloud before revealing the model answer. Test your solutions, then explain the failure scenario and your recovery plan.</p><a href="'+topics[d.t][2]+'" class="secondary wide" target="_blank" rel="noopener noreferrer">'+icon('book',18)+'Further reading</a>')+
 wrap(head('Session notes')+editor('d'+i))+
 (i<29?link('day/'+(i+1),'Next session','primary wide'):link('mock','Start a mock','primary wide'))+'</aside></div>'
}
const opts=topics.map((a,i)=>[i,a[0]])
function bank(isCode){
 return title(isCode?'Code lab':'Interview questions',isCode?'100 Python and SQL exercises with examples, tests and reference solutions.':'180 prompts, including 60 scenarios. Company filters are suggested practice themes.')+
 '<div class="filters"><input id="query" type="search" value="'+esc(fl.query)+'" placeholder="Search '+(isCode?'problems':'questions')+'…" aria-label="Search this list">'+select('area',[['','All topics'],...opts],fl.area)+select('level',[['','All levels'],...(isCode?diff:levels).map((l,i)=>[i,l])],fl.level)+select('kind',[['','All items'],['todo','To do'],['done','Completed'],['saved','Saved'],...isCode?[]:[['common','Common questions'],['scenario','Scenarios'],['extra','Advanced cases'],...trackOptions]],fl.kind)+'</div>'+wrap('<div id="results">'+results(isCode)+'</div>','list')
}
const common=new Set([0,1,3,4,5,6,7,10,11,13,15,16,17,18,19,20,24,25,26,27,28,30,31,32,35,36,40,45,47,48,49,50,52,55,56,57,58,60,61,62,65,66,70,72,75,77,80,82,84,85,86,87,90,95,96,97,100,101,102,105,110,112,115,120,125,130,131,135,140,145])
function matchesBank(x,c){
 const d=days[x.d],id=(c?'c':'q')+x.id,l=c?x.l:x.extra?3:d.l,tag=c?x.tag:x.scenario?'Scenario':'Question'
 return !(fl.area&&d.t!=fl.area||fl.level&&l!=fl.level||fl.kind&&!((fl.kind.startsWith('track')&&matchesTrack(fl.kind,d.t))||({extra:x.extra,todo:!state.done[id],done:state.done[id],saved:state.flags[id],common:common.has(x.id),scenario:x.scenario}[fl.kind]))||fl.query&&![x.name,x.task,x.q,x.a,tag,topics[d.t][1]].join(' ').toLowerCase().includes(fl.query.toLowerCase()))
}
function results(c){
 return (c?labs:questions).map(x=>{
 let d=days[x.d],id=(c?'c':'q')+x.id,l=c?x.l:x.extra?3:d.l,tag=c?x.tag:x.scenario?'Scenario':'Question'
 if(!matchesBank(x,c))return ''
 return '<div class="item">'+link(entry(id)[0],'<div class="grow"><small>'+topics[d.t][0]+' · '+tag+'</small><b>'+(x.name||x.q)+'</b></div>'+(state.done[id]?icon('check'):'')+badge((c?diff:levels)[l],l),'grow')+mark(id)+'</div>'
 }).join('')||empty('No matches. Try another topic or search term.')
}
function editor(id,code=false){
 return '<textarea class="'+(code?'code':'')+'" spellcheck="'+!code+'" data-'+(code?'draft':'note')+'="'+id+'" placeholder="'+(code?'Write your function…':'Write your notes…')+'" aria-label="'+(code?'Python editor':'Notes')+'">'+esc(code?state.drafts[id]??labs[Number(id.slice(1))].starter:state.notes[id])+'</textarea><small>'+(synced?'Autosaved in this browser':'Storage unavailable')+'</small>'
}
function nextQuestion(i){
 const list=questions.filter(x=>matchesBank(x,false))
 const index=list.findIndex(q=>q.id===i)
 return index>=0&&list.length>1?list[(index+1)%list.length].id:(i+1)%180
}
function question(i){
 const q=questions[i],id='q'+i
 return crumb('ask','Questions')+'<div class="split">'+wrap('<div class="between">'+link('day/'+q.d,'Day '+(q.d+1)+' · '+topics[days[q.d].t][0],'textlink')+mark(id)+'</div><h1>'+q.q+'</h1><p>Give a concrete example and explain one trade-off.</p><details '+(state.done[id]?'open':'')+'><summary>Model answer</summary><p>'+q.a+'</p></details><div class="between">'+donebtn(id)+link('question/'+nextQuestion(i),'Next question','secondary')+'</div>')+'<aside>'+wrap(head('My answer & notes')+editor(id))+guideLink(q.d)+link('day/'+q.d,'Session checklist','secondary wide')+'</aside></div>'
}

function lab(i){
 const x=labs[i],id='c'+i
 return crumb('code','Code lab')+'<div class="lab">'+wrap('<div class="between">'+badge(diff[x.l],x.l)+'<div class="line">'+note(id)+mark(id)+'</div></div><h1>'+x.name+'</h1>'+link('day/'+x.d,'Day '+(x.d+1)+' · '+x.tag,'textlink')+'<p>'+x.task+'</p>'+link('lesson/'+firstLesson(x.d),'Study this topic','textlink')+'<h3>Test cases</h3><pre>'+esc((x.setup||'')+x.tests.join('\n'))+'</pre><details><summary>Reference solution</summary><pre>'+esc(x.code)+'</pre>'+btn('copy:'+i,icon('copy',16)+'Copy solution','plain')+'</details><div class="between">'+donebtn(id)+link('lab/'+(i+1)%100,'Next problem','secondary')+'</div>')+
 wrap(head('Python editor',btn('download:'+i,'Save .py','plain'))+editor(id,true)+(i===6?'<p>Use Save .py and run the file with Python 3.11+. This exercise needs its own event loop.</p>':'<div class="runbar">'+btn('run:'+i,icon('play',16,true)+'Run tests','primary')+btn('stop','Stop','plain')+'</div><pre id="output" role="status">Ready · '+x.tests.length+' test cases</pre><small>Python loads from jsDelivr on first run. Run only code you trust. For offline practice, save the file with tests.</small>'))+'</div>'
}
function stop(){
 if(job)job.terminate()
 job=null
 document.querySelector('.runbar')?.classList.remove('busy')
}
function run(i){
 const x=labs[i],src=document.querySelector('textarea.code').value
 if(i===6){$('output').textContent='Run this event loop exercise locally with Python 3.11+.';return}
 stop()
 $('output').textContent='Loading Python…'
 document.querySelector('.runbar').classList.add('busy')
 const w=job=new Worker('./runner.js')
 const end=msg=>{if(job===w){stop();$('output').textContent=msg}}
 let timeout=setTimeout(()=>end('Python could not load. Save the file to run locally.'),45000)
 w.onerror=()=>end('Python worker unavailable. Save the file to run locally.')
 w.onmessage=({data})=>{
  if(job!==w)return
  clearTimeout(timeout)
  if(data.start){$('output').textContent='Running tests…';timeout=setTimeout(()=>end('Time limit exceeded (8 seconds).'),8000);return}
  end(data.message)
  if(data.ok){
   state.done['c'+i]=1;save(true)
   document.querySelector('[data-act="done:c'+i+'"]').outerHTML=donebtn('c'+i)
  }
 }
 w.postMessage({src:src+'\n'+(x.setup||''),tests:x.tests,sql:!!x.setup})
}
function records(saved){
 const ids=Object.keys(saved?state.flags:state.notes).reverse()
 return title(saved?'Review list':'My notes',saved?'Saved topics, activities and questions missed in mock interviews.':'Notes from sessions, questions and coding practice.',saved?'':btn('note:general',icon('notes')+'General notes','primary'))+wrap(ids.map(id=>{
 const [to,name,tag]=entry(id)
 return '<div class="item">'+link(to,'<div><small>'+tag+'</small><b>'+name+'</b>'+(saved?'':'<p class="memo">'+esc(state.notes[id])+'</p>')+'</div>','grow')+note(id)+(saved?btn('flag:'+id,icon('check',15)+'Reviewed','secondary'):'')+'</div>'
 }).join('')||empty(saved?'Use the bookmark on a topic, problem or question to revisit it here.':'Use the note icon on an activity to add a note.'),'list')
}
const rounds=[['all','Mixed backend'],['common','Common questions'],['bank','Banking · NatWest focus'],['product','Product engineering'],['infra','Cloud & platform'],['design','System design'],['review','Review list'],['extra','Advanced cases'],...trackOptions,...opts]
function startMock(){
 const focus=$('round').value,pool=questions.filter(q=>{
 const t=days[q.d].t
 if(focus.startsWith('track'))return matchesTrack(focus,t)
 if(focus==='extra')return q.extra
 if(focus==='common')return common.has(q.id)
 if(focus==='review')return state.flags['q'+q.id]||state.flags['t'+t]||state.flags['d'+q.d]
 if(focus==='design')return q.scenario
 if(focus==='all')return true
 return ({bank:[2,3,5,7,11,13],product:[0,1,4,6,10],infra:[6,7,8,9,12,13]})[focus]?.includes(t)||t==focus
 })
 if(!pool.length)return notice('Bookmark a question, session or topic first.')
 for(let i=pool.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
 const set=pool.slice(0,5).map(q=>q.id)
 state.mock={name:($('company').value.trim()?$('company').value.trim()+' · ':'')+$('round').selectedOptions[0].textContent,set,scores:[],answers:[],date:today()}
 save();render()
}
function mocks(){
 const m=state.mock
 if(!m)return title('Mock interviews','Practise a focused round, score your answers and track improvement.')+'<div class="split">'+wrap(head('Start a mock interview')+'<p>Answer up to five prompts aloud or in writing. Compare each answer with the model, then rate it. Partial and missed answers go to your review list.</p><label>Company (optional)<input id="company" maxlength="64" placeholder="e.g. NatWest, Amazon or Microsoft"></label><label>Round focus'+select('round',rounds,'all')+'</label>'+btn('start',icon('mock')+'Start interview','primary')+'<p>Rounds use original questions based on role requirements. Company labels indicate practice themes.</p>')+'<aside>'+wrap(head('Interview history',state.history.length)+
 state.history.map((m,i)=>'<details><summary>'+esc(m.date)+' · '+esc(m.name)+' · '+m.scores.reduce((a,b)=>a+b,0)+'/'+2*m.set.length+'</summary>'+m.set.map((n,j)=>'<p>'+link('question/'+n,questions[n].q,'textlink')+' ('+m.scores[j]+'/2)</p><p class="memo">'+esc(m.answers[j])+'</p>').join('')+'</details>').join('')+(state.history.length?'':empty('Your completed rounds will appear here.')) )+'</aside></div>'
 const i=m.scores.length,q=questions[m.set[i]]
 return title(esc(m.name),'Question '+(i+1)+' of '+m.set.length,btn('discard','End round','secondary'))+wrap('<h2>'+q.q+'</h2><textarea id="attempt" aria-label="Your answer" placeholder="Your answer or talking points…">'+esc(m.answers[i])+'</textarea><details><summary>Reveal answer and rate yourself</summary><p>'+q.a+'</p><div class="line">'+['Missed · 0','Partial · 1','Strong · 2'].map((s,j)=>btn('score:'+j,s,j===2?'primary':'secondary')).join('')+'</div></details>','narrow')
}
let lastPage=''
function render(){
 stop();box.close()
 let [page,v]=location.hash.slice(1).split('/'),i=Number(v)
 if(!['learn','project','plan','mock','ask','code','notes','review'].includes(page)&&!(Number.isInteger(i)&&i>=0&&i<({lesson:lessons.length,topic:15,day:30,lab:100,question:180}[page])))page='home'
 const tab=({lesson:'learn',project:'learn',day:'plan',topic:'plan',question:'ask',lab:'code'})[page]||page
 if(lastPage!==tab)fl={}
 lastPage=tab
 document.querySelector('nav').innerHTML=Object.entries(nav).map(([k,n])=>link(k,icon(k==='learn'?'book':k,18)+n,k===tab?'current':'')).join('')
 $('tools').innerHTML=tool('search','search','Search')+tool('review','mark','Review list',page==='review')+tool('notes','notes','My notes',page==='notes')+'<i></i>'+tool('settings','settings','Data settings')
 main.innerHTML=({home,learn,project,lesson:()=>lesson(i),plan:()=>plan(),topic:()=>plan(i),day:()=>day(i),question:()=>question(i),lab:()=>lab(i),ask:()=>bank(false),code:()=>bank(true),review:()=>records(true),notes:()=>records(false),mock:mocks})[page]()
 if(!synced)main.insertAdjacentHTML('afterbegin','<p>Saving is unavailable. Use data settings to export your work.</p>')
 document.title=(main.querySelector('h1')?.textContent||'Study dashboard')+' · PrepStack'
}
function modal(h,s){box.innerHTML=head(esc(h),tool('close','close','Close'))+s;box.showModal()}
function search(q=''){
 let ids=[...topics.map((_,i)=>'t'+i),...days.map((_,i)=>'d'+i),...lessons.map(x=>'l'+x.id),...labs.map(x=>'c'+x.id),...questions.map(x=>'q'+x.id),...Object.keys(state.notes)]
 return [...new Set(ids)].filter(id=>{
 const n=+id.slice(1)
 return [entry(id)[1],state.notes[id],id[0]==='l'?lessons[n].definition:id[0]==='q'?questions[n].a:id[0]==='c'?labs[n].tag:id[0]==='d'?days[n].desc:''].join(' ').toLowerCase().includes(q.toLowerCase())
 }).slice(0,60).map(id=>{const [to,name,tag]=entry(id);return link(to,'<small>'+tag+'</small>'+name,'found')}).join('')||empty('No matches')
}
function download(name,data){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/plain'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function restore(file){
 if(!file)return
 file.text().then(s=>{
  const z=JSON.parse(s)
  if(z.version!==1||!z.data)throw Error()
  const a=z.data,valid=id=>/^(general|[qtcdl]\d+)$/.test(id)&&entry(id)[1]
  for(const k of ['flags','done','notes','drafts','dates']){
   if(!a[k]||Object.getPrototypeOf(a[k])!==Object.prototype||Object.entries(a[k]).some(([id,v])=>(k==='dates'?!/^\d{4}-\d\d-\d\d$/.test(id):!valid(id))||(['notes','drafts'].includes(k)?typeof v!=='string':v!==1)))throw Error()
  }
  for(const m of [...a.history,...a.mock?[a.mock]:[]]){
   if(!m.set.length||m.set.length>5||!m.set.every(i=>Number.isInteger(i)&&questions[i])||!m.scores.every(n=>[0,1,2].includes(n))||!Array.isArray(m.answers)||m.scores.length!==(m===a.mock?Math.min(m.scores.length,m.set.length-1):m.set.length))throw Error()
  }
  if(!Array.isArray(a.history))throw Error()
  if(confirm('Replace current progress, notes and drafts with this backup?')){state=a;save();render();notice('Restored backup')}
 }).catch(()=>notice('Invalid PrepStack backup'))
}
document.addEventListener('click',e=>{
 if(e.target===box||e.target.closest('dialog a'))box.close()
 const el=e.target.closest('[data-act]')
 if(!el)return
 const [act,id]=el.dataset.act.split(':'),i=+id
 if(act==='close')box.close()
 if(act==='review'||act==='notes')location.hash=act
 if(act==='settings')modal('Study data','<p>Progress, notes and mock scores stay in this browser. Export them before switching devices or clearing storage. Keep sensitive information out of notes.</p>'+btn('export','Export backup','primary')+'<label>Restore a backup<input type="file" accept=".json" id="restore"></label>')
 if(act==='export')download('prepstack-'+today()+'.json',JSON.stringify({version:1,data:state}))
 if(act==='search') {modal('Search PrepStack','<input type="search" id="find" aria-label="Search all content" placeholder="Topics, problems, questions and notes…"><div id="matches">'+search()+'</div>');$('find').focus()}
 if(act==='note'){modal(entry(id)[1],editor(id)+btn('close','Done','primary'));box.querySelector('textarea').focus()}
 if(act==='flag'||act==='done'){
  const set=act==='flag'?state.flags:state.done
  if(set[id])delete set[id];else set[id]=1
  save(act==='done'&&set[id]===1)
  if(act==='flag')notice(set[id]?'Saved to review list':'Removed from review list')
  if(act==='flag'&&!['review','home'].includes(lastPage)&&fl.kind!=='saved'){el.outerHTML=mark(id);return}
  if(lastPage==='learn'&&act==='done'){
   const draft=$('scratch')?.value, result=$('output')?.textContent
   render()
   if(draft!==undefined){
    $('scratch').value=draft
    $('output').textContent=result==='Loading Python…'||result==='Running…'?'Stopped':result
   }
   return
  }
  if(lastPage==='code'&&act==='done'){el.outerHTML=donebtn(id);return}
  render()
 }
 if(act==='run')run(i)
 if(act==='stop'){stop();$('output').textContent='Stopped'}
 if(act==='copy')navigator.clipboard.writeText(labs[i].code).then(()=>notice('Solution copied')).catch(()=>notice('Select the code to copy it.'))
 if(act==='download')download(labs[i].sig.split('(')[0]+'.py',document.querySelector('textarea.code').value+'\n\n'+(labs[i].setup||'')+labs[i].tests.join('\n')+'\nprint("All tests passed")\n')
 if(act==='start')startMock()
 if(act==='discard'&&confirm('Discard this unfinished round?')){state.mock=null;save();render()}
 if(act==='score'){
  const m=state.mock,q=m.set[m.scores.length]
  if(i<2)state.flags['q'+q]=1
  else state.done['q'+q]=1
  m.scores.push(i)
  if(m.scores.length===m.set.length){
   state.history.unshift(m);state.mock=null;notice('Round saved · '+m.scores.reduce((a,b)=>a+b,0)+' / '+m.set.length*2)
  }
  save(true);render()
 }
})
document.addEventListener('input',({target:x})=>{
 if(x.dataset.note){let id=x.dataset.note;if(x.value.trim())state.notes[id]=x.value;else delete state.notes[id];save();if(location.hash==='#notes')main.innerHTML=records(false)}
 if(x.dataset.draft){state.drafts[x.dataset.draft]=x.value;save()}
 if(x.id==='attempt'){state.mock.answers[state.mock.scores.length]=x.value;save()}
 if(x.id==='find')$('matches').innerHTML=search(x.value)
 if(x.id==='query'){fl.query=x.value;$('results').innerHTML=results(lastPage==='code')}
})
document.addEventListener('change',({target:x})=>{
 if(x.id==='filter'){filter=x.value;$('road').innerHTML=roadmap()}
 if(['area','level','kind'].includes(x.id)){fl[x.id]=x.value;$('results').innerHTML=results(lastPage==='code')}
 if(x.id==='restore')restore(x.files[0])
})
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!box.open&&!e.target.matches('input,textarea,select')){e.preventDefault();document.querySelector('[data-act="search"]').click()}
 if(e.key==='Tab'&&e.target.matches('textarea.code,#scratch')){e.preventDefault();e.target.setRangeText('    ',e.target.selectionStart,e.target.selectionEnd,'end');e.target.dispatchEvent(new Event('input',{bubbles:true}))}
})
addEventListener('hashchange',()=>{render();scrollTo(0,0)})
render()
