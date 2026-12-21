import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

export function useReveal(contentKey = '') {
  const location = useLocation()

  useEffect(() => {
    const revealEls = document.querySelectorAll<HTMLElement>('.reveal')

    if (!('IntersectionObserver' in window)) {
      revealEls.forEach((el) => el.classList.add('is-visible'))
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    )

    revealEls.forEach((el) => {
      const parent = el.parentElement
      if (parent && /features__grid|cards|steps/.test(parent.className)) {
        const index = Array.prototype.indexOf.call(parent.children, el)
        el.style.setProperty('--delay', `${(index % 4) * 0.08}s`)
      }
      observer.observe(el)
    })

    return () => observer.disconnect()
  }, [location.pathname, contentKey])
}
