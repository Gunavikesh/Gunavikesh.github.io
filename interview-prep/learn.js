const chapterLessons = days.map((_,d)=>lessons.filter(x=>x.d===d))
const firstLesson=d=>chapterLessons[d][0].id
const completed=items=>count(items.map(x=>'l'+x.id))
const resume=items=>(items.find(x=>!state.done['l'+x.id])||items[0]).id
function guideLink(d){
 const items=chapterLessons[d]
 return link('lesson/'+resume(items),'<span class="logo color2">'+icon('book',23)+'</span><div class="grow"><b>'+days[d].name+'</b><small>'+items.length+' lessons · Definitions, examples and project use cases</small></div>'+icon('next',18),'guideLink')
}
function learn(){
 const studied=completed(lessons)
 return title('Learning library',lessons.length+' concepts across '+topics.length+' topics · '+studied+' studied',link('lesson/'+resume(lessons),icon('book',18)+(studied?'Continue learning':'Start learning'),'primary'))+
 '<div class="projectBanner"><div><div class="eyebrow">'+icon('cube',18)+'Hands-on project</div><h2>Build a reliable checkout</h2><p>See how Python and SQLite handle retries, competing orders and failed transactions.</p></div>'+link('project',icon('play',15,true)+'Open project','secondary')+'</div>'+
 '<div class="filters learnFilters"><input type="search" id="lookup" placeholder="Find a concept, e.g. generators or Kafka" aria-label="Search lessons" value="'+esc(fl.lookup)+'">'+select('subject',[['','All topics'],...opts],fl.subject)+select('order',[['path','Study order'],['az','A–Z index'],['new','Not studied'],['studied','Studied'],['run','Runnable examples'],['saved','Saved for review']],fl.order)+'</div><div id="catalog">'+catalog()+'</div>'
}
function catalog(){
 const term=(fl.lookup||'').trim().toLowerCase()
 let items=lessons.filter(x=>{
  const t=days[x.d].t,id='l'+x.id
  return (!fl.subject||t==fl.subject)&&(!term||[x.name,x.definition,x.example,x.use,topics[t][1]].join(' ').toLowerCase().includes(term))&&
    ({new:!state.done[id],studied:state.done[id],run:x.run,saved:state.flags[id]}[fl.order]??(!['new','studied','run','saved'].includes(fl.order)))
 })
 if(!items.length)return wrap(empty('No matching lessons. Try another topic or filter.'))
 if(fl.order==='az'||term||['new','studied','run','saved'].includes(fl.order)){
  if(fl.order==='az')items.sort((a,b)=>a.name.localeCompare(b.name,'en'))
  if(term)items.sort((a,b)=>Number(b.name.toLowerCase().includes(term))-Number(a.name.toLowerCase().includes(term)))
  return wrap(items.map(x=>link('lesson/'+x.id,'<div class="grow"><b>'+esc(x.name)+'</b><small>'+days[x.d].name+'</small></div>'+(state.done['l'+x.id]?icon('check'):x.run?icon('code'): '')+icon('next',16),'listrow')).join(''),'list')
 }
 return '<div class="shelf">'+topics.map(([label,name],t)=>{
  const part=items.filter(x=>days[x.d].t===t)
  if(!part.length)return ''
  return wrap('<div class="line">'+logo(t)+'<h2>'+name+'</h2></div><div class="readCount">'+bar(pct(completed(part),part.length))+dim(completed(part)+' / '+part.length)+'</div>'+
  topicDays(t).map(d=>link('lesson/'+resume(chapterLessons[d]),'<div class="grow"><b>'+days[d].name+'</b><small>'+chapterLessons[d].length+' lessons</small></div>'+icon('next',16),'chapterLink')).join(''),'shelfCard')
 }).join('')+'</div>'
}
function controls(act,label,ready){
 return '<div class="runbar">'+btn(act,icon('play',15,true)+label,'primary')+btn('stop','Stop','plain')+'</div><pre role="status" id="output">'+ready+'</pre><small>Python loads from jsDelivr when you run the example.</small>'
}
function lesson(i){
 const x=lessons[i],chapter=chapterLessons[x.d],d=days[x.d],id='l'+i
 const highlighted=state.done[id]
 const prev=i>0?link('lesson/'+(i-1),'Previous','plain'):''
 const next=i+1<lessons.length?link('lesson/'+(i+1),'Next lesson','secondary'):link('project','Open project','secondary')
 return '<div class="crumb">'+link('learn','Learn')+icon('next',15)+link('day/'+x.d,'Day '+(x.d+1))+icon('next',15)+esc(d.name)+'</div>'+
 '<div class="split"><div class="stack">'+wrap('<div class="between">'+badge(topics[d.t][0],0)+'<div class="line">'+note(id)+mark(id)+'</div></div><h1>'+esc(x.name)+'</h1><h3>Definition</h3><p>'+esc(x.definition)+'</p>'+
 '<div class="between sampleHead"><h3>Worked example</h3>'+(x.run?btn('resetExample:'+i,'Reset code','plain'):'')+'</div>'+(x.run?'<textarea class="source" id="scratch" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="Edit Python example" rows="'+Math.min(18,Math.max(3,x.example.split('\n').length+1))+'">'+esc(x.example)+'</textarea><small>Edit the code to experiment. Edits last until you leave this lesson.</small>'+controls('example:'+i,'Run example','Python · Ready'):x.example.includes('\n')||/^(SELECT |UPDATE |INSERT |db\.|GET |POST |docker |s3\.)/.test(x.example)?'<pre class="source">'+esc(x.example)+'</pre>':'<p>'+esc(x.example)+'</p>')+
 '<div class="usecase"><h3>'+icon('cube',19)+' In the checkout project</h3><p>'+esc(x.use)+'</p>'+link('project','Explore the project','textlink')+'</div>'+
 '<div class="between">'+btn('done:'+id,icon('check',16)+(highlighted?'Studied':'Mark as studied'),highlighted?'secondary':'primary')+'<div class="line">'+prev+next+'</div></div>','reader')+
 wrap(head('Lesson notes')+editor(id))+'</div><aside>'+wrap(head('In this chapter',dim(completed(chapter)+' / '+chapter.length))+bar(pct(completed(chapter),chapter.length))+
 '<div class="contents">'+chapter.map(a=>link('lesson/'+a.id,(state.done['l'+a.id]?icon('check',16):icon(a.run?'code':'book',16))+esc(a.name),a.id===i?'here':'')).join('')+'</div>')+
 wrap(head('Put it into practice')+link('day/'+x.d,'Day '+(x.d+1)+' checklist'+icon('next',16),'spaceRow between')+link('question/'+(150+x.d),'Project scenario'+icon('next',16),'spaceRow between')+'<a class="textlink" target="_blank" rel="noopener noreferrer" href="'+topics[d.t][2]+'">Further reading</a>')+'</aside></div>'
}
function executeLesson(src){
 stop()
 const output=$('output')
 output.textContent='Loading Python…'
 document.querySelector('.runbar').classList.add('busy')
 const worker=job=new Worker('./runner.js')
 let timeout
 const finish=message=>{
   if(job!==worker)return
   clearTimeout(timeout)
   stop()
   output.textContent=message
 }
 timeout=setTimeout(()=>finish('Python took too long to load. Check your connection and try again.'),50000)
 worker.onerror=()=>finish('The example could not start. Check your browser settings.')
 worker.onmessage=({data})=>{
   if(job!==worker)return
   if(data.start){
    clearTimeout(timeout)
    timeout=setTimeout(()=>finish('Execution timed out.'),10000)
    output.textContent='Running…'
   }else finish(data.message)
 }
 worker.postMessage({src,sql:src.includes('import sqlite3'),example:true,tests:[]})
}
document.addEventListener('click',e=>{
 const [action,arg]=(e.target.closest('[data-act]')?.dataset.act||'').split(':')
 if(action==='example')executeLesson($('scratch').value)
 if(action==='resetExample'){
  stop()
  $('scratch').value=lessons[+arg].example
  $('output').textContent='Python · Ready'
 }
 if(action==='simulate')executeLesson(projectCode())
 if(action==='save-project')download('checkout.py',projectCode())
})
document.addEventListener('input',e=>{
 if(e.target.id==='scratch'){
  stop()
  $('output').textContent='Code edited · Run to see the result'
 }
 if(e.target.id==='lookup'){fl.lookup=e.target.value;$('catalog').innerHTML=catalog()}
})
document.addEventListener('change',e=>{
 if(['subject','order'].includes(e.target.id)){fl[e.target.id]=e.target.value;$('catalog').innerHTML=catalog()}
 if(['scenario','units'].includes(e.target.id))updateProject()
})
