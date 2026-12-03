const DUE_DATE = new Intl.DateTimeFormat('es-PE', { day: 'numeric', month: 'short', year: 'numeric' });

// Days arrive as yyyy-mm-dd: building the date from its parts avoids a timezone shifting it a day back
export function formatDueDate(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  return DUE_DATE.format(new Date(year, month - 1, day));
}

export const DEADLINE_WARNING_DAYS = 3;

export type DeadlineLevel = 'late' | 'soon' | 'ok';

export function deadlineLevel(daysLeft: number): DeadlineLevel {
  if (daysLeft < 0) return 'late';
  return daysLeft <= DEADLINE_WARNING_DAYS ? 'soon' : 'ok';
}

export function deadlineText(daysLeft: number): string {
  if (daysLeft < 0) return 'Vencida';
  if (daysLeft === 0) return 'Vence hoy';
  return daysLeft === 1 ? 'Vence en 1 día' : `Vence en ${daysLeft} días`;
}

export const TYPE_LABELS = { RECLAMO: 'Reclamo', QUEJA: 'Queja' } as const;
export const STATUS_LABELS = { PENDIENTE: 'Pendiente', RESPONDIDA: 'Respondida' } as const;
