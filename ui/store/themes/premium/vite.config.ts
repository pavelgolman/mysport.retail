import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const themeRoot = fileURLToPath(new URL('.', import.meta.url))
const themeBase = '/themes/premium'

function shopRoutesAtRoot(): Plugin {
  const rewriteShopDocument = (
    req: { url?: string; method?: string; headers: { accept?: string | string[]; 'sec-fetch-dest'?: string | string[] } },
    res: { statusCode: number; setHeader: (name: string, value: string) => void; end: () => void },
    next: () => void,
  ) => {
    const rawUrl = req.url ?? '/'
    const queryIndex = rawUrl.indexOf('?')
    const pathname = queryIndex === -1 ? rawUrl : rawUrl.slice(0, queryIndex)
    const search = queryIndex === -1 ? '' : rawUrl.slice(queryIndex)
    const isThemePath = pathname === themeBase || pathname.startsWith(`${themeBase}/`)
    const accept = Array.isArray(req.headers.accept) ? req.headers.accept.join(',') : (req.headers.accept ?? '')
    const fetchDest = Array.isArray(req.headers['sec-fetch-dest']) ? req.headers['sec-fetch-dest'][0] : req.headers['sec-fetch-dest']
    const isDocument = fetchDest === 'document' || accept.includes('text/html')
    const isRead = req.method === 'GET' || req.method === 'HEAD'

    if (isRead && isDocument && (pathname === themeBase || pathname === `${themeBase}/` || pathname === `${themeBase}/index.html`)) {
      res.statusCode = 302
      res.setHeader('Location', `/${search}`)
      res.end()
      return
    }

    if (isRead && !isThemePath && !pathname.includes('.')) {
      req.url = `${themeBase}/${search}`
    }

    next()
  }

  return {
    name: 'shop-routes-at-root',
    configureServer(server) {
      server.middlewares.use(rewriteShopDocument)
    },
    configurePreviewServer(server) {
      server.middlewares.use(rewriteShopDocument)
    },
  }
}

export default defineConfig({
  base: `${themeBase}/`,
  plugins: [shopRoutesAtRoot(), react()],
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
  server: {
    port: 5182,
    strictPort: true,
    fs: {
      allow: [path.resolve(themeRoot, '../..')],
    },
  },
  build: {
    manifest: 'manifest.json',
  },
})
