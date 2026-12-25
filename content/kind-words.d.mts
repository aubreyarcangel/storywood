export function wrongWith(word: string): string | undefined
export function wrongWithTry(made: string, real: (word: string) => boolean): string | undefined
export function wrongWithLine(text: string): string[]
export function chainTry(before: string, word: string, decoy: string): string
export function spellingTries(word: string, spare: string, only?: string): string[]
export function badInTiles(word: string, spare: string, tiles: string[]): string | undefined
export const keptStarts: Readonly<Record<string, string>>
export function wrongStart(word: string): string | undefined
export function builtWithSpare(spare: string, tiles: string[]): string | undefined
export const worst: readonly string[]
export function plainlyBuilt(spare: string, tiles: string[]): string | undefined
export const NEVER_SPELLED: readonly string[]
