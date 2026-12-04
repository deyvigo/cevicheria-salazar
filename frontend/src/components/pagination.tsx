import { Button } from '@/components/button';
import { ChevronLeftIcon } from '@/components/icons/chevron-left-icon';
import { ChevronRightIcon } from '@/components/icons/chevron-right-icon';

export interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

function visiblePages(page: number, totalPages: number): (number | 'gap')[] {
  const wanted = new Set([1, totalPages, page - 1, page, page + 1].filter((n) => n >= 1 && n <= totalPages));
  const sorted = [...wanted].sort((a, b) => a - b);
  const result: (number | 'gap')[] = [];
  sorted.forEach((n, index) => {
    if (index > 0 && n - sorted[index - 1] > 1) result.push('gap');
    result.push(n);
  });
  return result;
}

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav aria-label="Paginación" className="flex flex-wrap items-center justify-center gap-2">
      <Button variant="secondary" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
        <ChevronLeftIcon className="h-5 w-5 sm:hidden" />
        <span className="sr-only sm:not-sr-only">Anterior</span>
      </Button>
      {/* The numbered buttons don't fit in one row on a phone, so below sm the position is only stated */}
      <span className="px-2 text-body text-ink sm:hidden">
        Página {page} de {totalPages}
      </span>
      <div className="hidden sm:contents">
        {visiblePages(page, totalPages).map((item, index) =>
          item === 'gap' ? (
            <span key={`gap-${index}`} aria-hidden="true" className="px-1 text-ink-muted">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              aria-label={`Página ${item}`}
              aria-current={item === page ? 'page' : undefined}
              onClick={() => onPageChange(item)}
              className={`inline-flex min-h-12 min-w-12 items-center justify-center rounded-md px-3 text-button focus-visible:shadow-focus focus-visible:outline-none ${
                item === page ? 'bg-action text-on-action' : 'text-ink hover:bg-surface-celeste'
              }`}
            >
              {item}
            </button>
          ),
        )}
      </div>
      <Button variant="secondary" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
        <span className="sr-only sm:not-sr-only">Siguiente</span>
        <ChevronRightIcon className="h-5 w-5 sm:hidden" />
      </Button>
    </nav>
  );
}
