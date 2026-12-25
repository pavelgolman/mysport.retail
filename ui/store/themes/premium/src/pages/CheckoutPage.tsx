import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { DeliveryFields, deliveryComplete, deliveryPayload, deliverySummary, emptyDelivery, useShop, type DeliveryValue } from '@mysport/store-core'
import { EmptyState } from '../components/EmptyState'
import { Icon } from '../components/Icons'
import { Price } from '../components/Price'
import { useI18n } from '../i18n/I18nContext'
import { formatMoney, productImage } from '../lib/money'
import { stockLabel } from '../lib/variants'

type Field = 'name' | 'email' | 'phone'

export function CheckoutPage() {
  const { t } = useI18n()
  const { cart, bootstrap, customer, listsReady, checkout } = useShop()
  const methods = bootstrap?.store.delivery_methods ?? []
  const [values, setValues] = useState({ name: customer?.name ?? '', email: customer?.email ?? '', phone: customer?.phone ?? '' })
  const [delivery, setDelivery] = useState<DeliveryValue>(() => emptyDelivery(methods))
  const [touched, setTouched] = useState<Record<Field, boolean>>({ name: false, email: false, phone: false })
  const [step, setStep] = useState<1 | 2>(1)
  const [submitting, setSubmitting] = useState(false)
  const [serverError, setServerError] = useState<string | null>(null)
  const [order, setOrder] = useState<{ id: number; total: string; email: string } | null>(null)
  const [summaryOpen, setSummaryOpen] = useState(false)
  const signedIn = Boolean(customer && !customer.is_guest)
  const emailOptional = Boolean(customer?.telegram_id)

  useEffect(() => {
    if (!delivery.method && methods.length > 0) setDelivery(emptyDelivery(methods))
  }, [delivery.method, methods])

  const errors: Partial<Record<Field, string>> = {}
  if (values.name.trim().length < 2) errors.name = t('checkout.err_name')
  if (!(emailOptional && !values.email) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = t('checkout.err_email')
  const digits = values.phone.replace(/\D/g, '')
  if (values.phone && (digits.length < 10 || digits.length > 13)) errors.phone = t('checkout.err_phone')
  const valid = Object.keys(errors).length === 0

  const field = (name: Field, label: string, props: { type?: string; autoComplete: string; inputMode?: 'email' | 'tel' | 'text'; hint?: string; required?: boolean }) => {
    const error = touched[name] ? errors[name] : undefined
    return (
      <label className={`field${error ? ' has-error' : ''}${!error && touched[name] && values[name] ? ' is-valid' : ''}`}>
        <span className="field-label">{label}{props.required ? <i aria-hidden="true"> *</i> : null}</span>
        <span className="field-control">
          <input
            name={name}
            type={props.type ?? 'text'}
            autoComplete={props.autoComplete}
            inputMode={props.inputMode}
            required={props.required}
            value={values[name]}
            aria-invalid={Boolean(error)}
            aria-describedby={`${name}-msg`}
            onChange={(e) => setValues((v) => ({ ...v, [name]: e.target.value }))}
            onBlur={() => setTouched((v) => ({ ...v, [name]: true }))}
          />
          <Icon name="check" size={18} className="field-ok" />
        </span>
        <span id={`${name}-msg`} className={error ? 'field-error' : 'field-hint'}>{error ?? props.hint ?? ''}</span>
      </label>
    )
  }

  const toReview = (event: FormEvent) => {
    event.preventDefault()
    setTouched({ name: true, email: true, phone: true })
    if (!deliveryComplete(methods, delivery)) {
      setServerError(t('checkout.delivery_error'))
      return
    }
    if (valid) {
      setServerError(null)
      setStep(2)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const submit = async () => {
    setSubmitting(true)
    setServerError(null)
    try {
      const result = await checkout({ name: values.name.trim(), email: values.email.trim(), phone: values.phone.trim() || undefined, ...deliveryPayload(methods, delivery) })
      setOrder({ ...result, email: values.email.trim() })
    } catch (error) {
      setServerError(error instanceof Error ? error.message : t('toast.error'))
    } finally {
      setSubmitting(false)
    }
  }

  if (order) {
    return (
      <div className="container page-pad">
        <div className="success">
          <span className="success-mark"><Icon name="check" size={32} /></span>
          <h1 className="h-page">{t('checkout.success_title', { id: order.id })}</h1>
          {order.email ? <p className="lead">{t('checkout.success_text', { email: order.email })}</p> : null}
          <p className="muted">{t('checkout.success_total')}: <strong>{formatMoney(order.total, bootstrap?.currency_label)}</strong></p>
          <Link to="/shop" className="btn btn-lg">{t('cart.continue')}</Link>
        </div>
      </div>
    )
  }

  if (!listsReady) return <div className="container page-pad"><div className="skeleton" style={{ height: 360 }} /></div>

  if (!cart || cart.count === 0) {
    return (
      <div className="container page-pad">
        <EmptyState icon="bag" title={t('checkout.empty')}><Link to="/shop" className="btn">{t('cart.to_catalog')}</Link></EmptyState>
      </div>
    )
  }

  const summary = (
    <>
      <ul className="co-items">
        {cart.items.map((item) => (
          <li key={item.id}>
            <span className="co-thumb"><img src={productImage(item.product)} alt="" /><b>{item.quantity}</b></span>
            <span className="co-name">{item.product.name}{item.stock && (item.stock.color || item.stock.size) ? <small className="muted">{stockLabel(item.stock)}</small> : null}</span>
            <Price value={item.total} />
          </li>
        ))}
      </ul>
      <dl className="summary-list">
        <div><dt>{t('cart.subtotal', { count: cart.count })}</dt><dd><Price value={cart.subtotal} /></dd></div>
        <div><dt>{t('cart.shipping')}</dt><dd className="muted">{t('cart.shipping_value')}</dd></div>
        <div className="summary-total"><dt>{t('cart.total')}</dt><dd><Price value={cart.subtotal} /></dd></div>
      </dl>
    </>
  )

  return (
    <div className="container page-pad checkout">
      <h1 className="h-page">{t('checkout.title')}</h1>
      <ol className="steps" aria-label={t('checkout.title')}>
        <li className={step === 1 ? 'is-current' : 'is-done'} aria-current={step === 1 ? 'step' : undefined}>
          <span>{step > 1 ? <Icon name="check" size={14} /> : 1}</span>{t('checkout.step_contacts')}
        </li>
        <li className={step === 2 ? 'is-current' : ''} aria-current={step === 2 ? 'step' : undefined}><span>2</span>{t('checkout.step_review')}</li>
      </ol>

      <button type="button" className="co-summary-toggle only-mobile-tablet" aria-expanded={summaryOpen} onClick={() => setSummaryOpen((v) => !v)}>
        <span>{summaryOpen ? t('checkout.hide_summary') : t('checkout.show_summary', { total: formatMoney(cart.subtotal, bootstrap?.currency_label) })}</span>
        <Icon name="chevronDown" size={18} />
      </button>
      {summaryOpen ? <div className="summary-card only-mobile-tablet">{summary}</div> : null}

      <div className="two-col">
        <div>
          {step === 1 ? (
            <form className="card-panel form" noValidate onSubmit={toReview}>
              {!signedIn ? <p className="muted">{t('checkout.guest_note')} <Link to="/login">{t('checkout.login_link')}</Link></p> : null}
              {field('name', t('checkout.name'), { autoComplete: 'name', required: true })}
              <div className="form-row">
                {field('email', t('checkout.email'), { type: 'email', autoComplete: 'email', inputMode: 'email', hint: t('checkout.email_hint'), required: !emailOptional })}
                {field('phone', t('checkout.phone'), { type: 'tel', autoComplete: 'tel', inputMode: 'tel', hint: t('checkout.phone_hint') })}
              </div>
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
              {serverError && step === 1 ? <p className="alert" role="alert">{serverError}</p> : null}
              <button type="submit" className="btn btn-lg btn-block">{t('checkout.continue')}<Icon name="arrowRight" size={18} /></button>
            </form>
          ) : (
            <div className="card-panel">
              <div className="review-block">
                <div>
                  <h2 className="h-sub">{t('checkout.contacts')}</h2>
                  <p>{values.name}<br />{values.email}{values.phone ? <><br />{values.phone}</> : null}</p>
                </div>
                <button type="button" className="link-btn" onClick={() => setStep(1)}>{t('checkout.edit')}</button>
              </div>
              {methods.length > 0 ? (
                <div className="review-block">
                  <div>
                    <h2 className="h-sub">{t('checkout.delivery')}</h2>
                    <p>{delivery.method === 'pickup' ? t('checkout.pickup_method') : t(`checkout.${delivery.method}`)}{deliverySummary(delivery.method, delivery.city, delivery.point, methods.find((method) => method.id === 'pickup')?.address) ? <><br />{deliverySummary(delivery.method, delivery.city, delivery.point, methods.find((method) => method.id === 'pickup')?.address)}</> : null}</p>
                  </div>
                </div>
              ) : (
                <p className="notice"><Icon name="truck" size={18} />{t('checkout.delivery_note')}</p>
              )}
              {serverError ? <p className="alert" role="alert">{serverError}</p> : null}
              <button type="button" className={`btn btn-lg btn-block${submitting ? ' is-loading' : ''}`} disabled={submitting} onClick={() => void submit()}>
                {submitting ? t('checkout.submitting') : t('checkout.submit')}
              </button>
              <Link to="/cart" className="link-btn">← {t('cart.view_cart')}</Link>
            </div>
          )}
        </div>
        <aside className="summary-card only-desktop co-aside">
          <h2 className="h-sub">{t('checkout.summary')}</h2>
          {summary}
        </aside>
      </div>
    </div>
  )
}
