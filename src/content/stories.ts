import storyLines from '../../content/stories/lines.json'
import aBoxForHen from '../../content/stories/a-box-for-hen.json'
import aMatchForTheSock from '../../content/stories/a-match-for-the-sock.json'
import eightArmsToLook from '../../content/stories/eight-arms-to-look.json'
import gotYou from '../../content/stories/got-you.json'
import hopIn from '../../content/stories/hop-in.json'
import judgeHedgehog from '../../content/stories/judge-hedgehog.json'
import pigAndTheWind from '../../content/stories/pig-and-the-wind.json'
import shadowsOnTheTent from '../../content/stories/shadows-on-the-tent.json'
import snailMail from '../../content/stories/snail-mail.json'
import snakeAtTheShop from '../../content/stories/snake-at-the-shop.json'
import theBandOnTheHill from '../../content/stories/the-band-on-the-hill.json'
import theBigDrawing from '../../content/stories/the-big-drawing.json'
import theBigElephantPhoto from '../../content/stories/the-big-elephant-photo.json'
import theCake from '../../content/stories/the-cake.json'
import theColorfulBoat from '../../content/stories/the-colorful-boat.json'
import theLoudCave from '../../content/stories/the-loud-cave.json'
import theMagicHat from '../../content/stories/the-magic-hat.json'
import theNote from '../../content/stories/the-note.json'
import thePinkThing from '../../content/stories/the-pink-thing.json'
import theSlowRace from '../../content/stories/the-slow-race.json'
import theTallBlueSuit from '../../content/stories/the-tall-blue-suit.json'
import theTinyMusic from '../../content/stories/the-tiny-music.json'
import threeSheep from '../../content/stories/three-sheep.json'
import unpackRobot from '../../content/stories/unpack-robot.json'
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
  theBigDrawing,
  theTallBlueSuit,
  aMatchForTheSock,
  judgeHedgehog,
  theMagicHat,
  theTinyMusic,
  shadowsOnTheTent,
  theBigElephantPhoto,
  eightArmsToLook,
  unpackRobot,
  theColorfulBoat,
  theSlowRace,
] as readonly Story[]

/** What a child can see here. */
export const stories = allStories.filter((story) => __SHOW_DRAFTS__ || (story.approval === 'approved' && !story.waitsFor))

/** Everything the story activity says or shows a child besides the stories. */
export const lines = storyLines
