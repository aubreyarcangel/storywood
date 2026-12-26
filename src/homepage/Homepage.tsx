import { useLayoutEffect, useRef } from 'react'
import { addressOf, type Route } from '../app/route'
import { type homepage, withCounts } from '../content/homepage'
import { childrenLines } from '../content/lines'
import { pieceNamed } from '../activities/pieces/pieces'
import clearing from '../wood/pictures/clearing-green.webp'
import egg from '../wood/pictures/hedgehog-egg.webp'
import grown from '../wood/pictures/hedgehog-grown.webp'
import hatching from '../wood/pictures/hedgehog-hatching.webp'
import treehouse from '../wood/pictures/treehouse.webp'
import autumn from '../wood/pictures/tree-autumn.webp'
import birch from '../wood/pictures/tree-birch.webp'
import blossom from '../wood/pictures/tree-blossom.webp'
import fir from '../wood/pictures/tree-fir.webp'
import green from '../wood/pictures/tree-green.webp'
import plum from '../wood/pictures/tree-plum.webp'
import lesson from './pictures/lesson.webp'
import sentence from './pictures/sentence.webp'
import spelling from './pictures/spelling.webp'
import story from './pictures/story.webp'
import { TryIt } from './TryIt'
import './homepage.css'

const SCREENS: Readonly<Record<string, string>> = { lesson, spelling, sentence, story }
const GROWING = [egg, hatching, grown]
const TREES = [birch, autumn, green, fir, blossom, plum, birch, autumn, green, fir]
/** Who stands under the treehouse. The names are of cut-outs, and of the rules that place them. */
const FRIENDS = { owl: 'teacher', fox: 'fox', frog: 'frog', hedgehog: 'hedgehog' }

/**
 * What Storywood is, for a grown-up who was sent the link. `begin` is where Start reading leads.
 * A finger can select its words, unlike anywhere else, so that they can be copied into a message.
 */
export function Homepage({ words, begin }: { words: NonNullable<typeof homepage>; begin: Route }) {
  const problem = useRef<HTMLHeadingElement>(null)
  const { opening, steps, where, grownUps, answers, ending } = words
  // This page and the next would otherwise open as far down as the one before was read.
  useLayoutEffect(() => {
    scrollTo(0, 0)
    return () => scrollTo(0, 0)
  }, [])
  const seeHow = () => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    problem.current?.closest('section')?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' })
    // So that the keyboard and a screen reader go on from there too.
    problem.current?.focus({ preventScroll: true })
  }
  const start = (
    <a className="home-go" href={addressOf(begin)}>
      {words.start}
    </a>
  )
  return (
    <div className="home">
      <header className="home-opening">
        <div className="home-hill" aria-hidden="true">
          <svg>
            <ellipse cx="50%" cy="50%" rx="50%" ry="50%" />
          </svg>
        </div>
        <div className="home-wide">
          <div className="home-intro">
            <p className="home-name" role="img" aria-label="Storywood">
              {['story', 'wood'].map((half) => (
                <span key={half}>
                  {[...half].map((letter, i) => (
                    <b key={i}>{letter}</b>
                  ))}
                </span>
              ))}
            </p>
            <h1>{opening.title}</h1>
            <p className="home-lead">{opening.what}</p>
            <div className="home-actions">
              {start}
              <button type="button" className="home-more" onClick={seeHow}>
                {opening.how}
              </button>
            </div>
            <p className="home-early">{opening.early}</p>
          </div>
          <div className="home-scene" aria-hidden="true">
            <img className="home-house" src={treehouse} alt="" />
            {Object.entries(FRIENDS).map(([place, name]) => (
              <img key={place} className={`home-friend is-${place}`} src={pieceNamed(name)?.file} alt="" />
            ))}
          </div>
        </div>
      </header>

      <main>
        <section className="home-problem">
          <div className="home-wide">
            <div className="home-words">
              <h2 ref={problem} tabIndex={-1}>
                {words.problem.title}
              </h2>
              {words.problem.says.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
            <TryIt words={words.try} />
          </div>
          <div className="home-trees" aria-hidden="true">
            {TREES.map((tree, i) => (
              <img key={i} src={tree} alt="" />
            ))}
          </div>
        </section>

        <section className="home-steps">
          <div className="home-wide">
            <h2>{steps.title}</h2>
            <ol>
              {steps.all.map((step) => (
                <li key={step.picture}>
                  <img src={SCREENS[step.picture]} alt={step.shows} width="1080" height="810" loading="lazy" />
                  <h3>{step.title}</h3>
                  <p>{step.says}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="home-where">
          <div className="home-wide">
            <h2>{where.title}</h2>
            <p className="home-lead">{where.says}</p>
            <ul>
              {where.all.map((spot, i) => (
                <li key={spot.title}>
                  <span className="home-spot" style={{ backgroundImage: `url(${clearing})` }}>
                    <img src={GROWING[i]} alt="" />
                  </span>
                  <h3>{spot.title}</h3>
                  <p>{withCounts(spot.says)}</p>
                </li>
              ))}
            </ul>
            <p className="home-count">{withCounts(where.count)}</p>
          </div>
        </section>

        <section className="home-grown-ups">
          <div className="home-wide">
            <div className="home-words">
              <h2>{grownUps.title}</h2>
              <p>{grownUps.says}</p>
              <Pairs all={grownUps.all} />
              <p>{grownUps.calm}</p>
            </div>
            <div className="home-sheet" role="img" aria-label={grownUps.sheet.shows}>
              <div className="home-sheet-top">
                <b>{words.try.pattern}</b>
                <span>{words.try.after.word}</span>
              </div>
              <div className="home-sheet-words">
                {grownUps.sheet.words.map((word) => (
                  <span key={word}>{word}</span>
                ))}
              </div>
              {grownUps.sheet.sentences.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          </div>
        </section>

        <section className="home-answers">
          <div className="home-wide">
            <h2>{answers.title}</h2>
            <Pairs all={answers.all} />
          </div>
        </section>

        <section className="home-ending">
          <div className="home-wide">
            <img src={treehouse} alt="" loading="lazy" />
            <div className="home-words">
              <h2>{ending.title}</h2>
              <p>{ending.why}</p>
              <ol>
                {ending.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <p>{ending.computer}</p>
              <div className="home-actions">{start}</div>
            </div>
          </div>
        </section>
      </main>

      <footer className="home-foot">
        <div className="home-wide">
          <p>Storywood</p>
          <nav aria-label="More">
            <a href={addressOf({ place: 'grown-ups' })}>{childrenLines.grownUps}</a>
            <a href="/privacy">{ending.privacy}</a>
          </nav>
        </div>
      </footer>
    </div>
  )
}

function Pairs({ all }: { all: readonly { title: string; says: string }[] }) {
  return (
    <dl>
      {all.map(({ title, says }) => (
        <div key={title}>
          <dt>{title}</dt>
          <dd>{says}</dd>
        </div>
      ))}
    </dl>
  )
}
