import { useEffect, useMemo, useState } from 'react'
import ReferencePages from './ReferencePages.jsx'
import { getLessonContent } from './lessonContent.js'
import MockInterview from './MockInterview.jsx'
import AlgorithmVisualizer from './AlgorithmVisualizer.jsx'
import PythonLab from './PythonLab.jsx'
import { UserManager, WebStorageStateStore } from 'oidc-client-ts'

const API = import.meta.env.VITE_API_URL || ''
const ACCESS_TOKEN_KEY = 'prepstack.access_token'
const OIDC_AUTHORITY = import.meta.env.VITE_OIDC_AUTHORITY || ''
const OIDC_CLIENT_ID = import.meta.env.VITE_OIDC_CLIENT_ID || ''
const OIDC_AUDIENCE = import.meta.env.VITE_OIDC_AUDIENCE || ''
const OIDC_REDIRECT_URI = import.meta.env.VITE_OIDC_REDIRECT_URI || new URL(import.meta.env.BASE_URL, window.location.origin).toString()
const oidcManager = OIDC_AUTHORITY && OIDC_CLIENT_ID ? new UserManager({
  authority: OIDC_AUTHORITY,
  client_id: OIDC_CLIENT_ID,
  redirect_uri: OIDC_REDIRECT_URI,
  post_logout_redirect_uri: OIDC_REDIRECT_URI,
  response_type: 'code',
  scope: import.meta.env.VITE_OIDC_SCOPE || 'openid profile email',
  extraQueryParams: OIDC_AUDIENCE ? { audience: OIDC_AUDIENCE } : undefined,
  userStore: new WebStorageStateStore({ store: window.sessionStorage }),
  stateStore: new WebStorageStateStore({ store: window.sessionStorage }),
  automaticSilentRenew: false,
  loadUserInfo: false
}) : null
const localKey = 'prepstack.react.progress.v1'
const initialLocal = () => {
  try { return JSON.parse(localStorage.getItem(localKey) || '{"done":{},"notes":{}}') }
  catch { return { done: {}, notes: {} } }
}
const iconMap = { Dashboard:'⌂', Curriculum:'▦', 'Code lab':'⌘', Questions:'？', 'Study plan':'▤', Progress:'◷', Roadmap:'⌖', 'Python core lab':'Py', Complexity:'ƒ', 'All-in-one library':'▤', 'Classic workspace':'◫', 'Mock interview':'◎', 'Algorithm visualizer':'⌁' }
const workspacePages = ['Dashboard', 'Curriculum', 'Code lab', 'Algorithm visualizer', 'Questions', 'Mock interview', 'Study plan', 'Progress']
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
  const [accessToken, setAccessToken] = useState(() => sessionStorage.getItem(ACCESS_TOKEN_KEY) || '')
  const [tokenDraft, setTokenDraft] = useState('')
  const [loading, setLoading] = useState(true)

  function expireSession() {
    sessionStorage.removeItem(ACCESS_TOKEN_KEY)
    if (oidcManager) oidcManager.removeUser().catch(() => {})
    setAccessToken('')
    setApiStatus('local')
  }

  useEffect(() => {
    localStorage.setItem(localKey, JSON.stringify(state))
  }, [state])

  useEffect(() => {
    if (!oidcManager) return
    let active = true
    const params = new URLSearchParams(window.location.search)
    const isCallback = params.has('code') || params.has('error')
    const isSignoutCallback = params.has('state') && !isCallback
    const resolveUser = isSignoutCallback
      ? oidcManager.signoutRedirectCallback()
      : isCallback ? oidcManager.signinRedirectCallback() : oidcManager.getUser()
    resolveUser.then(user => {
      if (active && user && !user.expired && user.access_token) setAccessToken(user.access_token)
    }).catch(() => {
      if (active) setApiStatus('local')
    }).finally(() => {
      if (active && (isCallback || isSignoutCallback)) window.history.replaceState({}, document.title, window.location.pathname + window.location.hash)
    })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!API || !accessToken) { setLoading(false); setApiStatus('local'); return }
    sessionStorage.setItem(ACCESS_TOKEN_KEY, accessToken)
    const headers = { Authorization: 'Bearer ' + accessToken }
    fetch(API + '/api/v1/workspace', { headers })
      .then(r => { if (r.status === 401) { expireSession(); throw new Error('Session expired') }; if (!r.ok) throw new Error('API unavailable'); return r.json() })
      .then(data => {
        setState(current => ({
          ...current,
          done: { ...current.done, ...(data.done || {}) },
          notes: { ...current.notes, ...(data.notes || {}) }
        }))
        setApiStatus('connected')
      })
      .catch(() => setApiStatus('local'))
      .finally(() => setLoading(false))
  }, [accessToken])

  const activityIds = useMemo(() => [...lessons.map(x => 'l' + x.id), ...labs.map(x => 'c' + x.id), ...questions.map(x => 'q' + x.id)], [lessons, labs, questions])
  const completed = activityIds.filter(id => state.done[id]).length
  const totalActivities = activityIds.length
  const percent = totalActivities ? Math.round(completed / totalActivities * 100) : 0
  const filteredLessons = useMemo(() => lessons.filter(item => {
    const topic = days[item.d]?.t ?? 0
    const haystack = [item.name, item.definition, item.use, topics[topic]?.[1]].join(' ').toLowerCase()
    return (!search || haystack.includes(search.toLowerCase())) && (selectedTopic === -1 || topic === selectedTopic)
  }), [lessons, days, topics, search, selectedTopic])

  async function toggleDone(id) {
    const next = !state.done[id]
    setState(current => ({ ...current, done: { ...current.done, [id]: next } }))
    if (API && accessToken) {
      try {
        const response = await fetch(API + '/api/v1/progress/' + encodeURIComponent(id), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + accessToken },
          body: JSON.stringify({ completed: next })
        })
        if (response.status === 401) expireSession()
        if (!response.ok) throw new Error('Sync failed')
        setApiStatus('connected')
      } catch { setApiStatus('local') }
    }
  }

  async function saveNote(id, content) {
    setState(current => ({ ...current, notes: { ...current.notes, [id]: content } }))
    if (API && accessToken) {
      try {
        const response = await fetch(API + '/api/v1/notes/' + encodeURIComponent(id), {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + accessToken },
          body: JSON.stringify({ content })
        })
        if (response.status === 401) expireSession()
        if (!response.ok) throw new Error('Note sync failed')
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
      <header className="topbar"><div><span className="breadcrumb">LEARNING WORKSPACE</span><h1>{activeLesson ? activeLesson.name : tab}</h1></div><div className="top-actions"><span className="sync-label">{loading ? 'Connecting…' : apiStatus === 'connected' ? 'Cloud sync' : API ? 'Local only · sign-in required' : 'Offline mode'}</span>{(oidcManager || API) && (oidcManager ? <div className="oidc-controls">{accessToken ? <><span>Account connected</span><button className="text-button" onClick={()=>{sessionStorage.removeItem(ACCESS_TOKEN_KEY);setAccessToken('');setApiStatus('local');oidcManager.signoutRedirect().catch(()=>oidcManager.removeUser())}}>Sign out</button></> : <button className="button oidc-signin" onClick={()=>oidcManager.signinRedirect()}>Sign in</button>}</div> : <div className="token-connect"><input aria-label="Identity provider access token" type="password" value={tokenDraft} onChange={e=>setTokenDraft(e.target.value)} placeholder={accessToken ? 'Access token connected' : 'Paste access token'} /><button className="text-button" onClick={()=>{setAccessToken(tokenDraft.trim());setTokenDraft('')}} disabled={!tokenDraft.trim()}>Connect</button>{accessToken && <button className="text-button" onClick={()=>{sessionStorage.removeItem(ACCESS_TOKEN_KEY);setAccessToken('');setApiStatus('local')}}>Disconnect</button>}</div>)}<div className="avatar">G</div></div></header>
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

      {tab === 'Code lab' && <PythonLab labs={labs} done={state.done} onToggle={toggleDone} />}

      {tab === 'Questions' && <section className="page-content"><PageIntro eyebrow="INTERVIEW READINESS" title="Question bank" text="Review the full question bank and scenario-based explanations." /><div className="question-list">{questions.map((q,i) => <details className="question-card" key={q.id ?? i}><summary><span>Q{i + 1}</span>{q.q}</summary><p>{q.a}</p><button className="text-button" onClick={() => toggleDone('q' + q.id)}>{state.done['q' + q.id] ? '✓ Reviewed' : 'Mark as reviewed'}</button></details>)}</div></section>}

      {tab === 'Algorithm visualizer' && <AlgorithmVisualizer />}

      {tab === 'Mock interview' && <MockInterview questions={questions} days={days} topics={topics} reviewed={state.done} onReviewed={toggleDone} />}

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
  const sections = getLessonContent(lesson, topic[0]) || buildLessonSections(lesson, topic[0])
  const toc = ['Overview', 'How it works', 'Core concepts', 'Practical example', 'Project application', 'Pitfalls', 'Interview preparation']
  return <div className="lesson-knowledge">
    <div className="knowledge-toolbar">
      <button className="text-button" onClick={onBack}>← Back to {topic[0]}</button>
      <span>{topic[0]} <b>/</b> {lesson.name}</span>
      <button className="text-button" onClick={onToggle}>{done ? '✓ Completed' : 'Mark complete'}</button>
    </div>
    <div className="knowledge-grid">
      <article className="knowledge-article">
        <header className="knowledge-hero">
          <div className="knowledge-eyebrow">{topic[0]} · Complete lesson</div>
          <h2>{lesson.name}</h2>
          <p>{lesson.definition}</p>
          <div className="knowledge-tags"><span>Concept guide</span><span>Practical implementation</span><span>Interview ready</span></div>
        </header>
        <section className="knowledge-section" id="lesson-overview">
          <div className="knowledge-section-label">01 · FOUNDATION</div><h3>What this means</h3>
          <p>{sections.overview}</p>
          <div className="knowledge-callout"><strong>Why it matters</strong><p>{sections.why}</p></div>
        </section>
        <section className="knowledge-section" id="lesson-how">
          <div className="knowledge-section-label">02 · UNDER THE HOOD</div><h3>How it works</h3>
          <p>{sections.how}</p>
          <ul>{sections.rules.map((item,i)=><li key={i}>{item}</li>)}</ul>
        </section>
        <section className="knowledge-section" id="lesson-core">
          <div className="knowledge-section-label">03 · REFERENCE</div><h3>Core concepts and operations</h3>
          <p>{sections.coreIntro}</p>
          <div className="knowledge-facts">{sections.facts.map(([name,detail],i)=><div key={i}><strong>{name}</strong><p>{detail}</p></div>)}</div>
        </section>
        <section className="knowledge-section" id="lesson-example">
          <div className="knowledge-section-label">04 · HANDS-ON</div><h3>Worked example</h3>
          <p>{sections.exampleIntro}</p>
          <pre className="knowledge-code"><code>{lesson.example || '# No code sample provided for this topic yet.'}</code></pre>
          <div className="knowledge-code-footer"><span>Python / example</span><button className="text-button" onClick={() => navigator.clipboard?.writeText(lesson.example || '')}>Copy code</button></div>
          <div className="knowledge-callout"><strong>What to observe</strong><p>{sections.observe}</p></div>
        </section>
        <section className="knowledge-section" id="lesson-project">
          <div className="knowledge-section-label">05 · REAL-WORLD ENGINEERING</div><h3>How teams use this in production</h3>
          <p>{lesson.use}</p>
          <ol className="knowledge-steps">{sections.project.map((item,i)=><li key={i}><span>{i+1}</span><div><strong>{item[0]}</strong><p>{item[1]}</p></div></li>)}</ol>
        </section>
        <section className="knowledge-section" id="lesson-pitfalls">
          <div className="knowledge-section-label">06 · ENGINEERING JUDGEMENT</div><h3>Edge cases and mistakes</h3>
          <ul>{sections.pitfalls.map((item,i)=><li key={i}>{item}</li>)}</ul>
        </section>
        <section className="knowledge-section" id="lesson-interview">
          <div className="knowledge-section-label">07 · CHECK YOUR UNDERSTANDING</div><h3>Interview preparation</h3>
          <div className="knowledge-qa">{sections.questions.map(([q,a],i)=><details key={i}><summary>{q}</summary><p>{a}</p></details>)}</div>
        </section>
        <section className="knowledge-section">
          <div className="knowledge-section-label">CONTINUE LEARNING</div><h3>Related {topic[0]} lessons</h3>
          <div className="knowledge-related">{related.slice(0,8).map(item=><button key={item.id} onClick={()=>onOpen(item)}>{item.name}<span>→</span></button>)}</div>
        </section>
        <div className="knowledge-completion"><button className="button" onClick={onToggle}>{done ? '✓ Completed' : 'Mark lesson as completed'}</button><span>{done ? 'Your progress is saved.' : 'Mark this lesson when you can explain and apply it.'}</span></div>
        <label className="knowledge-notes">Your learning notes<textarea value={note} onChange={e=>onNote(e.target.value)} placeholder="Write your own explanation, important edge cases, code variations and interview answers…"/></label>
      </article>
      <aside className="knowledge-toc">
        <strong>On this page</strong>
        {toc.map((item,i)=><a key={item} href={'#lesson-'+['overview','how','core','example','project','pitfalls','interview'][i]}><span>{String(i+1).padStart(2,'0')}</span>{item}</a>)}
        <div className="knowledge-toc-progress"><strong>{related.length+1}</strong><span>lessons in this track</span><button onClick={onBack}>Browse chapter →</button></div>
      </aside>
    </div>
  </div>
}

function buildLessonSections(lesson, topic) {
  const name=lesson.name.toLowerCase(), definition=lesson.definition||'', use=lesson.use||''
  const isPython=/python|list|tuple|dict|set|string|function|decorator|generator|iterator|class|object|async|thread|memory|exception|comprehension|variable|operator|number|boolean|file|module/.test(name)
  const isData=/sql|postgres|mongo|redis|database|index|transaction|query|join|aggregation/.test(name)
  const isApi=/fastapi|api|http|rest|pydantic|auth|middleware|endpoint/.test(name)
  const isDistributed=/microservice|distributed|kafka|event|saga|outbox|consensus|partition|message|queue/.test(name)
  const isCloud=/aws|lambda|s3|sqs|sns|docker|container|terraform|deploy|cloud/.test(name)
  const overview=definition+' In practice, treat this as an engineering building block: understand the input it accepts, the result it produces, the guarantees it provides, and the conditions under which those guarantees no longer hold.'
  const why=isPython?'Python backend services rely on predictable data structures, explicit control flow and clear runtime behavior. Understanding this feature helps prevent subtle bugs and makes code easier to test, profile and maintain.':isData?'Database behavior directly affects correctness, concurrency and latency. Understanding the query or storage operation helps you choose the right data model, constraints and indexes instead of relying on trial and error.':isApi?'An API is a contract between clients and services. Validation, status codes, authentication and consistent error behavior make that contract safe to evolve and dependable for consumers.':isDistributed?'A distributed workflow crosses process or network boundaries, where delays, duplicate delivery and partial failures are normal. The design must make those cases explicit rather than assuming one uninterrupted request.':isCloud?'Cloud and container components are production dependencies. Correct permissions, network boundaries, retries, resource limits and observability determine whether the system remains secure and recoverable.':'This topic connects implementation choices to reliability, maintainability and operational behavior. The important skill is knowing not only how it works, but when it is appropriate and what trade-offs it introduces.'
  const how=isPython?'Python evaluates expressions and executes statements against objects. Names refer to objects; control flow and function calls determine when work happens. Inspect types, values and object identity when behavior is surprising.':isData?'The database parses the request, chooses an execution plan, accesses the required rows or documents, applies constraints and returns a result. The plan and indexes determine much of the cost; transactions determine how concurrent changes are observed.':isApi?'The client sends a request to a route. The application authenticates and validates it, invokes business logic and persistence, then serializes a response with an appropriate status code. Cross-cutting concerns such as logging and rate limits belong at explicit boundaries.':isDistributed?'A producer or caller sends work across a network. A receiver may process it later, more than once, or not at all until recovery. Durable state, acknowledgements, retries, deduplication and timeouts define the actual delivery behavior.':isCloud?'A workload runs with an identity and a bounded set of resources. The platform schedules execution, connects network resources, applies access policies and emits operational signals. Configuration and failure behavior must be designed as part of the deployment.':'Start with the contract, follow the data through each stage, and identify where state changes, validation occurs and failures can be raised. Then measure the behavior under realistic input and load.'
  const rules=isPython?['Know the accepted types and the result type; do not rely on implicit conversion at system boundaries.','Check mutation and aliasing: determine whether an operation changes the original object or creates a new one.','Handle empty input, invalid values and boundary conditions explicitly.','Prefer readable, testable code over clever expressions; measure performance before optimizing.']:isData?['Design around actual read and write patterns, not only around how entities look in an object model.','Use constraints and transactions to protect invariants even when multiple requests run concurrently.','Inspect query plans and realistic row counts before adding or changing indexes.','Paginate large result sets and avoid fetching columns or documents the caller does not need.']:isApi?['Validate untrusted input at the boundary and return a stable response schema.','Distinguish authentication (who is calling) from authorization (what they may access).','Use explicit timeouts and consistent error mapping for downstream dependencies.','Version contracts carefully and test both successful and failure responses.']:isDistributed?['Assume timeouts do not prove that the remote operation failed; its result may be unknown.','Make consumers idempotent and define a deduplication key for retryable operations.','Use bounded retries with backoff and a dead-letter or recovery path for poison messages.','Document ordering, consistency and ownership guarantees.']:isCloud?['Use least-privilege identities and keep credentials out of source code and images.','Set timeouts, memory/CPU limits, health checks and graceful shutdown behavior.','Keep state in managed durable storage rather than an ephemeral process filesystem.','Monitor cost, saturation, errors and dependency health.']:['Define the contract and invariants before implementation.','Validate data at entry points and make invalid states difficult to represent.','Test success, failure, concurrency and recovery paths.','Document trade-offs and expose enough telemetry to diagnose production behavior.']
  const facts=isPython?[['Inputs and outputs','Identify the values, types, return value and side effects.'],['Mutation and identity','Check whether the object changes in place and whether references are shared.'],['Runtime behavior','Understand evaluation order, exceptions and resource lifetime.'],['Performance','Consider time complexity, memory allocation and whether the operation is eager or lazy.']]:isData?[['Data model','Identify entities, keys, relationships and cardinality.'],['Execution','Understand scans, joins, sorting, filtering and index selection.'],['Consistency','Know transaction boundaries, isolation and constraint behavior.'],['Operations','Review query latency, locks, connection pools and backup/recovery requirements.']]:isApi?[['Request contract','Method, path, headers, query parameters, body and validation rules.'],['Response contract','Status code, response model, pagination and error structure.'],['Security','Authentication, authorization, tenant scope and rate limits.'],['Operations','Timeouts, tracing, versioning and downstream dependency behavior.']]:isDistributed?[['Delivery','At-most-once, at-least-once or effectively-once processing assumptions.'],['Ordering','Define whether order is global, per key, per partition or not guaranteed.'],['Failure handling','Timeouts, retries, deduplication, dead-letter handling and replay.'],['Consistency','Identify source of truth, replication lag and read/write guarantees.']]:isCloud?[['Identity','Workload role, permission scope, credential lifecycle and audit trail.'],['Networking','Ingress, egress, DNS, private connectivity and firewall rules.'],['Resources','Concurrency, quotas, storage, CPU/memory and lifecycle.'],['Operations','Logs, metrics, alarms, deployment strategy and cost controls.']]:[['Contract','Inputs, outputs, invariants and error behavior.'],['Dependencies','External systems, shared state and configuration.'],['Quality','Tests, security checks and performance constraints.'],['Operations','Deployment, monitoring, recovery and ownership.']]
  const project=[['Receive and validate','Accept the input at a clear boundary. Reject malformed or unauthorized data before it reaches core logic.'],['Apply the business rule','Keep the decision in a focused function or service and make dependencies explicit.'],['Persist or communicate','Use the appropriate storage or messaging boundary and define transaction or delivery guarantees.'],['Verify and observe','Test normal and failure paths; emit structured logs and useful metrics without leaking secrets.']]
  const pitfalls=isPython?['Assuming two names refer to independent objects when they actually share a mutable value.','Ignoring type conversion, empty values or exceptions at input boundaries.','Using a one-shot iterator more than once or loading an unnecessarily large dataset into memory.','Optimizing based on intuition without profiling the real workload.']:isData?['Adding indexes without considering write overhead and storage cost.','Assuming application-side validation replaces database constraints.','Using offset pagination on very large, frequently changing datasets without considering drift.','Ignoring lock contention, query plans and connection-pool limits.']:isApi?['Returning different error shapes from different endpoints.','Checking that a user is logged in but not checking ownership of the requested record.','Retrying non-idempotent operations blindly after a timeout.','Blocking the event loop with synchronous I/O inside async request handlers.']:isDistributed?['Treating a timeout as proof that no state change occurred.','Retrying forever or without jitter, creating retry storms.','Assuming message delivery automatically means business processing happened exactly once.','Failing to monitor lag, queue depth, poison messages and replay procedures.']:isCloud?['Granting broad permissions to make deployment work quickly.','Putting secrets in environment files committed to source control or baked into images.','Ignoring quotas, cold starts, resource limits and graceful shutdown.','Deploying without health checks, alarms or a rollback plan.']:['Testing only the happy path.','Leaving implicit assumptions undocumented.','Mixing validation, business decisions and infrastructure details in one function.','Failing to define how the feature is monitored and recovered in production.']
  const questions=[['Explain this concept in your own words.',definition],['Where would you use it in a production backend?',use],['What can go wrong, and how would you test it?','Test valid input, invalid input, boundary values, dependency failures and concurrent execution where applicable. Verify both the observable result and the system state after failure.']]
  return {overview,why,how,rules,coreIntro:'Use the following dimensions as a checklist when designing or reviewing an implementation of this topic.',facts,exampleIntro:'Read the sample as a small executable model of the concept. Change the input, predict the output first, then run it and explain any difference.',observe:'Identify the input, each state change, the returned value and any side effect. Then try an empty value, an invalid value and a larger input to understand the boundaries.',project,pitfalls,questions}
}
