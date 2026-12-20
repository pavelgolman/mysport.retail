import { Link } from 'react-router-dom'

type ComingSoonPageProps = {
  title: string
}

export function ComingSoonPage({ title }: ComingSoonPageProps) {
  return (
    <section className="section page-stub">
      <div className="container">
        <p className="eyebrow">Незабаром</p>
        <h1 className="title">{title}</h1>
        <p className="page-stub__lead">
          Цей розділ уже закладений у маршрутах і зʼявиться наступним екраном.
        </p>
        <Link to="/" className="btn btn--emerald">
          На початок
        </Link>
      </div>
    </section>
  )
}
