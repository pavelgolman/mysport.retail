import { Route, Routes } from 'react-router-dom'
import { useSiteContent } from './content/SiteContentContext'
import { SiteLayout } from './layouts/SiteLayout'
import { ComingSoonPage } from './pages/ComingSoonPage'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'

export function AppRouter() {
  const content = useSiteContent()
  const plannedRoutes = [
    { path: '/catalog', title: content.stubs.catalog },
    { path: '/delivery', title: content.stubs.delivery },
    { path: '/contacts', title: content.stubs.contacts },
  ]

  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<HomePage />} />
        {plannedRoutes.map((route) => (
          <Route
            key={route.path}
            path={route.path}
            element={<ComingSoonPage title={route.title} />}
          />
        ))}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
