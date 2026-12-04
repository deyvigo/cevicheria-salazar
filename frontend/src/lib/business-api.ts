import { api } from '@/lib/api';

export interface BusinessInfoResponse {
  about: string | null;
  legalName: string | null;
  ruc: string | null;
  address: string | null;
  phone: string | null;
  hours: string | null;
}

export async function getBusinessInfo(): Promise<BusinessInfoResponse> {
  const { data } = await api.get<BusinessInfoResponse>('/business');
  return data;
}
