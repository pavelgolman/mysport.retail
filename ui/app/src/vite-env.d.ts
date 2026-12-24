/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_HOST: string
  readonly VITE_DEV_TELEGRAM_ID?: string
  readonly VITE_DEV_TELEGRAM_NAME?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
