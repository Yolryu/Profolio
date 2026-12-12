import type { Item } from './data'
export type Tracker = { items: Item[], preferences: string, revision: number }
export type Session = {
  name: string
  mode: 'cloud' | 'browser' | 'legacy'
  read: () => Promise<Tracker>
  write: (tracker: Tracker) => Promise<number>
}
