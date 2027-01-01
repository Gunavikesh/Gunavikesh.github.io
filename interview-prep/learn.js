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

function lessonDeepDive(x,d){
 const n=x.name.toLowerCase(), sections=[];
 const cards=a=>'<div class="deepCards">'+a.map(([h,p])=>'<article><b>'+h+'</b><p>'+p+'</p></article>').join('')+'</div>';
 const list=a=>'<ul class="deepList">'+a.map(v=>'<li>'+v+'</li>').join('')+'</ul>';
 const table=a=>'<div class="deepTableWrap"><table class="deepTable"><thead><tr><th>Method / concept</th><th>What it does</th><th>Example</th></tr></thead><tbody>'+a.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
 const add=(h,b)=>sections.push('<section class="deepSection"><h3>'+h+'</h3>'+b+'</section>');
 if(n.includes('list')||n.includes('tuple')){
  const t=n.includes('tuple');
  add(t?'Tuple fundamentals':'List fundamentals',cards(t?[['Ordered sequence','Keeps item positions; supports indexing, slicing, iteration and unpacking.'],['Immutable container','Cannot add, remove or replace tuple elements after creation.'],['Packing and unpacking','Useful for fixed records, coordinates and multiple return values.'],['Nested values','A tuple can contain mutable objects; those nested objects can still change.']]:[['Ordered and indexed','Preserves insertion order; access items by positive or negative index.'],['Mutable','Can append, insert, replace, remove and reorder elements.'],['Dynamic sizing','Grows as values are appended; capacity management is handled by Python.'],['References and copies','A shallow copy creates a new outer list but shares nested objects.']]));
  add(t?'Tuple methods and operations':'List methods reference',table(t?[['count(value)','Count occurrences','(1, 2, 1).count(1)'],['index(value)','Find first matching index','("a","b").index("b")'],['len(value)','Return number of elements','len((4,8))'],['tuple(iterable)','Build a tuple','tuple([1,2])'],['sorted(value)','Return a sorted list','sorted((3,1))']]:[['append(x)','Add one item at end','items.append("A")'],['extend(iterable)','Append all items','items.extend(["B","C"])'],['insert(i,x)','Insert at index','items.insert(0,"X")'],['remove(x)','Remove first match; ValueError if absent','items.remove("A")'],['pop([i])','Remove and return item; defaults to last','items.pop()'],['clear()','Remove every item','items.clear()'],['index(x) / count(x)','Find position / count matches','items.index("B")'],['sort(key, reverse)','Sort in place','items.sort(reverse=True)'],['reverse()','Reverse in place','items.reverse()'],['copy()','Create shallow copy','other=items.copy()']]));
  add('Time complexity and pitfalls',list(t?['Indexing is O(1); searching and count are O(n).','Tuples are hashable only when every element is hashable.','Concatenation creates a new tuple.']:['Indexing and assignment are O(1).','append is amortized O(1); inserting/deleting near the front is O(n).','Membership, index and remove are O(n); sorting is O(n log n).','Avoid list multiplication for nested mutable values: [[]] * 3 repeats the same inner list.']));
 }else if(n.includes('dictionar')||n.includes('set')||n.includes('frozenset')){
  const dict=n.includes('dictionar'),frozen=n.includes('frozen');
  add(dict?'Dictionary fundamentals':frozen?'Frozenset fundamentals':'Set fundamentals',cards(dict?[['Key-value mapping','Maps unique hashable keys to values; assigning an existing key replaces its value.'],['Hash-table lookup','Lookup, insertion and deletion are O(1) on average.'],['Insertion order','Dictionaries preserve insertion order in modern Python.'],['Safe access','Use get for optional keys and [] when a missing key is an error.']]:[['Uniqueness','Duplicate values collapse to one member.'],['Hashability','Members must be hashable; lists and dictionaries cannot be members.'],['Set algebra','Union, intersection, difference and symmetric difference compare collections.'],[frozen?'Immutable':'Mutable',frozen?'Cannot be changed and can be used as a dictionary key.':'Supports adding, removing and updating members.']]));
  add(dict?'Dictionary methods':'Set methods and operations',table(dict?[['get(k, default)','Read without KeyError','stock.get("A",0)'],['keys/values/items','Dynamic views of entries','list(stock.items())'],['update(other)','Merge mappings','stock.update({"B":4})'],['setdefault(k,v)','Insert default if absent','groups.setdefault("A",[])'],['pop(k[,default])','Remove and return value','stock.pop("A",0)'],['popitem()','Remove last inserted pair','stock.popitem()'],['copy / clear','Shallow copy / empty mapping','backup=stock.copy()']]:[['add(x)','Add one member','seen.add("A")'],['update(xs)','Add many members','seen.update(["B","C"])'],['remove / discard','Remove; remove errors if absent','seen.discard("Z")'],['union |','Members in either set','a | b'],['intersection &','Members in both sets','a & b'],['difference -','Only in first set','a - b'],['symmetric_difference ^','In exactly one set','a ^ b'],['issubset / issuperset','Check containment','required.issubset(available)']]));
  add('Complexity and pitfalls',list(dict?['Average lookup, insertion and deletion are O(1); worst cases can degrade with collisions.','Keys must remain hash-stable while stored.','Do not change dictionary size while iterating its live views.','Use collections.Counter or defaultdict for common grouping/counting patterns.']:['Membership is O(1) on average; full traversal is O(n).','Set iteration order is not a display-order contract; sort before rendering.','Use discard when missing values are acceptable and remove when absence is a bug.']));
 }else if(n.includes('string')||n.includes('slicing')){
  add('String behavior',cards([['Immutable Unicode sequence','str stores Unicode text; string operations return new strings.'],['Slicing','text[start:stop:step] excludes stop; negative indexes count from the end.'],['Encoding boundary','Encode text to bytes for network protocols and binary files.'],['Formatting','Use f-strings for readable interpolation and explicit numeric formatting.']]));
  add('Common string methods',table([['strip / lstrip / rstrip','Remove surrounding characters','" A ".strip()'],['lower / upper / casefold','Normalize case','"SKU".casefold()'],['split / rsplit','Split into fields','"A,B".split(",")'],['join(iterable)','Join strings using separator', '",".join(["A","B"])'],['replace(old,new)','Replace substring','"A-A".replace("A","B")'],['find / index','Find substring; index raises if absent','"catalog".find("log")'],['startswith / endswith','Test prefix or suffix','"feed.csv".endswith(".csv")'],['partition(sep)','Split once into three parts','"A:B".partition(":")']]));
 }else if(n.includes('async')||n.includes('thread')||n.includes('process')||n.includes('concurr')){
  add('Concurrency models',cards([['Asyncio','Cooperative event loop switches tasks at await points; best for non-blocking I/O.'],['Threads','Useful for blocking I/O libraries; shared memory requires synchronization.'],['Processes','Separate memory and interpreter; useful for CPU-bound work with serialization overhead.'],['Bounded concurrency','Limit active tasks and queue depth to protect downstream services.']]));
  add('Production considerations',list(['Do not call blocking network or sleep operations on the event loop.','Set connection-pool, semaphore and task limits.','Define timeout, cancellation and partial-failure behavior.','Use idempotency for concurrent work that can repeat side effects.','Use processes for CPU-heavy Python work when threads do not provide parallel execution.']));
 }else if(n.includes('function')||n.includes('argument')||n.includes('scope')||n.includes('decorator')||n.includes('lambda')){
  add('Function design and behavior',cards([['Argument binding','Understand positional, keyword-only, defaults, *args and **kwargs.'],['Return contract','Return predictable values or raise documented exceptions.'],['Scope and closures','Local, enclosing and global names have different lifetimes and coupling.'],['Composition','Small functions with explicit dependencies are easier to test and reuse.']]));
  add('Common mistakes',list(['Never use mutable list/dict defaults; use None and allocate inside.','Prefer keyword-only configuration arguments to avoid positional mistakes.','Use functools.wraps in decorators and preserve async behavior.','Avoid global mutable state and hidden side effects.','Use named functions for business logic that needs a meaningful name.']));
 }else if(n.includes('sql')||n.includes('join')||n.includes('index')||n.includes('transaction')||n.includes('query')){
  add('Database concepts',cards([['Data model','Define entities, keys, relationships, nullability and constraints first.'],['Query planning','The optimizer selects scans, joins and indexes using statistics and estimated cost.'],['Transactions','Group related writes atomically and choose isolation based on consistency needs.'],['Performance','Use EXPLAIN ANALYZE with representative data and parameters.']]));
  add('Production checklist',list(['Select only required columns and paginate large results.','Index selective filters, join keys and ordering columns; indexes add write and storage cost.','Avoid ORM N+1 queries; inspect generated SQL and loading strategy.','Keep transactions short and acquire locks consistently.','Use parameterized queries for all untrusted values.']));
 }else if(n.includes('fastapi')||n.includes('api')||n.includes('http')||n.includes('pydantic')){
  add('API implementation layers',cards([['Contract','Define method, route, status codes and request/response schemas.'],['Validation','Validate external input at the boundary; enforce business invariants in service logic.'],['Dependencies','Inject database sessions, authenticated principals and service clients with clear lifetimes.'],['Operations','Add timeouts, structured logs, correlation IDs and health checks.']]));
  add('API quality checklist',list(['Use correct HTTP semantics and stable error response shapes.','Separate authentication from authorization and enforce object-level access.','Use async endpoints only when their I/O path is non-blocking.','Manage SQLAlchemy sessions per request/task and close reliably.','Test invalid payloads, permissions, pagination and downstream timeouts.']));
 }else if(n.includes('docker')||n.includes('container')||n.includes('aws')||n.includes('lambda')||n.includes('kafka')||n.includes('microservice')||n.includes('distributed')||n.includes('queue')||n.includes('message')){
  add('Architecture and runtime behavior',cards([['Boundaries','Identify service ownership, data responsibility and API/event contracts.'],['Failure handling','Assume networks fail, dependencies slow down and messages can be delivered more than once.'],['Scaling','Understand concurrency, queue depth, partitions, connection limits and quotas.'],['Security','Use least privilege, secret management, encryption and explicit network boundaries.']]));
  add('Production checklist',list(['Define timeout, retry, backoff and dead-letter behavior.','Make message processing idempotent and propagate correlation IDs.','Set health checks, resource limits, dashboards and actionable alerts.','Plan schema/API compatibility before rolling deployments.','Document recovery, replay, rollback and reconciliation procedures.']));
 }else if(n.includes('test')||n.includes('pytest')){
  add('Testing strategy',cards([['Unit tests','Test business rules in isolation with fast deterministic inputs.'],['Integration tests','Verify real database, cache, broker or API adapter behavior.'],['Contract tests','Verify compatibility between independently deployed services.'],['End-to-end tests','Validate critical journeys across the assembled application.']]));
  add('Test quality checklist',list(['Cover success, invalid input, boundary values and dependency failures.','Use fixtures for setup/teardown and keep tests independent.','Mock external boundaries rather than the behavior under test.','Assert observable outcomes, not private implementation details.','Run tests in CI with isolated test data.']));
 }else{
  add('Understand the concept deeply',cards([['Purpose','What problem does this concept solve, and which responsibility does it own?'],['Core behavior','Identify inputs, outputs, state changes, dependencies and guarantees.'],['Alternatives','Compare the closest alternative and explain the trade-off.'],['Operational impact','Consider performance, security, observability and failure handling.']]));
  add('Practical engineering checklist',list(['Define the input and output contract.','Validate missing, malformed, duplicate and boundary values.','Consider complexity, resource consumption and concurrent access.','Handle errors explicitly and make failures diagnosable.','Write automated tests and add useful logs or metrics.']));
 }
 add('Interview preparation',list(['Define the concept and explain the problem it solves.','Walk through the example and explain the important execution steps.','Describe complexity, limitations or runtime guarantees.','Give a real backend project use case and explain one trade-off.','Explain how you would test and troubleshoot it in production.']));
 return '<div class="deepDive"><div class="deepIntro"><span class="eyebrow">IN-DEPTH TOPIC GUIDE</span><p>Detailed explanation, operations, trade-offs and production considerations — right inside this lesson.</p></div>'+sections.join('')+'</div>';
}


