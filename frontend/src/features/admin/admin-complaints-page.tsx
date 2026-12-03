import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/button';
import { NOTICE_POSITION } from '@/components/notice-position';
import { Notification } from '@/components/notification';
import { Pagination } from '@/components/pagination';
import type { ComplaintStatusFilter } from '@/features/admin/admin-complaint-api';
import { ComplaintDetailDialog } from '@/features/admin/components/complaint-detail-dialog';
import { ComplaintFilters } from '@/features/admin/components/complaint-filters';
import { ComplaintTable } from '@/features/admin/components/complaint-table';
import { useAdminComplaints } from '@/features/admin/use-admin-complaints';
import type { ComplaintType } from '@/features/reclamos/complaints-api';

const DEFAULT_STATUS: ComplaintStatusFilter = 'PENDIENTE';

function statusFrom(params: URLSearchParams): ComplaintStatusFilter {
  const value = params.get('status');
  return value === 'RESPONDIDA' || value === 'TODAS' ? value : DEFAULT_STATUS;
}

function typeFrom(params: URLSearchParams): ComplaintType | '' {
  const value = params.get('type');
  return value === 'RECLAMO' || value === 'QUEJA' ? value : '';
}

function pageFrom(params: URLSearchParams): number {
  const page = Number(params.get('page'));
  return Number.isInteger(page) && page >= 1 ? page : 1;
}

export function AdminComplaintsPage() {
  const [params, setParams] = useSearchParams();
  const status = statusFrom(params);
  const type = typeFrom(params);
  const q = params.get('q')?.trim() ?? '';
  const page = pageFrom(params);
  const { data, isPending, isError, isPlaceholderData, refetch } = useAdminComplaints({
    page,
    status,
    type: type || undefined,
    q: q || undefined,
  });
  const [openId, setOpenId] = useState<number | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function show(next: { status?: ComplaintStatusFilter; type?: ComplaintType | ''; q?: string; page?: number }) {
    const merged = { status, type, q, page: 1, ...next };
    const result = new URLSearchParams();
    if (merged.status !== DEFAULT_STATUS) result.set('status', merged.status);
    if (merged.type) result.set('type', merged.type);
    if (merged.q) result.set('q', merged.q);
    if (merged.page > 1) result.set('page', String(merged.page));
    setParams(result, { replace: next.page !== undefined });
  }

  // The server returns the last page when the requested one no longer exists
  useEffect(() => {
    if (data && !isPlaceholderData && data.page !== page) show({ page: data.page });
  });

  const filtered = status !== DEFAULT_STATUS || type !== '' || q !== '';

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-display text-ink text-title-lg">Reclamos</h1>

      <ComplaintFilters
        key={q}
        status={status}
        type={type}
        q={q}
        onStatus={(next) => show({ status: next })}
        onType={(next) => show({ type: next })}
        onSearch={(term) => show({ q: term })}
      />

      {isPending ? <p className="text-body text-ink-muted">Cargando los reclamos...</p> : null}

      {isError ? (
        <div role="alert" className="flex flex-col items-start gap-3">
          <p className="text-body font-bold text-error-text">No pudimos cargar los reclamos.</p>
          <Button variant="outline" onClick={() => refetch()}>
            Reintentar
          </Button>
        </div>
      ) : null}

      {data && data.totalItems === 0 ? (
        <p role="status" className="text-body text-ink-muted">
          {filtered ? 'No hay reclamos con estos filtros.' : 'No hay reclamos pendientes.'}
        </p>
      ) : null}

      {data && data.items.length > 0 ? (
        <>
          <ComplaintTable complaints={data.items} onOpen={(complaint) => setOpenId(complaint.id)} />
          <Pagination page={data.page} totalPages={data.totalPages} onPageChange={(next) => show({ page: next })} />
        </>
      ) : null}

      <ComplaintDetailDialog
        complaintId={openId}
        onClose={() => setOpenId(null)}
        onAnswered={(complaint) => {
          setOpenId(null);
          setNotice(`Respuesta enviada a ${complaint.email}`);
        }}
      />

      {notice ? (
        <div className={NOTICE_POSITION}>
          <Notification variant="success" title={notice} onClose={() => setNotice(null)} />
        </div>
      ) : null}
    </div>
  );
}
