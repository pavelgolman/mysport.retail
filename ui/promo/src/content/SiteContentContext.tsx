import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { PromoSiteResponse, SiteContent } from './types'

const SiteContentContext = createContext<SiteContent | null>(null)

function applySeo(content: SiteContent) {
  document.title = content.seo.title
  const setMeta = (selector: string, value: string) => {
    const node = document.querySelector(selector)
    if (node) node.setAttribute('content', value)
  }
  setMeta('meta[name="description"]', content.seo.description)
  setMeta('meta[property="og:title"]', content.seo.og_title)
  setMeta('meta[property="og:description"]', content.seo.og_description)
}

export function SiteContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent | null>(null)
  const apiHost = String(import.meta.env.VITE_API_HOST ?? '').replace(/\/$/, '')

  useEffect(() => {
    if (!content) return
    applySeo(content)
  }, [content])

  useEffect(() => {
    if (!apiHost) return

    const controller = new AbortController()

    fetch(`${apiHost}/api/promo/site`, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) return
        const payload = (await response.json()) as PromoSiteResponse
        if (payload?.content) setContent(payload.content)
      })
      .catch(() => {
        // Leave the page empty until texts are loaded from the API.
      })

    return () => controller.abort()
  }, [apiHost])

  const value = useMemo(() => content, [content])

  if (!content) return null

  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>
}

export function useSiteContent() {
  const content = useContext(SiteContentContext)
  if (!content) {
    throw new Error('Site content is not loaded')
  }
  return content
}

export function telHref(tel: string) {
  return `tel:${tel}`
}

export function Lines({ text }: { text: string }) {
  return text.split('\n').map((line, index, lines) => (
    <span key={`${line}-${index}`}>
      {line}
      {index < lines.length - 1 ? <br /> : null}
    </span>
  ))
}
