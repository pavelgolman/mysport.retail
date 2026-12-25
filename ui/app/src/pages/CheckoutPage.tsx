import { useEffect, useRef, useState, type FormEvent } from 'react'
import { DeliveryFields, deliveryComplete, deliveryPayload, emptyDelivery, type DeliveryValue } from '@mysport/store-core'
import { useApp } from '../AppContext'
import { useUi } from '../UiContext'
import { Empty, TopBar } from '../components/Blocks'
import { Icon } from '../components/Icons'
import { Photo } from '../components/Photo'
import { useMoney } from '../components/Price'
import { useI18n } from '../i18n/I18nContext'
import { errorText } from '../lib/errors'
import { productPhotos } from '../lib/money'
import { useGo } from '../lib/transition'
import { canRequestPhone, hapticResult, requestPhone, setClosingConfirmation } from '../telegram'

type Field = 'name' | 'phone' | 'email'

const invalid: Record<Field, (value: string) => boolean> = {
  name: (value) => value.trim() === '',
  phone: (value) => {
    const digits = value.replace(/\D/g, '').length
    return digits < 10 || digits > 15
  },
  email: (value) => value.trim() !== '' && !/^\S+@\S+\.\S+$/.test(value.trim()),
}

export function CheckoutPage() {
  const { t, tn } = useI18n()
  const { go, back } = useGo()
  const money = useMoney()
  const { cart, customer, listsReady, checkout, bootstrap } = useApp()
  const methods = bootstrap?.store.delivery_methods ?? []
  const { fail } = useUi()
  const form = useRef<HTMLFormElement>(null)
  const [values, setValues] = useState({ name: customer?.name ?? '', phone: customer?.phone ?? '', email: customer?.email ?? '' })
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({})
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [delivery, setDelivery] = useState<DeliveryValue>(() => emptyDelivery(methods))
  const count = cart?.count ?? 0

  useEffect(() => {
    if (!delivery.method && methods.length > 0) setDelivery(emptyDelivery(methods))
  }, [delivery.method, methods])

  useEffect(() => {
    setClosingConfirmation(true)
    return () => setClosingConfirmation(false)
  }, [])

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (busy) return
    setTouched({ name: true, phone: true, email: true })
    const wrong = (Object.keys(invalid) as Field[]).find((field) => invalid[field](values[field]))
    if (wrong) {
      hapticResult('error')
      form.current?.querySelector<HTMLInputElement>(`[name="${wrong}"]`)?.focus()
      return
    }
    if (!deliveryComplete(methods, delivery)) {
      hapticResult('error')
      setError(t('checkout.delivery_error'))
      return
    }
    setError(null)
    setBusy(true)
    try {
      const order = await checkout({ name: values.name.trim(), phone: values.phone.trim(), email: values.email.trim() || undefined, ...deliveryPayload(methods, delivery) })
      hapticResult('success')
      go(`/orders/${order.id}`, { replace: true, state: { placed: true } })
    } catch (err) {
      hapticResult('error')
      setError(errorText(err, t))
      setBusy(false)
    }
  }

  const field = (name: Field, input: React.InputHTMLAttributes<HTMLInputElement>) => {
    const wrong = touched[name] && invalid[name](values[name])
    return (
      <label className="field">
        {t(`checkout.${name}`)}
        <input
          {...input}
          name={name}
          value={values[name]}
          aria-invalid={wrong || undefined}
          aria-describedby={wrong ? `${name}-error` : undefined}
          onChange={(event) => setValues({ ...values, [name]: event.target.value })}
          onBlur={() => values[name] && setTouched((current) => ({ ...current, [name]: true }))}
        />
        {wrong ? <small id={`${name}-error`}>{t(`checkout.${name}_error`)}</small> : null}
      </label>
    )
  }

  if (listsReady && count === 0 && !busy) {
    return <div className="screen"><TopBar title={t('checkout.title')} /><Empty icon="bag" title={t('cart.empty')} action={{ label: t('cart.continue'), run: () => go('/shop', { kind: 'tab' }) }} /></div>
  }

  return (
    <form ref={form} className="screen checkout has-dock" noValidate onSubmit={(event) => void submit(event)}>
      <TopBar title={t('checkout.title')} />
      <section className="section">
        <div className="section-head"><h2>{t('checkout.contact')}</h2></div>
        {field('name', { autoComplete: 'name', enterKeyHint: 'next', autoCapitalize: 'words' })}
        {field('phone', { type: 'tel', inputMode: 'tel', autoComplete: 'tel', placeholder: '+380', enterKeyHint: 'next' })}
        {canRequestPhone() && !values.phone ? (
          <button type="button" className="btn wide" onClick={() => requestPhone().then((phone) => phone && setValues((current) => ({ ...current, phone }))).catch(fail)}>
            <Icon name="phone" size={20} />{t('checkout.from_telegram')}
          </button>
        ) : null}
        {field('email', { type: 'email', inputMode: 'email', autoComplete: 'email', enterKeyHint: 'done' })}
        <DeliveryFields
          methods={methods}
          value={delivery.method ? delivery : emptyDelivery(methods)}
          onChange={setDelivery}
          labels={{
            title: t('checkout.delivery'),
            method: t('checkout.delivery'),
            city: t('checkout.city'),
            point: t('checkout.point'),
            pickup: t('checkout.pickup'),
            empty: t('checkout.points_empty'),
            methods: {
              novaposhtaua: t('checkout.novaposhtaua'),
              meestexpress: t('checkout.meestexpress'),
              ukrposhta: t('checkout.ukrposhta'),
              pickup: t('checkout.pickup_method'),
            },
          }}
        />
      </section>

      <section className="section">
        <div className="section-head"><h2>{t('checkout.order')}</h2><button type="button" className="link" onClick={back}>{t('checkout.edit')}</button></div>
        <div className="order-photos">
          {cart?.items.slice(0, 5).map((item) => <span key={item.id} className="thumb"><Photo src={productPhotos(item.product)[0]?.url} alt={item.product.name} />{item.quantity > 1 ? <em>×{item.quantity}</em> : null}</span>)}
          {cart && cart.items.length > 5 ? <span className="thumb more">+{cart.items.length - 5}</span> : null}
        </div>
        <dl className="totals">
          <div><dt>{tn('goods', count)}</dt><dd>{money(cart?.subtotal)}</dd></div>
          <div><dt>{t('cart.delivery')}</dt><dd>{methods.length > 0 && delivery.method ? t(`checkout.${delivery.method === 'pickup' ? 'pickup_method' : delivery.method}`) : t('cart.delivery_value')}</dd></div>
        </dl>
      </section>

      <section className="note"><h2>{t('checkout.next')}</h2><p>{t('checkout.next_text')}</p></section>

      <div className="dock">
        {error ? <p className="dock-error" role="alert">{error}</p> : null}
        <div className="dock-price"><strong className="price">{money(cart?.subtotal)}</strong><span>{t('cart.total')}</span></div>
        <button type="submit" className="btn primary" disabled={!listsReady} aria-busy={busy}>{t('checkout.submit')}</button>
      </div>
    </form>
  )
}
