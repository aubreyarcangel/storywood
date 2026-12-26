import { contentFiles, liveSite } from '../scripts/drafts'

/** Whether the live site now asks if a new child reads, by the report that `live.test.ts` holds to the site itself. */
export const showsNow = !liveSite(contentFiles()).leftOut.some((file) => file.startsWith('letter-start-lines.json'))
