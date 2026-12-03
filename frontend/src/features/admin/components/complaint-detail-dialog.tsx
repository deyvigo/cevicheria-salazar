import { zodResolver } from '@hookform/resolvers/zod';
import { isAxiosError } from 'axios';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/button';
import { Dialog } from '@/components/dialog';
import type { AdminComplaintDetail } from '@/features/admin/admin-complaint-api';
import { ComplaintDeadline } from '@/features/admin/components/complaint-deadline';
import { STATUS_LABELS, TYPE_LABELS } from '@/features/admin/complaint-format';
import { formatDateTime } from '@/features/admin/order-labels';
import { useAdminComplaint, useRespondToComplaint } from '@/features/admin/use-admin-complaints';
import { formatPrice } from '@/features/catalogo/format';
import type { ApiErrorResponse } from '@/lib/api';

const DOCUMENT_LABEL = { DNI: 'DNI', CE: 'Carné de extranjería', PASAPORTE: 'Pasaporte' } as const;

const responseSchema = z.object({
  response: z.string().trim().min(1, 'Escribe la respuesta.').max(3000, 'Máximo 3000 caracteres.'),
});
type ResponseValues = z.infer<typeof responseSchema>;

interface ComplaintDetailDialogProps {
  complaintId: number | null;
  onClose: () => void;
  onAnswered: (complaint: AdminComplaintDetail) => void;
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 text-body">
      <dt className="shrink-0 text-ink-muted">{label}</dt>
      <dd className="min-w-0 text-right break-words text-ink">{children}</dd>
    </div>
  );
}

function Text({ heading, children }: { heading: string; children: string }) {
  return (
    <div>
      <h3 className="font-display text-title-sm text-ink">{heading}</h3>
      <p className="whitespace-pre-line break-words text-body text-ink">{children}</p>
    </div>
  );
}

function ResponseForm({ complaint, onAnswered }: { complaint: AdminComplaintDetail; onAnswered: (c: AdminComplaintDetail) => void }) {
  const respond = useRespondToComplaint();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ResponseValues>({ resolver: zodResolver(responseSchema), defaultValues: { response: '' } });

  async function onSubmit(values: ResponseValues) {
    try {
      onAnswered(await respond.mutateAsync({ id: complaint.id, response: values.response }));
    } catch (error) {
      const status = isAxiosError<ApiErrorResponse>(error) ? error.response?.status : undefined;
      const fieldError = isAxiosError<ApiErrorResponse>(error) ? error.response?.data.fieldErrors?.[0] : undefined;
      if (fieldError) setError('response', { message: fieldError.message });
      else if (status === 409) setError('root', { message: 'Esta hoja ya fue respondida.' });
      else if (status === 502) {
        setError('root', { message: 'No pudimos enviar el correo. La hoja sigue pendiente: intenta de nuevo.' });
      } else setError('root', { message: 'No pudimos enviar la respuesta. Intenta de nuevo.' });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3" noValidate>
      <div className="flex flex-col gap-2">
        <label htmlFor="response" className="text-label text-ink">
          Tu respuesta
        </label>
        <textarea
          id="response"
          rows={6}
          aria-invalid={errors.response ? true : undefined}
          className="w-full rounded-md border border-border-strong px-4 py-3 text-body text-ink focus:border-focus-ring focus:outline-none"
          {...register('response')}
        />
        <p className="text-body-sm text-ink-muted">Se enviará por correo a {complaint.email} y no se podrá editar.</p>
        {errors.response ? <p className="text-body-sm font-bold text-error-text">{errors.response.message}</p> : null}
      </div>
      {errors.root ? (
        <p role="alert" className="text-body-sm font-bold text-error-text">
          {errors.root.message}
        </p>
      ) : null}
      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Enviando…' : 'Enviar respuesta'}
        </Button>
      </div>
    </form>
  );
}

export function ComplaintDetailDialog({ complaintId, onClose, onAnswered }: ComplaintDetailDialogProps) {
  const { data, isPending, isError, refetch } = useAdminComplaint(complaintId);

  return (
    <Dialog
      open={complaintId !== null}
      title={data ? `${TYPE_LABELS[data.type]} ${data.code}` : 'Hoja de Reclamación'}
      onClose={onClose}
      wide
    >
      {isPending ? <p className="text-body text-ink-muted">Cargando la hoja...</p> : null}
      {isError ? (
        <div role="alert" className="flex flex-col items-start gap-3">
          <p className="text-body font-bold text-error-text">No pudimos cargar la hoja.</p>
          <Button variant="outline" onClick={() => refetch()}>
            Reintentar
          </Button>
        </div>
      ) : null}
      {data ? (
        <div className="flex flex-col gap-5">
          <dl className="flex flex-col gap-2">
            <Row label="Fecha">{formatDateTime(data.createdAt)}</Row>
            <Row label="Estado">{STATUS_LABELS[data.status]}</Row>
            {data.status === 'PENDIENTE' ? (
              <Row label="Plazo">
                <ComplaintDeadline dueDate={data.dueDate} daysLeft={data.businessDaysLeft} />
              </Row>
            ) : null}
            <Row label="Consumidor">
              {data.firstName} {data.lastName}
            </Row>
            <Row label="Documento">
              {DOCUMENT_LABEL[data.documentType]} {data.documentNumber}
            </Row>
            <Row label="Teléfono">{data.phone}</Row>
            <Row label="Correo">{data.email}</Row>
            {data.minor ? (
              <Row label="Padre, madre o tutor">
                {data.guardianName} (documento {data.guardianDocumentNumber})
              </Row>
            ) : null}
            {data.orderCode ? <Row label="Pedido">{data.orderCode}</Row> : null}
            <Row label="Producto o servicio">{data.goodDescription}</Row>
            {data.claimedAmount !== null ? <Row label="Monto reclamado">{formatPrice(data.claimedAmount)}</Row> : null}
          </dl>

          <Text heading="Detalle">{data.detail}</Text>
          <Text heading="Pedido del consumidor">{data.request}</Text>

          {data.status === 'RESPONDIDA' && data.response ? (
            <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface-celeste p-4">
              <Text heading="Respuesta enviada">{data.response}</Text>
              <p className="text-body-sm text-ink-muted">
                {data.respondedAt ? formatDateTime(data.respondedAt) : ''}
                {data.respondedBy ? ` por ${data.respondedBy}` : ''}
              </p>
            </div>
          ) : (
            <ResponseForm complaint={data} onAnswered={onAnswered} />
          )}
        </div>
      ) : null}
    </Dialog>
  );
}
