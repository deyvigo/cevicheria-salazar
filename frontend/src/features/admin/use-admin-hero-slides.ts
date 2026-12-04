import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { getAdminHeroSlides, saveHeroSlides, type HeroSlideItem } from '@/features/admin/admin-hero-api';
import { HERO_SLIDES_QUERY_KEY } from '@/features/home/use-hero-slides';

export const ADMIN_HERO_SLIDES_QUERY_KEY = ['admin', 'hero-slides'] as const;

export function useAdminHeroSlides() {
  return useQuery({ queryKey: ADMIN_HERO_SLIDES_QUERY_KEY, queryFn: getAdminHeroSlides });
}

export function useSaveHeroSlides() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (items: HeroSlideItem[]) => saveHeroSlides(items),
    onSuccess: (saved) => {
      queryClient.setQueryData(ADMIN_HERO_SLIDES_QUERY_KEY, saved);
      return queryClient.invalidateQueries({ queryKey: HERO_SLIDES_QUERY_KEY });
    },
  });
}
