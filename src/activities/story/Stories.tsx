import type { Route } from '../../app/route'
import { patterns, wordsIn } from '../../content'
import { patternsIn } from '../../content/spellings'
import { stories } from '../../content/stories'
import { hasMade, readinessOf, shelfOf } from '../../record'
import { wordComingBack } from '../questions/ComeBack'
import type { ActivityProps } from '../types'
import { answersOf, type StorySession } from './session'
import { StoryActivity } from './StoryActivity'
import { Treehouse } from './Treehouse'

interface Props extends ActivityProps {
  /** The open story, or null in the treehouse. */
  storyId: string | null
  go: (route: Route) => void
}

/** Each once: a pattern that mixes others has some of the same words. */
const allToCollect = [...new Set(patterns.flatMap(({ id }) => wordsIn(id).map(({ text }) => text)))]

/** The treehouse, and whichever story the child has open. */
export function Stories({ record, report, onLeave, storyId, go }: Props) {
  const story = stories.find(({ id }) => id === storyId)

  if (!story) {
    return (
      <Treehouse
        stories={stories}
        finished={shelfOf(record)}
        isReady={(one) => readinessOf(record, one).ready}
        onOpen={({ id }) => go({ place: 'story', id })}
        wordsMade={allToCollect.filter((text) => hasMade(record, text)).length}
        onWords={() => go({ place: 'words' })}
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
