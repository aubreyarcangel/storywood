import written from '../../content/helping.json'
import { isShown } from './optional'

/** How a grown-up can help. The live site has it once the owner has approved it. */
export const helping: { title: string; tips: readonly { do: string; how: string }[] } | undefined = isShown('helping.json') ? { title: written.title, tips: written.tips } : undefined
