/** Long enough that the second tap of a double tap does not land on what has just appeared. */
const SETTLE_MS = 500

/**
 * It is counted in short turns. A busy iPad can stand still for half a second, and then handles a waiting tap and a timer that has run out in
 * either order. However long a turn took, it counts for no more than `LONGEST_TURN_MS`, so there is still time to wait when such a tap is
 * handled.
 */
const TURN_MS = 100
const LONGEST_TURN_MS = 150

/** The label is "Restore a backup", which a browser will not let a button do. A link leaves the screen, so it waits too. */
const BUTTONS = 'button, a[href], [role="button"], label.file-button'

/**
 * Every button that has just appeared does nothing for a moment, on every screen, so that the second tap of a double tap is not taken by
 * whatever has come under the finger. The buttons that were there before go on working, so a child who answers fast is not slowed down.
 *
 * A button that stays, but is now about something else, such as Next in a story, or that moves when a screen changes, needs a new `key`,
 * or a `data-showing` where it must not be built again. When that changes, the button waits as a new one does.
 *
 * A wrong button that can be tried again has `data-just-missed` for the same moment (`useWobble.ts`).
 */
export function guardDoubleTaps(): void {
  /** Which wait a button is in, because it can start another before the last is over. */
  const waits = new WeakMap<Element, symbol>()

  function hold(buttons: ReadonlySet<Element>) {
    if (buttons.size === 0) return
    const wait = Symbol()
    for (const button of buttons) {
      waits.set(button, wait)
      // `base.css` lets taps and drags pass it by.
      button.setAttribute('data-arriving', '')
    }
    afterSettling(() => {
      for (const button of buttons) if (waits.get(button) === wait) button.removeAttribute('data-arriving')
    })
  }

  new MutationObserver((changes) => {
    const buttons = new Set<Element>()
    for (const { type, target, addedNodes } of changes) {
      if (type === 'attributes') buttons.add(target as Element)
      for (const node of addedNodes) {
        if (!(node instanceof Element)) continue
        if (node.matches(BUTTONS)) buttons.add(node)
        for (const button of node.querySelectorAll(BUTTONS)) buttons.add(button)
      }
    }
    hold(buttons)
  }).observe(document, { subtree: true, childList: true, attributeFilter: ['data-showing'] })

  // A screen reader can press a button without touching it.
  document.addEventListener(
    'click',
    (event) => {
      if (!(event.target instanceof Element) || !event.target.closest('[data-arriving], [data-just-missed]')) return
      event.preventDefault()
      event.stopPropagation()
    },
    { capture: true },
  )
}

/** Returns what stops it. */
export function afterSettling(done: () => void): () => void {
  let timer: ReturnType<typeof setTimeout>
  const wait = (left: number) => {
    const began = performance.now()
    timer = setTimeout(
      () => {
        const after = left - Math.min(performance.now() - began, LONGEST_TURN_MS)
        if (after > 0) wait(after)
        else done()
      },
      Math.min(left, TURN_MS),
    )
  }
  wait(SETTLE_MS)
  return () => clearTimeout(timer)
}
