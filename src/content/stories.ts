import storyLines from '../../content/stories/lines.json'
import aBoxForHen from '../../content/stories/a-box-for-hen.json'
import aMatchForTheSock from '../../content/stories/a-match-for-the-sock.json'
import aSnailHasOneFoot from '../../content/stories/a-snail-has-one-foot.json'
import bringYourBestRoll from '../../content/stories/bring-your-best-roll.json'
import chirpRoar from '../../content/stories/chirp-roar.json'
import eightArmsToLook from '../../content/stories/eight-arms-to-look.json'
import gooseOnTheRoof from '../../content/stories/goose-on-the-roof.json'
import gotYou from '../../content/stories/got-you.json'
import hopIn from '../../content/stories/hop-in.json'
import judgeHedgehog from '../../content/stories/judge-hedgehog.json'
import noKnocking from '../../content/stories/no-knocking.json'
import pigAndTheWind from '../../content/stories/pig-and-the-wind.json'
import pizzaAtEight from '../../content/stories/pizza-at-eight.json'
import pushOrPull from '../../content/stories/push-or-pull.json'
import shadowsOnTheTent from '../../content/stories/shadows-on-the-tent.json'
import snailMail from '../../content/stories/snail-mail.json'
import snakeAtTheShop from '../../content/stories/snake-at-the-shop.json'
import theActionVideo from '../../content/stories/the-action-video.json'
import theBandOnTheHill from '../../content/stories/the-band-on-the-hill.json'
import theBigBlueWorm from '../../content/stories/the-big-blue-worm.json'
import theBigDrawing from '../../content/stories/the-big-drawing.json'
import theBigElephantPhoto from '../../content/stories/the-big-elephant-photo.json'
import theBigTrade from '../../content/stories/the-big-trade.json'
import theCake from '../../content/stories/the-cake.json'
import theColorfulBoat from '../../content/stories/the-colorful-boat.json'
import theHatRan from '../../content/stories/the-hat-ran.json'
import theFog from '../../content/stories/the-fog.json'
import theLongLongScarf from '../../content/stories/the-long-long-scarf.json'
import theLongString from '../../content/stories/the-long-string.json'
import theLoudCave from '../../content/stories/the-loud-cave.json'
import theMagicHat from '../../content/stories/the-magic-hat.json'
import theMapToTheGold from '../../content/stories/the-map-to-the-gold.json'
import theNote from '../../content/stories/the-note.json'
import thePinkThing from '../../content/stories/the-pink-thing.json'
import theSlowRace from '../../content/stories/the-slow-race.json'
import theSlowTractor from '../../content/stories/the-slow-tractor.json'
import theStickyKey from '../../content/stories/the-sticky-key.json'
import theTallBlueSuit from '../../content/stories/the-tall-blue-suit.json'
import theTallestStack from '../../content/stories/the-tallest-stack.json'
import theTinyMusic from '../../content/stories/the-tiny-music.json'
import theTurtlePuzzle from '../../content/stories/the-turtle-puzzle.json'
import threeSheep from '../../content/stories/three-sheep.json'
import unpackRobot from '../../content/stories/unpack-robot.json'
import whatCanATrunkDo from '../../content/stories/what-can-a-trunk-do.json'
import whatIsInThePouch from '../../content/stories/what-is-in-the-pouch.json'
import { onLiveSite } from './live'
import { allPatterns, allSentences } from './patterns'
import { allPieces } from './pieces'
import type { Story } from './story'

/** Every story written so far, drafts too, with the easiest first. */
export const allStories = [
  theHatRan,
  theFog,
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
  theLongString,
  theMapToTheGold,
  theLongLongScarf,
  chirpRoar,
  theStickyKey,
  gooseOnTheRoof,
  theBigDrawing,
  aSnailHasOneFoot,
  theTallBlueSuit,
  aMatchForTheSock,
  judgeHedgehog,
  theMagicHat,
  whatIsInThePouch,
  theTinyMusic,
  theTurtlePuzzle,
  theTallestStack,
  theSlowTractor,
  theBigTrade,
  theBigBlueWorm,
  noKnocking,
  shadowsOnTheTent,
  theBigElephantPhoto,
  eightArmsToLook,
  unpackRobot,
  theColorfulBoat,
  theSlowRace,
  bringYourBestRoll,
  whatCanATrunkDo,
  theActionVideo,
  pushOrPull,
  pizzaAtEight,
] as readonly Story[]

/** What a child can see here: a story is shown only where every pattern it uses is. */
export const stories: readonly Story[] = __SHOW_DRAFTS__
  ? allStories
  : onLiveSite({ patterns: allPatterns, sentences: allSentences, stories: allStories, pieces: allPieces }).stories

/** Everything the story activity says or shows a child besides the stories. */
export const lines = storyLines
