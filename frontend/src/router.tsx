import { Navigate, createBrowserRouter } from 'react-router-dom';
import { Layout } from '@/components/layout';
import { AdminBusinessPage } from '@/features/admin/admin-business-page';
import { AdminHeroPage } from '@/features/admin/admin-hero-page';
import { AdminCategoriesPage } from '@/features/admin/admin-categories-page';
import { AdminComplaintsPage } from '@/features/admin/admin-complaints-page';
import { AdminCouponsPage } from '@/features/admin/admin-coupons-page';
import { AdminDeliveryZonesPage } from '@/features/admin/admin-delivery-zones-page';
import { AdminOrdersPage } from '@/features/admin/admin-orders-page';
import { AdminReportsPage } from '@/features/admin/admin-reports-page';
import { AdminProductsPage } from '@/features/admin/admin-products-page';
import { AdminGuard } from '@/features/admin/admin-guard';
import { AdminLayout } from '@/features/admin/admin-layout';
import { AdminNotFound } from '@/features/admin/admin-not-found';
import { ADMIN_ACCOUNT_SECTION, ADMIN_SECTIONS } from '@/features/admin/admin-sections';
import { AdminSectionPage } from '@/features/admin/components/admin-section-page';
import { CartPage } from '@/features/carrito/cart-page';
import { CheckoutGuard } from '@/features/checkout/checkout-guard';
import { DeliveryStepPage } from '@/features/checkout/delivery-step-page';
import { OrderResultGuard } from '@/features/checkout/order-result-guard';
import { OrderResultPage } from '@/features/checkout/order-result-page';
import { PaymentStepPage } from '@/features/checkout/payment-step-page';
import { ForgotPasswordPage } from '@/features/auth/forgot-password-page';
import { LoginPage } from '@/features/auth/login-page';
import { RegisterPage } from '@/features/auth/register-page';
import { ResetPasswordPage } from '@/features/auth/reset-password-page';
import { CatalogPage } from '@/features/catalogo/catalog-page';
import { ProductDetailPage } from '@/features/catalogo/product-detail-page';
import { HomePage } from '@/features/home/home-page';
import { MyAddressesPage } from '@/features/perfil/my-addresses-page';
import { MyOrdersPage } from '@/features/perfil/my-orders-page';
import { OrderDetailPage } from '@/features/perfil/order-detail-page';
import { ComplaintPage } from '@/features/reclamos/complaint-page';
import { MyInformationPage } from '@/features/perfil/my-information-page';
import { ProfileGuard } from '@/features/perfil/profile-guard';
import { ProfileIndex } from '@/features/perfil/profile-index';
import { ProfileLayout } from '@/features/perfil/profile-layout';
import { ProfileNotFound } from '@/features/perfil/profile-not-found';

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/menu', element: <CatalogPage /> },
      { path: '/menu/:category', element: <CatalogPage /> },
      { path: '/products/:id', element: <ProductDetailPage /> },
      { path: '/cart', element: <CartPage /> },
      { path: '/libro-de-reclamaciones', element: <ComplaintPage /> },
      {
        path: '/checkout/direcciones',
        element: (
          <CheckoutGuard>
            <DeliveryStepPage />
          </CheckoutGuard>
        ),
      },
      {
        path: '/checkout/pago',
        element: (
          <CheckoutGuard requireDelivery>
            <PaymentStepPage />
          </CheckoutGuard>
        ),
      },
      {
        path: '/checkout/resultado',
        element: (
          <OrderResultGuard>
            <OrderResultPage />
          </OrderResultGuard>
        ),
      },
      {
        path: '/perfil',
        element: <ProfileGuard />,
        children: [
          {
            element: <ProfileLayout />,
            children: [
              { index: true, element: <ProfileIndex /> },
              { path: 'mi-informacion', element: <MyInformationPage /> },
              { path: 'mis-direcciones', element: <MyAddressesPage /> },
              { path: 'mis-pedidos', element: <MyOrdersPage /> },
              { path: 'mis-pedidos/:orderId', element: <OrderDetailPage /> },
              { path: '*', element: <ProfileNotFound /> },
            ],
          },
        ],
      },
    ],
  },
  {
    path: '/admin',
    element: <AdminGuard />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: <Navigate to="/admin/platos" replace /> },
          { path: 'platos', element: <AdminProductsPage /> },
          { path: 'categorias', element: <AdminCategoriesPage /> },
          { path: 'zonas-delivery', element: <AdminDeliveryZonesPage /> },
          { path: 'pedidos', element: <AdminOrdersPage /> },
          { path: 'cupones', element: <AdminCouponsPage /> },
          { path: 'reclamos', element: <AdminComplaintsPage /> },
          { path: 'reportes', element: <AdminReportsPage /> },
          { path: 'carrusel', element: <AdminHeroPage /> },
          { path: 'datos-del-negocio', element: <AdminBusinessPage /> },
          ...ADMIN_SECTIONS.filter((section) => !['categorias', 'platos', 'zonas-delivery', 'pedidos', 'cupones', 'reclamos', 'reportes', 'carrusel', 'datos-del-negocio'].includes(section.path)).map((section) => ({
            path: section.path,
            element: <AdminSectionPage title={section.label} />,
          })),
          { path: ADMIN_ACCOUNT_SECTION.path, element: <MyInformationPage /> },
          { path: '*', element: <AdminNotFound /> },
        ],
      },
    ],
  },
  {
    path: '/registro',
    element: <RegisterPage />,
  },
  {
    path: '/iniciar-sesion',
    element: <LoginPage />,
  },
  {
    path: '/olvide-contrasena',
    element: <ForgotPasswordPage />,
  },
  {
    path: '/restablecer-contrasena',
    element: <ResetPasswordPage />,
  },
]);
