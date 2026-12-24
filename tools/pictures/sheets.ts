/** What is on each sheet in `docs/art/wood/`, from left to right. The prompt they were made with is `docs/art/wood-set.md`. */
const ages = (creature: string) => [`${creature}-hatching`, `${creature}-baby`, `${creature}-grown`]

export const sheets: Readonly<Record<string, readonly string[]>> = {
  trees: ['tree-spruce', 'tree-birch', 'tree-plum', 'tree-autumn'],
  'clearings-1': ['clearing-green', 'clearing-birch'],
  'clearings-2': ['clearing-plum', 'clearing-autumn'],
  nest: ['nest', 'egg', 'tile'],
  ponds: ['pond', 'pond-lily'],
  lantern: ['lantern'],
  treehouse: ['treehouse'],
  'creature-cat': ages('cat'),
  'creature-pig': ages('pig'),
  'creature-sheep': ages('sheep'),
  'creature-snake': ages('snake'),
  'creature-mole': ages('mole'),
  'creature-owl': ages('owl'),
}

/** Pictures that fill the screen and are only made smaller. */
export const scenes: readonly string[] = ['inside-green', 'inside-birch', 'inside-plum', 'inside-autumn', 'treehouse-inside']
