import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getAdminBusiness, updateAdminBusiness, type AdminBusinessPayload } from '@/features/admin/admin-business-api';
import { BUSINESS_QUERY_KEY } from '@/lib/use-business-info';

export const ADMIN_BUSINESS_QUERY_KEY = ['admin', 'business'] as const;

export function useAdminBusiness() {
  return useQuery({ queryKey: ADMIN_BUSINESS_QUERY_KEY, queryFn: getAdminBusiness });
}

export function useUpdateAdminBusiness() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: AdminBusinessPayload) => updateAdminBusiness(payload),
    onSuccess: (saved) => {
      queryClient.setQueryData(ADMIN_BUSINESS_QUERY_KEY, saved);
      // The store footer of this same tab must not wait for its five-minute cache
      return queryClient.invalidateQueries({ queryKey: BUSINESS_QUERY_KEY });
    },
  });
}
