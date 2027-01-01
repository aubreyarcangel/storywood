/** `crypto.randomUUID` is missing when an iPad opens a development server over plain http. */
export const randomId = () => Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => n.toString(36)).join('-')
