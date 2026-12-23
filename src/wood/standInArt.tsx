/**
 * STAND-IN art, drawn in code, until the owner picks a look. Everything the wood draws comes from this file, so the real
 * pictures replace what is in here and nothing else changes. Each piece is drawn around the point where it stands.
 */
import type { ClearingId, PatternId } from '../content/types'
import type { PatternView } from '../record'
import type { Spot } from './layout'

const LAND: Record<ClearingId, { leaf: string; leafLight: string; grass: string; trunk: string }> = {
  'short-vowels': { leaf: '#2f7a57', leafLight: '#3b8b60', grass: '#8cc063', trunk: '#6a4528' },
  'two-letters-one-sound': { leaf: '#3a8f86', leafLight: '#51a79a', grass: '#7fc49a', trunk: '#eee9dc' },
  'magic-e': { leaf: '#7a4f92', leafLight: '#9063a6', grass: '#a9bf62', trunk: '#6a4528' },
  'gliding-vowels': { leaf: '#c0713a', leafLight: '#d68a45', grass: '#c3bd58', trunk: '#6a4528' },
}
type Stage = PatternView['creature']

const INK = '#231a16'
const land = (spot: Spot) => LAND[spot === 'treehouse' ? 'short-vowels' : spot]

export const grassOf = (clearing: ClearingId): string => LAND[clearing].grass

export function TreeArt({ near }: { near: Spot }) {
  const { leaf, leafLight, trunk } = land(near)
  return (
    <>
      <ellipse rx="46" ry="10" fill="#0d3029" opacity=".35" />
      <path d="M-10 0l3-90h14l3 90z" fill={trunk} />
      <path d="M0-250q74 40 62 116q-12 54-62 54t-62-54q-12-76 62-116" fill={leaf} />
      <path d="M-6-226q50 34 40 88q-10 30-36 32q-46-50-4-120" fill={leafLight} />
    </>
  )
}

function Eyes({ x, y, r = 6 }: { x: number; y: number; r?: number }) {
  return [-x, x].map((at) => (
    <g key={at}>
      <circle cx={at} cy={y} r={r} fill={INK} />
      <circle cx={at + r * 0.3} cy={y - r * 0.35} r={r * 0.32} fill="#fff" />
    </g>
  ))
}

const Smile = ({ y }: { y: number }) => (
  <path d={`M-9 ${y}q9 9 18 0`} fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
)

const cat = (
  <>
    <path d="M52-20q40-10 28-52" fill="none" stroke="#e8954a" strokeWidth="15" strokeLinecap="round" />
    <ellipse cy="-42" rx="50" ry="44" fill="#e8954a" />
    <path d="M-44-92l-4-50 34 24zM44-92l4-50-34 24z" fill="#e8954a" />
    <ellipse cy="-92" rx="50" ry="40" fill="#f0a65c" />
    <Eyes x={18} y={-96} />
    <path d="M-6-84h12l-6 7z" fill="#a34b3c" />
    <Smile y={-74} />
  </>
)
const pig = (
  <>
    <ellipse cy="-42" rx="56" ry="44" fill="#ec8f9b" />
    <path d="M-46-98l-2-40 34 20zM46-98l2-40-34 20z" fill="#d8707f" />
    <ellipse cy="-90" rx="52" ry="42" fill="#f4a5ae" />
    <Eyes x={22} y={-100} />
    <ellipse cy="-82" rx="19" ry="13" fill="#d8707f" />
    <circle cx="-7" cy="-82" r="4" fill="#7b2f3c" />
    <circle cx="7" cy="-82" r="4" fill="#7b2f3c" />
    <Smile y={-64} />
  </>
)
const sheep = (
  <>
    <path d="M-26-14v14M26-14v14" stroke="#4a3d45" strokeWidth="13" strokeLinecap="round" />
    <g fill="#f7f2ea">
      <circle cx="-36" cy="-44" r="32" />
      <circle cx="36" cy="-44" r="32" />
      <circle cy="-36" r="34" />
      <circle cx="-22" cy="-74" r="32" />
      <circle cx="22" cy="-74" r="32" />
      <circle cy="-116" r="24" />
    </g>
    <path d="M-32-98l-30 8 26 12zM32-98l30 8-26 12z" fill="#5a4a54" />
    <ellipse cy="-84" rx="32" ry="33" fill="#6b5964" />
    <circle cx="-12" cy="-90" r="9" fill="#fff" />
    <circle cx="12" cy="-90" r="9" fill="#fff" />
    <Eyes x={12} y={-90} r={5} />
    <path d="M-8-68q8 7 16 0" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
  </>
)
const snake = (
  <>
    <path d="M-54-14h100q30-24-6-36h-70q-30-22 4-38" fill="none" stroke="#5a9e3e" strokeWidth="30" strokeLinecap="round" />
    <path d="M-50-14h92M-24-50h60" fill="none" stroke="#f2d35c" strokeWidth="8" strokeLinecap="round" strokeDasharray="2 22" />
    <ellipse cy="-104" rx="44" ry="33" fill="#6cb44b" />
    <Eyes x={16} y={-110} />
    <Smile y={-92} />
  </>
)
const mole = (
  <>
    <ellipse cy="-52" rx="56" ry="54" fill="#5b5470" />
    <ellipse cy="-32" rx="32" ry="30" fill="#8f86a6" />
    <path d="M-60-34l-20 14M60-34l20 14" stroke="#e79a94" strokeWidth="16" strokeLinecap="round" />
    <Eyes x={18} y={-84} r={5} />
    <ellipse cy="-70" rx="13" ry="10" fill="#e79a94" />
    <Smile y={-54} />
  </>
)
const owl = (
  <>
    <path d="M-46-104l-6-38 34 18zM46-104l6-38-34 18z" fill="#8a5a34" />
    <ellipse cy="-62" rx="54" ry="62" fill="#a06c40" />
    <ellipse cy="-38" rx="32" ry="34" fill="#dcb27c" />
    <circle cx="-21" cy="-92" r="21" fill="#fff" />
    <circle cx="21" cy="-92" r="21" fill="#fff" />
    <Eyes x={19} y={-91} r={9} />
    <path d="M-8-78h16l-8 13z" fill="#eda63a" />
  </>
)

