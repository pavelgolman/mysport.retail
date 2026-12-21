import { useState, type ReactNode } from 'react'
import { Lines, telHref, useSiteContent } from '../content/SiteContentContext'
import { useReveal } from '../hooks/useReveal'

const featureIcons: ReactNode[] = [
  <path key="heart" d="M24 40s-13-7.6-13-17a7.5 7.5 0 0 1 13-5 7.5 7.5 0 0 1 13 5c0 9.400-13 17-13 17z" />,
  <>
    <path d="M6 14h22v20H6zM28 21h8l6 6v7H28z" />
    <circle cx="14" cy="36" r="3.5" />
    <circle cx="35" cy="36" r="3.5" />
  </>,
  <>
    <path d="M38 8 14 32" />
    <path d="M40 6a3 3 0 0 1 2 5l-2-1-1-2z" />
    <path d="M14 32c-6 2-8 8-4 10s8-2 6-8" />
    <path d="M22 24c4-6 10-4 12 0" />
  </>,
  <>
    <rect x="5" y="17" width="38" height="14" rx="1.5" />
    <path d="M12 17v6M19 17v4M26 17v6M33 17v4M40 17v6" />
  </>,
]

function shopStatus(openText: string, offText: string) {
  let day: string
  try {
    day = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'Europe/Kyiv' }).format(new Date())
  } catch {
    day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()]
  }

  if (day === 'Sun') {
    return { text: offText, off: true }
  }

  return { text: openText, off: false }
}

