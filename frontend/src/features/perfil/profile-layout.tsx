import { Link, Outlet, useMatch } from 'react-router-dom';
import { ChevronLeftIcon } from '@/components/icons/chevron-left-icon';
import { ProfileNav } from '@/features/perfil/components/profile-nav';

export function ProfileLayout() {
  const isIndex = useMatch('/perfil') !== null;
  // The order detail already links back to the order list
  const isOrderDetail = useMatch('/perfil/mis-pedidos/:orderId') !== null;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 items-start gap-6 px-6 py-4 md:py-6">
      <ProfileNav />
      <main className="min-w-0 flex-1">
        {!isIndex && !isOrderDetail ? (
          <Link
            to="/perfil"
            className="mb-2 inline-flex min-h-12 items-center gap-1 rounded-md text-button text-ink focus-visible:shadow-focus focus-visible:outline-none md:hidden"
          >
            <ChevronLeftIcon strokeWidth={2.5} />
            <span className="underline">Volver</span>
          </Link>
        ) : null}
        <Outlet />
      </main>
    </div>
  );
}
