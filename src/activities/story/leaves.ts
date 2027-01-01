/** What is on one leaf of a chapter that lies open to read. */
export interface Leaf {
  /** The page of the chapter it belongs to, counting from 0. */
  page: number
  show: 'title' | 'text' | 'title and text'
}

/** The leaves of a chapter with this many pages. Side by side, a chapter with an odd number gives its title a leaf of its own, so that none is left empty. */
export function leavesOf(pages: number, across: 1 | 2): Leaf[] {
  const text = Array.from({ length: pages }, (_, page): Leaf => ({ page, show: 'text' }))
  return across === 2 && pages % 2 === 1 ? [{ page: 0, show: 'title' }, ...text] : text.map((leaf) => (leaf.page === 0 ? { ...leaf, show: 'title and text' } : leaf))
}

/** The leaves that are open at the same time. */
export const spreadsOf = (leaves: readonly Leaf[], across: 1 | 2): Leaf[][] =>
  Array.from({ length: Math.ceil(leaves.length / across) }, (_, i) => leaves.slice(i * across, (i + 1) * across))

/** The spread a page is on. */
export const spreadAt = (spreads: readonly Leaf[][], page: number): number => Math.max(0, spreads.findIndex((leaves) => leaves.some((leaf) => leaf.page === page)))
