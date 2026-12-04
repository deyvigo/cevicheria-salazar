import { api } from '@/lib/api';

export interface AdminBusiness {
  about: string | null;
  legalName: string | null;
  ruc: string | null;
  address: string | null;
  phone: string | null;
  hours: string | null;
  complaintsEmail: string | null;
}

export type AdminBusinessPayload = { [K in keyof AdminBusiness]: string };

export async function getAdminBusiness(): Promise<AdminBusiness> {
  const { data } = await api.get<AdminBusiness>('/admin/business');
  return data;
}

export async function updateAdminBusiness(payload: AdminBusinessPayload): Promise<AdminBusiness> {
  const { data } = await api.put<AdminBusiness>('/admin/business', payload);
  return data;
}
