import garden from '../content/garden-lines.json' with { type: 'json' }
import lines from '../content/letter-lines.json' with { type: 'json' }
import start from '../content/letter-start-lines.json' with { type: 'json' }
import lesson from '../content/letters/s-t.json' with { type: 'json' }
import { canGoLive } from '../src/content/ready'

/** Whether the live site now asks if a new child reads. */
export const showsNow = [garden, lines, start, lesson].every(canGoLive)
