export interface Tray { word: string; spare: string; letters: string[] }
export function spareTiles(word: string, tiles: string[]): string[]
export function allTrays(patterns: { spelling: { word: string; tiles: string[] }[] }[], practice: { word: string; tiles?: string[] }[]): Tray[]
export function isRead(read: Record<string, string>, tray: { word: string; spare: string }): boolean
export function unreadTrays(trays: Tray[], read: Record<string, string>): Tray[]
export function chosenTrays(trays: Tray[], read: Record<string, string>, names: string[]): Tray[]
export function markRead(trays: Tray[], read: Record<string, string>, marked: Tray[]): Record<string, string>
export function leftOver(word: string, letters: string[]): number | undefined
export function toRead(trays: Tray[], known: Tray[], dictionary: string[]): (Tray & { words: string[] })[]
