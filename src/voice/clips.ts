import recorded from './clips.json'

/**
 * Where each recording lives, by its `clipKey`. `tools/voice/record.py` writes the list. The device's own voice says
 * whatever is not in it.
 */
export const clips: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(recorded).map(([key, path]) => [key, `${import.meta.env.BASE_URL}voice/${path}`]),
)
