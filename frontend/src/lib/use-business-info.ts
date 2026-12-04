import { useQuery } from '@tanstack/react-query';
import { getBusinessInfo, type BusinessInfoResponse } from '@/lib/business-api';
import { BUSINESS_NAME, DEFAULT_ABOUT, DEFAULT_BUSINESS_INFO, type BusinessInfo } from '@/lib/business-info';

export const BUSINESS_QUERY_KEY = ['business'] as const;

function toInfo(data: BusinessInfoResponse): BusinessInfo {
  return {
    name: BUSINESS_NAME,
    about: data.about || DEFAULT_ABOUT,
    legalName: data.legalName || undefined,
    ruc: data.ruc || undefined,
    address: data.address || undefined,
    phone: data.phone || undefined,
    hours: data.hours || undefined,
  };
}

export function useBusinessInfo(): BusinessInfo {
  const { data } = useQuery({
    queryKey: BUSINESS_QUERY_KEY,
    queryFn: getBusinessInfo,
    staleTime: 5 * 60_000,
  });
  return data ? toInfo(data) : DEFAULT_BUSINESS_INFO;
}
