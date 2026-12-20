import { useEffect, useState } from 'react'
import { useReveal } from '../hooks/useReveal'

const fabrics = [
  { swatch: 't-wool', title: 'Костюмні та пальтові', text: 'Вовна, твід, кашемір — благородні полотна, що тримають силует.' },
  { swatch: 't-silk', title: 'Шовк та атлас', text: 'Плинні тканини з м’яким блиском для суконь, блуз і білизни.' },
  { swatch: 't-linen', title: 'Льон та бавовна', text: 'Натуральні, дихаючі тканини для одягу та домашнього текстилю.' },
  { swatch: 't-velvet', title: 'Оксамит та велюр', text: 'Глибокий колір і розкішна фактура для вечірніх образів та декору.' },
  { swatch: 't-lace', title: 'Мереживо та гіпюр', text: 'Витончені візерунки для весільних і святкових суконь.' },
  { swatch: 't-jacquard', title: 'Жакард та підкладка', text: 'Виразні фактурні полотна і підкладкові тканини до них.' },
]

const trims = [
  { swatch: 't-buttons', title: 'Ґудзики', text: 'Від класичних до декоративних — підберемо під тканину й модель.' },
  { swatch: 't-zip', title: 'Блискавки', text: 'Потайні, металеві, спіральні — потрібної довжини та відтінку.' },
  { swatch: 't-thread', title: 'Нитки', text: 'Міцні швейні нитки точно в тон обраній тканині.' },
  { swatch: 't-ribbon', title: 'Тасьма та стрічки', text: 'Оздоблювальна тасьма, атласні й репсові стрічки, косі бейки.' },
  { swatch: 't-interfacing', title: 'Клейові матеріали', text: 'Дублерин і флізелін, щоб виріб тримав форму.' },
  { swatch: 't-notions', title: 'Швейні дрібниці', text: 'Гачки, кнопки, резинки та інше приладдя для роботи.' },
]

function shopStatus() {
  let day: string
  try {
    day = new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'Europe/Kyiv' }).format(new Date())
  } catch {
    day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()]
  }

  if (day === 'Sun') {
    return { text: 'Сьогодні онлайн-вихідний — відповімо в понеділок', off: true }
  }

  return { text: 'Сьогодні приймаємо онлайн-замовлення', off: false }
}

