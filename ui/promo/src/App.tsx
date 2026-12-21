import { SiteContentProvider } from './content/SiteContentContext'
import { AppRouter } from './router'

export default function App() {
  return (
    <SiteContentProvider>
      <AppRouter />
    </SiteContentProvider>
  )
}
