import { useEffect, useMemo, useState } from 'react'

const criteria = [
  'I explained the concept accurately and in my own words.',
  'I used a concrete example or short code/design illustration.',
  'I discussed edge cases, failure modes or trade-offs.',
  'I explained complexity, performance or operational impact where relevant.'
]

export default function MockInterview({ questions = [], days = [], topics = [], onReviewed, reviewed = {} }) {
  const [track, setTrack] = useState('all')
  const [index, setIndex] = useState(0)
  const [answer, setAnswer] = useState('')
  const [checks, setChecks] = useState({})
  const [showHint, setShowHint] = useState(false)
  const pool = useMemo(() => questions.filter(q => track === 'all' || topics[days[q.d]?.t]?.[0] === track), [questions, days, topics, track])
  const question = pool[Math.min(index, Math.max(pool.length - 1, 0))]
  const key = question ? 'mock:' + question.id : 'mock:empty'
  const score = criteria.filter((_, i) => checks[i]).length

  useEffect(() => {
    setIndex(0)
    setAnswer('')
    setChecks({})
    setShowHint(false)
  }, [track])

  useEffect(() => {
    if (!question) return
    try {
      const saved = JSON.parse(localStorage.getItem('prepstack.mock.answers.v1') || '{}')
      if (saved[key]) {
        setAnswer(saved[key].answer || '')
        setChecks(saved[key].checks || {})
      } else {
        setAnswer('')
        setChecks({})
      }
    } catch {
      setAnswer('')
      setChecks({})
    }
    setShowHint(false)
  }, [key])

  function saveAnswer(value, nextChecks = checks) {
    setAnswer(value)
    try {
      const saved = JSON.parse(localStorage.getItem('prepstack.mock.answers.v1') || '{}')
      saved[key] = { answer: value, checks: nextChecks, updatedAt: new Date().toISOString() }
      localStorage.setItem('prepstack.mock.answers.v1', JSON.stringify(saved))
    } catch { /* Keep the current session usable if browser storage is unavailable. */ }
  }

  function toggleCriterion(i) {
    const next = { ...checks, [i]: !checks[i] }
    setChecks(next)
    try {
      const saved = JSON.parse(localStorage.getItem('prepstack.mock.answers.v1') || '{}')
      saved[key] = { answer, checks: next, updatedAt: new Date().toISOString() }
      localStorage.setItem('prepstack.mock.answers.v1', JSON.stringify(saved))
    } catch { /* Keep the current session usable if browser storage is unavailable. */ }
  }

  if (!pool.length) return <section className="page-content"><div className="page-intro"><span className="eyebrow">INTERVIEW SIMULATOR</span><h2>No questions available</h2><p>Add interview questions to the curriculum to start a mock session.</p></div></section>

  return <section className="page-content">
    <div className="page-intro"><span className="eyebrow">PRACTICE UNDER INTERVIEW CONDITIONS</span><h2>Mock interview studio</h2><p>Answer aloud or in writing, evaluate your reasoning and move through the question bank. Your draft answers stay in this browser.</p></div>
    <div className="mock-toolbar">
      <label>Practice track<select value={track} onChange={e=>setTrack(e.target.value)}><option value="all">All engineering topics</option>{topics.map(topic=><option key={topic[0]} value={topic[0]}>{topic[0]}</option>)}</select></label>
      <div className="mock-counter"><strong>{index + 1}</strong><span> / {pool.length} questions</span></div>
    </div>
    <article className="mock-question-card">
      <div className="exercise-meta"><span>{topics[days[question.d]?.t]?.[0] || 'Engineering'}</span><span>{reviewed['q' + question.id] ? 'Reviewed' : 'Practice question'}</span></div>
      <h3>{question.q}</h3>
      <p className="mock-instruction">Take 2–4 minutes. Start with the direct answer, explain why it works, then cover one trade-off and one failure case.</p>
      <label className="mock-answer-label">Your answer<textarea value={answer} onChange={e=>saveAnswer(e.target.value)} placeholder="Structure your answer: definition → mechanism → example → trade-offs → failure handling…" rows={8}/></label>
      <div className="mock-actions"><button className="text-button" onClick={()=>setShowHint(v=>!v)}>{showHint ? 'Hide model answer' : 'Reveal model answer'}</button><button className="button" onClick={()=>onReviewed('q' + question.id)}>{reviewed['q' + question.id] ? '✓ Reviewed' : 'Mark reviewed'}</button></div>
      {showHint && <div className="mock-model-answer"><strong>Model answer / reference points</strong><p>{question.a}</p></div>}
    </article>
    <article className="mock-rubric">
      <div className="section-heading"><div><span className="eyebrow">SELF-ASSESSMENT</span><h3>Evaluate your response</h3></div><div className="mock-score">{score}/4</div></div>
      <p>Score yourself honestly. A strong response is correct, structured and grounded in engineering trade-offs.</p>
      {criteria.map((item,i)=><label className="mock-criterion" key={item}><input type="checkbox" checked={!!checks[i]} onChange={()=>toggleCriterion(i)}/><span>{item}</span></label>)}
    </article>
    <div className="mock-navigation"><button className="text-button" disabled={index===0} onClick={()=>setIndex(v=>Math.max(0,v-1))}>← Previous</button><span>{answer.trim().length} characters drafted · saved locally</span><button className="button" disabled={index>=pool.length-1} onClick={()=>setIndex(v=>Math.min(pool.length-1,v+1))}>Next question →</button></div>
  </section>
}
