import { Link } from 'react-router-dom';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ChevronRightIcon } from '@/components/icons/chevron-right-icon';
import { Notification } from '@/components/notification';
import { NOTICE_POSITION } from '@/components/notice-position';
import { useAuth } from '@/context/auth-context';
import { useSignOut } from '@/features/auth/use-sign-out';
import { SectionIcon } from '@/features/perfil/components/section-icon';
import { PROFILE_SECTIONS } from '@/features/perfil/profile-sections';

export function AccountPage() {
  const { user } = useAuth();
  const { signOut, failed, dismissFailure } = useSignOut();
  if (!user) return null;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-title-lg break-words text-ink">Hola, {user.firstName}</h1>
        <p className="text-body break-all text-ink-muted">{user.email}</p>
      </div>
      <Card className="p-2">
        <nav aria-label="Mi cuenta">
          <ul className="flex flex-col divide-y divide-border">
            {PROFILE_SECTIONS.map((section) => (
              <li key={section.path}>
                <Link
                  to={`/perfil/${section.path}`}
                  // The router keeps the window scroll, so the section would open wherever this list was scrolled
                  onClick={() => window.scrollTo({ top: 0 })}
                  className="flex min-h-12 w-full items-center gap-3 rounded-md px-4 text-body text-ink hover:bg-surface-celeste focus-visible:shadow-focus focus-visible:outline-none"
                >
                  <SectionIcon section={section.path} />
                  <span className="flex-1">{section.label}</span>
                  <ChevronRightIcon className="h-5 w-5 text-ink-muted" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Card>
      <Button type="button" variant="secondary" className="w-full" onClick={() => void signOut()}>
        Cerrar sesión
      </Button>

      {failed ? (
        <div className={NOTICE_POSITION}>
          <Notification
            variant="error"
            title="No pudimos cerrar tu sesión"
            message="Intenta de nuevo."
            onClose={dismissFailure}
          />
        </div>
      ) : null}
    </div>
  );
}
