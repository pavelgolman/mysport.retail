export type ManagerCopy = {
  appName: string
  languageAria: string
  login: {
    title: string
    subtitleDefault: string
    subtitleWithMerchant: (name: string) => string
    email: string
    password: string
    showPassword: string
    hidePassword: string
    submit: string
    emailRequired: string
    passwordRequired: string
    tokenLost: string
    failed: string
    documentTitle: (merchantName?: string | null) => string
  }
  dashboard: {
    title: string
    emptyDefault: string
    emptyWithMerchant: (name: string) => string
    logout: string
  }
  auth: {
    tokenMissingFromServer: string
  }
}
