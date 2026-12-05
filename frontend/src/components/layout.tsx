import { Outlet } from 'react-router-dom';
import { Footer } from '@/components/footer';
import { Header } from '@/components/header';
import { MobileNav } from '@/components/mobile-nav';
import { LogoutNotice } from '@/components/logout-notice';
import { ReturnPathRedirect } from '@/components/return-path-redirect';
import { CartNotice } from '@/features/carrito/components/cart-notice';
import { useRestoreScrollOnBack } from '@/lib/back-scroll';

export function Layout() {
  useRestoreScrollOnBack();

  return (
    <div className="flex min-h-svh flex-col pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
      <Header />
      <Outlet />
      <Footer />
      <MobileNav />
      <LogoutNotice />
      <ReturnPathRedirect />
      <CartNotice />
    </div>
  );
}
