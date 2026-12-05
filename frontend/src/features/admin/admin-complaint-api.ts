import type { Page } from '@/features/catalogo/catalog-api';
import type { ComplaintType, DocumentType } from '@/features/reclamos/complaints-api';
import { api } from '@/lib/api';

export type ComplaintStatus = 'PENDIENTE' | 'RESPONDIDA';
export type ComplaintStatusFilter = ComplaintStatus | 'TODAS';

export interface AdminComplaintRow {
  id: number;
  code: string;
  createdAt: string;
  type: ComplaintType;
  consumerName: string;
  goodDescription: string;
  status: ComplaintStatus;
  dueDate: string;
  businessDaysLeft: number | null;
  respondedAt: string | null;
}

export interface AdminComplaintDetail {
  id: number;
  code: string;
  createdAt: string;
  type: ComplaintType;
  firstName: string;
  lastName: string;
  documentType: DocumentType;
  documentNumber: string;
  phone: string;
  email: string;
  minor: boolean;
  guardianName: string | null;
  guardianDocumentNumber: string | null;
  orderCode: string | null;
  goodDescription: string;
  claimedAmount: number | null;
  detail: string;
  request: string;
  status: ComplaintStatus;
  dueDate: string;
  businessDaysLeft: number | null;
  response: string | null;
  respondedAt: string | null;
  respondedBy: string | null;
}

export interface ComplaintListParams {
  page: number;
  status: ComplaintStatusFilter;
  type?: ComplaintType;
  q?: string;
}

export async function listAdminComplaints(params: ComplaintListParams): Promise<Page<AdminComplaintRow>> {
  const { data } = await api.get<Page<AdminComplaintRow>>('/admin/complaints', { params });
  return data;
}

export async function getAdminComplaint(id: number): Promise<AdminComplaintDetail> {
  const { data } = await api.get<AdminComplaintDetail>(`/admin/complaints/${id}`);
  return data;
}

export async function respondToComplaint(id: number, response: string): Promise<AdminComplaintDetail> {
  const { data } = await api.post<AdminComplaintDetail>(`/admin/complaints/${id}/response`, { response });
  return data;
}
