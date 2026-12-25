import { useId } from 'react'
import { allPieces } from '../../content/pieces'
import type { Picture } from '../../content/types'
import { type Piece, pieceNamed } from '../pieces/pieces'
import { type Way, waysIn, waysOn } from './places'
import { standInFor } from './standInPictures'

const drawn = import.meta.glob<string>('./pictures/*.webp', { eager: true, query: '?url', import: 'default' })

/** Names that share a picture. A ship someone has is a toy, not the one they sail in. *She* is the dog and *he* is the cat, and not the other way around, which is a stereotype. */
const SAME_AS: Readonly<Record<string, string>> = {
  ship: 'toy-ship', he: 'cat', she: 'dog', 'red-robe': 'robe', 'red-rose': 'rose',
  ball: 'red-ball', belt: 'red-belt', boat: 'red-boat', bowl: 'red-bowl', coat: 'red-coat', dress: 'red-dress', flag: 'red-flag', lamp: 'tall-lamp', leaf: 'green-leaf', quilt: 'pink-quilt',
  board: 'red-board', book: 'green-book', boot: 'red-boot', car: 'red-car', light: 'red-light', scarf: 'red-scarf', string: 'green-string',
  'gold-bell': 'bell', 'gold-loaf': 'loaf', 'gold-ring': 'ring', 'green-lime': 'lime', 'red-bike': 'bike',
  'small-ball': 'red-ball', 'small-bell': 'bell', 'small-drum': 'drum', 'small-hat': 'hat',
  'large-hat': 'hat', 'large-horn': 'horn', 'tiny-hat': 'hat', 'tiny-horn': 'horn',
  backpack: 'green-backpack', ice: 'ice-cubes', badge: 'gold-badge', bunny: 'rabbit', gem: 'red-gem', 'gold-coin': 'coin', mitten: 'red-mitten', skirt: 'red-skirt', suit: 'blue-suit', tie: 'red-tie',
  'awake-cub': 'cub', 'awake-duck': 'duck', 'awake-fox': 'fox', 'awake-frog': 'frog', 'awake-kitten': 'kitten', 'awake-owl': 'owl', 'awake-pig': 'pig',
  'awake-cook': 'cook', 'awake-tiger': 'tiger', 'awake-turkey': 'turkey',
}
const cutOut = (name: string) => pieceNamed(SAME_AS[name] ?? name)

/** What a cloth thing has is sewn on it, at this point of it. In these its own color is one that every patch shows up on. */
const CLOTH: Readonly<Record<string, { piece: string; x: number; y: number }>> = {
  coat: { piece: 'raincoat', x: 0.35, y: 0.75 },
  quilt: { piece: 'black-quilt', x: 0.5, y: 0.5 },
  scarf: { piece: 'blue-scarf', x: 0.5, y: 0.5 },
  skirt: { piece: 'blue-skirt', x: 0.5, y: 0.6 },
}

/** Whether every part of this picture has been made. Until then it is shown in emoji. */
export function isMade(picture: Picture): boolean {
  if (picture.kind === 'drawn') return `./pictures/${picture.id}.webp` in drawn
  if (picture.relation === 'has') return cutOut(CLOTH[picture.who]?.piece ?? picture.who) !== undefined && cutOut(picture.place) !== undefined
  if (!cutOut(picture.who)) return false
  const way = (picture.relation === 'in' ? waysIn : waysOn)[picture.place]
  return way !== undefined && pieceNamed(way.piece ?? picture.place) !== undefined
}

/** One picture of a sentence. `standIn` shows it in emoji, for when a picture beside it is not made yet. */
export function ScenePicture({ picture, standIn = false }: { picture: Picture; standIn?: boolean }) {
  if (standIn || !isMade(picture)) return <StandIn picture={picture} />
  if (picture.kind === 'drawn') return <img className="scene is-whole" src={drawn[`./pictures/${picture.id}.webp`]} alt="" />
  if (picture.relation === 'has' && picture.who in CLOTH) return <SewnOn cloth={picture.who} thing={picture.place} />
  if (picture.relation === 'has') return <Beside who={picture.who} thing={picture.place} />
  return <Placed who={picture.who} place={picture.place} way={(picture.relation === 'in' ? waysIn : waysOn)[picture.place]!} />
}

