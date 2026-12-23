import { useCallback, useEffect, useState } from 'react'
import { loadRecord, saveRecord } from './save'
import type { ReadingRecord } from './types'

/** The current child's reading record, saved whenever it changes. */
export function useReadingRecord() {
  const [record, setRecord] = useState(loadRecord)
  useEffect(() => saveRecord(record), [record])
  const change = useCallback((rule: (record: ReadingRecord, today: string) => ReadingRecord) => {
    const today = localDay(new Date())
    setRecord((before) => rule(before, today))
  }, [])
  return [record, change] as const
}

function localDay(date: Date): string {
  const two = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`
}
