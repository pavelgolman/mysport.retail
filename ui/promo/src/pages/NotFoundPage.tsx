import { Link } from 'react-router-dom'
import { useSiteContent } from '../content/SiteContentContext'

export function NotFoundPage() {
  const content = useSiteContent()

  return (
    <section className="section page-stub">
      <div className="container">
        <p className="eyebrow">404</p>
        <h1 className="title">{content.stubs.not_found_title}</h1>
        <p className="page-stub__lead">{content.stubs.not_found_lead}</p>
        <Link to="/" className="btn btn--emerald">
          {content.stubs.home}
        </Link>
      </div>
    </section>
  )
}
