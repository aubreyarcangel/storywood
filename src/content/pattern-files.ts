/** Every pattern file, in the order patterns are taught. A new pattern is added here and nowhere else. */
import magicA from '../../content/patterns/a_e.json'
import magicO from '../../content/patterns/o_e.json'
import ouOw from '../../content/patterns/ou.json'
import sh from '../../content/patterns/sh.json'
import shortA from '../../content/patterns/short-a.json'
import shortVowels from '../../content/patterns/short-vowels.json'

export const patternFiles = [shortA, shortVowels, sh, magicA, magicO, ouOw].sort((a, b) => a.order - b.order)