/** The owner has not approved which creature belongs to which pattern. Each one's name uses its pattern. */
const CREATURES: Record<PatternId, typeof cat> = {
  'short-a': cat,
  'short-vowels': pig,
  sh: sheep,
  'a-e': snake,
  'o-e': mole,
  'ou-ow': owl,
}

const SIZES = { baby: 0.7, growing: 0.9, grown: 1.12 }

export function CreatureArt({ pattern, stage }: { pattern: PatternId; stage: Stage }) {
  if (stage !== 'egg') return <g transform={`scale(${SIZES[stage]})`}>{CREATURES[pattern] ?? owl}</g>
  return (
    <>
      <ellipse cy="-46" rx="38" ry="48" fill="#f4ead8" />
      <g fill="#7fa9b5">
        <circle cx="-14" cy="-62" r="7" />
        <circle cx="14" cy="-46" r="9" />
        <circle cx="-10" cy="-26" r="6" />
        <circle cx="8" cy="-78" r="5" />
      </g>
    </>
  )
}

export function NestArt() {
  return (
    <>
      <ellipse rx="72" ry="19" fill="#9a6a3a" />
      <path d="M-72 0q72 46 144 0l-9 22q-63 34-126 0z" fill="#7b5029" />
      <path d="M-60 12l40 12M-20 8l50 16M22 10l34 0" stroke="#b98a52" strokeWidth="5" strokeLinecap="round" />
    </>
  )
}

/** A chunky wooden tile with a pattern's label on it. */
export function TileArt({ label }: { label: string }) {
  const width = Math.max(92, label.length * 26 + 40)
  return (
    <>
      <rect x={-width / 2} y="6" width={width} height="76" rx="14" fill="var(--tile-edge)" />
      <rect className="ring" x={-width / 2} width={width} height="74" rx="14" fill="var(--tile)" />
      <text className="tile-label" y="55">
        {label}
      </text>
    </>
  )
}

export function PondArt({ lily }: { lily: boolean }) {
  return (
    <>
      <ellipse className="ring" rx="150" ry="58" fill="#e6d6a4" />
      <ellipse rx="136" ry="49" fill="#3b93b8" />
      <path d="M-84-10q34-16 68 0M10 18q34-14 68 0" fill="none" stroke="#a5dbe8" strokeWidth="6" strokeLinecap="round" />
      {lily && (
        <g transform="translate(-34 14)">
          <ellipse rx="34" ry="12" fill="#4f9b4a" />
          <path d="M0-4q-34-10-26-32q14 4 26 20q-4-26 0-36q6 12 0 36q12-16 26-20q8 22-26 32" fill="#f6b4cb" />
        </g>
      )}
    </>
  )
}

export function TreehouseArt() {
  return (
    <>
      <path d="M-54 60q14-150-6-330h120q-20 180-6 330z" fill="#6a4528" />
      <path d="M-20-250l-110-90M20-250l110-80" stroke="#6a4528" strokeWidth="34" />
      <g fill="#2c6e50">
        <circle cx="-130" cy="-370" r="100" />
        <circle cx="130" cy="-360" r="104" />
        <circle cy="-440" r="128" />
      </g>
      <g fill="#3b8b60">
        <circle cx="-60" cy="-450" r="70" />
        <circle cx="90" cy="-400" r="56" />
      </g>
      <ellipse cy="-128" rx="146" ry="20" fill="#7d4f28" />
      <rect className="ring" x="-104" y="-262" width="208" height="134" rx="30" fill="#d79a55" />
      <path d="M-132-250q132-120 264 0z" fill="#a5432f" />
      <path d="M-32-128v-62q0-34 32-34t32 34v62z" fill="#ffd977" />
      <circle cx="70" cy="-196" r="19" fill="#ffd977" />
      <path d="M-26-116l-8 176M26-116l8 176M-28-76h56M-30-32h60M-32 12h64" stroke="#e0b070" strokeWidth="10" strokeLinecap="round" />
    </>
  )
}

export function LanternArt() {
  return (
    <>
      <defs>
        <radialGradient id="lantern-light">
          <stop offset="0" stopColor="#ffe98f" stopOpacity=".95" />
          <stop offset=".4" stopColor="#ffd65c" stopOpacity=".4" />
          <stop offset="1" stopColor="#ffd65c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle className="lantern-light" cy="-70" r="150" fill="url(#lantern-light)" />
      <path d="M0-128v-26" stroke="#3c210d" strokeWidth="6" />
      <path d="M-20-112q20-34 40 0" fill="none" stroke="#3c210d" strokeWidth="7" />
      <path d="M-30-108h60l-7-14h-46z" fill="#3c210d" />
      <rect x="-25" y="-108" width="50" height="66" rx="8" fill="#ffe27a" />
      <path d="M0-94q17 24 0 40q-17-16 0-40" fill="#f08a24" />
      <rect x="-31" y="-44" width="62" height="13" rx="5" fill="#3c210d" />
    </>
  )
}
