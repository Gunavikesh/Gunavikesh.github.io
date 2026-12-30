import { useEffect, useMemo, useState } from 'react'
import ReferencePages from './ReferencePages.jsx'

const API = import.meta.env.VITE_API_URL || ''
const USER_KEY = 'prepstack.browser-user'
const getUserId = () => {
  let id = localStorage.getItem(USER_KEY)
  if (!id) { id = crypto.randomUUID(); localStorage.setItem(USER_KEY, id) }
  return id
}
const userId = getUserId()
const localKey = 'prepstack.react.progress.v1'
const initialLocal = () => {
  try { return JSON.parse(localStorage.getItem(localKey) || '{"done":{},"notes":{}}') }
  catch { return { done: {}, notes: {} } }
}
const iconMap = { Dashboard:'⌂', Curriculum:'▦', 'Code lab':'⌘', Questions:'？', 'Study plan':'▤', Progress:'◷', Roadmap:'⌖', 'Python core lab':'Py', Complexity:'ƒ', 'All-in-one library':'▤', 'Classic workspace':'◫' }
const workspacePages = ['Dashboard', 'Curriculum', 'Code lab', 'Questions', 'Study plan', 'Progress']
const referencePages = ['Roadmap', 'Python core lab', 'Complexity', 'All-in-one library', 'Classic workspace']

