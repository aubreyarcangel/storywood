import storyLines from '../../content/stories/lines.json'
import theCake from '../../content/stories/the-cake.json'
import theLoudCave from '../../content/stories/the-loud-cave.json'
import type { Story } from './story'

/** Every story written so far, drafts too, with the easiest first. */
export const allStories = [theCake, theLoudCave] as readonly Story[]

/** What a child can see here. */
export const stories = allStories.filter((story) => __SHOW_DRAFTS__ || story.approval === 'approved')

/** Everything the story activity says or shows a child besides the stories. */
export const lines = storyLines
