import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { setTelegramBot } from '@mysport/store-core'
import App from './App.tsx'
import { telegramBotFromLocation } from './bot.ts'
import './index.css'

const bot = telegramBotFromLocation()
if (bot) setTelegramBot(bot)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {bot ? (
      <BrowserRouter basename={`/${bot}`}>
        <App />
      </BrowserRouter>
    ) : (
      <div style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', background: '#0c0d10', color: '#a79d8e', fontFamily: 'Outfit, sans-serif' }}>
        Відкрийте Mini App за адресою /імʼя_бота
      </div>
    )}
  </StrictMode>,
)
