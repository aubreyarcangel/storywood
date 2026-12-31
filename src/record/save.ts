import type { Grade } from '../content/types'
import type { Catalog } from './catalog'
import { dayOf, type Day } from './day'
import { mergeRecords } from './merge'
import { addToRecord, areLettersOn, emptyRecord, withParts, type ReadingRecord, type RecordEvent } from './record'
import { readFile, settleDays, writeFile, type Child, type FileProblem, type SavedFile } from './saved-file'

const KEY = 'storywood'
/** Where a saved file that could not be read is put aside, so that nothing writes over it. A second one gets a number. */
const DAMAGED_KEY = 'storywood-damaged'

/** The part of `localStorage` that saving needs. */
export type DeviceStorage = Pick<Storage, 'getItem' | 'setItem'>

export interface SavingState {
  children: readonly Child[]
  /** The child playing in this tab, or who played last on this device. */
  current?: Child
  /** Which grades the list of reading sheets shows, whoever is playing. Without it, every grade. */
  sheetGrades?: readonly Grade[]
  /**
   * Why a grown-up should be told something. Play goes on in every case.
   * - `not saving`: the device refused, so progress is lost when the app closes.
   * - `damaged`: the saved file could not be read. It was put aside and the app started empty.
   * - `from a newer app`: a newer version saved here. Nothing is saved until the page is reloaded.
   */
  problem?: 'not saving' | FileProblem
}

export interface Saving {
  /** The same object until something changes, so React's `useSyncExternalStore` can take it as it is. */
  getState(): SavingState
  subscribe(listener: () => void): () => void
  /** Adds a child and makes them current. */
  addChild(name: string): Child
  renameChild(id: string, name: string): void
  /** Cannot be undone without a backup. Ask a grown-up first. */
  removeChild(id: string): void
  chooseChild(id: string): void
  /** Which grades the current child's wood shows. Undefined shows every grade, and none shows the letter garden by itself, while the letters are on. */
  showGrades(grades: readonly Grade[] | undefined): void
  /** Which grades the current child's list of more stories shows. It leaves their wood as it is. */
  showStoryGrades(grades: readonly Grade[] | undefined): void
  /** Which grades the list of reading sheets shows. It leaves every child's wood as it is. */
  showSheetGrades(grades: readonly Grade[] | undefined): void
  /**
   * Adds what happened to the current child's record and saves it. With no child yet it adds one with no name, so play
   * can start before a grown-up has set anything up.
   */
  record(event: RecordEvent): void
  /** Everything on this device, for a grown-up to keep. */
  makeBackup(): { filename: string; text: string }
  /** Joins a backup with what is here. Nothing on the device is lost, so it needs no warning. */
  restoreBackup(text: string): { restored: number } | { problem: FileProblem }
  /** Reads the device again. Call it on the window's `storage` event, when another tab has saved. */
  refresh(): void
}

export interface SavingOptions {
  catalog: Catalog
  /** Usually `() => window.localStorage`. A function, because a browser can refuse even to hand it over. */
  shelf: () => DeviceStorage
  now?: () => Date
  newId?: () => string
}

