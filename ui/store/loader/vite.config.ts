import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const loaderRoot = fileURLToPath(new URL('.', import.meta.url))
const nestOrigin = process.env.STORE_THEME_NEST_ORIGIN ?? 'http://127.0.0.1:5174'

export default defineConfig({
  plugins: [react()],
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
  server: {
    port: 5175,
    strictPort: true,
    fs: {
      allow: [path.resolve(loaderRoot, '..')],
    },
    proxy: {
      '/themes/nest': {
        target: nestOrigin,
        changeOrigin: true,
        ws: true,
      },
    },
  },
})