export default function App({ curriculum }) {
  const { topics = [], days = [], lessons = [], questions = [], labs = [] } = curriculum || {}
  const [tab, setTab] = useState('Dashboard')
  const [selectedTopic, setSelectedTopic] = useState(-1)
  const [search, setSearch] = useState('')
  const [expanded, setExpanded] = useState(null)
  const [activeLesson, setActiveLesson] = useState(null)
  const [state, setState] = useState(initialLocal)
  const [apiStatus, setApiStatus] = useState('local')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    localStorage.setItem(localKey, JSON.stringify(state))
  }, [state])

  useEffect(() => {
    if (!API) { setLoading(false); return }
    const headers = { 'X-User-Id': userId }
    fetch(API + '/api/progress', { headers })
      .then(r => { if (!r.ok) throw new Error('API unavailable'); return r.json() })
      .then(async data => {
        setState(current => ({ ...current, done: { ...current.done, ...(data.done || {}) } }))
        const notesResponse = await fetch(API + '/api/notes', { headers })
        if (notesResponse.ok) {
          const notesData = await notesResponse.json()
          setState(current => ({ ...current, notes: { ...current.notes, ...(notesData.notes || {}) } }))
        }
        setApiStatus('connected')
      })
      .catch(() => setApiStatus('local'))
      .finally(() => setLoading(false))
  }, [])

  const completed = Object.keys(state.done).filter(k => state.done[k]).length
  const totalActivities = lessons.length + labs.length + questions.length
  const percent = totalActivities ? Math.round(completed / totalActivities * 100) : 0
  const filteredLessons = useMemo(() => lessons.filter(item => {
    const topic = days[item.d]?.t ?? 0
    const haystack = [item.name, item.definition, item.use, topics[topic]?.[1]].join(' ').toLowerCase()
    return (!search || haystack.includes(search.toLowerCase())) && (selectedTopic === -1 || topic === selectedTopic)
  }), [lessons, days, topics, search, selectedTopic])

  async function toggleDone(id) {
    const next = !state.done[id]
    setState(current => ({ ...current, done: { ...current.done, [id]: next } }))
    if (API) {
      try {
        const response = await fetch(API + '/api/progress/' + encodeURIComponent(id), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'X-User-Id': userId },
          body: JSON.stringify({ completed: next })
        })
        if (!response.ok) throw new Error('Sync failed')
        setApiStatus('connected')
      } catch { setApiStatus('local') }
    }
  }

  async function saveNote(id, content) {
    setState(current => ({ ...current, notes: { ...current.notes, [id]: content } }))
    if (API) {
      try {
        await fetch(API + '/api/notes/' + encodeURIComponent(id), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'X-User-Id': userId },
          body: JSON.stringify({ content })
        })
      } catch { setApiStatus('local') }
    }
  }

  const topicProgress = topics.map((topic, index) => {
    const ids = lessons.filter(x => days[x.d]?.t === index).map(x => 'l' + x.id)
    const done = ids.filter(id => state.done[id]).length
    return { topic, index, done, total: ids.length, percent: ids.length ? Math.round(done / ids.length * 100) : 0 }
  })
  const openLesson = lesson => { setActiveLesson(lesson); setTab('Curriculum') }

  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#top"><span className="brand-mark">P</span><span>PrepStack<small>ENGINEERING ACADEMY</small></span></a>
      <div className="side-label">WORKSPACE</div>
      <nav className="side-nav">
        {workspacePages.map(item =>
          <button key={item} className={tab === item ? 'nav-item active' : 'nav-item'} onClick={() => { setTab(item); setActiveLesson(null) }}>
            <span className="nav-icon">{iconMap[item]}</span>{item}
          </button>)}
      </nav>
      <div className="resource-links"><span className="side-label">REFERENCE LIBRARY</span>{referencePages.map(item => <button key={item} className={tab === item ? 'resource-nav active' : 'resource-nav'} onClick={() => { setTab(item); setActiveLesson(null) }}>{item} <span>→</span></button>)}</div>
      <div className="sidebar-bottom">
        <div className="sidebar-progress"><span>YOUR LEARNING JOURNEY</span><strong>{percent}%</strong><div className="mini-track"><i style={{ width: percent + '%' }} /></div><small>{completed} activities completed</small></div>
        <div className="api-state"><i className={apiStatus === 'connected' ? 'online' : ''} />{apiStatus === 'connected' ? 'Cloud sync connected' : 'Saved on this device'}</div>
      </div>
    </aside>

    <main className="main-area" id="top">
      <header className="topbar"><div><span className="breadcrumb">LEARNING WORKSPACE</span><h1>{activeLesson ? activeLesson.name : tab}</h1></div><div className="top-actions"><span className="sync-label">{loading ? 'Connecting…' : apiStatus === 'connected' ? 'Synced' : 'Offline mode'}</span><div className="avatar">G</div></div></header>
      {tab === 'Dashboard' && <section className="page-content">
        <div className="welcome-panel"><div><span className="eyebrow">YOUR ENGINEERING GROWTH PLAN</span><h2>Build skills. Ship with confidence.</h2><p>A structured path from Python fundamentals to production-grade backend engineering.</p><button className="button light" onClick={() => setTab('Curriculum')}>Explore curriculum <b>↗</b></button></div><div className="welcome-orbit"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit-core">PS</div><span className="orbit-tag tag-a">PYTHON</span><span className="orbit-tag tag-b">CLOUD</span><span className="orbit-tag tag-c">SYSTEMS</span></div></div>
        <div className="stat-grid">
          <Stat label="Learning tracks" value={topics.length} hint="Beginner to expert" mark="▦" />
          <Stat label="Lessons" value={lessons.length} hint="Concepts & examples" mark="▤" />
          <Stat label="Coding challenges" value={labs.length} hint="Hands-on practice" mark="⌘" />
          <Stat label="Interview questions" value={questions.length} hint="Scenario-based learning" mark="？" />
        </div>
        <div className="section-heading"><div><span className="eyebrow">YOUR ROADMAP</span><h2>Explore learning tracks</h2></div><button className="text-button" onClick={() => setTab('Curriculum')}>View all tracks ↗</button></div>
        <div className="track-grid">{topicProgress.map(item => <button className="track-card" key={item.index} onClick={() => { setSelectedTopic(item.index); setTab('Curriculum'); setActiveLesson(null) }}><div className="track-top"><span className={'track-icon tone-' + (item.index % 6)}>{String(item.index + 1).padStart(2, '0')}</span><span className="track-percent">{item.percent}%</span></div><h3>{item.topic[0]}</h3><p>{item.topic[1]}</p><div className="track-meter"><i style={{ width: item.percent + '%' }} /></div><small>{item.done} of {item.total} lessons complete <b>→</b></small></button>)}</div>
      </section>}

      {tab === 'Curriculum' && <section className="page-content">
        {activeLesson ? <LessonView lesson={activeLesson} lessons={lessons} days={days} topics={topics} done={!!state.done['l' + activeLesson.id]} onToggle={() => toggleDone('l' + activeLesson.id)} note={state.notes['l' + activeLesson.id] || ''} onNote={v => saveNote('l' + activeLesson.id, v)} onBack={() => setActiveLesson(null)} onOpen={openLesson} /> :
        <><div className="section-heading curriculum-heading"><div><span className="eyebrow">THE COMPLETE LEARNING LIBRARY</span><h2>Explore every concept</h2><p>Choose a track or search across the complete lesson library.</p></div><span className="count-pill">{filteredLessons.length} lessons</span></div>
          <div className="filter-row"><input className="search-input" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search concepts, examples, project use cases…" /><select value={selectedTopic} onChange={e => setSelectedTopic(Number(e.target.value))}><option value={-1}>All learning tracks</option>{topics.map((t,i) => <option value={i} key={i}>{t[0]}</option>)}</select></div>
          <div className="library-summary">
            <div><strong>{selectedTopic === -1 ? 'Complete engineering stack' : topics[selectedTopic]?.[0] + ' knowledge hub'}</strong><p>{selectedTopic === -1 ? 'Browse every available concept across all tracks. Select a track to focus its complete stack.' : 'All available concepts for this track are shown together. Browse by subject area, not by day or level.'}</p></div>
            {selectedTopic !== -1 && <button className="text-button" onClick={() => setSelectedTopic(-1)}>← Show all tracks</button>}
          </div>
          {selectedTopic === -1 && <div className="library-track-picker">{topicProgress.map(item => <button key={item.index} className="library-track-chip" onClick={() => setSelectedTopic(item.index)}><span>{item.topic[0]}</span><small>{item.total} concepts</small></button>)}</div>}
          <div className="library-groups">{groupLessonsByArea(filteredLessons, days, topics, selectedTopic).map(group => <section className="library-group" key={group.key}>
            <div className="library-group-heading"><div><span className="eyebrow">{group.kicker}</span><h3>{group.title}</h3></div><span className="count-pill">{group.items.length} concepts</span></div>
            <div className="library-concept-grid">{group.items.map(lesson => <button className="library-concept-card" key={lesson.id} onClick={() => openLesson(lesson)}>
              <span className="concept-arrow">↗</span><strong>{lesson.name}</strong><p>{lesson.definition}</p><div><span>{state.done['l' + lesson.id] ? '✓ Completed' : 'Open concept'}</span><b>→</b></div>
            </button>)}</div>
          </section>)}</div></>}
      </section>}

      {tab === 'Code lab' && <section className="page-content"><PageIntro eyebrow="PRACTICE BY BUILDING" title="Coding challenge library" text="Work through the original PrepStack exercises, from fundamentals to production scenarios." /><div className="exercise-grid">{labs.map(lab => <article className="exercise-card" key={lab.id}><div className="exercise-meta"><span>{lab.tag}</span><span>{['Easy','Medium','Hard'][lab.l] || 'Challenge'}</span></div><h3>{lab.name}</h3><p>{lab.task}</p><pre>{lab.starter}</pre><div className="exercise-actions"><button className="text-button" onClick={() => navigator.clipboard?.writeText(lab.code)}>Copy reference solution ↗</button><button className="text-button" onClick={() => toggleDone('c' + lab.id)}>{state.done['c' + lab.id] ? '✓ Completed' : 'Mark complete'}</button></div></article>)}</div></section>}

      {tab === 'Questions' && <section className="page-content"><PageIntro eyebrow="INTERVIEW READINESS" title="Question bank" text="Review the full question bank and scenario-based explanations." /><div className="question-list">{questions.map((q,i) => <details className="question-card" key={q.id ?? i}><summary><span>Q{i + 1}</span>{q.q}</summary><p>{q.a}</p><button className="text-button" onClick={() => toggleDone('q' + q.id)}>{state.done['q' + q.id] ? '✓ Reviewed' : 'Mark as reviewed'}</button></details>)}</div></section>}

      {tab === 'Study plan' && <section className="page-content"><PageIntro eyebrow="A STRUCTURED ROUTINE" title="30-day study plan" text="The original day-by-day schedule, with its topics, descriptions and checkpoints." /><div className="day-grid">{days.map((day,i) => <article className="day-card" key={i}><span>DAY {i + 1} · {topics[day.t]?.[0]}</span><h3>{day.name}</h3><p>{day.desc}</p><div className="day-questions">{day.qs?.length || 0} questions</div></article>)}</div></section>}

      {tab === 'Progress' && <section className="page-content"><PageIntro eyebrow="CONSISTENCY OVER INTENSITY" title="Your progress" text="Progress is tracked per lesson and synchronized to the API when configured." /><div className="progress-overview"><div className="progress-circle" style={{ '--progress': percent + '%' }}><strong>{percent}%</strong><small>complete</small></div><div><h2>{completed} completed activities</h2><p>Across {totalActivities} lessons, challenges and interview questions.</p><div className="progress-wide"><i style={{ width: percent + '%' }} /></div></div></div><div className="track-grid">{topicProgress.map(item => <div className="track-card" key={item.index}><h3>{item.topic[0]}</h3><p>{item.done} / {item.total} lessons</p><div className="track-meter"><i style={{ width: item.percent + '%' }} /></div></div>)}</div></section>}
      {referencePages.includes(tab) && <ReferencePages page={tab} done={state.done} onToggle={toggleDone} onOpenCurriculum={() => setTab('Curriculum')} />}
    </main>
  </div>
}