export function HomePage() {
  const [tab, setTab] = useState<'fabrics' | 'trims'>('fabrics')
  const [status] = useState(shopStatus)
  useReveal()

  useEffect(() => {
    document.title = 'Будинок Тканини — тканини та фурнітура у Дніпрі'
  }, [])

  const cards = tab === 'fabrics' ? fabrics : trims

  return (
    <>
      <section className="hero" id="top">
        <div className="container hero__inner">
          <div className="hero__content">
            <p className="eyebrow eyebrow--light">Сімейний магазин тканин · Дніпро</p>
            <h1 className="hero__title">
              Тканини, з яких <em>починається</em> ваша історія
            </h1>
            <p className="hero__lead">
              Вишукані полотна та добірна фурнітура для суконь, костюмів і&nbsp;затишного дому.
              Допоможемо підібрати все в&nbsp;один тон — і&nbsp;відріжемо рівно стільки, скільки потрібно.
            </p>
            <div className="hero__actions">
              <a href="#catalog" className="btn btn--gold">
                Переглянути асортимент
              </a>
              <a href="tel:+380505989670" className="btn btn--ghost-light">
                Зателефонувати
              </a>
            </div>
            <ul className="hero__facts">
              <li>
                <strong>від 50 см</strong>
                <span>мінімальне замовлення</span>
              </li>
              <li>
                <strong>Нова Пошта</strong>
                <span>по всій Україні</span>
              </li>
              <li>
                <strong>Підбір</strong>
                <span>тканин та фурнітури</span>
              </li>
            </ul>
          </div>

          <div className="hero__visual" aria-hidden="true">
            <div className="arch">
              <div className="arch__drape"></div>
              <div className="arch__shine"></div>
            </div>
            <div className="arch-frame"></div>
            <div className="hero__badge">
              <span className="hero__badge-num">50</span>
              <span className="hero__badge-text">см — мінімальний відріз</span>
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
          <span>Шовк</span><i>✦</i><span>Льон</span><i>✦</i><span>Вовна</span><i>✦</i><span>Оксамит</span><i>✦</i><span>Мереживо</span><i>✦</i><span>Атлас</span><i>✦</i><span>Бавовна</span><i>✦</i><span>Ґудзики</span><i>✦</i><span>Блискавки</span><i>✦</i><span>Нитки</span><i>✦</i>
          <span>Шовк</span><i>✦</i><span>Льон</span><i>✦</i><span>Вовна</span><i>✦</i><span>Оксамит</span><i>✦</i><span>Мереживо</span><i>✦</i><span>Атлас</span><i>✦</i><span>Бавовна</span><i>✦</i><span>Ґудзики</span><i>✦</i><span>Блискавки</span><i>✦</i><span>Нитки</span><i>✦</i>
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
                  <textPath href="#circ">СІМЕЙНИЙ БІЗНЕС · БУДИНОК ТКАНИНИ · </textPath>
                </text>
                <path d="M60 44 L60 76 M52 52 Q60 40 68 52" fill="none" strokeWidth="1.5" strokeLinecap="round" />
                <circle cx="60" cy="50" r="2.4" />
              </svg>
            </div>
          </div>

          <div className="about__content reveal">
            <p className="eyebrow">Про нас</p>
            <h2 className="title">Сімейна справа, у&nbsp;якій тканину обирають серцем</h2>
            <p>
              «Будинок Тканини» — це сімейний бізнес. Ми самі відбираємо кожен рулон: дивимось, як полотно
              лягає, як тримає форму, як грає на світлі. Тому на наших полицях — лише ті тканини,
              з&nbsp;якими хочеться працювати.
            </p>
            <p>
              Ви розповідаєте про задум — ми радимо тканину, підкладку, нитки й&nbsp;фурнітуру до неї.
              Без поспіху, уважно, так, як радили б близькій людині.
            </p>
            <ul className="checks">
              <li>Особистий підбір тканини під ваш виріб</li>
              <li>Фурнітура в&nbsp;тон — одразу, в&nbsp;одному замовленні</li>
              <li>Чесна порада щодо складу, догляду та витрат</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section features" aria-labelledby="features-title">
        <div className="container">
          <div className="section-head reveal">
            <p className="eyebrow eyebrow--light">Чому обирають нас</p>
            <h2 className="title title--light" id="features-title">
              Увага до деталей — у кожному відрізі
            </h2>
          </div>
          <div className="features__grid">
            <article className="feature reveal">
              <svg className="feature__icon" viewBox="0 0 48 48" aria-hidden="true">
                <path d="M24 40s-13-7.6-13-17a7.5 7.5 0 0 1 13-5 7.5 7.5 0 0 1 13 5c0 9.400-13 17-13 17z" />
              </svg>
              <h3>Сімейний бізнес</h3>
              <p>За кожним замовленням — справжні люди, які відповідають за якість власним іменем.</p>
            </article>
            <article className="feature reveal">
              <svg className="feature__icon" viewBox="0 0 48 48" aria-hidden="true">
                <path d="M6 14h22v20H6zM28 21h8l6 6v7H28z" />
                <circle cx="14" cy="36" r="3.5" />
                <circle cx="35" cy="36" r="3.5" />
              </svg>
              <h3>Відправлення Новою Поштою</h3>
              <p>Дбайливо пакуємо та надсилаємо замовлення у будь-яке місто України.</p>
            </article>
            <article className="feature reveal">
              <svg className="feature__icon" viewBox="0 0 48 48" aria-hidden="true">
                <path d="M38 8 14 32" />
                <path d="M40 6a3 3 0 0 1 2 5l-2-1-1-2z" />
                <path d="M14 32c-6 2-8 8-4 10s8-2 6-8" />
                <path d="M22 24c4-6 10-4 12 0" />
              </svg>
              <h3>Підбір тканин та фурнітури</h3>
              <p>Порадимо полотно під модель, а до нього — ґудзики, блискавки й нитки в тон.</p>
            </article>
            <article className="feature reveal">
              <svg className="feature__icon" viewBox="0 0 48 48" aria-hidden="true">
                <rect x="5" y="17" width="38" height="14" rx="1.5" />
                <path d="M12 17v6M19 17v4M26 17v6M33 17v4M40 17v6" />
              </svg>
              <h3>Замовлення від 50 см</h3>
              <p>Відріжемо саме стільки, скільки потрібно — навіть для невеликого виробу.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="section catalog" id="catalog">
        <div className="container">
          <div className="section-head reveal">
            <p className="eyebrow">Асортимент</p>
            <h2 className="title">Усе для шиття — під одним дахом</h2>
            <p className="section-head__lead">
              Обирайте напрям, а ми надішлемо фото й відео тканин у наявності та допоможемо з вибором.
            </p>
          </div>

          <div className="tabs reveal" role="tablist" aria-label="Категорії асортименту">
            <button
              className={`tab${tab === 'fabrics' ? ' is-active' : ''}`}
              role="tab"
              aria-selected={tab === 'fabrics'}
              aria-controls="panel-fabrics"
              id="tab-fabrics"
              onClick={() => setTab('fabrics')}
            >
              Тканини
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
              Фурнітура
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
            Не знайшли потрібного? <a href="tel:+380505989670">Зателефонуйте</a> — розповімо, що є в наявності саме зараз.
          </p>
        </div>
      </section>

      <section className="section order" id="order">
        <div className="container">
          <div className="section-head reveal">
            <p className="eyebrow">Як замовити</p>
            <h2 className="title">Чотири прості кроки до вашої тканини</h2>
          </div>
          <ol className="steps">
            <li className="step reveal">
              <span className="step__num">01</span>
              <h3>Зв’яжіться з нами</h3>
              <p>Зателефонуйте та розкажіть, що плануєте шити і яку тканину шукаєте.</p>
            </li>
            <li className="step reveal">
              <span className="step__num">02</span>
              <h3>Підберемо разом</h3>
              <p>Порадимо тканину й фурнітуру до неї, підкажемо, скільки потрібно на виріб.</p>
            </li>
            <li className="step reveal">
              <span className="step__num">03</span>
              <h3>Відріжемо потрібне</h3>
              <p>Будь-який метраж від 50 см — акуратно відміряємо і дбайливо запакуємо.</p>
            </li>
            <li className="step reveal">
              <span className="step__num">04</span>
              <h3>Надішлемо Новою Поштою</h3>
              <p>Відправимо замовлення у ваше відділення чи поштомат по всій Україні.</p>
            </li>
          </ol>
        </div>
      </section>

      <section className="section delivery" id="delivery">
        <div className="container delivery__inner">
          <div className="delivery__content reveal">
            <p className="eyebrow eyebrow--light">Доставка та замовлення</p>
            <h2 className="title title--light">Ваша тканина приїде туди, де ви на неї чекаєте</h2>
            <p className="delivery__lead">
              Працюємо з&nbsp;замовленнями з&nbsp;усієї України. А якщо ви у&nbsp;Дніпрі — завітайте до нас,
              щоб торкнутися тканин наживо.
            </p>
            <a href="tel:+380505989670" className="btn btn--gold">
              Оформити замовлення
            </a>
          </div>
          <dl className="delivery__list reveal">
            <div>
              <dt>Доставка</dt>
              <dd>Новою Поштою по всій Україні</dd>
            </div>
            <div>
              <dt>Мінімальне замовлення</dt>
              <dd>від 50 см тканини</dd>
            </div>
            <div>
              <dt>Онлайн-замовлення</dt>
              <dd>Понеділок — субота. Неділя — онлайн-вихідний</dd>
            </div>
            <div>
              <dt>Самовивіз</dt>
              <dd>Дніпро, проспект Дмитра Яворницького, 100</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="section faq" id="faq">
        <div className="container faq__inner">
          <div className="section-head section-head--left reveal">
            <p className="eyebrow">Питання та відповіді</p>
            <h2 className="title">Коротко про важливе</h2>
          </div>
          <div className="faq__list reveal">
            <details open>
              <summary>Яке мінімальне замовлення?</summary>
              <p>Мінімальний відріз — 50 см. Цього достатньо, щоб спробувати тканину в роботі або пошити невеликий виріб.</p>
            </details>
            <details>
              <summary>Чи допоможете підібрати фурнітуру до тканини?</summary>
              <p>Так, це наша улюблена частина роботи. Підберемо ґудзики, блискавку, нитки й оздоблення в тон — і надішлемо все разом.</p>
            </details>
            <details>
              <summary>Як ви доставляєте замовлення?</summary>
              <p>Відправляємо Новою Поштою по всій Україні. У Дніпрі замовлення можна забрати в магазині на проспекті Дмитра Яворницького, 100.</p>
            </details>
            <details>
              <summary>Коли ви на зв’язку?</summary>
              <p>Неділя — наш онлайн-вихідний: цього дня ми не обробляємо онлайн-замовлення. На всі звернення відповімо в понеділок.</p>
            </details>
          </div>
        </div>
      </section>

      <section className="section contacts" id="contacts">
        <div className="container contacts__inner">
          <div className="contacts__info reveal">
            <p className="eyebrow">Контакти</p>
            <h2 className="title">Завітайте або зателефонуйте</h2>
            <p className={`status${status.off ? ' status--off' : ''}`}>{status.text}</p>

            <ul className="contacts__list">
              <li>
                <span className="contacts__label">Телефон</span>
                <a className="contacts__value contacts__value--big" href="tel:+380505989670">
                  050 598 96 70
                </a>
              </li>
              <li>
                <span className="contacts__label">Адреса</span>
                <span className="contacts__value">
                  проспект Дмитра Яворницького, 100
                  <br />
                  Дніпро, 49000
                </span>
              </li>
              <li>
                <span className="contacts__label">Онлайн-замовлення</span>
                <span className="contacts__value">
                  Понеділок — субота
                  <br />
                  Неділя — онлайн-вихідний
                </span>
              </li>
            </ul>

            <div className="contacts__actions">
              <a href="tel:+380505989670" className="btn btn--emerald">
                Зателефонувати
              </a>
              <a
                href="https://www.google.com/maps/search/?api=1&query=%D0%BF%D1%80%D0%BE%D1%81%D0%BF%D0%B5%D0%BA%D1%82+%D0%94%D0%BC%D0%B8%D1%82%D1%80%D0%B0+%D0%AF%D0%B2%D0%BE%D1%80%D0%BD%D0%B8%D1%86%D1%8C%D0%BA%D0%BE%D0%B3%D0%BE+100+%D0%94%D0%BD%D1%96%D0%BF%D1%80%D0%BE"
                target="_blank"
                rel="noopener"
                className="btn btn--ghost"
              >
                Прокласти маршрут
              </a>
            </div>
          </div>

          <div className="contacts__map reveal">
            <iframe
              title="Будинок Тканини на мапі — проспект Дмитра Яворницького, 100, Дніпро"
              src="https://www.google.com/maps?q=%D0%BF%D1%80%D0%BE%D1%81%D0%BF%D0%B5%D0%BA%D1%82+%D0%94%D0%BC%D0%B8%D1%82%D1%80%D0%B0+%D0%AF%D0%B2%D0%BE%D1%80%D0%BD%D0%B8%D1%86%D1%8C%D0%BA%D0%BE%D0%B3%D0%BE+100+%D0%94%D0%BD%D1%96%D0%BF%D1%80%D0%BE&hl=uk&z=16&output=embed"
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
