import { useState, type FormEvent } from 'react';
import { SearchIcon } from '@/components/icons/search-icon';
import type { ComplaintStatusFilter } from '@/features/admin/admin-complaint-api';
import { FilterSelect } from '@/features/admin/components/filter-select';
import type { ComplaintType } from '@/features/reclamos/complaints-api';

interface ComplaintFiltersProps {
  status: ComplaintStatusFilter;
  type: ComplaintType | '';
  q: string;
  onStatus: (status: ComplaintStatusFilter) => void;
  onType: (type: ComplaintType | '') => void;
  onSearch: (term: string) => void;
}

export function ComplaintFilters({ status, type, q, onStatus, onType, onSearch }: ComplaintFiltersProps) {
  const [value, setValue] = useState(q);

  function submit(event: FormEvent) {
    event.preventDefault();
    onSearch(value.trim());
  }

  return (
    <div className="flex flex-wrap items-end gap-4">
      <FilterSelect label="Estado" value={status} onChange={(next) => onStatus(next as ComplaintStatusFilter)}>
        <option value="PENDIENTE">Pendientes</option>
        <option value="RESPONDIDA">Respondidas</option>
        <option value="TODAS">Todas</option>
      </FilterSelect>
      <FilterSelect label="Tipo" value={type} onChange={(next) => onType(next as ComplaintType | '')}>
        <option value="">Todos</option>
        <option value="RECLAMO">Reclamos</option>
        <option value="QUEJA">Quejas</option>
      </FilterSelect>
      <form role="search" onSubmit={submit} className="relative flex min-w-64 flex-1 items-center">
        <input
          type="search"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          maxLength={100}
          placeholder="Buscar por hoja, nombre, documento o correo"
          aria-label="Buscar reclamos"
          className="h-12 w-full rounded-md border border-border-strong pr-12 pl-4 text-body text-ink placeholder:text-ink-subtle focus:border-focus-ring focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Buscar"
          className="absolute right-1 flex h-10 w-10 items-center justify-center rounded-md text-ink-muted hover:text-ink focus-visible:shadow-focus focus-visible:outline-none"
        >
          <SearchIcon />
        </button>
      </form>
    </div>
  );
}
