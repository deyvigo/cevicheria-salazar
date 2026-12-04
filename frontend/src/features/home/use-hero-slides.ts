import { useQuery } from '@tanstack/react-query';
import { getHeroSlides, type HeroSlide } from '@/features/home/hero-api';

export const HERO_SLIDES_QUERY_KEY = ['hero-slides'] as const;

const NO_SLIDES: HeroSlide[] = [];

export function useHeroSlides(): HeroSlide[] {
  const { data } = useQuery({ queryKey: HERO_SLIDES_QUERY_KEY, queryFn: getHeroSlides, staleTime: 5 * 60_000 });
  return data ?? NO_SLIDES;
}
