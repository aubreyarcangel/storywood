/**
 * The only module that saves anything. Syncing between devices can be added here.
 *
 * PLACEHOLDER. It keeps one child's record. Several children and the backup file are being written separately.
 */
import { emptyRecord } from './record'
import type { ReadingRecord } from './types'

const KEY = 'storywood.v0'

export function loadRecord(): ReadingRecord {
  try {
    const saved = localStorage.getItem(KEY)
    return saved ? (JSON.parse(saved) as ReadingRecord) : emptyRecord
  } catch {
    return emptyRecord
  }
}

export function saveRecord(record: ReadingRecord): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(record))
  } catch {
    // Private browsing or a full device. The child can still play.
  }
}
