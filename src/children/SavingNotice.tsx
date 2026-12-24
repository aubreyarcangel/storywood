import { useSaving } from '../app/saving'
import type { SavingState } from '../record'

const NOTICES: Record<NonNullable<SavingState['problem']>, string> = {
  'not saving':
    'This device is not saving progress. Anything learned now is lost when Storywood closes. Private browsing or a full device can cause this. Save a backup now to keep it.',
  damaged:
    'The saved progress on this device could not be read, so Storywood started fresh. The old file was kept. If you have a backup, restore it on the page for grown-ups.',
  'from a newer app':
    'A newer version of Storywood saved the progress on this device, so this one cannot open it. Nothing is lost. Close Storywood and open it again to get the newer version.',
}

/** Tells a grown-up when progress is not safe. Shown only where a grown-up would look, never inside an activity. */
export function SavingNotice() {
  const { problem } = useSaving()
  return problem ? (
    <p role="alert" className="saving-notice">
      <strong>For a grown-up:</strong> {NOTICES[problem]}
    </p>
  ) : null
}
