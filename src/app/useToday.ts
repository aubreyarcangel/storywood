import { useEffect, useState } from 'react'
import { dayOf, type Day } from '../record'

/** Today, and the new day when a child comes back to an app left open overnight. */
export function useToday(): Day {
  const [today, setToday] = useState(() => dayOf(new Date()))
  useEffect(() => {
    const look = () => setToday(dayOf(new Date()))
    document.addEventListener('visibilitychange', look)
    return () => document.removeEventListener('visibilitychange', look)
  }, [])
  return today
}
