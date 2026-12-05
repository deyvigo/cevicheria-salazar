import { zodResolver } from '@hookform/resolvers/zod';
import { isAxiosError } from 'axios';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Input } from '@/components/input';
import { Notification } from '@/components/notification';
import { NOTICE_POSITION } from '@/components/notice-position';
import type { AdminBusiness, AdminBusinessPayload } from '@/features/admin/admin-business-api';
import { useAdminBusiness, useUpdateAdminBusiness } from '@/features/admin/use-admin-business';
import type { ApiErrorResponse } from '@/lib/api';

const schema = z.object({
  about: z.string().trim().max(500, 'El texto es demasiado largo.'),
  legalName: z
    .string()
    .trim()
    .min(1, 'La razón social es obligatoria.')
    .max(150, 'La razón social es demasiado larga.'),
  ruc: z
    .string()
    .trim()
    .min(1, 'El RUC es obligatorio.')
    .regex(/^\d{11}$/, 'El RUC debe tener 11 dígitos.'),
  address: z.string().trim().min(1, 'La dirección es obligatoria.').max(200, 'La dirección es demasiado larga.'),
  phone: z.string().trim().max(30, 'El teléfono es demasiado largo.'),
  hours: z.string().trim().max(200, 'El horario es demasiado largo.'),
  complaintsEmail: z
    .string()
    .trim()
    .max(254, 'El correo es demasiado largo.')
    .refine((value) => value === '' || z.email().safeParse(value).success, 'Ingresa un correo válido.'),
});

type Values = z.infer<typeof schema>;

function toValues(business: AdminBusiness): Values {
  return {
    about: business.about ?? '',
    legalName: business.legalName ?? '',
    ruc: business.ruc ?? '',
    address: business.address ?? '',
    phone: business.phone ?? '',
    hours: business.hours ?? '',
    complaintsEmail: business.complaintsEmail ?? '',
  };
}

const TEXTAREA_CLASSES =
  'w-full rounded-md border px-4 py-3 text-body text-ink placeholder:text-ink-subtle focus:outline-none';

export function AdminBusinessPage() {
  const { data, isPending, isError, refetch } = useAdminBusiness();
  const update = useUpdateAdminBusiness();
  const [notice, setNotice] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (data) reset(toValues(data));
  }, [data, reset]);

  async function onSubmit(values: Values) {
    setNotice(false);
    try {
      const saved = await update.mutateAsync(values satisfies AdminBusinessPayload);
      reset(toValues(saved));
      setNotice(true);
    } catch (error) {
      const fieldErrors = isAxiosError<ApiErrorResponse>(error) ? (error.response?.data.fieldErrors ?? []) : [];
      const known = fieldErrors.filter((item) => item.field in values);
      if (known.length > 0) {
        known.forEach((item) => setError(item.field as keyof Values, { message: item.message }));
        return;
      }
      setError('root', { message: 'No pudimos guardar los datos del negocio. Intenta de nuevo.' });
    }
  }

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-ink text-title-lg">Datos del negocio</h1>
        <p className="text-body text-ink-muted">
          Se muestran en el pie de página de la tienda y en la Hoja de Reclamación.
        </p>
      </div>

      {isPending ? <p className="text-body text-ink-muted">Cargando los datos del negocio...</p> : null}

      {isError ? (
        <div role="alert" className="flex flex-col items-start gap-3">
          <p className="text-body font-bold text-error-text">No pudimos cargar los datos del negocio.</p>
          <Button variant="outline" onClick={() => refetch()}>
            Reintentar
          </Button>
        </div>
      ) : null}

      {data ? (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6" noValidate>
          {errors.root ? (
            <p role="alert" className="text-body-sm font-bold text-error-text">
              {errors.root.message}
            </p>
          ) : null}

          <Card className="flex flex-col gap-5">
            <h2 className="font-display text-ink text-title-sm">Datos legales</h2>
            <p className="text-body-sm text-ink-muted">Identifican al negocio en la Hoja de Reclamación.</p>
            <Input fullWidth label="Razón social" error={errors.legalName?.message} {...register('legalName')} />
            <Input
              fullWidth
              label="RUC"
              inputMode="numeric"
              maxLength={11}
              error={errors.ruc?.message}
              {...register('ruc')}
            />
            <Input fullWidth label="Dirección" error={errors.address?.message} {...register('address')} />
          </Card>

          <Card className="flex flex-col gap-5">
            <h2 className="font-display text-ink text-title-sm">Pie de página</h2>
            <div className="flex flex-col gap-2">
              <label htmlFor="about" className="text-label text-ink">
                Sobre nosotros (opcional)
              </label>
              <textarea
                id="about"
                rows={4}
                aria-invalid={errors.about ? true : undefined}
                className={`${TEXTAREA_CLASSES} ${errors.about ? 'border-coral-800' : 'border-border-strong focus:border-focus-ring'}`}
                {...register('about')}
              />
              {errors.about ? (
                <p className="text-body-sm font-bold text-error-text">{errors.about.message}</p>
              ) : (
                <p className="text-body-sm text-ink-muted">Si lo dejas vacío se muestra el texto por defecto.</p>
              )}
            </div>
            <Input
              fullWidth
              label="Teléfono (opcional)"
              type="tel"
              autoComplete="off"
              error={errors.phone?.message}
              {...register('phone')}
            />
            <Input
              fullWidth
              label="Horario de atención (opcional)"
              hint="Por ejemplo: Lunes a domingo, de 10:00 a 18:00."
              error={errors.hours?.message}
              {...register('hours')}
            />
          </Card>

          <Card className="flex flex-col gap-5">
            <h2 className="font-display text-ink text-title-sm">Libro de Reclamaciones</h2>
            <Input
              fullWidth
              label="Correo para avisos (opcional)"
              type="email"
              autoComplete="off"
              hint="Recibe un aviso con cada hoja nueva. Si lo dejas vacío, las hojas solo se guardan en el panel."
              error={errors.complaintsEmail?.message}
              {...register('complaintsEmail')}
            />
          </Card>

          <div>
            <Button type="submit" disabled={!isDirty || isSubmitting}>
              Guardar
            </Button>
          </div>
        </form>
      ) : null}

      {notice ? (
        <div className={NOTICE_POSITION}>
          <Notification variant="success" title="Datos del negocio actualizados" onClose={() => setNotice(false)} />
        </div>
      ) : null}
    </div>
  );
}
