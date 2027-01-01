#!/usr/bin/env node
/** Read-only inventory, schema and curated-content coverage report. */
import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'
import { getLessonContent } from '../src/lessonContent.js'

const here = fileURLToPath(new URL('.', import.meta.url))
const root = resolve(here, '../../')
const [courseSource, lessonSource, labSource] = await Promise.all([
  readFile(resolve(root, 'course.js'), 'utf8'),
  readFile(resolve(root, 'lessons.js'), 'utf8'),
  readFile(resolve(root, 'labs.js'), 'utf8')
])
let curriculum
try {
  const source = [courseSource, lessonSource, labSource, ';JSON.stringify({ topics, days, questions, lessons, labs })'].join('\n')
  curriculum = JSON.parse(vm.runInNewContext(source, { console }, { timeout: 5000 }))
} catch (error) {
  console.error('Unable to load curriculum sources:', error.message)
  process.exit(1)
}

const { topics, days, questions, lessons, labs } = curriculum
const errors = []
const warnings = []
const duplicates = values => [...new Set(values.filter((value, i) => values.indexOf(value) !== i))]
const lessonIds = lessons.map(item => item.id)
const questionIds = questions.map(item => item.id)

for (const id of duplicates(lessonIds)) errors.push(`Duplicate lesson ID: ${id}`)
for (const id of duplicates(questionIds)) errors.push(`Duplicate question ID: ${id}`)
if (!topics.length || !days.length || !lessons.length || !questions.length) errors.push('One or more core curriculum collections are empty.')

days.forEach((day, index) => {
  if (!Number.isInteger(day.t) || !topics[day.t]) errors.push(`Day ${index} references missing topic ${day.t}.`)
  if (!day.name?.trim()) warnings.push(`Day ${index} has no title.`)
  if (!Array.isArray(day.qs)) warnings.push(`Day ${index} has no question array.`)
})
lessons.forEach((lesson, index) => {
  if (!Number.isInteger(lesson.id) || lesson.id < 0) errors.push(`Lesson at position ${index} has an invalid stable ID.`)
  if (!Number.isInteger(lesson.d) || !days[lesson.d]) errors.push(`Lesson ${lesson.id} references missing study day ${lesson.d}.`)
  for (const field of ['name', 'definition', 'example', 'use']) {
    if (typeof lesson[field] !== 'string' || !lesson[field].trim()) warnings.push(`Lesson ${lesson.id} has an empty ${field} field.`)
  }
  if (lesson.run && !lesson.example?.trim()) errors.push(`Runnable lesson ${lesson.id} has no example.`)
})
questions.forEach((question, index) => {
  if (!Number.isInteger(question.id)) warnings.push(`Question at position ${index} has no stable numeric ID.`)
  if (!Number.isInteger(question.d) || !days[question.d]) warnings.push(`Question ${question.id} references missing study day ${question.d}.`)
  if (!question.q?.trim() || !question.a?.trim()) warnings.push(`Question ${question.id} has an empty prompt or answer.`)
})

const guideTemplates = new Set(lessons.map(lesson => getLessonContent(lesson, topics[days[lesson.d]?.t]?.[0] || '')).filter(Boolean))
const covered = lessons.filter(lesson => getLessonContent(lesson, topics[days[lesson.d]?.t]?.[0] || '')).length
const byTrack = topics.map((topic, topicIndex) => {
  const items = lessons.filter(lesson => days[lesson.d]?.t === topicIndex)
  const enriched = items.filter(lesson => getLessonContent(lesson, topic[0]))
  return { track: topic[0], lessons: items.length, curatedGuides: enriched.length,
    coveragePercent: items.length ? Math.round(enriched.length / items.length * 100) : 0 }
})
const report = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  counts: { topics: topics.length, studyDays: days.length, lessons: lessons.length,
    interviewQuestions: questions.length, labs: labs.length,
    curatedLessonGuides: covered, uniqueGuideTemplates: guideTemplates.size, legacyFallbackLessons: lessons.length - covered },
  integrity: { uniqueLessonIds: new Set(lessonIds).size, uniqueQuestionIds: new Set(questionIds).size,
    lessonsWithValidDay: lessons.filter(x => Number.isInteger(x.d) && !!days[x.d]).length,
    daysWithValidTopic: days.filter(x => Number.isInteger(x.t) && !!topics[x.t]).length },
  byTrack, uncoveredLessons: lessons.filter(lesson => !getLessonContent(lesson, topics[days[lesson.d]?.t]?.[0] || '')).slice(0, 60).map(lesson => ({ id: lesson.id, name: lesson.name, track: topics[days[lesson.d]?.t]?.[0] || 'Unknown' })), errors, warnings
}
const markdown = [
  '# PrepStack curriculum quality report', '',
  `Generated: ${report.generatedAt}`, '',
  '## Inventory', '',
  '| Metric | Count |', '|---|---:|',
  ...Object.entries(report.counts).map(([key,value]) => `| ${key} | ${value} |`), '',
  '## Curated lesson guide coverage', '',
  '| Track | Lessons | Curated guides | Coverage |', '|---|---:|---:|---:|',
  ...byTrack.map(x => `| ${x.track} | ${x.lessons} | ${x.curatedGuides} | ${x.coveragePercent}% |`), '',
  '## Uncovered lessons (first 60)', '',
  ...report.uncoveredLessons.map(x => `- [${x.track}] ${x.id}: ${x.name}`), '',
  '## Integrity', '',
  ...Object.entries(report.integrity).map(([key,value]) => `- ${key}: ${value}`), '',
  `## Errors (${errors.length})`, '', ...(errors.length ? errors.map(x=>`- ${x}`) : ['- None']), '',
  `## Warnings (${warnings.length})`, '', ...(warnings.length ? warnings.map(x=>`- ${x}`) : ['- None']), ''
].join('\n')
console.log(markdown)
if (process.argv.includes('--json')) {
  const target = resolve(process.argv[process.argv.indexOf('--json') + 1] || 'curriculum-quality-report.json')
  await writeFile(target, JSON.stringify(report, null, 2) + '\n')
}
if (process.argv.includes('--markdown')) {
  const target = resolve(process.argv[process.argv.indexOf('--markdown') + 1] || 'curriculum-quality-report.md')
  await writeFile(target, markdown)
}
if (errors.length) process.exitCode = 1
