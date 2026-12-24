import { AppProvider } from './AppContext'
import { AppRouter } from './router'

export default function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  )
}
