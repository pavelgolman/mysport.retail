import { StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { api, ShopSpinner, type ShopBootstrap } from '@mysport/store-core'
import { loadTheme } from './loadTheme'
import './index.css'

const rootElement = document.getElementById('root')!

function LoaderMessage({ text }: { text: string }) {
  return <div className="loader-page">{text}</div>
}

function render(node: ReactNode) {
  rootElement.replaceChildren()
  createRoot(rootElement).render(<StrictMode>{node}</StrictMode>)
}

async function boot() {
  render(<ShopSpinner />)

  try {
    const bootstrap = await api<ShopBootstrap>('/api/shop', { auth: false })
    window.__SHOP_BOOTSTRAP__ = bootstrap
    document.title = bootstrap.merchant.name
    rootElement.replaceChildren()
    await loadTheme(bootstrap.store.theme)
  } catch (error) {
    render(<LoaderMessage text={error instanceof Error ? error.message : 'Shop error'} />)
  }
}

void boot()
