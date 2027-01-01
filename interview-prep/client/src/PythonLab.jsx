import { useEffect, useMemo, useRef, useState } from 'react'

export default function PythonLab({ labs = [], done = {}, onToggle }) {
  const [selectedId, setSelectedId] = useState(labs[0]?.id ?? 0)
  const [code, setCode] = useState(labs[0]?.starter || '')
  const [status, setStatus] = useState('idle')
  const [output, setOutput] = useState('')
  const [showSolution, setShowSolution] = useState(false)
  const workerRef = useRef(null)
  useEffect(() => () => workerRef.current?.terminate(), [])
  const selected = labs.find(lab => lab.id === selectedId) || labs[0]
  const categories = useMemo(() => [...new Set(labs.map(lab => lab.tag))], [labs])
  const [category, setCategory] = useState('all')
  const visibleLabs = category === 'all' ? labs : labs.filter(lab => lab.tag === category)

  useEffect(() => {
    if (!selected) return
    setCode(selected.starter || '')
    setOutput('')
    setStatus('idle')
    setShowSolution(false)
  }, [selectedId])

  if (!labs.length) return <section className="page-content"><div className="page-intro"><span className="eyebrow">PYTHON PRACTICE</span><h2>No exercises loaded</h2><p>The curriculum exercise catalogue could not be loaded.</p></div></section>

  function choose(id) {
    setSelectedId(id)
  }

  function runCode() {
    if (!selected) return
    setStatus('loading')
    setOutput('Starting Python runtime…')
    workerRef.current?.terminate()
    let worker
    let timeout
    try {
      worker = new Worker(import.meta.env.BASE_URL + 'runner.js')
      workerRef.current = worker
      timeout = window.setTimeout(() => {
        worker.terminate()
        workerRef.current = null
        setStatus('error')
        setOutput('Execution stopped after 45 seconds. Check for an infinite loop or reduce the input size.')
      }, 45000)
      worker.onmessage = event => {
        const data = event.data || {}
        if (data.start) {
          setOutput('Python runtime ready. Running your code and test cases…')
          return
        }
        window.clearTimeout(timeout)
        worker.terminate()
        workerRef.current = null
        if (data.ok) {
          setStatus('passed')
          setOutput(data.message || 'All tests passed.')
        } else {
          setStatus('failed')
          setOutput(data.message || 'Execution failed. Review the traceback and try again.')
        }
      }
      worker.onerror = event => {
        window.clearTimeout(timeout)
        worker.terminate()
        workerRef.current = null
        setStatus('error')
        setOutput(event.message || 'The Python worker failed to start.')
      }
      const src = (selected.setup ? selected.setup + '\n' : '') + code
      worker.postMessage({ src, tests: selected.tests || [], sql: selected.tag === 'SQL query', example: false })
    } catch (error) {
      if (timeout) window.clearTimeout(timeout)
      worker?.terminate()
      workerRef.current = null
      setStatus('error')
      setOutput(error.message || 'Unable to start the Python worker.')
    }
  }

  return <section className="page-content">
    <div className="page-intro"><span className="eyebrow">HANDS-ON PYTHON PRACTICE</span><h2>Interactive code lab</h2><p>Edit the starter implementation and run it against the exercise's bundled test cases. Python executes in a browser Web Worker using Pyodide; no code is sent to the PrepStack API.</p></div>
    <div className="lab-toolbar">
      <label>Topic<select value={category} onChange={e=>{setCategory(e.target.value);const first=e.target.value==='all'?labs[0]:labs.find(x=>x.tag===e.target.value);if(first)choose(first.id)}}><option value="all">All topics</option>{categories.map(x=><option key={x} value={x}>{x}</option>)}</select></label>
      <label>Exercise<select value={selected?.id ?? ''} onChange={e=>choose(Number(e.target.value))}>{visibleLabs.map(lab=><option key={lab.id} value={lab.id}>{lab.name}</option>)}</select></label>
      <span className="lab-count">{labs.length} exercises</span>
    </div>
    {selected && <article className="python-lab-card">
      <div className="exercise-meta"><span>{selected.tag}</span><span>{['Easy','Medium','Hard'][selected.l] || 'Challenge'}</span></div>
      <h3>{selected.name}</h3><p className="lab-task">{selected.task}</p>
      <div className="lab-editor-heading"><strong>Your implementation</strong><span>Python 3 · {selected.tests?.length || 0} checks</span></div>
      <textarea className="lab-editor" spellCheck="false" autoCapitalize="off" autoCorrect="off" value={code} onChange={e=>setCode(e.target.value)} aria-label="Python code editor" />
      <div className="lab-actions"><button className="button" onClick={runCode} disabled={status==='loading'}>{status==='loading' ? 'Running Python…' : '▶ Run tests'}</button><button className="text-button" onClick={()=>{setCode(selected.code || selected.starter || '');setShowSolution(true)}}>Load reference solution</button><button className="text-button" onClick={()=>{setCode(selected.starter || '');setShowSolution(false);setOutput('');setStatus('idle')}}>Reset starter</button><button className="text-button" onClick={()=>onToggle('c' + selected.id)}>{done['c' + selected.id] ? '✓ Completed' : 'Mark complete'}</button></div>
      {showSolution && <p className="lab-solution-note">Reference solution loaded into the editor. Run it against the same tests to verify it.</p>}
      {status !== 'idle' && <div className={'lab-output ' + status}><div><strong>{status==='loading'?'EXECUTING':status==='passed'?'ALL TESTS PASSED':status==='failed'?'TESTS FAILED':'RUNTIME ERROR'}</strong><span>{status==='passed'?'✓':status==='loading'?'…':'!'}</span></div><pre>{output}</pre></div>}
      <details className="lab-hints"><summary>View exercise signature and test expectations</summary><p><code>{selected.sig}</code></p><ul>{(selected.tests || []).map((test,i)=><li key={i}><code>{test}</code></li>)}</ul></details>
    </article>}
  </section>
}
