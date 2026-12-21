import type { ManagerCopy } from './types.ts'

export const uaCopy: ManagerCopy = {
  appName: 'Retail Merchant',
  languageAria: 'Мова',
  login: {
    title: 'Вхід',
    subtitleDefault: 'Увійдіть, щоб відкрити панель керування',
    subtitleWithMerchant: (name) => `Панель керування ${name}`,
    email: 'Логін',
    password: 'Пароль',
    showPassword: 'Показати пароль',
    hidePassword: 'Сховати пароль',
    submit: 'Увійти',
    emailRequired: "Логін обов'язковий",
    passwordRequired: "Пароль обов'язковий",
    tokenLost:
      'Увага! Зник токен авторизації. Будь ласка, зверніться до адміністратора.',
    failed: 'Помилка входу',
    documentTitle: (merchantName) =>
      merchantName ? `${merchantName} — Вхід` : 'Вхід',
  },
  dashboard: {
    title: 'Dashboard',
    emptyDefault: 'Порожня сторінка. Розділи перенесемо з manager по частинах.',
    emptyWithMerchant: (name) =>
      `${name} — порожня сторінка. Розділи перенесемо з manager по частинах.`,
    logout: 'Вийти',
  },
  auth: {
    tokenMissingFromServer:
      'Увага! Відсутній токен авторизації від сервера. Будь ласка, зверніться до адміністратора.',
  },
}
