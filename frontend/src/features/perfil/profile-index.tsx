import { Navigate } from 'react-router-dom';
import { AccountPage } from '@/features/perfil/account-page';
import { PROFILE_SECTIONS } from '@/features/perfil/profile-sections';
import { useMediaQuery } from '@/lib/use-media-query';

// On desktop the side menu already lists the sections, so the account screen only exists on mobile
export function ProfileIndex() {
  const desktop = useMediaQuery('(min-width: 768px)');
  return desktop ? <Navigate to={`/perfil/${PROFILE_SECTIONS[0].path}`} replace /> : <AccountPage />;
}
