import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  getAdminComplaint,
  listAdminComplaints,
  respondToComplaint,
  type ComplaintListParams,
} from '@/features/admin/admin-complaint-api';

const COMPLAINTS_KEY = ['admin', 'complaints'] as const;

export function useAdminComplaints(params: ComplaintListParams) {
  return useQuery({
    queryKey: [...COMPLAINTS_KEY, 'list', params],
    queryFn: () => listAdminComplaints(params),
    placeholderData: keepPreviousData,
  });
}

export function useAdminComplaint(id: number | null) {
  return useQuery({
    queryKey: [...COMPLAINTS_KEY, 'detail', id],
    queryFn: () => getAdminComplaint(id!),
    enabled: id !== null,
  });
}

export function useRespondToComplaint() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, response }: { id: number; response: string }) => respondToComplaint(id, response),
    onSettled: () => client.invalidateQueries({ queryKey: COMPLAINTS_KEY }),
  });
}
