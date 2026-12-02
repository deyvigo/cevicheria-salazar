export interface BusinessInfo {
  name: string;
  about: string;
  legalName?: string;
  ruc?: string;
  address?: string;
  phone?: string;
  hours?: string;
}

// legalName, ruc, address, phone and hours are shown only once the business provides them
export const BUSINESS_INFO: BusinessInfo = {
  name: 'Cevichería Salazar',
  about:
    'Cevichería Salazar prepara ceviches, chicharrones y bebidas para disfrutar en casa. Haz tu pedido en línea y recíbelo en tu puerta o pasa a recogerlo a nuestro local.',
  hours: 'Lunes a Viernes: 10:00 a 20:00 hs. Sábados y Domingos: 10:00 a 14:00 hs.',
  phone: '(01) 8000-1234',
};
