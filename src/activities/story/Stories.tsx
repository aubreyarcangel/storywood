import type { Route } from '../../app/route'
import { stories } from '../../content/stories'
import { hasMet } from '../../record/record'
import type { ActivityProps } from '../types'
import type { ReadingMark, StoryResult, StorySession } from './session'
import { StoryActivity } from './StoryActivity'
import { Treehouse } from './Treehouse'

/** What stories need remembered about one child. */
export interface StoryProgress {
  /** Finished stories, in the order they went on the shelf. */
  finished: readonly { result: StoryResult; mark: ReadingMark | null }[]
  /** Readings left partway through, by story. */
  unfinished: Readonly<Record<string, StorySession>>
  trickyWordsTaught: readonly string[]
}

export const emptyStoryProgress: StoryProgress = { finished: [], unfinished: {}, trickyWordsTaught: [] }

interface Props extends ActivityProps {
  /** The open story, or null in the treehouse. */
  storyId: string | null
  go: (route: Route) => void
  progress: StoryProgress
  onProgress: (change: (before: StoryProgress) => StoryProgress) => void
}

/** The treehouse, and whichever story the child has open. */
export function Stories({ record, onFinish, onLeave, storyId, go, progress, onProgress }: Props) {
  const isReady = (patterns: readonly string[]) => patterns.every((pattern) => hasMet(record, pattern))
  const story = stories.find(({ id }) => id === storyId)

  if (!story) {
    return (
      <Treehouse
        stories={stories}
        finished={progress.finished.map(({ result }) => result.storyId)}
        isReady={({ patterns }) => isReady(patterns)}
        onOpen={({ id }) => go({ place: 'story', id })}
        onLeave={onLeave}
      />
    )
  }

  return (
    <StoryActivity
      key={story.id}
      story={story}
      ready={isReady(story.patterns)}
      taught={progress.trickyWordsTaught}
      saved={progress.unfinished[story.id]}
      onChange={(session) =>
        onProgress((before) => {
          const { [story.id]: _, ...others } = before.unfinished
          return { ...before, unfinished: session.stage === 'done' ? others : { ...others, [story.id]: session } }
        })
      }
      onWordTaught={(word) =>
        onProgress((before) =>
          before.trickyWordsTaught.includes(word)
            ? before
            : { ...before, trickyWordsTaught: [...before.trickyWordsTaught, word] },
        )
      }
      onFinish={(result) => {
        onProgress((before) => ({ ...before, finished: [...before.finished, { result, mark: null }] }))
        onFinish()
      }}
      onMark={(mark) =>
        onProgress((before) => ({
          ...before,
          finished: before.finished.map((reading, i) => (i === before.finished.length - 1 ? { ...reading, mark } : reading)),
        }))
      }
      onTreehouse={() => go({ place: 'treehouse' })}
      onLeave={onLeave}
    />
  )
}
