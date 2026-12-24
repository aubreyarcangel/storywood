import { parseRoute } from './route'
import { saving } from './saving'

/** The app's own script in a built page. Its name changes with every version. */
const SCRIPT = /\/assets\/index-[\w-]+\.js/

/** Whether this page, fresh from the site, runs a different version. A page that is not Storywood's never does. */
export function isNewer(page: string, running: string): boolean {
  const latest = SCRIPT.exec(page)?.[0]
  return latest !== undefined && latest !== running
}

/**
 * An app on the home screen can stay open for weeks and never load a new version by itself. So each time someone comes
 * back to it, this looks for one, and starts it when the child is in the wood, where nothing is half done.
 */
export function keepUpToDate(): void {
  const running = SCRIPT.exec(import.meta.url)?.[0]
  // While developing, and in the one-page build, there is no script to compare.
  if (!running) return
  let waiting = false

  const startIfSafe = () => {
    if (!waiting || parseRoute(location.hash).place !== 'wood') return
    // What could not be saved lives only in this page, so loading it again would lose it.
    if (saving.getState().problem === 'not saving') return
    waiting = false
    location.reload()
  }
  const look = async () => {
    if (document.visibilityState !== 'visible') return
    try {
      const response = await fetch(import.meta.env.BASE_URL, { cache: 'no-store' })
      waiting = response.ok && isNewer(await response.text(), running)
    } catch {
      // No connection. It looks again next time.
      return
    }
    startIfSafe()
  }

  document.addEventListener('visibilitychange', () => void look())
  addEventListener('hashchange', startIfSafe)
}
