import { Link } from 'react-router-dom'
import { useSiteContent } from '../content/SiteContentContext'

type ComingSoonPageProps = {
  title: string
}

export function ComingSoonPage({ title }: ComingSoonPageProps) {
  const content = useSiteContent()

  return (
    <section className="section page-stub">
      <div className="container">
        <p className="eyebrow">{content.stubs.soon}</p>
        <h1 className="title">{title}</h1>
        <p className="page-stub__lead">{content.stubs.soon_lead}</p>
        <Link to="/" className="btn btn--emerald">
          {content.stubs.home}
        </Link>
      </div>
    </section>
  )
}
