import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { api, type ShopBootstrap } from '@mysport/store-core'
import { loadTheme } from './loadTheme'
import './index.css'

const rootElement = document.getElementById('root')!

function LoaderMessage({ text }: { text: string }) {
  return <div className="loader-page">{text}</div>
}

function renderMessage(text: string) {
  rootElement.replaceChildren()
  createRoot(rootElement).render(
    <StrictMode>
      <LoaderMessage text={text} />
    </StrictMode>,
  )
}

async function boot() {
  renderMessage('Завантаження магазину…')

  try {
    const bootstrap = await api<ShopBootstrap>('/api/shop', { auth: false })
    window.__SHOP_BOOTSTRAP__ = bootstrap
    document.title = bootstrap.merchant.name
    rootElement.replaceChildren()
    await loadTheme(bootstrap.store.theme)
  } catch (error) {
    renderMessage(error instanceof Error ? error.message : 'Shop error')
  }
}

void boot()
