import { childrenLines } from '../content/lines'
import type { Child } from '../record'

/** A child can start with no name, so every place that shows one needs something to say. */
export const nameOf = (child: Pick<Child, 'name'>): string => child.name || childrenLines.noName
