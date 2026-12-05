import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ChevronDownIcon } from '@/components/icons/chevron-down-icon';
import { Input } from '@/components/input';
import { useAuth } from '@/context/auth-context';
import { ComplaintReceipt } from '@/features/reclamos/components/complaint-receipt';
import { complaintSchema, type ComplaintFormValues } from '@/features/reclamos/complaint-schema';
import { createComplaint, type Complaint } from '@/features/reclamos/complaints-api';
import type { ApiErrorResponse } from '@/lib/api';
import { useScrollToTop } from '@/lib/use-scroll-to-top';

const FIELD_CLASSES =
  'w-full rounded-md border border-border-strong px-4 py-3 text-body text-ink placeholder:text-ink-subtle focus:border-focus-ring focus:outline-none';

interface TextAreaProps {
  label: string;
  error?: string;
  rows?: number;
  registration: ReturnType<ReturnType<typeof useForm<ComplaintFormValues>>['register']>;
}

function TextArea({ label, error, rows = 4, registration }: TextAreaProps) {
  return (
    <div className="flex w-full flex-col gap-2">
      <label htmlFor={registration.name} className="text-label text-ink">
        {label}
      </label>
      <textarea
        id={registration.name}
        rows={rows}
        aria-invalid={error ? true : undefined}
        className={FIELD_CLASSES}
        {...registration}
      />
      {error ? <p className="text-body-sm font-bold text-error-text">{error}</p> : null}
    </div>
  );
}

function Checkbox({ label, error, ...props }: { label: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="flex flex-col gap-1">
      <label className="flex items-center gap-3 text-body text-ink">
        <input type="checkbox" className="h-5 w-5 shrink-0" {...props} />
        <span>{label}</span>
      </label>
      {error ? <p className="text-body-sm font-bold text-error-text">{error}</p> : null}
    </div>
  );
}

