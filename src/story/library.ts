import cake from '../../content/stories/the-cake.json'
import loudCave from '../../content/stories/the-loud-cave.json'
import type { Story } from './story'

/** Every story in the repository, drafts included. For tests and for the owner's own reading. */
export const everyStory = [cake, loudCave] as Story[]

/** The stories a child may see. */
export const approvedStories = everyStory.filter((story) => story.status === 'approved')