/** Someone alone, while a silly sentence is still being made. */
export function LonePicture({ who }: { who: string }) {
  const piece = cutOut(who)
  if (!piece) {
    return (
      <span className="scene is-alone" aria-hidden="true">
        <StandInPiece name={who} role="who" />
      </span>
    )
  }
  const size = fit(piece, 100)
  return (
    <Scene boxes={[{ x: -30, y: -30, width: size.width + 60, height: size.height + 60 }]}>
      <image href={piece.file} {...size} />
    </Scene>
  )
}

interface Box {
  x: number
  y: number
  width: number
  height: number
}

/** A square drawing, zoomed so that the boxes just fit in it. If the drawing runs off, it ends where the boxes do on the right. */
function Scene({ boxes, runsOff = false, children }: { boxes: readonly Box[]; runsOff?: boolean; children: React.ReactNode }) {
  const left = Math.min(...boxes.map((box) => box.x))
  const top = Math.min(...boxes.map((box) => box.y))
  const width = Math.max(...boxes.map((box) => box.x + box.width)) - left
  const height = Math.max(...boxes.map((box) => box.y + box.height)) - top
  const side = Math.max(width, height) * 1.12
  return (
    <svg className="scene" aria-hidden="true" viewBox={`${left - (runsOff ? side - width : (side - width) / 2)} ${top - (side - height) / 2} ${side} ${side}`}>
      {children}
    </svg>
  )
}

/** How big each is next to the others. Anyone not listed is 1, and so is a thing next to other things. */
const BUILD: Readonly<Record<string, number>> = {
  bug: 0.62, mouse: 0.8, chick: 0.8, rat: 0.88, moth: 0.88, fish: 0.75, cow: 1.12, mule: 1.15,
  ant: 0.8, bee: 0.7, snail: 0.75, crab: 0.8, toad: 0.8, crow: 0.88, squid: 0.9, doe: 1.1, whale: 1.25,
  horse: 1.2, moose: 1.2, cook: 1.15, donkey: 1.1, stork: 1.1, bird: 0.8, fly: 0.6,
}
/** How big a thing is next to a plain one, by the first part of its name. A lock is only told from an open one when it is large. */
const SIZES: Readonly<Record<string, number>> = { tiny: 0.4, small: 0.6, large: 1.5, locked: 1.35, unlocked: 1.35 }
const sizeOf = (name: string) => SIZES[name.split('-')[0]!] ?? 1
/** A thing somewhere is smaller than an animal there would be. */
const THING = 0.72
/** Animals. */
const LIVING = new Set(allPieces.who.filter(({ kind }) => kind !== 'thing').map(({ id }) => id))

function build(name: string): number {
  const plain = name.split('-').at(-1)!
  if (LIVING.has(plain)) return BUILD[plain] ?? 1
  return THING * sizeOf(name)
}

/** The largest size within `tall`, and within `wide`, that keeps the picture's shape. */
function fit(piece: Piece, tall: number, wide = tall * 1.15) {
  const scale = Math.min(tall / piece.height, wide / piece.width)
  return { width: piece.width * scale, height: piece.height * scale }
}

/** Someone in a place, or on it. */
function Placed({ who, place, way }: { who: string; place: string; way: Way }) {
  const clip = useId()
  const someone = cutOut(who)!
  const where = pieceNamed(way.piece ?? place)!
  const width = 100
  const height = (100 * where.height) / where.width
  const { at, shape } = positioned(someone, build(who), way, height, who.startsWith('eight-'))
  // What is hidden is the far end of its handle.
  const turned = who === 'rake' && (way.how === 'rim' || way.how === 'window') ? `rotate(180 ${at.x + at.width / 2} ${at.y + at.height / 2})` : undefined
  return (
    <Scene runsOff={way.until !== undefined} boxes={[{ x: 0, y: 0, width: width * (way.until ?? 1), height }, ...(way.how === 'window' ? [] : [{ ...at, height: Math.min(at.height, height - at.y) }])]}>
      <image href={where.file} width={width} height={height} />
      {shape && (
        <clipPath id={clip}>
          <path d={shape} />
        </clipPath>
      )}
      <g clipPath={shape && `url(#${clip})`}>
        <image href={someone.file} {...at} transform={turned} />
      </g>
    </Scene>
  )
}

