import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export interface RecentItem {
  title: string
  url: string
  date: string
}

declare const data: RecentItem[]
export { data }

const websiteDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../website'
)

const EXCLUDE = /(^|\/)(README|index)\.md$/
const LIMIT = 6

function listMarkdown(dir: string, acc: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) listMarkdown(full, acc)
    else if (entry.name.endsWith('.md')) acc.push(full)
  }
  return acc
}

function cleanTitle(raw: string): string {
  return raw
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[`*_~]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function readTitle(file: string): string {
  const heading = fs.readFileSync(file, 'utf8').match(/^#\s+(.+)$/m)
  return cleanTitle(heading ? heading[1] : path.basename(file, '.md'))
}

function formatDate(time: number): string {
  const d = new Date(time)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export default {
  watch: './../../website/**/*.md',
  load(): RecentItem[] {
    return listMarkdown(websiteDir)
      .filter((file) => !EXCLUDE.test(file.split(path.sep).join('/')))
      .map((file) => {
        const rel = path.relative(websiteDir, file).split(path.sep).join('/')
        return {
          title: readTitle(file),
          url: encodeURI(`/website/${rel.replace(/\.md$/, '')}`),
          date: formatDate(fs.statSync(file).mtimeMs),
        }
      })
      .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
      .slice(0, LIMIT)
  },
}
