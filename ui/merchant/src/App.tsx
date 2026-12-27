import { Box, CircularProgress } from '@mui/material'
import { lazy, Suspense, type ReactNode } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import RequireAuth from './auth/RequireAuth.tsx'
import AppShell from './layout/AppShell.tsx'

const LoginPage = lazy(() => import('./pages/LoginPage.tsx'))
const CategoriesPage = lazy(() => import('./pages/categories/CategoriesPage.tsx'))
const CategoryEditPage = lazy(() => import('./pages/categories/CategoryEditPage.tsx'))
const ProductsPage = lazy(() => import('./pages/products/ProductsPage.tsx'))
const ProductEditPage = lazy(() => import('./pages/products/ProductEditPage.tsx'))
const CustomersPage = lazy(() => import('./pages/customers/CustomersPage.tsx'))
const CustomerPage = lazy(() => import('./pages/customers/CustomerPage.tsx'))
const WarehousesPage = lazy(() => import('./pages/warehouses/WarehousesPage.tsx'))
const WarehouseEditPage = lazy(() => import('./pages/warehouses/WarehouseEditPage.tsx'))
const SitePage = lazy(() => import('./pages/site/SitePage.tsx'))
const StorePage = lazy(() => import('./pages/stores/StorePage.tsx'))
const HomePage = lazy(() => import('./pages/home/HomePage.tsx'))
const AiPage = lazy(() => import('./pages/ai/AiPage.tsx'))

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
          <Route index element={<Navigate to="/categories" replace />} />
          <Route path="categories" element={page(<CategoriesPage />)} />
          <Route path="categories/add" element={page(<CategoryEditPage />)} />
          <Route path="categories/edit/:id" element={page(<CategoryEditPage />)} />
          <Route path="products" element={page(<ProductsPage />)} />
          <Route path="products/add" element={page(<ProductEditPage />)} />
          <Route path="products/edit/:id" element={page(<ProductEditPage />)} />
          <Route path="customers" element={page(<CustomersPage />)} />
          <Route path="customers/:id" element={page(<CustomerPage />)} />
          <Route path="warehouses" element={page(<WarehousesPage />)} />
          <Route path="warehouses/add" element={page(<WarehouseEditPage />)} />
          <Route path="warehouses/edit/:id" element={page(<WarehouseEditPage />)} />
          <Route path="store" element={page(<StorePage />)} />
          <Route path="home" element={page(<HomePage />)} />
          <Route path="site" element={page(<SitePage />)} />
          <Route path="ai" element={page(<AiPage />)} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
