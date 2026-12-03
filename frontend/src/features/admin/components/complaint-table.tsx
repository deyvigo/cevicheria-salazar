import type { AdminComplaintRow } from '@/features/admin/admin-complaint-api';
import { ComplaintDeadline } from '@/features/admin/components/complaint-deadline';
import { STATUS_LABELS, TYPE_LABELS } from '@/features/admin/complaint-format';
import { formatDateTime } from '@/features/admin/order-labels';

const HEADER = 'px-4 py-3 text-left text-label text-ink whitespace-nowrap';
const CELL = 'px-4 py-3 text-body text-ink align-middle';

interface ComplaintTableProps {
  complaints: AdminComplaintRow[];
  onOpen: (complaint: AdminComplaintRow) => void;
}

export function ComplaintTable({ complaints, onOpen }: ComplaintTableProps) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-surface">
      <table className="w-full min-w-[900px] border-collapse">
        <thead className="bg-surface-celeste">
          <tr>
            {['Hoja', 'Fecha', 'Tipo', 'Consumidor', 'Producto o servicio', 'Estado', 'Plazo'].map((label) => (
              <th key={label} scope="col" className={HEADER}>
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {complaints.map((complaint) => (
            <tr key={complaint.id} className="border-t border-border">
              <th scope="row" className={`${CELL} text-left`}>
                <button
                  type="button"
                  onClick={() => onOpen(complaint)}
                  aria-label={`Ver la hoja ${complaint.code}`}
                  className="rounded-md font-bold text-link underline-offset-2 hover:underline focus-visible:shadow-focus focus-visible:outline-none"
                >
                  {complaint.code}
                </button>
              </th>
              <td className={`${CELL} whitespace-nowrap`}>{formatDateTime(complaint.createdAt)}</td>
              <td className={CELL}>{TYPE_LABELS[complaint.type]}</td>
              <td className={CELL}>{complaint.consumerName}</td>
              <td className={`${CELL} max-w-xs truncate`} title={complaint.goodDescription}>
                {complaint.goodDescription}
              </td>
              <td className={CELL}>
                {STATUS_LABELS[complaint.status]}
                {complaint.respondedAt ? (
                  <span className="block text-body-sm text-ink-muted">{formatDateTime(complaint.respondedAt)}</span>
                ) : null}
              </td>
              <td className={CELL}>
                <ComplaintDeadline dueDate={complaint.dueDate} daysLeft={complaint.businessDaysLeft} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
