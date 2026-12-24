import storyLines from '../../content/stories/lines.json'
import aBoxForHen from '../../content/stories/a-box-for-hen.json'
import gotYou from '../../content/stories/got-you.json'
import hopIn from '../../content/stories/hop-in.json'
import pigAndTheWind from '../../content/stories/pig-and-the-wind.json'
import snailMail from '../../content/stories/snail-mail.json'
import snakeAtTheShop from '../../content/stories/snake-at-the-shop.json'
import theBandOnTheHill from '../../content/stories/the-band-on-the-hill.json'
import theCake from '../../content/stories/the-cake.json'
import theLoudCave from '../../content/stories/the-loud-cave.json'
import theNote from '../../content/stories/the-note.json'
import thePinkThing from '../../content/stories/the-pink-thing.json'
import threeSheep from '../../content/stories/three-sheep.json'
import type { Story } from './story'

/** Every story written so far, drafts too, with the easiest first. */
export const allStories = [
  gotYou,
  hopIn,
  theCake,
  theNote,
  snakeAtTheShop,
  theLoudCave,
  theBandOnTheHill,
  thePinkThing,
  aBoxForHen,
  threeSheep,
  snailMail,
  pigAndTheWind,
] as readonly Story[]

/** What a child can see here. */
export const stories = allStories.filter((story) => __SHOW_DRAFTS__ || (story.approval === 'approved' && !story.waitsFor))

/** Everything the story activity says or shows a child besides the stories. */
export const lines = storyLines
