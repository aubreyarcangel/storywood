const files = import.meta.glob<string>('./soundAlikes/*.webp', { eager: true, query: '?url', import: 'default' })

/** The picture of what one of two words that sound the same means. A test checks that every word has one. */
export const pictureOfWord = (word: string): string | undefined => files[`./soundAlikes/${word}.webp`]