/** The one place that saves. Syncing between devices would go behind this same interface. */
export function openSaving({
  catalog,
  shelf,
  now = () => new Date(),
  newId = randomId,
}: SavingOptions): Saving {
  const listeners = new Set<() => void>()
  const today = (): Day => dayOf(now())
  let file: SavedFile = { children: [] }
  // Kept apart from the file, so choosing a child in another tab does not change who is playing in this one.
  let currentId: string | undefined
  let lastText: string | null = null
  let problem: SavingState['problem']
  let state: SavingState = { children: [] }

  /** Takes in what another tab may have saved. Once a save has failed, memory is ahead of the device and is kept. */
  function load() {
    if (problem === 'not saving' || problem === 'from a newer app') return
    let text: string | null
    try {
      text = shelf().getItem(KEY)
    } catch {
      problem = 'not saving'
      return
    }
    if (text === lastText) return
    const result = text === null ? { file: { children: [] } } : readFile(text)
    if ('file' in result) {
      const settled = settle(result.file)
      file = countParts(settled)
      lastText = text
      // Saved at once, or the wait for their first check would start again each time the app opens.
      if (file !== settled) save()
    } else if (result.problem === 'from a newer app') {
      problem = result.problem
    } else {
      problem = putAside(text!) ? 'damaged' : 'not saving'
    }
  }

  function putAside(text: string): boolean {
    try {
      let key = DAMAGED_KEY
      for (let n = 2; ![null, text].includes(shelf().getItem(key)); n++) key = `${DAMAGED_KEY}-${n}`
      shelf().setItem(key, text)
      lastText = text
      return true
    } catch {
      return false
    }
  }

  function save() {
    if (problem === 'from a newer app') return
    const text = writeFile(file)
    try {
      shelf().setItem(KEY, text)
      lastText = text
      if (problem === 'not saving') problem = undefined
    } catch {
      problem = 'not saving'
    }
  }

  function publish() {
    const current = file.children.find((c) => c.id === currentId)
    state = { children: file.children, ...(current && { current }), ...(file.sheetGrades && { sheetGrades: file.sheetGrades }), ...(problem && { problem }) }
    for (const listener of listeners) listener()
  }

  /** Reads, changes and saves in one go, so two tabs cannot write over each other. */
  function change(edit: (file: SavedFile) => SavedFile) {
    load()
    const next = edit(file)
    if (next !== file) {
      file = next
      save()
    }
    publish()
  }

  const settle = (from: SavedFile): SavedFile => ({
    ...from,
    children: from.children.map((c) => ({ ...c, record: settleDays(c.record, today()) })),
  })

  /** With the letters off, a child with no grade on would have nothing to see. They get every grade, like a new child. */
  function withAWood(c: Child): Child {
    if (c.grades?.length !== 0 || areLettersOn(c.record)) return c
    const { grades: _none, ...child } = c
    return child
  }

  /** Adds what the record can now tell, and the grades a child must have. The same file when there is nothing to add. */
  function countParts(from: SavedFile): SavedFile {
    const children = from.children.map(withAWood).map((c) => {
      const record = withParts(c.record, catalog, today())
      return record === c.record ? c : { ...c, record }
    })
    return children.some((c, i) => c !== from.children[i]) ? { ...from, children } : from
  }

  const editChild = (id: string, edit: (child: Child) => Child) =>
    change((f) => {
      const children = f.children.map((c) => (c.id === id ? withAWood(edit(c)) : c))
      return children.some((c, i) => c !== f.children[i]) ? { ...f, children } : f
    })

  load()
  currentId = file.current
  publish()

  const saving: Saving = {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    addChild(name) {
      const child: Child = { id: newId(), name, addedOn: today(), record: emptyRecord() }
      currentId = child.id
      change((f) => ({ ...f, children: [...f.children, child], current: child.id }))
      return child
    },
    renameChild: (id, name) => editChild(id, (c) => (c.name === name ? c : { ...c, name })),
    removeChild: (id) =>
      change(({ current, ...f }) => ({
        ...f,
        children: f.children.filter((c) => c.id !== id),
        ...(current && current !== id && { current }),
      })),
    chooseChild(id) {
      if (!file.children.some((c) => c.id === id)) return
      currentId = id
      change((f) => (f.current === id ? f : { ...f, current: id }))
    },
    showGrades(grades) {
      if (!state.current) return
      editChild(state.current.id, ({ grades: _before, ...child }) => (grades ? { ...child, grades } : child))
    },
    showStoryGrades(grades) {
      if (!state.current) return
      editChild(state.current.id, ({ storyGrades: _before, ...child }) => (grades ? { ...child, storyGrades: grades } : child))
    },
    showSheetGrades: (grades) => change(({ sheetGrades: _before, ...f }) => (grades ? { ...f, sheetGrades: grades } : f)),
    record(event) {
      const { id } = state.current ?? saving.addChild('')
      editChild(id, (c) => {
        const record: ReadingRecord = addToRecord(c.record, event, catalog, today())
        return record === c.record ? c : { ...c, record }
      })
    },
    makeBackup() {
      load()
      return { filename: `storywood-backup-${today()}.json`, text: writeFile(file) }
    },
    restoreBackup(text) {
      const result = readFile(text)
      if ('problem' in result) return result
      const backup = settle(result.file)
      currentId ??= backup.current
      change((f) => {
        const restored = f.children.map((mine) => {
          const theirs = backup.children.find((c) => c.id === mine.id)
          return theirs ? { ...mine, record: mergeRecords(mine.record, theirs.record) } : mine
        })
        const added = backup.children.filter((c) => !f.children.some((mine) => mine.id === c.id))
        const current = f.current ?? backup.current
        const sheetGrades = f.sheetGrades ?? backup.sheetGrades
        // Only after joining, so that what a child really did comes before what is taken as met.
        return countParts({ children: [...restored, ...added], ...(current && { current }), ...(sheetGrades && { sheetGrades }) })
      })
      return { restored: backup.children.length }
    },
    refresh() {
      load()
      publish()
    },
  }

  return saving
}

/** `crypto.randomUUID` is missing when an iPad opens a development server over plain http. */
export const randomId = () => Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => n.toString(36)).join('-')
