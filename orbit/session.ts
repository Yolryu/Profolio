import type {Qualifications} from './matching'
import type { Item } from './data'
export type Tracker = { qualifications?:Qualifications, items: Item[], preferences: string, revision: number }
export type Session = {
  name: string
  mode: 'cloud' | 'browser' | 'legacy'
  read: () => Promise<Tracker>
  write: (tracker: Tracker) => Promise<number>
}
