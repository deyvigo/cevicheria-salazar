import { api } from '@/lib/api';

export interface HeroSlide {
  id: number;
  smallUrl: string;
  largeUrl: string;
}

export async function getHeroSlides(): Promise<HeroSlide[]> {
  const { data } = await api.get<HeroSlide[]>('/hero-slides');
  return data;
}
