/**
 * Gives React a timer for the work it puts off. Otherwise it sends itself messages through a MessageChannel, and in Safari those pass
 * through the part of the browser that loads files. If that part stops while a message is on its way, React waits for it for good, and
 * the screen stays empty or stops changing. React looks for `setImmediate` once, as it loads, so `main.tsx` imports this before React.
 */
const scope = globalThis as { setImmediate?: unknown }
scope.setImmediate ??= (work: () => void) => setTimeout(work, 0)

export {}
