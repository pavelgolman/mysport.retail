import { useEffect, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Footer } from '../components/Footer'
import { Header } from '../components/Header'
import { telHref, useSiteContent } from '../content/SiteContentContext'

export function SiteLayout() {
  const content = useSiteContent()
  const [fabVisible, setFabVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setFabVisible(window.scrollY > 480)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <>
      <a className="skip-link" href="#main">
        {content.nav.skip}
      </a>
      <Header />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      <a
        href={telHref(content.phone.tel)}
        className={`fab${fabVisible ? ' is-visible' : ''}`}
        aria-label={content.phone.fab_aria}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6.600 10.800a15.100 15.100 0 0 0 6.600 6.600l2.200-2.200a1 1 0 0 1 1-.250 11.400 11.400 0 0 0 3.600.570 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.500a1 1 0 0 1 1 1c0 1.250.200 2.450.570 3.600a1 1 0 0 1-.250 1z" />
        </svg>
      </a>
    </>
  )
}
