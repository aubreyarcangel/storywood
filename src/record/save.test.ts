import { describe, expect, it, vi } from 'vitest'
import { mergeRecords } from './merge'
import type { RecordEvent } from './record'
import { openSaving, type DeviceStorage } from './save'
import { catalog, check, finished, jan, play, sentence, taught } from './test-catalog'

function device() {
  const kept = new Map<string, string>()
  const faults = { full: false }
  const clock = { now: new Date(2027, 0, 1, 12) }
  let ids = 0
  const shelf: DeviceStorage = {
    getItem: (key) => kept.get(key) ?? null,
    setItem: (key, value) => {
      if (faults.full) throw new DOMException('full', 'QuotaExceededError')
      kept.set(key, value)
    },
  }
  const open = () => openSaving({ catalog, shelf: () => shelf, now: () => clock.now, newId: () => `id-${(ids += 1)}` })
  return { kept, faults, clock, open }
}

describe('saving on the device', () => {
  it('keeps each child apart and remembers who played last', () => {
    const { open } = device()
    const saving = open()
    const first = saving.addChild('One')
    saving.record(finished('short-a'))
    saving.addChild('Two')
    saving.record(finished('sh'))
    saving.chooseChild(first.id)

    const again = open().getState()
    expect(again.current?.name).toBe('One')
    expect(again.children.map((c) => Object.keys(c.record.patterns))).toEqual([['short-a'], ['sh']])
  })

  it('still knows how many checks came in a row after the app is closed', () => {
    const { open, clock } = device()
    const saving = open()
    saving.addChild('One')
    for (const id of ['short-a', 'sh']) saving.record(finished(id))
    clock.now = new Date(2027, 0, 2, 12)
    for (const id of ['short-a', 'sh']) saving.record(check(id))
    expect(open().getState().current!.record.checksInARow).toEqual({ on: jan(2), count: 2 })
  })

  it('keeps the latest checks in a row when two copies meet', () => {
    const one = play([[1, finished('short-a')], [1, finished('sh')], [2, check('short-a')]])
    const two = play([[2, check('sh')]], one)
    const later = play([[1, finished('a_e')], [3, check('a_e')]])
    expect(mergeRecords(one, two).checksInARow).toEqual({ on: jan(2), count: 2 })
    expect(mergeRecords(two, one).checksInARow).toEqual({ on: jan(2), count: 2 })
    expect(mergeRecords(two, later).checksInARow).toEqual({ on: jan(3), count: 1 })
    expect(mergeRecords(play([]), play([]))).not.toHaveProperty('checksInARow')
  })

  it('renames and removes a child', () => {
    const { open } = device()
    const saving = open()
    const child = saving.addChild('One')
    saving.addChild('Two')
    saving.renameChild(child.id, 'Uno')
    saving.removeChild(saving.getState().current!.id)
    expect(open().getState().children.map((c) => c.name)).toEqual(['Uno'])
    expect(saving.getState().current).toBeUndefined()
  })

  it('keeps which grades each child sees, and passes over a grade it does not know', () => {
    const { open, kept } = device()
    const saving = open()
    saving.addChild('One')
    saving.showGrades(['K', '1'])
    saving.addChild('Two')
    expect(open().getState().children.map((c) => c.grades)).toEqual([['K', '1'], undefined])

    kept.set('storywood', kept.get('storywood')!.replace('["K","1"]', '["1","9"]'))
    const again = open()
    expect(again.getState().children[0]!.grades).toEqual(['1'])
    again.chooseChild(again.getState().children[0]!.id)
    again.showGrades(undefined)
    expect(open().getState().children[0]).not.toHaveProperty('grades')
  })

  it('keeps every grade off while the letters are on, and shows them all again when the letters are turned off', () => {
    const { open } = device()
    const saving = open()
    saving.addChild('One')
    saving.showGrades([])
    expect(saving.getState().current, 'with the letters off').not.toHaveProperty('grades')

    saving.record({ type: 'letters chosen', learning: true })
    saving.showGrades([])
    expect(open().getState().children[0]!.grades).toEqual([])
    const backup = saving.makeBackup().text
    const other = device().open()
    other.restoreBackup(backup)
    expect(other.getState().children[0]!.grades).toEqual([])

    saving.record({ type: 'letters chosen', learning: false })
    expect(open().getState().children[0]).not.toHaveProperty('grades')
  })

  it('shows every grade when a backup turns the letters off on a device where only they were on', () => {
    const { open, clock } = device()
    const saving = open()
    saving.addChild('One')
    saving.record({ type: 'letters chosen', learning: true })
    saving.showGrades([])
    const other = device()
    other.clock.now = clock.now = new Date(2027, 0, 2, 12)
    const second = other.open()
    second.restoreBackup(saving.makeBackup().text)
    second.record({ type: 'letters chosen', learning: false })
    saving.restoreBackup(second.makeBackup().text)
    expect(saving.getState().children[0]).not.toHaveProperty('grades')
  })

  it('keeps which grades of reading sheets show, whatever happens to the children', () => {
    const { open } = device()
    const saving = open()
    // A grown-up can open the sheets before there is a child.
    saving.showSheetGrades(['K'])
    const one = saving.addChild('One')
    saving.addChild('Two')
    saving.showGrades(['2'])
    saving.removeChild(one.id)
    saving.restoreBackup(saving.makeBackup().text)
    expect(open().getState().sheetGrades).toEqual(['K'])
    expect(open().getState().children.map((c) => c.grades)).toEqual([['2']])

    // A backup brings the choice to a new device, and leaves one made there as it is.
    const other = device().open()
    other.restoreBackup(saving.makeBackup().text)
    expect(other.getState().sheetGrades).toEqual(['K'])
    other.showSheetGrades(['1'])
    other.restoreBackup(saving.makeBackup().text)
    expect(other.getState().sheetGrades).toEqual(['1'])

    saving.showSheetGrades(undefined)
    expect(open().getState()).not.toHaveProperty('sheetGrades')
  })

  it("keeps the grades of each child's stories apart from their wood, and through a backup", () => {
    const { open } = device()
    const saving = open()
    saving.showStoryGrades(['1'])
    expect(saving.getState().children).toEqual([])
    saving.addChild('One')
    saving.showGrades(['K'])
    saving.showStoryGrades(['1'])
    saving.addChild('Two')
    saving.showStoryGrades(['2'])
    const chosen = [{ name: 'One', grades: ['K'], storyGrades: ['1'] }, { name: 'Two', storyGrades: ['2'] }]
    expect(open().getState().children).toMatchObject(chosen)

    const other = device().open()
    other.restoreBackup(saving.makeBackup().text)
    expect(other.getState().children).toMatchObject(chosen)

    saving.showStoryGrades(undefined)
    expect(open().getState().current).not.toHaveProperty('storyGrades')
  })

  it('starts a child with no name when play begins before any set-up', () => {
    const { open } = device()
    const saving = open()
    saving.record(finished('sh'))
    saving.record(finished('short-a'))
    const { children, current } = open().getState()
    expect(children).toHaveLength(1)
    expect(current).toMatchObject({ name: '', record: { patterns: { sh: {}, 'short-a': {} } } })
  })

  it('tells listeners, and gives the same state until something changes', () => {
    const saving = device().open()
    const listener = vi.fn()
    const stop = saving.subscribe(listener)
    saving.addChild('One')
    expect(listener).toHaveBeenCalledTimes(1)
    expect(saving.getState()).toBe(saving.getState())
    stop()
    saving.record(taught('sh'))
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('does not lose what another tab saved, or change who is playing in this one', () => {
    const { open } = device()
    const here = open()
    const child = here.addChild('One')
    const there = open()
    there.record(finished('short-a'))
    there.addChild('Two')
    here.record(finished('sh'))
    expect(here.getState().current).toMatchObject({ id: child.id })
    expect(Object.keys(here.getState().current!.record.patterns)).toEqual(['short-a', 'sh'])
    expect(here.getState().children).toHaveLength(2)
  })

  it('plays on when the device will not save, says so, and saves everything once it can', () => {
    const { open, faults } = device()
    const saving = open()
    saving.addChild('One')
    faults.full = true
    saving.record(finished('short-a'))
    saving.record(finished('sh'))
    expect(saving.getState().problem).toBe('not saving')
    faults.full = false
    saving.record(finished('a_e'))
    expect(saving.getState().problem).toBeUndefined()
    expect(Object.keys(open().getState().current!.record.patterns)).toHaveLength(3)
  })

  it('plays on when the browser gives no storage at all', () => {
    const saving = openSaving({
      catalog,
      shelf: () => {
        throw new DOMException('blocked', 'SecurityError')
      },
    })
    saving.addChild('One')
    saving.record(finished('sh'))
    expect(saving.getState()).toMatchObject({ problem: 'not saving', current: { name: 'One' } })
  })

  it.each(['{"app":"storywood"', '[]', '{"app":"storywood","version":1,"children":[{"id":"x"}]}'])(
    'puts a damaged file aside: %s',
    (text) => {
      const { open, kept } = device()
      kept.set('storywood', text)
      const saving = open()
      expect(saving.getState()).toMatchObject({ children: [], problem: 'damaged' })
      saving.addChild('One')
      expect(kept.get('storywood-damaged')).toBe(text)
      expect(open().getState().children).toHaveLength(1)
    },
  )

  it('keeps a second damaged file beside the first', () => {
    const { kept, open } = device()
    for (const text of ['first', 'second', 'second']) {
      kept.set('storywood', text)
      expect(open().getState().problem).toBe('damaged')
    }
    expect(Object.fromEntries(kept)).toEqual({ storywood: 'second', 'storywood-damaged': 'first', 'storywood-damaged-2': 'second' })
  })

  it('never writes over a file from a newer app', () => {
    const { open, kept } = device()
    const text = '{"app":"storywood","version":2}'
    kept.set('storywood', text)
    const saving = open()
    saving.addChild('One')
    expect(saving.getState().problem).toBe('from a newer app')
    expect(kept.get('storywood')).toBe(text)
  })

  it('brings days back to today after the clock was wrong', () => {
    const { open, clock } = device()
    clock.now = new Date(2028, 5, 1)
    const saving = open()
    saving.addChild('One')
    saving.record(finished('sh'))
    clock.now = new Date(2027, 0, 1)
    expect(open().getState().current!.record.patterns['sh']!.gapFrom).toBe(jan(1))
  })
})

describe('the backup file', () => {
  it('brings every child back on an empty device', () => {
    const saving = device().open()
    saving.addChild('One')
    for (const event of [taught('sh'), finished('sh'), sentence('sh-1')]) saving.record(event)
    saving.record({ type: 'story finished', story: 'early', answers: ['right'] })
    saving.record({ type: 'tricky word taught', word: 'the' })
    saving.record({ type: 'story paused', story: 'late', bookmark: { page: 2, heard: ['ship'] } })
    const { filename, text } = saving.makeBackup()
    expect(filename).toBe('storywood-backup-2027-01-01.json')

    const other = device().open()
    expect(other.restoreBackup(text)).toEqual({ restored: 1 })
    expect(other.getState()).toEqual(saving.getState())
  })

  it('joins with what is on the device and loses nothing from either', () => {
    const { open, clock } = device()
    const saving = open()
    saving.addChild('One')
    saving.record(finished('short-a'))
    const { text } = saving.makeBackup()
    clock.now = new Date(2027, 0, 2)
    saving.record(check('short-a'))
    saving.addChild('Two')
    saving.restoreBackup(text)
    expect(saving.getState().children).toHaveLength(2)
    expect(saving.getState().children[0]!.record.patterns['short-a']!.steps).toBe(1)
    expect(saving.getState().current?.name).toBe('Two')
  })

  it('refuses a file it cannot read and changes nothing', () => {
    const saving = device().open()
    saving.addChild('One')
    const before = saving.getState()
    expect(saving.restoreBackup('holiday photo')).toEqual({ problem: 'damaged' })
    expect(saving.restoreBackup('{"app":"storywood","version":9}')).toEqual({ problem: 'from a newer app' })
    expect(saving.getState()).toBe(before)
  })

  it('keeps the lilies in a backup, and the most of either copy when two are joined', () => {
    const { open } = device()
    const saving = open()
    saving.addChild('One')
    const atPond: RecordEvent = { type: 'sentence answered', sentence: 'sh-1', answer: 'missed', pond: 'sh' }
    for (let i = 0; i < 6; i++) saving.record(atPond)
    const other = device().open()
    expect(other.restoreBackup(saving.makeBackup().text)).toEqual({ restored: 1 })
    expect(other.getState().children[0]!.record.readAtPond).toEqual({ sh: 6 })

    const a = play([[1, atPond], [1, atPond]])
    const b = play([[2, atPond], [2, { ...atPond, pond: 'a_e' }]])
    expect(mergeRecords(a, b).readAtPond).toEqual({ sh: 2, a_e: 1 })
    expect(mergeRecords(b, a).readAtPond).toEqual({ sh: 2, a_e: 1 })
    expect(mergeRecords(play([]), play([]))).not.toHaveProperty('readAtPond')
  })

  it('merges two records the same way round or the other', () => {
    const start = play([[1, finished('short-a')]])
    const a = play([[2, check('short-a')], [2, sentence('short-a-1')]], start)
    const b = play([[3, finished('sh')], [3, sentence('short-a-1', 'missed')]], start)
    const merged = mergeRecords(a, b)
    expect(mergeRecords(b, a)).toEqual(merged)
    expect(merged.patterns['short-a']!.steps).toBe(1)
    expect(merged.patterns['sh']!.finishedOn).toBe(jan(3))
    expect(merged.sentences['short-a-1']).toEqual({ lastReadOn: jan(3), rightOn: jan(2) })
  })
})
