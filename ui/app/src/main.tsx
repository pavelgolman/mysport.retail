import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { setTelegramBot } from '@mysport/store-core'
import App from './App.tsx'
import { telegramBotFromLocation } from './bot.ts'
import { startTheme } from './lib/theme.ts'
import './index.css'

const bot = telegramBotFromLocation()
if (bot) setTelegramBot(bot)
startTheme()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {bot ? (
      <BrowserRouter basename={`/${bot}`}>
        <App />
      </BrowserRouter>
    ) : (
      <div className="app no-bot">
        Відкрийте Mini App за адресою /імʼя_бота
      </div>
    )}
  </StrictMode>,
)
