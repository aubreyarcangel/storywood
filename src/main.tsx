import '@fontsource/andika/latin-400.css'
import '@fontsource/andika/latin-700.css'
import './ui/base.css'
import './ui/question.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { keepUpToDate } from './app/updates'
import { stopWhenHidden, wakeOnFirstTap } from './voice/voice'

wakeOnFirstTap()
stopWhenHidden()
keepUpToDate()

const root = document.getElementById('root')
if (!root) throw new Error('index.html has no #root')
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
