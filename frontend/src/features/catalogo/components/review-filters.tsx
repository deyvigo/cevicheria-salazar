import type { ReviewFilter } from '@/features/catalogo/catalog-api';

const OPTIONS: { value: ReviewFilter; label: string }[] = [
  { value: 'all', label: 'Todas' },
  { value: 'positive', label: 'Positivas' },
  { value: 'neutral', label: 'Neutras' },
  { value: 'negative', label: 'Negativas' },
];

interface ReviewFiltersProps {
  value: ReviewFilter;
  onChange: (value: ReviewFilter) => void;
}

export function ReviewFilters({ value, onChange }: ReviewFiltersProps) {
  return (
    <div role="group" aria-label="Filtrar reseñas" className="-mx-6 flex gap-2 overflow-x-auto px-6 [scrollbar-width:none] md:mx-0 md:flex-wrap md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`min-h-10 flex-none rounded-md border px-4 whitespace-nowrap text-body focus-visible:shadow-focus focus-visible:outline-none ${
            value === option.value
              ? 'border-celeste-800 bg-celeste-100 font-bold text-ink'
              : 'border-border-strong bg-transparent text-ink hover:bg-surface-celeste'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
