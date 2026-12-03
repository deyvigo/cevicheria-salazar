export interface BusinessInfo {
  name: string;
  about: string;
  legalName?: string;
  ruc?: string;
  address?: string;
  phone?: string;
  hours?: string;
}

// Empty or missing values are skipped: the footer shows only what the business has provided
const fromEnv = (value: string | undefined) => value?.trim() || undefined;

export const BUSINESS_INFO: BusinessInfo = {
  name: 'Cevichería Salazar',
  about:
    'Cevichería Salazar prepara ceviches, chicharrones y bebidas para disfrutar en casa. Haz tu pedido en línea y recíbelo en tu puerta o pasa a recogerlo a nuestro local.',
  legalName: fromEnv(import.meta.env.VITE_BUSINESS_LEGAL_NAME),
  ruc: fromEnv(import.meta.env.VITE_BUSINESS_RUC),
  address: fromEnv(import.meta.env.VITE_BUSINESS_ADDRESS),
  phone: fromEnv(import.meta.env.VITE_BUSINESS_PHONE),
  hours: fromEnv(import.meta.env.VITE_BUSINESS_HOURS),
};
