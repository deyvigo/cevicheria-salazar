import { deadlineLevel, deadlineText, formatDueDate } from '@/features/admin/complaint-format';

const LEVEL_CLASSES = {
  late: 'bg-error-surface text-error-text',
  soon: 'bg-warning-surface text-warning-text',
  ok: 'text-ink-muted',
} as const;

interface ComplaintDeadlineProps {
  dueDate: string;
  daysLeft: number | null;
}

export function ComplaintDeadline({ dueDate, daysLeft }: ComplaintDeadlineProps) {
  if (daysLeft === null) return <span className="text-ink-muted">—</span>;
  return (
    <div className="flex flex-col items-start gap-1">
      <span
        className={`inline-block rounded-full px-3 py-1 text-caption whitespace-nowrap ${LEVEL_CLASSES[deadlineLevel(daysLeft)]}`}
      >
        {deadlineText(daysLeft)}
      </span>
      <span className="text-body-sm text-ink-muted">Hasta el {formatDueDate(dueDate)}</span>
    </div>
  );
}
