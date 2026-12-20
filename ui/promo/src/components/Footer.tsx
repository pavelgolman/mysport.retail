const YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <span className="logo__mark" aria-hidden="true">
            Б
          </span>
          <div>
            <p className="footer__name">Будинок Тканини</p>
            <p className="footer__tag">Сімейний магазин тканин та фурнітури</p>
          </div>
        </div>
        <nav className="footer__nav" aria-label="Навігація у підвалі">
          <a href="/#about">Про нас</a>
          <a href="/#catalog">Асортимент</a>
          <a href="/#order">Як замовити</a>
          <a href="/#delivery">Доставка</a>
          <a href="/#contacts">Контакти</a>
        </nav>
        <div className="footer__contact">
          <a href="tel:+380505989670">050 598 96 70</a>
          <span>пр. Дмитра Яворницького, 100, Дніпро</span>
        </div>
      </div>
      <div className="container footer__bottom">
        <span>© {YEAR} Будинок Тканини. Усі права захищено.</span>
        <a href="/#top">Нагору ↑</a>
      </div>
    </footer>
  )
}
