// The h goes in and sip turns into ship, with the app's own recordings. Nothing plays until it is tapped.
const demo = document.querySelector('.demo')
const [board, gap, button, hint] = ['.board', '.gap', '.letter', '.hint'].map((name) => demo.querySelector(name))
const VOICE = {
  rule: '/public/voice/line/s-and-h-together-say-shhh-like-a-whisper-ship.323bc6.mp3',
  sip: '/public/voice/word/sip.3e9231.mp3',
}
const player = new Audio()

button.addEventListener('click', () => {
  const isShip = demo.dataset.word === 'sip'
  demo.dataset.word = isShip ? 'ship' : 'sip'
  gap.textContent = isShip ? 'h' : ''
  board.setAttribute('aria-label', demo.dataset.word)
  button.textContent = isShip ? 'Take it out' : 'h'
  button.setAttribute('aria-label', isShip ? 'Take the h out' : 'Put in the h')
  hint.textContent = isShip ? 'Sip turned into ship.' : 'Now it says sip. Tap the h.'
  player.src = isShip ? VOICE.rule : VOICE.sip
  // With the sound off or refused, the words still show what happened.
  player.play().catch(() => {})
})
