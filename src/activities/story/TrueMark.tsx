import { lines } from '../../content/stories'
import type { Story } from '../../content/story'

/** Tells a true book from a story, on its cover and where it opens. */
export const TrueMark = ({ story }: { story: Story }) => (story.trueLine ? <span className="true-mark">{lines.trueBook}</span> : null)
