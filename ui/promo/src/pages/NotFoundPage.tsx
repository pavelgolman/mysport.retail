import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <section className="section page-stub">
      <div className="container">
        <p className="eyebrow">404</p>
        <h1 className="title">Сторінку не знайдено</h1>
        <p className="page-stub__lead">Такого маршруту поки немає. Поверніться на початок.</p>
        <Link to="/" className="btn btn--emerald">
          На початок
        </Link>
      </div>
    </section>
  )
}
