import './steadyReact'
import '@fontsource/andika/latin-400.css'
import '@fontsource/andika/latin-700.css'
import './ui/base.css'
import './ui/no-zoom.css'
import './ui/question.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { keepUpToDate } from './app/updates'
import { guardDoubleTaps } from './ui/doubleTaps'
import { readyChimeOnTap } from './voice/chime'
import { stopWhenHidden, wakeOnFirstTap } from './voice/voice'

guardDoubleTaps()
wakeOnFirstTap()
readyChimeOnTap()
stopWhenHidden()
keepUpToDate()

const root = document.getElementById('root')
if (!root) throw new Error('index.html has no #root')
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
