import { mkdir, copyFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = fileURLToPath(new URL('.', import.meta.url))
const source = resolve(here, '../../')
const target = resolve(here, '../public/curriculum')
const publicRoot = resolve(here, '../public')
await mkdir(target, { recursive: true })
for (const file of ['course.js', 'labs.js', 'lessons.js']) {
  await copyFile(resolve(source, file), resolve(target, file))
}
await copyFile(resolve(source, 'runner.js'), resolve(publicRoot, 'runner.js'))
console.log('Copied the existing PrepStack curriculum without changing its content.')
