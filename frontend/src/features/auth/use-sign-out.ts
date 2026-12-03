import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLogout } from '@/features/auth/use-auth-mutations';

export function useSignOut() {
  const logoutMutation = useLogout();
  const navigate = useNavigate();
  const [failed, setFailed] = useState(false);

  async function signOut() {
    try {
      await logoutMutation.mutateAsync();
    } catch {
      // No server response: the session is still alive, so don't show the user as logged out
      setFailed(true);
      return;
    }
    setFailed(false);
    navigate('/', { state: { loggedOut: true } });
  }

  return { signOut, failed, dismissFailure: () => setFailed(false) };
}
