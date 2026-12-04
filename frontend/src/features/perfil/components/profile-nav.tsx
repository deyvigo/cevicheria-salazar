import { NavLink } from 'react-router-dom';
import { SectionIcon } from '@/features/perfil/components/section-icon';
import { PROFILE_SECTIONS } from '@/features/perfil/profile-sections';

const ITEM_CLASSES =
  'flex min-h-12 w-full items-center gap-3 rounded-md px-4 text-left text-body focus-visible:shadow-focus focus-visible:outline-none';

export function ProfileNav() {
  return (
    <aside className="sticky top-6 hidden w-56 flex-none flex-col rounded-lg border border-border bg-surface p-2 md:flex">
      <nav aria-label="Perfil">
        <ul className="flex flex-col gap-1">
          {PROFILE_SECTIONS.map((section) => (
            <li key={section.path}>
              <NavLink
                to={`/perfil/${section.path}`}
                className={({ isActive }) =>
                  `${ITEM_CLASSES} ${
                    isActive ? 'bg-action-secondary font-bold text-ink' : 'text-ink hover:bg-surface-celeste'
                  }`
                }
              >
                <SectionIcon section={section.path} />
                {section.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
