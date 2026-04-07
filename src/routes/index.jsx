import { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import { GuestRoute, MerchantApprovedRoute, ProtectedRoute, RoleRoute } from './guards'

import AuthLayout     from '@/layouts/AuthLayout'
import AdminLayout    from '@/layouts/AdminLayout'
import MerchantLayout from '@/layouts/MerchantLayout'
import CustomerLayout from '@/layouts/CustomerLayout'

const Login          = lazy(() => import('@/features/auth/pages/Login'))
const Register       = lazy(() => import('@/features/auth/pages/Register'))
const PendingApproval= lazy(() => import('@/features/auth/pages/PendingApproval'))
const Unauthorized   = lazy(() => import('@/pages/Unauthorized'))

const AdminMerchants = lazy(() => import('@/features/admin/pages/MerchantsPage'))
const AdminOrders    = lazy(() => import('@/features/admin/pages/OrdersPage'))

const MerchantProducts = lazy(() => import('@/features/merchant/pages/ProductsPage'))
const MerchantOrders   = lazy(() => import('@/features/merchant/pages/OrdersPage'))

const StorePage      = lazy(() => import('@/features/products/pages/StorePage'))
const CartPage       = lazy(() => import('@/features/cart/pages/CartPage'))
const CustomerOrders = lazy(() => import('@/features/customer/pages/OrdersPage'))

const Spin = () => <div style={{display:'flex',alignItems:'center',justifyContent:'center',height:'100vh'}}><div className="spinner"/></div>

const router = createBrowserRouter([
  { element: <GuestRoute />, children: [
    { element: <AuthLayout />, children: [
      { path: '/login',    element: <Login /> },
      { path: '/register', element: <Register /> },
    ]},
  ]},

  { element: <RoleRoute roles={['admin']} />, children: [
    { element: <AdminLayout />, children: [
      { path: '/admin/merchants', element: <AdminMerchants /> },
      { path: '/admin/orders',    element: <AdminOrders /> },
    ]},
  ]},

  { element: <MerchantApprovedRoute />, children: [
    { element: <MerchantLayout />, children: [
      { path: '/merchant/products', element: <MerchantProducts /> },
      { path: '/merchant/orders',   element: <MerchantOrders /> },
    ]},
  ]},

  { element: <ProtectedRoute />, children: [
    { element: <CustomerLayout />, children: [
      { path: '/store',  element: <StorePage /> },
      { path: '/cart',   element: <CartPage /> },
      { path: '/orders', element: <CustomerOrders /> },
    ]},
  ]},

  { path: '/pending-approval', element: <PendingApproval /> },
  { path: '/unauthorized',     element: <Unauthorized /> },
  { path: '/',                 element: <Navigate to="/store" replace /> },
])

export default function AppRouter() {
  return <Suspense fallback={<Spin />}><RouterProvider router={router} /></Suspense>
}
