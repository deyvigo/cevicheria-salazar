import { useState } from 'react';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Notification } from '@/components/notification';
import { useAuth } from '@/context/auth-context';
import { ChangePasswordDialog } from '@/features/perfil/components/change-password-dialog';
import { EditProfileDialog } from '@/features/perfil/components/edit-profile-dialog';
import { NOTICE_POSITION } from '@/components/notice-position';

type OpenDialog = 'profile' | 'password' | null;

export function MyInformationPage() {
  const { user } = useAuth();
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (!user) return null;

  function saved(message: string) {
    setOpenDialog(null);
    setNotice(message);
  }

  const details = [
    ['Nombres', user.firstName],
    ['Apellidos', user.lastName],
    ['Teléfono', user.phone || 'No registrado'],
    ['Correo', user.email],
  ];

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-ink text-title-lg">Mi información</h1>

      <Card className="flex flex-col gap-4">
        <h2 className="font-display text-ink text-title-sm">Datos personales</h2>
        <dl className="flex flex-col gap-3 text-body sm:grid sm:grid-cols-[8rem_1fr] sm:gap-x-4 sm:gap-y-2">
          {details.map(([label, value]) => (
            <div key={label} className="flex flex-col gap-0.5 sm:contents">
              <dt className="font-bold text-ink-muted">{label}</dt>
              <dd className="min-w-0 break-words text-ink">{value}</dd>
            </div>
          ))}
        </dl>
        <div>
          <Button className="w-full sm:w-auto" onClick={() => setOpenDialog('profile')}>
            Editar datos
          </Button>
        </div>
      </Card>

      <Card className="flex flex-col gap-4">
        <h2 className="font-display text-ink text-title-sm">Contraseña</h2>
        <p className="text-body-sm text-ink-muted">
          {user.hasPassword
            ? 'Cambia tu contraseña cuando quieras. Cerraremos tus sesiones en otros dispositivos.'
            : 'Tu cuenta entra con Google. Crea una contraseña para poder entrar también con tu correo.'}
        </p>
        <div>
          <Button className="w-full sm:w-auto" onClick={() => setOpenDialog('password')}>
            {user.hasPassword ? 'Cambiar contraseña' : 'Crear contraseña'}
          </Button>
        </div>
      </Card>

      <EditProfileDialog
        open={openDialog === 'profile'}
        user={user}
        onClose={() => setOpenDialog(null)}
        onSaved={() => saved('Tus datos fueron actualizados')}
      />
      <ChangePasswordDialog
        open={openDialog === 'password'}
        hasPassword={user.hasPassword}
        onClose={() => setOpenDialog(null)}
        onSaved={() => saved('Tu contraseña fue actualizada')}
      />

      {notice ? (
        <div className={NOTICE_POSITION}>
          <Notification variant="success" title={notice} onClose={() => setNotice(null)} />
        </div>
      ) : null}
    </div>
  );
}