function groupLessonsByArea(items, days, topics, selectedTopic) {
  const areas = [
    ['Python foundations', /interpreter|script|environment|pip|variable|dynamic typing|integer|float|decimal|arithmetic|operator|strings|bytes|unicode|boolean|none|truthiness|equality|identity|mutability|lists|tuples|dictionar|sets|conditionals|short-circuit|loops|range|enumerate|zip|comprehension|unpacking|pattern matching/i],
    ['Functions and object-oriented Python', /function|return value|argument|scope|closure|lambda|map|filter|reduce|recursion|decorator|class|object|self|encapsulation|property|inheritance|polymorphism|composition|dependency injection|class method|static method|dataclass|enum|special method|operator overloading|mro|super|solid/i],
    ['Python internals and advanced programming', /iterable|iterator|generator|yield|itertools|copy|reference|garbage|memory|descriptor|metaclass|context manager|gil|thread|process|async|await|concurr|parallel|typing|protocol|generic|performance|profil/i],
    ['Data structures and algorithms', /array|string|hash|linked list|stack|queue|tree|graph|heap|trie|search|sort|recursion|dynamic programming|greedy|backtracking|complexity|big.?o|two pointer|sliding window/i],
    ['APIs and backend development', /http|rest|api|fastapi|flask|pydantic|endpoint|middleware|dependency|routing|websocket|authentication|authorization|jwt|oauth|sqlalchemy|orm|request|response|pagination|rate limit/i],
    ['Databases and data engineering', /sql|postgres|database|query|join|index|transaction|acid|lock|cte|window|mongodb|nosql|redis|document|aggregation|replication|shard|cache|etl|pipeline|airflow|data model/i],
    ['Architecture and distributed systems', /microservice|distributed|system design|cap|consistency|consensus|replication|partition|saga|outbox|cqrs|event.?driven|message|kafka|producer|consumer|broker|queue|retry|dead.?letter|idempot/i],
    ['Cloud, containers and DevOps', /aws|lambda|ec2|s3|rds|sqs|sns|step function|api gateway|iam|vpc|cloudwatch|docker|container|image|compose|kubernetes|terraform|ci.?cd|git|linux|deploy/i],
    ['Quality, security and operations', /test|pytest|mock|fixture|coverage|security|owasp|secret|encrypt|injection|observab|logging|metric|tracing|opentelemetry|monitor|alert|incident|debug|production|reliability|resilien/i]
  ];
  const groups = new Map();
  for (const lesson of items) {
    const topicIndex = days[lesson.d]?.t ?? 0;
    const area = areas.find(([name, pattern]) => pattern.test(lesson.name + ' ' + lesson.definition))?.[0] || 'Additional concepts';
    const key = selectedTopic === -1 ? topics[topicIndex]?.[0] || 'Other' : area;
    const title = selectedTopic === -1 ? key : area;
    if (!groups.has(key)) groups.set(key, { key, title, kicker: selectedTopic === -1 ? 'LEARNING TRACK' : 'SUBJECT AREA', items: [] });
    groups.get(key).items.push(lesson);
  }
  return [...groups.values()].map(group => ({...group, items: group.items.sort((x,y) => x.name.localeCompare(y.name))}))
    .sort((x,y) => x.title.localeCompare(y.title));
}

