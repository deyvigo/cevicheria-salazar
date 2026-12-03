import { api } from '@/lib/api';

export type ComplaintType = 'RECLAMO' | 'QUEJA';
export type DocumentType = 'DNI' | 'CE' | 'PASAPORTE';

export interface ComplaintPayload {
  type: ComplaintType;
  firstName: string;
  lastName: string;
  documentType: DocumentType;
  documentNumber: string;
  phone: string;
  email: string;
  minor: boolean;
  guardianName?: string;
  guardianDocumentNumber?: string;
  orderCode?: string;
  goodDescription: string;
  claimedAmount?: number;
  detail: string;
  request: string;
  declaration: boolean;
  submissionId: string;
  website: string;
}

export interface Complaint {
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
}

export async function createComplaint(payload: ComplaintPayload): Promise<Complaint> {
  const { data } = await api.post<Complaint>('/complaints', payload);
  return data;
}
