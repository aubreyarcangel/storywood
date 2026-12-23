import '@fontsource/andika/latin-400.css'
import '@fontsource/andika/latin-700.css'
import './ui/base.css'
import './ui/question.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app/App'
import { wakeOnFirstTap } from './voice/voice'

wakeOnFirstTap()

const root = document.getElementById('root')
if (!root) throw new Error('index.html has no #root')
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
