const DEFAULT_THEME = 'nest'

function themeIndexUrl(theme: string) {
  return `/themes/${theme}/index.html`
}

function appendHeadNodes(source: Document) {
  for (const node of source.head.querySelectorAll('link, meta[name="theme-color"], style')) {
    document.head.appendChild(node.cloneNode(true))
  }

  if (source.documentElement.lang) {
    document.documentElement.lang = source.documentElement.lang
  }
}

function appendScripts(scripts: NodeListOf<HTMLScriptElement>, parent: HTMLElement) {
  for (const script of scripts) {
    const next = document.createElement('script')
    for (const attr of script.attributes) {
      next.setAttribute(attr.name, attr.value)
    }
    next.textContent = script.textContent
    parent.appendChild(next)
  }
}

function appendThemeScripts(source: Document) {
  appendScripts(source.head.querySelectorAll('script'), document.head)
  appendScripts(source.body.querySelectorAll('script'), document.body)
}

async function fetchThemeDocument(theme: string) {
  const urls = [themeIndexUrl(theme), `/themes/${theme}/`]

  for (const url of urls) {
    const response = await fetch(url)
    if (response.ok) {
      return new DOMParser().parseFromString(await response.text(), 'text/html')
    }
  }

  throw new Error(`Theme ${theme} was not found`)
}

export async function loadTheme(theme: string) {
  const requested = theme.trim() || DEFAULT_THEME
  let documentHtml: Document

  try {
    documentHtml = await fetchThemeDocument(requested)
  } catch (error) {
    if (requested === DEFAULT_THEME) throw error
    documentHtml = await fetchThemeDocument(DEFAULT_THEME)
  }

  appendHeadNodes(documentHtml)
  appendThemeScripts(documentHtml)
}
