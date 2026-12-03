import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import type { Category } from '@/features/catalogo/catalog-api';

interface CategoryListProps {
  categories: Category[];
  // undefined means "Todos"; an unknown slug highlights nothing
  activeSlug?: string;
  searchTerm?: string;
}

export function CategoryList({ categories, activeSlug, searchTerm }: CategoryListProps) {
  const navRef = useRef<HTMLElement>(null);
  // The row scrolls sideways on mobile, so the active chip must not end up out of sight
  useEffect(() => {
    navRef.current?.querySelector('[aria-current="page"]')?.scrollIntoView?.({ inline: 'center', block: 'nearest' });
  }, [activeSlug, categories.length]);
  const suffix = searchTerm ? `?${new URLSearchParams({ q: searchTerm }).toString()}` : '';
  const items = [
    {
      key: 'todos',
      name: 'Todos',
      to: `/menu${suffix}`,
      active: activeSlug === undefined,
    },
    ...categories.map((category) => ({
      key: String(category.id),
      name: category.name,
      to: `/menu/${category.slug}${suffix}`,
      active: category.slug === activeSlug,
    })),
  ];

  return (
    <nav ref={navRef} aria-label="Categorías">
      <ul className="flex gap-2 overflow-x-auto [scrollbar-width:none] md:flex-col md:gap-1 md:overflow-visible md:rounded-lg md:border md:border-border md:bg-surface md:p-2 [&::-webkit-scrollbar]:hidden">
        {items.map((item) => (
          <li key={item.key}>
            <Link
              to={item.to}
              aria-current={item.active ? 'page' : undefined}
              className={`flex min-h-10 items-center rounded-full border px-4 text-body whitespace-nowrap focus-visible:shadow-focus focus-visible:outline-none md:min-h-12 md:rounded-md md:border-transparent ${
                item.active
                  ? 'border-action-secondary bg-action-secondary font-bold text-ink'
                  : 'border-border-strong bg-surface text-ink hover:bg-surface-celeste md:bg-transparent'
              }`}
            >
              {item.name}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
