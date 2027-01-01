import { useMemo, useState } from 'react'

const algorithms = {
  bubble: { label: 'Bubble sort', time: 'O(n²)', space: 'O(1)', summary: 'Repeatedly compare adjacent values and swap out-of-order pairs. The largest unsorted value moves to the end on each pass.' },
  selection: { label: 'Selection sort', time: 'O(n²)', space: 'O(1)', summary: 'Select the smallest remaining value and place it at the next sorted position. It performs few swaps but still scans the remaining suffix.' },
  insertion: { label: 'Insertion sort', time: 'O(n²)', space: 'O(1)', summary: 'Grow a sorted prefix by shifting larger values right and inserting the next value into its correct position. It performs well on small or nearly sorted input.' }
}

function createSteps(input, type) {
  const values = [...input]
  const steps = [{ values: [...values], active: [], sorted: [], message: 'Initial array' }]
  const sorted = []
  const record = (active, message) => steps.push({ values: [...values], active, sorted: [...sorted], message })
  if (type === 'bubble') {
    for (let end = values.length - 1; end > 0; end--) {
      let changed = false
      for (let i = 0; i < end; i++) {
        record([i, i + 1], `Compare ${values[i]} and ${values[i + 1]}`)
        if (values[i] > values[i + 1]) {
          ;[values[i], values[i + 1]] = [values[i + 1], values[i]]
          changed = true
          record([i, i + 1], 'Swap the adjacent values')
        }
      }
      sorted.unshift(end)
      if (!changed) break
    }
    sorted.unshift(0)
  } else if (type === 'selection') {
    for (let start = 0; start < values.length; start++) {
      let min = start
      for (let i = start + 1; i < values.length; i++) {
        record([min, i], `Compare current minimum ${values[min]} with ${values[i]}`)
        if (values[i] < values[min]) min = i
      }
      if (min !== start) {
        ;[values[start], values[min]] = [values[min], values[start]]
        record([start, min], `Place minimum value ${values[start]} at position ${start}`)
      }
      sorted.push(start)
    }
  } else {
    for (let i = 1; i < values.length; i++) {
      const current = values[i]
      let j = i - 1
      record([i], `Insert value ${current} into the sorted prefix`)
      while (j >= 0 && values[j] > current) {
        values[j + 1] = values[j]
        record([j, j + 1], `Shift ${values[j]} one position right`)
        j--
      }
      values[j + 1] = current
      record([j + 1], `Place ${current} at index ${j + 1}`)
      sorted.push(...Array.from({length: i}, (_, k) => k))
    }
    sorted.push(values.length - 1)
  }
  steps.push({ values: [...values], active: [], sorted: values.map((_, i) => i), message: 'Array is sorted' })
  return steps
}

export default function AlgorithmVisualizer() {
  const [algorithm, setAlgorithm] = useState('bubble')
  const [input, setInput] = useState('8, 3, 5, 1, 9, 2, 7')
  const [values, setValues] = useState([8, 3, 5, 1, 9, 2, 7])
  const [step, setStep] = useState(0)
  const [error, setError] = useState('')
  const steps = useMemo(() => createSteps(values, algorithm), [values, algorithm])
  const current = steps[Math.min(step, steps.length - 1)]
  const info = algorithms[algorithm]
  const max = Math.max(...values, 1)

  function applyInput() {
    const parsed = input.split(',').map(x => x.trim()).filter(Boolean).map(Number)
    if (!parsed.length || parsed.length > 16 || parsed.some(x => !Number.isFinite(x))) {
      setError('Enter between 1 and 16 valid numbers separated by commas.')
      return
    }
    setError('')
    setValues(parsed)
    setStep(0)
  }

  function selectAlgorithm(value) {
    setAlgorithm(value)
    setStep(0)
  }

  return <section className="page-content">
    <div className="page-intro"><span className="eyebrow">VISUAL LEARNING LAB</span><h2>Algorithm visualizer</h2><p>Step through sorting algorithms and see how comparisons, swaps and sorted regions change the array.</p></div>
    <article className="visualizer-card">
      <div className="visualizer-controls">
        <label>Algorithm<select value={algorithm} onChange={e=>selectAlgorithm(e.target.value)}>{Object.entries(algorithms).map(([key,item])=><option value={key} key={key}>{item.label}</option>)}</select></label>
        <label>Input values<input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')applyInput()}} /></label>
        <button className="button" onClick={applyInput}>Load array</button>
      </div>
      {error && <p className="visualizer-error" role="alert">{error}</p>}
      <div className="visualizer-stats"><span><small>Time complexity</small><strong>{info.time}</strong></span><span><small>Auxiliary space</small><strong>{info.space}</strong></span><span><small>Step</small><strong>{step + 1} / {steps.length}</strong></span></div>
      <div className="visualizer-chart" aria-label="Array bar visualization">
        {current.values.map((value,i)=><div className="visualizer-column" key={i}>
          <div className={current.sorted.includes(i) ? 'visualizer-bar sorted' : current.active.includes(i) ? 'visualizer-bar active' : 'visualizer-bar'} style={{height:Math.max(12,value/max*170)+'px'}}><span>{value}</span></div>
          <small>{i}</small>
        </div>)}
      </div>
      <div className="visualizer-message"><span>STEP EXPLANATION</span><p>{current.message}</p></div>
      <div className="visualizer-navigation"><button className="text-button" onClick={()=>setStep(0)} disabled={step===0}>↺ Reset</button><button className="text-button" onClick={()=>setStep(Math.max(0,step-1))} disabled={step===0}>← Previous</button><button className="button" onClick={()=>setStep(Math.min(steps.length-1,step+1))} disabled={step===steps.length-1}>Next step →</button></div>
    </article>
    <article className="visualizer-explanation"><span className="eyebrow">HOW IT WORKS</span><h3>{info.label}</h3><p>{info.summary}</p><p><strong>Interview note:</strong> Explain the loop invariant, best/worst-case input, stability and auxiliary memory—not just the Big-O label.</p></article>
  </section>
}
