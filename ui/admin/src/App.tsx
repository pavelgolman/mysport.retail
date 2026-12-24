import { Box, CircularProgress } from '@mui/material'
import { lazy, Suspense, type ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import RequireAuth from './auth/RequireAuth.tsx'
import AppShell from './layout/AppShell.tsx'

const LoginPage = lazy(() => import('./pages/LoginPage.tsx'))
const MerchantsPage = lazy(() => import('./pages/merchants/MerchantsPage.tsx'))
const MerchantEditPage = lazy(() => import('./pages/merchants/MerchantEditPage.tsx'))
const StoresPage = lazy(() => import('./pages/stores/StoresPage.tsx'))
const StoreEditPage = lazy(() => import('./pages/stores/StoreEditPage.tsx'))
const MerchantUsersPage = lazy(() => import('./pages/merchant-users/MerchantUsersPage.tsx'))
const MerchantUserEditPage = lazy(() => import('./pages/merchant-users/MerchantUserEditPage.tsx'))
const SettingsPage = lazy(() => import('./pages/settings/SettingsPage.tsx'))

function PageLoader() {
  return (
    <Box sx={{ minHeight: '60dvh', display: 'grid', placeItems: 'center' }}>
      <CircularProgress size={32} />
    </Box>
  )
}

const page = (node: ReactNode) => <Suspense fallback={<PageLoader />}>{node}</Suspense>

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={page(<LoginPage />)} />

      <Route element={<RequireAuth />}>
        <Route element={<AppShell />}>
          <Route index element={<Navigate to="/merchants" replace />} />
          <Route path="merchants" element={page(<MerchantsPage />)} />
          <Route path="merchants/add" element={page(<MerchantEditPage />)} />
          <Route path="merchants/edit/:id" element={page(<MerchantEditPage />)} />
          <Route path="stores" element={page(<StoresPage />)} />
          <Route path="stores/add" element={page(<StoreEditPage />)} />
          <Route path="stores/edit/:id" element={page(<StoreEditPage />)} />
          <Route path="merchant-users" element={page(<MerchantUsersPage />)} />
          <Route path="merchant-users/add" element={page(<MerchantUserEditPage />)} />
          <Route path="merchant-users/edit/:id" element={page(<MerchantUserEditPage />)} />
          <Route path="settings" element={page(<SettingsPage />)} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
