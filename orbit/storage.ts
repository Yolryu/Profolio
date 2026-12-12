import { catalog, stages, types, type Item } from './data'

const storageKey = 'orbit.github.tracker.v1'
const empty = { items: [] as Item[], preferences: '' }
export function loadTracker() {
  const raw = localStorage.getItem(storageKey)
  if (!raw) return { ...empty, items: [] }
  const value = JSON.parse(raw)
  if (!Array.isArray(value.items) || typeof value.preferences !== 'string') {
    throw Error('The browser copy could not be read.')
  }
  return value as typeof empty
}

export function storeTracker(value: typeof empty) {
  localStorage.setItem(storageKey, JSON.stringify(value))
}

export function importApplications(csv: string, existing: Item[]) {
  const rows: string[][] = []
  let row: string[] = [], field = '', quoted = false
  const input = csv.replace(/^\uFEFF/, '')
  for (let index = 0; index < input.length; index++) {
    const char = input[index]
    if (char === '"' && quoted && input[index + 1] === '"') { field += '"'; index++; continue }
    if (char === '"') { quoted = !quoted; continue }
    if (!quoted && char === ',') { row.push(field); field = ''; continue }
    if (!quoted && (char === '\n' || char === '\r')) {
      if (char === '\r' && input[index + 1] === '\n') index++
      rows.push([...row, field]); row = []; field = ''; continue
    }
    field += char
  }
  if (quoted) throw Error('Unclosed quotation mark in CSV.')
  if (field || row.length) rows.push([...row, field])
  const header = rows.shift() || []
  if (!['title','org','type','status'].every(key => header.includes(key))) throw Error('Choose a CSV exported from Orbit.')
  const signature = (x: Item) => JSON.stringify([x.org,x.title,x.url,x.term].map(v => v.trim().toLowerCase()))
  const seen = new Set(existing.map(signature))
  const additions: Item[] = []
  for (const [index, cells] of rows.entries()) {
    if (!cells.some(cell => cell.trim())) continue
    const read = (name: string) => cells[header.indexOf(name)] || ''
    const title = read('title'), org = read('org'), type = read('type'), status = read('status')
    if (!title.trim() || !org.trim() || !types.includes(type) || !stages.includes(status)) throw Error('Check the title, organization, category and stage in row '+(index + 2)+'.')
    const url = read('url'), source = catalog.find(p => url && p.url === url && p.title === title)
    const item = {id: source?.id || crypto.randomUUID(), info: source?.info || '', org,title,type,status,url,term:read('term'),loc:read('loc'),notes:read('notes'),due:read('due'),applied:read('applied')}
    if (seen.has(signature(item))) continue
    if ([...existing,...additions].some(x=>x.id===item.id)) item.id=crypto.randomUUID()
    seen.add(signature(item)); additions.push(item)
  }
  return additions
}
