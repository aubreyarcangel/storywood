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
import spelling from './pictures/spelling.webp'
import story from './pictures/story.webp'
import { ReadIt } from './ReadIt'
import { TryIt } from './TryIt'
import './homepage.css'

const SCREENS: Readonly<Record<string, string>> = { lesson, spelling, story }
const GROWING = [egg, hatching, grown]
const TREES = [birch, autumn, green, fir, blossom, plum, birch, autumn, green, fir]
/** Who stands under the treehouse. The names are of cut-outs, and of the rules that place them. */
const FRIENDS = { owl: 'teacher', fox: 'fox', frog: 'frog', hedgehog: 'hedgehog' }

interface Props {
  words: NonNullable<typeof homepage>
  /** Where the big button leads. */
  begin: Route
  /** What the button says for someone who has a child here already, and so has no first lesson to find and needs no icon steps. */
  goBack?: string | undefined
  /** On an iPad or iPhone, progress is safer in the app on the home screen. So the big button leads to how to add it, and then starting here is a quieter choice. */
  iconFirst: boolean
}

/**
 * What Storywood is, for a grown-up who was sent the link.
 * A finger can select its words, unlike anywhere else, so that they can be copied into a message.
 */
export function Homepage({ words, begin, goBack, iconFirst }: Props) {
  const how = useRef<HTMLHeadingElement>(null)
  const icon = useRef<HTMLHeadingElement>(null)
  const { opening, quote, read, pattern, steps, where, grownUps, answers, ending } = words
  // This page and the next would otherwise open as far down as the one before was read.
  useLayoutEffect(() => {
    scrollTo(0, 0)
    return () => scrollTo(0, 0)
  }, [])
  const start = (
    <a className="home-go" href={addressOf(begin)}>
      {goBack ?? words.start}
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
          <p className="home-name" role="img" aria-label="Storywood">
            {['story', 'wood'].map((half) => (
              <span key={half}>
                {[...half].map((letter, i) => (
                  <b key={i}>{letter}</b>
                ))}
              </span>
            ))}
          </p>
        </div>
        <div className="home-wide home-first">
          <div className="home-intro">
            <h1>
              {opening.title.map((line) => (
                <span key={line}>{line} </span>
              ))}
            </h1>
            <p className="home-lead">{opening.what}</p>
            <div className="home-actions">
              {iconFirst ? (
                <button type="button" className="home-go" onClick={() => show(icon.current, icon.current)}>
                  {words.start}
                </button>
              ) : (
                start
              )}
              <button type="button" className="home-more" onClick={() => show(how.current?.closest('section'), how.current)}>
                {opening.how}
              </button>
            </div>
            {!goBack && <p className="home-small">{opening.small}</p>}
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
        <section className="home-quote">
          <figure className="home-wide">
            <blockquote>“{quote.says}”</blockquote>
            <figcaption>{quote.who}</figcaption>
          </figure>
        </section>

        <section className="home-read">
          <div className="home-wide">
            <div className="home-words">
              <h2 ref={how} tabIndex={-1}>
                {read.title}
              </h2>
              {read.says.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
            <ReadIt words={read} />
          </div>
          <div className="home-trees" aria-hidden="true">
            {TREES.map((tree, i) => (
              <img key={i} src={tree} alt="" />
            ))}
          </div>
        </section>

        <section className="home-pattern">
          <div className="home-wide">
            <div className="home-words">
              <h2>{pattern.title}</h2>
              {pattern.says.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
            <TryIt words={words.try} />
          </div>
        </section>

        <section className="home-steps">
          <div className="home-wide">
            <h2>{steps.title}</h2>
            <p className="home-lead">{steps.says}</p>
            <ol>
              {steps.all.map((step) => (
                <li key={step.picture}>
                  <img src={SCREENS[step.picture]} alt={step.shows} width="1080" height="810" loading="lazy" />
                  <h3>{step.title}</h3>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="home-grown-ups">
          <div className="home-wide">
            <div className="home-words">
              <h2>{grownUps.title}</h2>
              <p>{grownUps.says}</p>
              <Pairs all={grownUps.all} />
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
            <p className="home-not-for">{where.notFor}</p>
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
              {!goBack && (
                <>
                  <h2 ref={icon} tabIndex={-1}>
                    {ending.title}
                  </h2>
                  <p>{ending.says}</p>
                  <div className="home-icon">
                    <h3>{ending.icon.title}</h3>
                    <p>{ending.icon.why}</p>
                    <ol>
                      {ending.icon.steps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                  </div>
                </>
              )}
              <div className="home-actions">
                {iconFirst ? (
                  <a className="home-more" href={addressOf(begin)}>
                    {ending.anyway}
                  </a>
                ) : (
                  start
                )}
              </div>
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

/** Goes down to a part of the page, and on to its heading. */
function show(part: Element | null | undefined, heading: HTMLElement | null) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  part?.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' })
  // So that the keyboard and a screen reader go on from there too.
  heading?.focus({ preventScroll: true })
}

function Pairs({ all }: { all: readonly { title: string; says: string }[] }) {
  return (
    <dl>
      {all.map(({ title, says }) => (
        <div key={title}>
          <dt>{title}</dt>
          <dd>{withCounts(says)}</dd>
        </div>
      ))}
    </dl>
  )
}
