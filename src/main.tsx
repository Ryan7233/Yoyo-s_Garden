import { woodDemo } from './app/woodPreview'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/zcool-kuaile/400.css'
import './ui/global.css'
import { App } from './app/App'
import { initPwa } from './app/pwa'
import { installAudioUnlock } from './ui/sfx'
import { installKeyboardInset } from './ui/keyboard'
import { pruneProgress } from './ui/sticky'

initPwa()
installAudioUnlock()
installKeyboardInset()
// 卡片上做到一半的进度只留 8 天
pruneProgress()

async function start() {
  if (woodDemo) {
    const { prepareWoodDemo } = await import('./features/garden/woodland/demo')
    await prepareWoodDemo()
  }
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
void start()
