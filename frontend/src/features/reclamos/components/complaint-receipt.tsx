import { Button } from '@/components/button';
import { Card } from '@/components/card';
import type { Complaint } from '@/features/reclamos/complaints-api';
import { useBusinessInfo } from '@/lib/use-business-info';

const DOCUMENT_LABEL = { DNI: 'DNI', CE: 'Carné de extranjería', PASAPORTE: 'Pasaporte' } as const;

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('es-PE', { dateStyle: 'long', timeStyle: 'short', timeZone: 'America/Lima' }).format(
    new Date(iso),
  );
}

export function ComplaintReceipt({ complaint }: { complaint: Complaint }) {
  const business = useBusinessInfo();
  const rows: [string, string | null][] = [
    ['Proveedor', business.legalName ?? business.name],
    ['RUC', business.ruc ?? null],
    ['Dirección', business.address ?? null],
    ['Fecha', formatDate(complaint.createdAt)],
    ['Tipo', complaint.type === 'RECLAMO' ? 'Reclamo' : 'Queja'],
    ['Consumidor', `${complaint.firstName} ${complaint.lastName}`],
    ['Documento', `${DOCUMENT_LABEL[complaint.documentType]} ${complaint.documentNumber}`],
    ['Teléfono', complaint.phone],
    ['Correo', complaint.email],
    [
      'Padre, madre o tutor',
      complaint.minor ? `${complaint.guardianName} (documento ${complaint.guardianDocumentNumber})` : null,
    ],
    ['Pedido', complaint.orderCode],
    ['Producto o servicio', complaint.goodDescription],
    ['Monto reclamado', complaint.claimedAmount === null ? null : `S/ ${complaint.claimedAmount.toFixed(2)}`],
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 print:hidden">
        <h1 className="font-display text-title-lg text-ink">Hemos registrado tu hoja</h1>
        <p className="text-body text-ink-muted">
          Te enviamos una copia a {complaint.email}. Te responderemos por ese correo en un plazo máximo de 15 días
          hábiles. Guarda el número de tu hoja.
        </p>
      </div>

      <Card className="flex flex-col gap-4">
        <div>
          <p className="text-caption text-ink-muted">Hoja de Reclamación</p>
          <p className="font-display text-title-md text-ink">{complaint.code}</p>
        </div>
        <dl className="grid gap-x-4 gap-y-1 text-body md:grid-cols-[9rem_1fr] md:gap-y-2">
          {rows
            .filter((row): row is [string, string] => row[1] !== null && row[1] !== '')
            .map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="font-bold text-ink-muted">{label}</dt>
                <dd className="mb-2 min-w-0 break-words text-ink md:mb-0">{value}</dd>
              </div>
            ))}
        </dl>
        <div>
          <h2 className="font-display text-title-sm text-ink">Detalle</h2>
          <p className="whitespace-pre-line break-words text-body text-ink">{complaint.detail}</p>
        </div>
        <div>
          <h2 className="font-display text-title-sm text-ink">Pedido del consumidor</h2>
          <p className="whitespace-pre-line break-words text-body text-ink">{complaint.request}</p>
        </div>
      </Card>

      <div className="print:hidden">
        <Button onClick={() => window.print()} className="w-full md:w-auto">
          Imprimir
        </Button>
      </div>
    </div>
  );
}
