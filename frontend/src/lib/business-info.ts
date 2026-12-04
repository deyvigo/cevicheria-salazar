export interface BusinessInfo {
  name: string;
  about: string;
  legalName?: string;
  ruc?: string;
  address?: string;
  phone?: string;
  hours?: string;
}

export const BUSINESS_NAME = 'Cevichería Salazar';

export const DEFAULT_ABOUT =
  'Cevichería Salazar prepara ceviches, chicharrones y bebidas para disfrutar en casa. Haz tu pedido en línea y recíbelo en tu puerta o pasa a recogerlo a nuestro local.';

// Shown while the details load or when they can't be loaded: never invent legal data
export const DEFAULT_BUSINESS_INFO: BusinessInfo = { name: BUSINESS_NAME, about: DEFAULT_ABOUT };
