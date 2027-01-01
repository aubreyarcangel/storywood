import type { Route } from '../../app/route'
import type { Grade } from '../../content/types'
import { patternsIn } from '../../content/spellings'
import { stories } from '../../content/stories'
import { readinessOf, shelfOf, type PatternId, type StoryId } from '../../record'
import { wordComingBack } from '../questions/ComeBack'
import type { ActivityProps } from '../types'
import { answersOf, type StorySession } from './session'
import { StoryActivity } from './StoryActivity'
import { Treehouse } from './Treehouse'

interface Props extends ActivityProps {
  /** The open story, or null in the treehouse. */
  storyId: string | null
  /** How many words are in the word book. */
  wordsMade: number
  /** True when the child has a book of their own to write in. */
  hasOwnBook: boolean
  /** The stories the child can read alone and has not read, in the order to offer them. */
  toRead: readonly StoryId[]
  /** The patterns whose nests show. Only these can come back for practice. */
  showing: readonly PatternId[]
  /** The grades "More stories" lists. Undefined lists every grade. */
  grades: readonly Grade[] | undefined
  onGrades: (grades: readonly Grade[] | undefined) => void
  /** True when a finished book opens to be read, and not at its pictures. */
  readAgain: boolean
  go: (route: Route) => void
}

/** The treehouse, and whichever story the child has open. */
export function Stories({ record, report, onLeave, storyId, wordsMade, hasOwnBook, toRead, showing, grades, onGrades, readAgain, go }: Props) {
  const story = stories.find(({ id }) => id === storyId)

  if (!story) {
    return (
      <Treehouse
        stories={stories}
        finished={shelfOf(record)}
        toRead={toRead}
        isReady={(one) => readinessOf(record, one).ready}
        grades={grades}
        onGrades={onGrades}
        onOpen={({ id }) => go({ place: 'story', id })}
        wordsMade={wordsMade}
        onWords={() => go({ place: 'words' })}
        onOwnBook={hasOwnBook ? () => go({ place: 'my-book' }) : undefined}
        onLeave={onLeave}
      />
    )
  }

  const { ready, trickyWordsToTeach } = readinessOf(record, story)
  const helped = (session: StorySession) => [...new Set(session.helped.flatMap((word) => patternsIn(word)))]

  return (
    <StoryActivity
      key={story.id}
      story={story}
      opensAtPictures={shelfOf(record).includes(story.id) && !readAgain}
      ready={ready}
      taught={story.trickyWords.filter((word) => !trickyWordsToTeach.includes(word))}
      saved={record.bookmarks[story.id]}
      onPause={(bookmark) => report({ type: 'story paused', story: story.id, bookmark })}
      report={report}
      back={trickyWordsToTeach.length === 0 ? wordComingBack(record) : undefined}
      onWordTaught={(word) => report({ type: 'tricky word taught', word })}
      onFinish={(session) =>
        report({
          type: 'story finished',
          story: story.id,
          answers: answersOf(session),
          helped: helped(session),
          showing,
          // Someone listening to a story that is ready may only listen, and can say how it went. For one that is not
          // ready, the child was asked to find a grown-up to read it with.
          withGrownUp: !ready && session.readingTo === 'someone',
        })
      }
      onMark={(mark, session) => report({ type: 'reading marked', story: story.id, mark, helped: helped(session) })}
      onTreehouse={() => go({ place: 'treehouse' })}
      onLeave={onLeave}
    />
  )
}