export function HomePage() {
  const content = useSiteContent()
  const [tab, setTab] = useState<'fabrics' | 'trims'>('fabrics')
  const status = shopStatus(content.contacts.status_open, content.contacts.status_off)
  useReveal(content.brand.name)

  const cards = tab === 'fabrics' ? content.catalog.fabrics : content.catalog.trims
  const ticker = [...content.ticker, ...content.ticker]

  return (
    <>
      <section className="hero" id="top">
        <div className="container hero__inner">
          <div className="hero__content">
            <p className="eyebrow eyebrow--light">{content.hero.eyebrow}</p>
            <h1 className="hero__title">
              {content.hero.title_before}
              <em>{content.hero.title_em}</em>
              {content.hero.title_after}
            </h1>
            <p className="hero__lead">{content.hero.lead}</p>
            <div className="hero__actions">
              <a href="#catalog" className="btn btn--gold">
                {content.hero.cta_catalog}
              </a>
              <a href={telHref(content.phone.tel)} className="btn btn--ghost-light">
                {content.hero.cta_call}
              </a>
            </div>
            <ul className="hero__facts">
              {content.hero.facts.map((fact) => (
                <li key={`${fact.strong}-${fact.span}`}>
                  <strong>{fact.strong}</strong>
                  <span>{fact.span}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="hero__visual" aria-hidden="true">
            <div className="arch">
              <div className="arch__drape"></div>
              <div className="arch__shine"></div>
            </div>
            <div className="arch-frame"></div>
            <div className="hero__badge">
              <span className="hero__badge-num">{content.hero.badge_num}</span>
              <span className="hero__badge-text">{content.hero.badge_text}</span>
            </div>
            <div className="swatch-stack">
              <span className="swatch t-silk"></span>
              <span className="swatch t-linen"></span>
              <span className="swatch t-velvet"></span>
            </div>
          </div>
        </div>
      </section>

      <div className="ticker" aria-hidden="true">
        <div className="ticker__track">
          {ticker.map((item, index) => (
            <span key={`${item}-${index}`}>
              <span>{item}</span>
              <i>✦</i>
            </span>
          ))}
        </div>
      </div>

      <section className="section about" id="about">
        <div className="container about__inner">
          <div className="about__visual reveal" aria-hidden="true">
            <div className="about__card t-velvet"></div>
            <div className="about__card about__card--small t-jacquard"></div>
            <div className="about__stamp">
              <svg viewBox="0 0 120 120" width="120" height="120">
                <defs>
                  <path id="circ" d="M60,60 m-44,0 a44,44 0 1,1 88,0 a44,44 0 1,1 -88,0" />
                </defs>
                <text fontSize="10.5" letterSpacing="3.2">
                  <textPath href="#circ">{content.about.stamp}</textPath>
                </text>
                <path d="M60 44 L60 76 M52 52 Q60 40 68 52" fill="none" strokeWidth="1.5" strokeLinecap="round" />
                <circle cx="60" cy="50" r="2.4" />
              </svg>
            </div>
          </div>

          <div className="about__content reveal">
            <p className="eyebrow">{content.about.eyebrow}</p>
            <h2 className="title">{content.about.title}</h2>
            {content.about.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <ul className="checks">
              {content.about.checks.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section features" aria-labelledby="features-title">
        <div className="container">
          <div className="section-head reveal">
            <p className="eyebrow eyebrow--light">{content.features.eyebrow}</p>
            <h2 className="title title--light" id="features-title">
              {content.features.title}
            </h2>
          </div>
          <div className="features__grid">
            {content.features.items.map((item, index) => (
              <article className="feature reveal" key={`${item.title}-${index}`}>
                <svg className="feature__icon" viewBox="0 0 48 48" aria-hidden="true">
                  {featureIcons[index % featureIcons.length]}
                </svg>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section catalog" id="catalog">
        <div className="container">
          <div className="section-head reveal">
            <p className="eyebrow">{content.catalog.eyebrow}</p>
            <h2 className="title">{content.catalog.title}</h2>
            <p className="section-head__lead">{content.catalog.lead}</p>
          </div>

          <div className="tabs reveal" role="tablist" aria-label={content.catalog.tabs_aria}>
            <button
              className={`tab${tab === 'fabrics' ? ' is-active' : ''}`}
              role="tab"
              aria-selected={tab === 'fabrics'}
              aria-controls="panel-fabrics"
              id="tab-fabrics"
              onClick={() => setTab('fabrics')}
            >
              {content.catalog.tab_fabrics}
            </button>
            <button
              className={`tab${tab === 'trims' ? ' is-active' : ''}`}
              role="tab"
              aria-selected={tab === 'trims'}
              aria-controls="panel-trims"
              id="tab-trims"
              tabIndex={tab === 'trims' ? 0 : -1}
              onClick={() => setTab('trims')}
            >
              {content.catalog.tab_trims}
            </button>
          </div>

          <div
            className="cards is-switching"
            id={tab === 'fabrics' ? 'panel-fabrics' : 'panel-trims'}
            role="tabpanel"
            aria-labelledby={tab === 'fabrics' ? 'tab-fabrics' : 'tab-trims'}
          >
            {cards.map((card) => (
              <article className="card reveal is-visible" key={card.title}>
                <div className={`card__swatch ${card.swatch}`}></div>
                <div className="card__body">
                  <h3>{card.title}</h3>
                  <p>{card.text}</p>
                </div>
              </article>
            ))}
          </div>

          <p className="catalog__note reveal">
            {content.catalog.note_before}
            <a href={telHref(content.phone.tel)}>{content.catalog.note_link}</a>
            {content.catalog.note_after}
          </p>
        </div>
      </section>

      <section className="section order" id="order">
        <div className="container">
          <div className="section-head reveal">
            <p className="eyebrow">{content.order.eyebrow}</p>
            <h2 className="title">{content.order.title}</h2>
          </div>
          <ol className="steps">
            {content.order.steps.map((step) => (
              <li className="step reveal" key={step.num}>
                <span className="step__num">{step.num}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section delivery" id="delivery">
        <div className="container delivery__inner">
          <div className="delivery__content reveal">
            <p className="eyebrow eyebrow--light">{content.delivery.eyebrow}</p>
            <h2 className="title title--light">{content.delivery.title}</h2>
            <p className="delivery__lead">{content.delivery.lead}</p>
            <a href={telHref(content.phone.tel)} className="btn btn--gold">
              {content.delivery.cta}
            </a>
          </div>
          <dl className="delivery__list reveal">
            {content.delivery.items.map((item) => (
              <div key={item.dt}>
                <dt>{item.dt}</dt>
                <dd>{item.dd}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="section faq" id="faq">
        <div className="container faq__inner">
          <div className="section-head section-head--left reveal">
            <p className="eyebrow">{content.faq.eyebrow}</p>
            <h2 className="title">{content.faq.title}</h2>
          </div>
          <div className="faq__list reveal">
            {content.faq.items.map((item, index) => (
              <details key={item.q} open={index === 0}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section contacts" id="contacts">
        <div className="container contacts__inner">
          <div className="contacts__info reveal">
            <p className="eyebrow">{content.contacts.eyebrow}</p>
            <h2 className="title">{content.contacts.title}</h2>
            <p className={`status${status.off ? ' status--off' : ''}`}>{status.text}</p>

            <ul className="contacts__list">
              <li>
                <span className="contacts__label">{content.contacts.phone_label}</span>
                <a className="contacts__value contacts__value--big" href={telHref(content.phone.tel)}>
                  {content.phone.display}
                </a>
              </li>
              <li>
                <span className="contacts__label">{content.contacts.address_label}</span>
                <span className="contacts__value">
                  <Lines text={content.contacts.address} />
                </span>
              </li>
              <li>
                <span className="contacts__label">{content.contacts.hours_label}</span>
                <span className="contacts__value">
                  <Lines text={content.contacts.hours} />
                </span>
              </li>
            </ul>

            <div className="contacts__actions">
              <a href={telHref(content.phone.tel)} className="btn btn--emerald">
                {content.contacts.call}
              </a>
              <a href={content.contacts.maps_url} target="_blank" rel="noopener" className="btn btn--ghost">
                {content.contacts.route}
              </a>
            </div>
          </div>

          <div className="contacts__map reveal">
            <iframe
              title={content.contacts.maps_title}
              src={content.contacts.maps_embed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            ></iframe>
          </div>
        </div>
      </section>
    </>
  )
}
