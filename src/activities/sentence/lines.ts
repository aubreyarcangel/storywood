import written from '../../../content/sentence-lines.json'

/** Everything this activity says or shows besides the sentences. */
export const lines = { ...written.says, ...written.both, ...written.buttons }
