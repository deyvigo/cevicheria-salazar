import type { HeroSlide } from '@/features/home/hero-api';
import { api } from '@/lib/api';

export interface HeroSlideItem {
  key: string;
  previewUrl: string;
  id?: number;
  small?: File;
  large?: File;
}

export async function getAdminHeroSlides(): Promise<HeroSlide[]> {
  const { data } = await api.get<HeroSlide[]>('/admin/hero-slides');
  return data;
}

export async function saveHeroSlides(items: HeroSlideItem[]): Promise<HeroSlide[]> {
  const form = new FormData();
  let nextFile = 0;
  const slides = items.map((item) => {
    if (item.id !== undefined) return { id: item.id };
    form.append('small', item.small as File);
    form.append('large', item.large as File);
    return { file: nextFile++ };
  });
  form.append('data', new Blob([JSON.stringify({ slides })], { type: 'application/json' }));
  const { data } = await api.put<HeroSlide[]>('/admin/hero-slides', form);
  return data;
}