export function ComplaintPage() {
  useScrollToTop();
  const { user } = useAuth();
  // One id per page visit, so a retry or a double click never files the sheet twice
  const [submissionId] = useState(() => crypto.randomUUID());
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const mutation = useMutation({ mutationFn: createComplaint });

  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ComplaintFormValues>({
    resolver: zodResolver(complaintSchema),
    defaultValues: {
      type: 'RECLAMO',
      firstName: user?.firstName ?? '',
      lastName: user?.lastName ?? '',
      documentType: 'DNI',
      documentNumber: '',
      phone: user?.phone ?? '',
      email: user?.email ?? '',
      minor: false,
      guardianName: '',
      guardianDocumentNumber: '',
      orderCode: '',
      goodDescription: '',
      claimedAmount: '',
      detail: '',
      request: '',
      declaration: false,
      website: '',
    },
  });
  const minor = watch('minor');

  async function onSubmit(values: ComplaintFormValues) {
    try {
      const amount = values.claimedAmount ? Number(values.claimedAmount.replace(',', '.')) : undefined;
      const sent = await mutation.mutateAsync({
        ...values,
        guardianName: values.minor ? values.guardianName : undefined,
        guardianDocumentNumber: values.minor ? values.guardianDocumentNumber : undefined,
        orderCode: values.orderCode || undefined,
        claimedAmount: amount,
        submissionId,
      });
      setComplaint(sent);
      window.scrollTo({ top: 0 });
    } catch (error) {
      if (isAxiosError<ApiErrorResponse>(error) && error.response) {
        const fieldErrors = error.response.data.fieldErrors ?? [];
        fieldErrors.forEach(({ field, message }) =>
          setError(field as keyof ComplaintFormValues, { message }),
        );
        if (fieldErrors.length === 0) setError('root', { message: error.response.data.message });
        return;
      }
      setError('root', { message: 'No pudimos registrar tu hoja. Intenta de nuevo.' });
    }
  }

  if (complaint) {
    return (
      <main className="mx-auto w-full max-w-3xl px-6 py-6 md:py-8">
        <ComplaintReceipt complaint={complaint} />
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-6 md:py-8">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6" noValidate>
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-title-lg text-ink">Libro de Reclamaciones</h1>
          <p className="text-body text-ink-muted">
            Completa la hoja y te enviaremos una copia por correo. Un reclamo es la disconformidad con un producto o
            servicio; una queja, el malestar por la atención recibida.
          </p>
        </div>

        {errors.root ? <p className="text-body-sm font-bold text-error-text">{errors.root.message}</p> : null}

        <Card className="flex flex-col gap-4">
          <h2 className="font-display text-title-sm text-ink">1. Tus datos</h2>
          <Input fullWidth label="Nombres" error={errors.firstName?.message} {...register('firstName')} />
          <Input fullWidth label="Apellidos" error={errors.lastName?.message} {...register('lastName')} />
          <div className="flex flex-col gap-2">
            <label htmlFor="documentType" className="text-label text-ink">
              Tipo de documento
            </label>
            <div className="relative">
              <select
                id="documentType"
                className={`${FIELD_CLASSES} h-12 appearance-none bg-surface py-0 pr-11`}
                {...register('documentType')}
              >
                <option value="DNI">DNI</option>
                <option value="CE">Carné de extranjería</option>
                <option value="PASAPORTE">Pasaporte</option>
              </select>
              <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-4 h-5 w-5 -translate-y-1/2 text-ink-muted" />
            </div>
          </div>
          <Input
            fullWidth
            label="Número de documento"
            error={errors.documentNumber?.message}
            {...register('documentNumber')}
          />
          <Input fullWidth label="Teléfono" type="tel" error={errors.phone?.message} {...register('phone')} />
          <Input
            fullWidth
            label="Correo"
            type="email"
            hint="Aquí te enviaremos la copia y la respuesta."
            error={errors.email?.message}
            {...register('email')}
          />
          <Checkbox label="Soy menor de edad" {...register('minor')} />
          {minor ? (
            <>
              <Input
                fullWidth
                label="Nombre de tu padre, madre o tutor"
                error={errors.guardianName?.message}
                {...register('guardianName')}
              />
              <Input
                fullWidth
                label="Documento de tu padre, madre o tutor"
                error={errors.guardianDocumentNumber?.message}
                {...register('guardianDocumentNumber')}
              />
            </>
          ) : null}
        </Card>

        <Card className="flex flex-col gap-4">
          <h2 className="font-display text-title-sm text-ink">2. Lo que compraste</h2>
          <Input
            fullWidth
            label="Código de pedido (opcional)"
            placeholder="Ej. SAL-001042"
            error={errors.orderCode?.message}
            {...register('orderCode')}
          />
          <Input
            fullWidth
            label="Producto o servicio"
            error={errors.goodDescription?.message}
            {...register('goodDescription')}
          />
          <Input
            fullWidth
            label="Monto reclamado en S/ (opcional)"
            inputMode="decimal"
            error={errors.claimedAmount?.message}
            {...register('claimedAmount')}
          />
        </Card>

        <Card className="flex flex-col gap-4">
          <h2 className="font-display text-title-sm text-ink">3. Tu reclamo o queja</h2>
          <fieldset className="flex flex-wrap gap-6">
            <legend className="mb-2 text-label text-ink">Tipo</legend>
            <label className="flex items-center gap-2 text-body text-ink">
              <input type="radio" value="RECLAMO" {...register('type')} /> Reclamo
            </label>
            <label className="flex items-center gap-2 text-body text-ink">
              <input type="radio" value="QUEJA" {...register('type')} /> Queja
            </label>
          </fieldset>
          <TextArea label="Detalle" error={errors.detail?.message} registration={register('detail')} />
          <TextArea label="Pedido del consumidor" rows={3} error={errors.request?.message} registration={register('request')} />
        </Card>

        {/* Honeypot: hidden from people and assistive technology, bots fill it */}
        <div aria-hidden="true" className="absolute -left-[9999px]">
          <label>
            Sitio web
            <input type="text" tabIndex={-1} autoComplete="off" {...register('website')} />
          </label>
        </div>

        <Checkbox
          label="Declaro que la información entregada es verdadera."
          error={errors.declaration?.message}
          {...register('declaration')}
        />
        <p className="text-caption text-ink-subtle">
          La formulación del reclamo no impide acudir a otras vías de solución ni limita el derecho a denunciar ante el
          Indecopi.
        </p>

        <div>
          <Button type="submit" disabled={isSubmitting} className="w-full md:w-auto">
            {isSubmitting ? 'Enviando…' : 'Enviar hoja'}
          </Button>
        </div>
      </form>
    </main>
  );
}