function masterGuideFor(x){
 if(!x)return '';
 const key=String(x.name||'').trim().toLowerCase();
 const guides={"lists and tuples":"<section class='deepSection'><h3>1. Core concept & mental model</h3>\n<p>A <b>list</b> is an ordered, mutable sequence of object references. Think of it as an addressable row of slots that can grow, shrink, or have an item replaced. A <b>tuple</b> is an ordered, immutable sequence of references: its outer structure is fixed after construction. Both preserve order, allow duplicates, support indexing and slicing, and can contain mixed Python object types.</p>\n<blockquote><b>Important:</b> Tuple immutability is shallow. A tuple cannot replace one of its references, but an object referenced by the tuple may still be mutable.</blockquote>\n<pre class='source'>line = [\"SKU-7\", 3, {\"warehouse\": \"BLR\"}]\nrecord = (\"SKU-7\", 3, {\"warehouse\": \"BLR\"})\nline[1] = 4                    # valid: list slot can be replaced\n# record[1] = 4                # TypeError: tuple slot is immutable\nrecord[2][\"warehouse\"] = \"HYD\" # valid: nested dictionary can mutate</pre></section>\n<section class='deepSection'><h3>2. Under the hood: storage, references and resizing</h3>\n<ul class='deepList'><li><b>References, not inline values:</b> a CPython list is a dynamic array of pointers to Python objects. The objects themselves may live elsewhere in memory.</li><li><b>Over-allocation:</b> CPython usually reserves spare pointer capacity as a list grows. This avoids reallocating on every append and makes append amortized O(1). The exact growth formula is an implementation detail and can change.</li><li><b>Indexing:</b> the runtime calculates the address of a pointer at an offset, so indexed access is O(1).</li><li><b>Insertion/deletion:</b> references after the changed position must shift, making front/middle insertion and deletion O(n).</li><li><b>Tuple layout:</b> a tuple has a fixed number of reference slots after creation and does not need list-style growth capacity.</li><li><b>Copies:</b> copying a list creates a new outer pointer array but normally shares its elements. This is a shallow copy.</li></ul>\n<pre class='source'>original = [{\"sku\": \"A\", \"qty\": 1}]\nshallow = original.copy()\nimport copy\ndeep = copy.deepcopy(original)\nshallow.append({\"sku\": \"B\", \"qty\": 2}) # outer list is independent\nshallow[0][\"qty\"] = 9                  # nested dict is shared\ndeep[0][\"qty\"] = 5                     # nested dict is independent</pre>\n<p>CPython uses reference counting plus cyclic garbage collection. Neither a list copy nor tuple construction recursively clones nested objects.</p></section>\n<section class='deepSection'><h3>3. Practical implementation: inventory aggregation</h3>\n<p>Use a list when order lines are added, removed or reordered. Use a tuple for a stable parsed record or multiple return values.</p>\n<pre class='source'>from collections import defaultdict\n\ndef aggregate_order(rows: list[tuple[str, int]]) -> dict[str, int]:\n    totals: dict[str, int] = defaultdict(int)\n    for sku, quantity in rows:\n        normalized = sku.strip().upper()\n        if not normalized:\n            raise ValueError(\"SKU cannot be blank\")\n        if quantity <= 0:\n            raise ValueError(f\"Quantity must be positive: {normalized}\")\n        totals[normalized] += quantity\n    return dict(totals)\n\nrows = [(\" a-10 \", 2), (\"B-20\", 1), (\"A-10\", 3)]\nprint(aggregate_order(rows))\n# {'A-10': 5, 'B-20': 1}</pre>\n<p>In production, validate types at the boundary, decide whether duplicate SKUs should be combined, and preserve original row order if it has business meaning.</p></section>\n<section class='deepSection'><h3>4. Complete list method reference</h3>\n<div class='deepTableWrap'><table class='deepTable'><thead><tr><th>Method / operation</th><th>Behavior</th><th>Complexity</th></tr></thead><tbody>\n<tr><td>append(x)</td><td>Add one object at the end; mutates the list.</td><td>Amortized O(1)</td></tr><tr><td>extend(iterable)</td><td>Append each item; unlike append, does not add the iterable as one nested item.</td><td>O(k)</td></tr><tr><td>insert(i, x)</td><td>Insert before index i; shifts following references.</td><td>O(n)</td></tr><tr><td>remove(x)</td><td>Remove first equal value; ValueError if absent.</td><td>O(n)</td></tr><tr><td>pop([i])</td><td>Remove and return item; defaults to last; IndexError on empty list.</td><td>End O(1), middle O(n)</td></tr><tr><td>clear()</td><td>Remove all elements from the same list object.</td><td>O(n)</td></tr><tr><td>index(x[, start[, end]])</td><td>Return first matching index; ValueError if absent.</td><td>O(n)</td></tr><tr><td>count(x)</td><td>Count equal values.</td><td>O(n)</td></tr><tr><td>sort(key=None, reverse=False)</td><td>Stable in-place Timsort; returns None.</td><td>O(n log n) worst case</td></tr><tr><td>reverse()</td><td>Reverse in place; returns None.</td><td>O(n)</td></tr><tr><td>copy()</td><td>Shallow copy of outer list.</td><td>O(n)</td></tr><tr><td>len, in, slicing</td><td>Length, linear membership search, and a new list for a slice.</td><td>O(1), O(n), O(k)</td></tr>\n</tbody></table></div>\n<p><b>Mutation versus new value:</b> sort(), reverse(), append() and extend() mutate and generally return None. sorted(items) returns a new list and accepts any iterable.</p></section>\n<section class='deepSection'><h3>5. Trade-offs and closest alternatives</h3>\n<div class='deepTableWrap'><table class='deepTable'><thead><tr><th>Structure</th><th>Choose it when</th><th>Limitations</th></tr></thead><tbody><tr><td>list</td><td>Ordered collection changes over time; fast indexing and append.</td><td>Front/middle insertions costly; membership linear.</td></tr><tr><td>tuple</td><td>Fixed record, multiple return values, immutable outer structure.</td><td>Cannot update slots; nested mutability remains possible.</td></tr><tr><td>collections.deque</td><td>Frequent append/pop at both ends; queues and BFS.</td><td>No O(1) random indexing in the middle.</td></tr><tr><td>set</td><td>Uniqueness and fast average membership checks.</td><td>No positional indexing; members must be hashable.</td></tr><tr><td>array.array / NumPy</td><td>Large homogeneous numeric data.</td><td>Different type semantics; NumPy is an external dependency.</td></tr></tbody></table></div></section>\n<section class='deepSection'><h3>6. Edge cases, pitfalls and production guidance</h3>\n<ul class='deepList'><li><b>Aliasing:</b> b = a does not copy; both names refer to the same list.</li><li><b>Repeated inner references:</b> matrix = [[]] * 3 creates three references to one inner list. Use a list comprehension.</li><li><b>Mutation during iteration:</b> removing elements while iterating can skip items. Build a filtered list or iterate over a snapshot.</li><li><b>Sort return value:</b> assigning items = items.sort() makes items become None. Call sort separately or use sorted().</li><li><b>Unhashable tuple contents:</b> a tuple containing a list cannot be a set member or dictionary key.</li><li><b>Large data:</b> avoid materializing huge result sets if streaming iteration is sufficient.</li><li><b>Concurrency:</b> do not rely on incidental interpreter behavior for business-level atomicity. Protect shared compound operations or use message passing.</li></ul></section>\n<section class='deepSection'><h3>7. High-bar interview questions</h3>\n<p><b>Q1. Why is list append amortized O(1), not guaranteed O(1) per append?</b><br>Most appends use already allocated capacity and store one reference. Occasionally the backing array grows and references are copied, costing O(n). Across many appends, those rare reallocations are spread across cheap operations, giving amortized O(1).</p>\n<p><b>Q2. A tuple is immutable. How can a value inside it change?</b><br>Immutability applies to the tuple's references, not recursively to referenced objects. A tuple cannot rebind a slot, but if that slot points to a list or dictionary, the referenced object can mutate. Hashability requires all nested members to be hashable.</p>\n<p><b>Q3. When would deque outperform list?</b><br>For repeated operations at both ends. list.pop(0) shifts remaining references and is O(n); deque.popleft() is approximately O(1). Lists remain better for random indexing.</p></section>\n<section class='deepSection'><h3>8. Rapid revision</h3><ul class='deepList'><li>List: ordered, mutable dynamic array of references.</li><li>Tuple: ordered, immutable outer sequence; nested objects may still mutate.</li><li>List index O(1), append amortized O(1), membership O(n), sort O(n log n).</li><li>copy() is shallow; deepcopy() recursively copies supported object graphs.</li><li>Use deque for frequent operations at both ends; set for uniqueness and membership.</li></ul></section>"};
 return guides[key]||'';
}

function lesson(i){
 const x=lessons[i],chapter=chapterLessons[x.d],d=days[x.d],id='l'+i
 const highlighted=state.done[id]
 const prev=i>0?link('lesson/'+(i-1),'Previous','plain'):''
 const next=i+1<lessons.length?link('lesson/'+(i+1),'Next lesson','secondary'):link('project','Open project','secondary')
 return '<div class="crumb">'+link('learn','Learn')+icon('next',15)+link('day/'+x.d,'Day '+(x.d+1))+icon('next',15)+esc(d.name)+'</div>'+
 '<div class="split"><div class="stack">'+wrap('<div class="between">'+badge(topics[d.t][0],0)+'<div class="line">'+note(id)+mark(id)+'</div></div><h1>'+esc(x.name)+'</h1><h3>Definition</h3><p>'+esc(x.definition)+'</p>'+lessonDeepDive(x,d)+masterGuideFor(x)+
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
