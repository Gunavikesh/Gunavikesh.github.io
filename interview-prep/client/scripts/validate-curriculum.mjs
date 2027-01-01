#!/usr/bin/env node
/**
 * Read-only inventory and structural validator for the existing PrepStack curriculum.
 * Executes the current data scripts in an isolated VM and never rewrites source files.
 */
import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const here = fileURLToPath(new URL('.', import.meta.url))
const root = resolve(here, '../../')
const [courseSource, lessonSource, labSource] = await Promise.all([
  readFile(resolve(root, 'course.js'), 'utf8'),
  readFile(resolve(root, 'lessons.js'), 'utf8'),
  readFile(resolve(root, 'labs.js'), 'utf8')
])

const inventorySource = [
  courseSource,
  lessonSource,
  ';JSON.stringify({ topics, days, questions, lessons })'
].join('\n')

let curriculum
try {
  const sandbox = { console }
  const serialized = vm.runInNewContext(inventorySource, sandbox, {
    timeout: 5000,
    filename: 'prepstack-curriculum-inventory.vm.js'
  })
  curriculum = JSON.parse(serialized)
} catch (error) {
  console.error('Unable to load curriculum sources:', error.message)
  process.exit(1)
}

const { topics, days, questions, lessons } = curriculum
const errors = []
const warnings = []
const duplicateValues = values => [...new Set(values.filter((value, index) => values.indexOf(value) !== index))]
const lessonIds = lessons.map(item => item.id)
const questionIds = questions.map(item => item.id)

if (!topics.length) errors.push('No learning tracks were loaded.')
if (!days.length) errors.push('No study days were loaded.')
if (!lessons.length) errors.push('No lessons were loaded.')
if (!questions.length) errors.push('No interview questions were loaded.')

for (const id of duplicateValues(lessonIds)) errors.push(`Duplicate lesson ID: ${id}`)
for (const id of duplicateValues(questionIds)) errors.push(`Duplicate question ID: ${id}`)

days.forEach((day, index) => {
  if (!Number.isInteger(day.t) || !topics[day.t]) errors.push(`Day ${index} references missing topic index ${day.t}.`)
  if (!day.name?.trim()) errors.push(`Day ${index} has no name.`)
  if (!Array.isArray(day.qs)) errors.push(`Day ${index} has no question collection.`)
})

lessons.forEach((lesson, index) => {
  if (!Number.isInteger(lesson.id)) errors.push(`Lesson at position ${index} has a non-integer ID.`)
  if (!Number.isInteger(lesson.d) || !days[lesson.d]) errors.push(`Lesson ${lesson.id} references missing day ${lesson.d}.`)
  for (const field of ['name', 'definition', 'example', 'use']) {
    if (typeof lesson[field] !== 'string' || !lesson[field].trim()) {
      warnings.push(`Lesson ${lesson.id} (${lesson.name || 'unnamed'}) has an empty ${field} field.`)
    }
  }
})

questions.forEach((question, index) => {
  if (!Number.isInteger(question.id)) errors.push(`Question at position ${index} has a non-integer ID.`)
  if (!Number.isInteger(question.d) || !days[question.d]) errors.push(`Question ${question.id} references missing day ${question.d}.`)
  if (!question.q?.trim()) warnings.push(`Question ${question.id} has no prompt.`)
  if (!question.a?.trim()) warnings.push(`Question ${question.id} has no model answer.`)
})

const report = {
  generatedAt: new Date().toISOString(),
  sourceFiles: ['course.js', 'lessons.js', 'labs.js'],
  counts: {
    topics: topics.length,
    studyDays: days.length,
    interviewQuestions: questions.length,
    lessons: lessons.length,
    runnableLessons: lessons.filter(item => item.run).length,
    rawLabSourceBytes: Buffer.byteLength(labSource, 'utf8')
  },
  integrity: {
    uniqueLessonIds: new Set(lessonIds).size,
    uniqueQuestionIds: new Set(questionIds).size,
    lessonsWithValidDay: lessons.filter(item => Number.isInteger(item.d) && !!days[item.d]).length,
    daysWithValidTopic: days.filter(item => Number.isInteger(item.t) && !!topics[item.t]).length
  },
  errors,
  warnings
}

const markdown = [
  '# PrepStack Curriculum Inventory',
  '',
  `Generated: ${report.generatedAt}`,
  '',
  '## Counts',
  '',
  '| Metric | Count |',
  '|---|---:|',
  ...Object.entries(report.counts).map(([key, value]) => `| ${key} | ${value} |`),
  '',
  '## Integrity',
  '',
  ...Object.entries(report.integrity).map(([key, value]) => `- ${key}: ${value}`),
  '',
  `## Errors (${errors.length})`,
  '',
  ...(errors.length ? errors.map(item => `- ${item}`) : ['- None']),
  '',
  `## Warnings (${warnings.length})`,
  '',
  ...(warnings.length ? warnings.map(item => `- ${item}`) : ['- None']),
  ''
].join('\n')

console.log(markdown)
if (process.argv.includes('--json')) {
  const target = resolve(process.argv[process.argv.indexOf('--json') + 1] || 'curriculum-inventory.json')
  await writeFile(target, JSON.stringify(report, null, 2) + '\n')
  console.log(`JSON report written to ${target}`)
}
if (process.argv.includes('--markdown')) {
  const target = resolve(process.argv[process.argv.indexOf('--markdown') + 1] || 'curriculum-inventory.md')
  await writeFile(target, markdown)
  console.log(`Markdown report written to ${target}`)
}
if (errors.length) process.exitCode = 1
