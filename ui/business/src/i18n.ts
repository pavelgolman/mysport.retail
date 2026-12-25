export const uk = {
  loading: 'Завантаження…',
  invite_title: 'Потрібен код доступу',
  invite_hint: 'Відкрийте персональне посилання, яке вам передали, або введіть код.',
  invite_code: 'Код доступу',
  invite_submit: 'Увійти',
  auth_error: 'Не вдалося увійти. Перевірте код або відкрийте Mini App у Telegram.',
  nav: {
    home: 'Огляд',
    products: 'Товари',
    orders: 'Замовлення',
    customers: 'Клієнти',
    account: 'Профіль',
  },
  home: {
    title: 'Огляд',
    products: 'Товари',
    orders: 'Замовлення',
    new_orders: 'Нові',
    customers: 'Клієнти',
    revenue: 'Виручка',
    store: 'Магазин',
  },
  products: {
    title: 'Товари',
    search: 'Пошук товару',
    empty: 'Товарів ще немає',
    active: 'Активний',
    hidden: 'Прихований',
    stock: 'Залишки',
  },
  orders: {
    title: 'Замовлення',
    empty: 'Замовлень ще немає',
    status: 'Статус',
    customer: 'Клієнт',
    phone: 'Телефон',
    delivery: 'Доставка',
    items: 'Позиції',
    methods: {
      novaposhtaua: 'Нова Пошта',
      meestexpress: 'Meest Express',
      ukrposhta: 'Укрпошта',
      pickup: 'Самовивіз',
    },
    save: 'Зберегти статус',
    statuses: {
      new: 'Нове',
      processing: 'В роботі',
      done: 'Виконано',
      cancelled: 'Скасовано',
    },
  },
  customers: {
    title: 'Клієнти',
    empty: 'Клієнтів ще немає',
    orders: 'Замовлення',
  },
  account: {
    title: 'Профіль',
    merchant: 'Мерчант',
    telegram: 'Telegram ID',
    username: 'Username',
    email: 'Email',
  },
}

export function t(path: string, vars?: Record<string, string | number>) {
  const found = path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object' && key in acc) return (acc as Record<string, unknown>)[key]
    return undefined
  }, uk)
  let text = typeof found === 'string' ? found : path
  if (vars) {
    for (const [key, val] of Object.entries(vars)) text = text.replaceAll(`{{${key}}}`, String(val))
  }
  return text
}
