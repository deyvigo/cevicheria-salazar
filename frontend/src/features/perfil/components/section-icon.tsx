import type { ReactNode } from 'react';
import { Icon } from '@/components/icons/icon';
import { ORDERS_ICON_PATHS } from '@/features/perfil/components/orders-icon';
import { PERSON_ICON_PATHS } from '@/features/perfil/components/person-icon';
import { PIN_ICON_PATHS } from '@/features/perfil/components/pin-icon';
import type { PROFILE_SECTIONS } from '@/features/perfil/profile-sections';

const SECTION_ICONS: Record<(typeof PROFILE_SECTIONS)[number]['path'], ReactNode> = {
  'mi-informacion': PERSON_ICON_PATHS,
  'mis-direcciones': PIN_ICON_PATHS,
  'mis-pedidos': ORDERS_ICON_PATHS,
};

export function SectionIcon({ section }: { section: (typeof PROFILE_SECTIONS)[number]['path'] }) {
  return <Icon className="h-5 w-5">{SECTION_ICONS[section]}</Icon>;
}