function Stat({ label, value, hint, mark }) {
  return <article className="stat-card"><span>{mark}</span><div><small>{label}</small><strong>{value.toLocaleString()}</strong><p>{hint}</p></div></article>
}
function PageIntro({ eyebrow, title, text }) {
  return <div className="page-intro"><span className="eyebrow">{eyebrow}</span><h2>{title}</h2><p>{text}</p></div>
}
function LessonView({ lesson, lessons, days, topics, done, onToggle, note, onNote, onBack, onOpen }) {
  const topicIndex = days[lesson.d]?.t ?? 0
  const topic = topics[topicIndex] || ['Engineering', 'Reference guide', '']
  const related = lessons.filter(item => item.id !== lesson.id && (days[item.d]?.t ?? 0) === topicIndex)
  const topicGuides = {
    Python: ['Object model and mutability', 'Built-in collections and method reference', 'Functions, scopes, decorators and closures', 'OOP, data classes and design patterns', 'Iterators, generators and context managers', 'Exceptions, modules, files and serialization', 'Typing, testing, memory and performance', 'Threads, processes, asyncio and concurrency'],
    DSA: ['Complexity analysis and constraints', 'Arrays, strings, hashing and prefix sums', 'Two pointers and sliding windows', 'Stacks, queues, linked lists and deques', 'Trees, heaps, tries and priority queues', 'Graphs, BFS, DFS and topological sort', 'Sorting, binary search and selection', 'Greedy, recursion, backtracking and dynamic programming'],
    FastAPI: ['HTTP, REST and API contract design', 'Routing, request validation and Pydantic', 'Dependency injection and middleware', 'Async execution and lifespan management', 'SQLAlchemy sessions and transactions', 'Authentication, authorization and security', 'Pagination, caching, rate limits and background workers', 'WebSockets, streaming, testing and deployment'],
    SQL: ['Relational modelling and normalization', 'SELECT, filtering, sorting and pagination', 'Joins, subqueries, CTEs and set operations', 'Aggregations and window functions', 'Constraints, keys and referential integrity', 'Indexes, EXPLAIN and query optimization', 'Transactions, isolation, locks and deadlocks', 'Migrations, partitioning and production operations'],
    NoSQL: ['Document and key-value data modelling', 'MongoDB CRUD, operators and projections', 'Aggregation pipelines and lookups', 'Indexes, explain plans and schema evolution', 'Redis strings, hashes, lists, sets and sorted sets', 'Caching patterns, TTL and invalidation', 'Replication, consistency and sharding', 'Transactions, durability and operational trade-offs'],
    Microservices: ['Domain boundaries and service decomposition', 'API gateway and service discovery', 'Synchronous and asynchronous communication', 'Timeouts, retries, circuit breakers and bulkheads', 'Saga orchestration and compensation', 'Outbox, inbox and idempotent consumers', 'CQRS, read models and event sourcing trade-offs', 'Data ownership, contract evolution and deployment'],
    'Distributed systems': ['CAP and consistency models', 'Replication, quorum and consensus', 'Partitioning, sharding and consistent hashing', 'Leader election and distributed coordination', 'Idempotency, delivery guarantees and deduplication', 'Distributed locks, leases and fencing tokens', 'Backpressure, load shedding and fault tolerance', 'Time, ordering, observability and recovery'],
    Kafka: ['Broker, topic, partition and replication model', 'Producer keys, batching and acknowledgements', 'Consumer groups, offsets and rebalancing', 'Delivery semantics and idempotent processing', 'Retries, DLQ and poison-message handling', 'Retention, compaction and replay', 'Schema registry and compatibility', 'Transactions, monitoring and operations'],
    AWS: ['IAM, roles, policies and account boundaries', 'S3 storage, lifecycle, encryption and access', 'Lambda runtime, triggers and concurrency', 'SQS, SNS and EventBridge messaging', 'Step Functions workflow orchestration', 'RDS, networking, VPC and security groups', 'API Gateway, CloudWatch and observability', 'Deployment, resilience, cost and Well-Architected'],
    Docker: ['Images, layers and container lifecycle', 'Dockerfile instructions and build cache', 'Multi-stage builds and image optimization', 'Networking, DNS and port mapping', 'Volumes and persistent data', 'Compose and local multi-service environments', 'Health checks, signals and resource limits', 'Container security and production operations'],
    Testing: ['Test pyramid and test design', 'Pytest discovery, assertions and fixtures', 'Parametrization, mocks and fakes', 'FastAPI and database integration tests', 'Contract and end-to-end tests', 'Coverage, mutation and regression testing', 'Load, performance and reliability testing', 'CI test automation and test data management'],
    Security: ['Threat modelling and OWASP risks', 'Authentication, JWT, OAuth2 and OIDC', 'RBAC, ABAC and object-level authorization', 'Input validation and injection prevention', 'Secrets, encryption and key rotation', 'CORS, CSRF, cookies and browser security', 'API rate limits, audit and abuse prevention', 'Dependency, container and supply-chain security'],
    Observability: ['Structured logs and correlation IDs', 'Metrics, counters, gauges and histograms', 'Distributed tracing and OpenTelemetry', 'SLIs, SLOs and error budgets', 'Dashboards and golden signals', 'Alert design and burn-rate monitoring', 'Sampling, retention and cardinality', 'Incident investigation and observability cost'],
    Production: ['Linux processes, memory and networking', 'Debugging CPU, memory and latency', 'Incident response and root-cause analysis', 'CI/CD and release automation', 'Terraform and infrastructure as code', 'Canary, blue-green and rollback', 'Backups, RPO, RTO and disaster recovery', 'Runbooks, on-call and operational ownership'],
    Leadership: ['Technical design documents and ADRs', 'Code review and engineering standards', 'Estimation and delivery planning', 'Mentoring and knowledge sharing', 'Stakeholder communication', 'Ownership, prioritization and decision-making']
  }
  const guide = topicGuides[topic[0]] || ['Core concepts and terminology', 'Architecture and implementation', 'Operational considerations', 'Testing and troubleshooting']
  const exampleLines = (lesson.example || '').split('\n').filter(Boolean)
  return <div className="reference-reader">
    <div className="reference-toolbar"><button className="text-button" onClick={onBack}>← All {topic[0]} topics</button><a href={topic[2]} target="_blank" rel="noreferrer">Official documentation ↗</a></div>
    <div className="reference-layout">
      <aside className="reference-sidebar">
        <span className="eyebrow">{topic[0].toUpperCase()} REFERENCE</span>
        <strong>{related.length + 1} topic articles</strong>
        <input className="reference-side-search" placeholder="Find a topic…" onChange={e => { const q=e.target.value.toLowerCase(); document.querySelectorAll('.reference-side-link').forEach(el => { el.hidden = !el.textContent.toLowerCase().includes(q) }) }} />
        <button className="reference-side-link current" onClick={() => window.scrollTo({top:0,behavior:'smooth'})}>{lesson.name}</button>
        {related.map(item => <button className="reference-side-link" key={item.id} onClick={() => onOpen(item)}>{item.name}</button>)}
      </aside>
      <article className="reference-article">
        <div className="reference-kicker">{topic[0]} / Complete reference</div>
        <h2>{lesson.name}</h2>
        <p className="reference-lead">{lesson.definition}</p>
        <div className="reference-meta"><span>{topic[1]}</span><span>Concept guide</span><span>{related.length + 1} articles in this stack</span></div>
        <section className="reference-section"><h3>Concept and fundamentals</h3><p>{lesson.definition}</p><p>This concept should be understood in terms of its contract, supported operations, complexity or runtime behavior, and the failure cases that can occur when it is used in a real application. Always verify assumptions at the boundary where data enters your system.</p></section>
        <section className="reference-section"><h3>Syntax and worked example</h3><p>Study the example line by line. Change the input, test an edge case, and observe how the result changes.</p><pre className="reference-code"><code>{lesson.example}</code></pre><div className="reference-code-actions"><button className="text-button" onClick={() => navigator.clipboard?.writeText(lesson.example || '')}>Copy example</button></div></section>
        <section className="reference-section"><h3>How it is used in real projects</h3><p>{lesson.use}</p></section>
        <section className="reference-section"><h3>Key areas in the {topic[0]} stack</h3><div className="reference-outline">{guide.map((item,i) => <div key={item}><span>{String(i+1).padStart(2,'0')}</span><strong>{item}</strong></div>)}</div></section>
        <section className="reference-section"><h3>Implementation checklist</h3><ul><li>Understand input types, output shape and failure behavior.</li><li>Validate untrusted data and handle missing, empty and boundary values.</li><li>Consider performance, memory use and concurrent access where relevant.</li><li>Keep responsibilities isolated and make dependencies explicit.</li><li>Add tests for success, invalid input, retries and partial failure.</li><li>Expose useful logs and metrics without recording secrets or sensitive data.</li></ul></section>
        <section className="reference-section"><h3>Common mistakes to avoid</h3><ul><li>Using the happy path as the only test case.</li><li>Ignoring timeouts, resource limits and cleanup.</li><li>Assuming retries are safe without idempotency.</li><li>Mixing validation, business rules and infrastructure code in one place.</li><li>Optimizing before measuring the actual bottleneck.</li></ul></section>
        <section className="reference-section"><h3>Interview checkpoints</h3><ul><li>Explain the concept and the problem it solves.</li><li>Compare it with the closest alternative and justify the trade-off.</li><li>Describe its complexity, limitations or consistency guarantees.</li><li>Explain how you would test, monitor and troubleshoot it in production.</li></ul></section>
        <section className="reference-section"><h3>Related {topic[0]} topics</h3><div className="related-topic-grid">{related.slice(0,12).map(item => <button key={item.id} onClick={() => onOpen(item)}>{item.name}<span>→</span></button>)}</div></section>
        <div className="reader-actions"><button className="button" onClick={onToggle}>{done ? '✓ Completed' : 'Mark as completed'}</button><span>{done ? 'Saved to your progress' : 'Keep track of your learning'}</span></div>
        <label className="note-label">Personal notes<textarea value={note} onChange={e => onNote(e.target.value)} placeholder="Write your explanation, code variations and interview notes…" /></label>
      </article>
    </div>
  </div>
}