/** Where someone is drawn, and the shape that they show through, in the units of a place 100 wide and `height` high. */
function positioned(someone: Piece, big: number, way: Way, height: number, inTwoRows: boolean): { at: Box; shape?: string } {
  if ('left' in way) {
    const [left, top, right, bottom] = [way.left * 100, way.top * height, way.right * 100, way.bottom * height]
    const inWindow = way.how === 'window'
    const size = fit(someone, (bottom - top) * (inWindow ? 1.65 : 1) * Math.min(1, big), (right - left) * (inWindow ? 0.7 : 0.98))
    // In a window, someone tall enough is cut off by the sill.
    const foot = bottom + (inWindow ? Math.max(0, size.height - (bottom - top) * 0.94) : 0)
    const at = { ...size, x: (left + right - size.width) / 2, y: foot - size.height }
    return inWindow ? { at, shape: `M${left} ${top}H${right}V${bottom}H${left}z` } : { at }
  }
  // Nobody is much wider than what they go into. Two rows are as wide as it is, and a child must be able to count both.
  const size = fit(someone, way.who * big, way.how === 'rim' ? (inTwoRows ? way.rx * 200 : Math.min(way.who * big * 1.15, way.rx * 280)) : undefined)
  const x = way.x * 100
  if (way.how === 'stand') return { at: { ...size, x: x - size.width / 2, y: way.y * height - size.height } }
  const y = ((inTwoRows && way.twoRows) || way.y) * height
  const ry = way.ry * height
  const rx = way.rx * 100
  const nearRim = y + ry
  // About a third of them is hidden, and less of a thing, which has no face to know it by.
  const at = { ...size, x: x - size.width / 2, y: nearRim - size.height * (inTwoRows ? 0.86 : big <= THING ? 0.85 : 0.7) }
  return { at, shape: `M-200 ${y}H${x - rx}A${rx} ${ry} 0 0 0 ${x + rx} ${y}H300V-400H-200z` }
}

/** Big things someone can have, such as a house, are drawn nearer their own size. */
const BIG = new Set(['house', 'plane', 'cloud', 'bike', 'robe', 'gown', 'cape', 'toy-ship', 'kite', 'rake', 'cane'])

/** What there is more than one of is wider, or each would be tiny. */
const SEVERAL = new Set(['bones', 'rocks', 'hats', 'kites', 'cakes', 'cats', 'bells', 'boxes', 'dresses', 'drums', 'brushes', 'two-seeds', 'three-seeds', 'three-shells'])

/** Someone with a thing beside them. */
function Beside({ who, thing }: { who: string; thing: string }) {
  const [someone, something] = [cutOut(who)!, cutOut(thing)!]
  const living = LIVING.has(thing)
  const a = fit(someone, 78 * Math.max(0.8, build(who)))
  const b = fit(something, living ? 78 * build(thing) : thing === 'long-robe' ? 92 : BIG.has(thing) ? 66 : 46 * sizeOf(thing), SEVERAL.has(thing) ? 88 : undefined)
  const left = { ...a, x: 0, y: -a.height }
  const right = { ...b, x: a.width + 3, y: -b.height }
  return (
    <Scene boxes={[left, right]}>
      <image href={someone.file} {...left} />
      <image href={something.file} {...right} />
    </Scene>
  )
}

/** Something made of cloth, with a thing on it. */
function SewnOn({ cloth, thing }: { cloth: string; thing: string }) {
  const { piece, x, y } = CLOTH[cloth]!
  const [under, over] = [cutOut(piece)!, cutOut(thing)!]
  const size = fit(under, 100)
  const small = fit(over, 27)
  return (
    <Scene boxes={[{ ...size, x: 0, y: 0 }]}>
      <image href={under.file} {...size} />
      <image href={over.file} {...small} x={x * size.width - small.width / 2} y={y * size.height - small.height / 2} />
    </Scene>
  )
}

function StandIn({ picture }: { picture: Picture }) {
  if (picture.kind === 'drawn') {
    return (
      <span className="scene is-drawn" aria-hidden="true">
        {standInFor(picture.id).map((emoji, i) => (
          <span key={i}>{emoji}</span>
        ))}
      </span>
    )
  }
  return (
    <span className={`scene is-${picture.relation}`} aria-hidden="true">
      <StandInPiece name={picture.place} role="place" />
      <StandInPiece name={picture.who} role="who" />
    </span>
  )
}

function StandInPiece({ name, role }: { name: string; role: 'who' | 'place' }) {
  const emoji = standInFor(name)
  return (
    <span className={`piece ${role}`}>
      {emoji.at(-1)}
      {emoji.length > 1 && <span className="variant">{emoji[0]}</span>}
    </span>
  )
}
