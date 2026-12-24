/**
 * Asks a grown-up to add Storywood to the home screen before play starts, since the browser and the home screen keep
 * separate progress. Only an iPad or iPhone browser says `standalone` is false. Inside another page it cannot be added.
 */
export function HomeScreenHint() {
  const inBrowser = 'standalone' in navigator && navigator.standalone === false && window.top === window
  return inBrowser ? (
    <p className="saving-notice">
      <strong>For a grown-up:</strong> First add Storywood to the home screen, and start there. Tap Share, then Add to Home
      Screen. Progress made here in the browser does not move there by itself.
    </p>
  ) : null
}
