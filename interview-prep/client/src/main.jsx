import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles.css'

async function loadScript(src) {
  await new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = src
    script.onload = resolve
    script.onerror = () => reject(new Error('Could not load curriculum: ' + src))
    document.head.appendChild(script)
  })
}

async function boot() {
  const base = import.meta.env.BASE_URL
  for (const file of ['course.js', 'labs.js', 'lessons.js', 'bridge.js']) {
    await loadScript(base + 'curriculum/' + file)
  }
  createRoot(document.getElementById('root')).render(<App curriculum={window.PREPSTACK_DATA} />)
}

boot().catch(error => {
  console.error(error)
  document.getElementById('root').innerHTML = '<main class="boot-error"><h1>PrepStack could not start</h1><p>Refresh the page or check the curriculum files.</p></main>'
})
