import { isAxiosError } from 'axios';
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Button } from '@/components/button';
import { CloseIcon } from '@/components/icons/close-icon';
import { Notification } from '@/components/notification';
import { NOTICE_POSITION } from '@/components/notice-position';
import type { HeroSlideItem } from '@/features/admin/admin-hero-api';
import { optimizeImage } from '@/features/admin/optimize-image';
import { useAdminHeroSlides, useSaveHeroSlides } from '@/features/admin/use-admin-hero-slides';
import type { HeroSlide } from '@/features/home/hero-api';
import type { ApiErrorResponse } from '@/lib/api';

const MAX_SLIDES = 8;
const SMALL_WIDTH = 1200;
const LARGE_WIDTH = 2000;
// Chosen files may be large because they are shrunk before upload; what is uploaded must fit the server limit
const MAX_SOURCE_BYTES = 20 * 1024 * 1024;
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp'];

function fromSaved(slides: HeroSlide[]): HeroSlideItem[] {
  return slides.map((slide) => ({ key: `saved-${slide.id}`, id: slide.id, previewUrl: slide.smallUrl }));
}

function sameAsSaved(items: HeroSlideItem[], saved: HeroSlide[]): boolean {
  return items.length === saved.length && items.every((item, index) => item.id === saved[index].id);
}

function names(files: string[]): string {
  return files.join(', ');
}

export function AdminHeroPage() {
  const { data, isPending, isError, refetch } = useAdminHeroSlides();
  const save = useSaveHeroSlides();
  const [items, setItems] = useState<HeroSlideItem[]>([]);
  const latestItems = useRef(items);
  const previews = useRef(new Set<string>());
  const mounted = useRef(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const [preparing, setPreparing] = useState(false);
  const [problems, setProblems] = useState<string[]>([]);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState('');
  const [dragging, setDragging] = useState<number | null>(null);
  const [notice, setNotice] = useState(false);

  useEffect(() => {
    latestItems.current = items;
  }, [items]);

  useEffect(() => {
    const urls = previews.current;
    mounted.current = true;
    return () => {
      mounted.current = false;
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  function releasePreviews(list: HeroSlideItem[]) {
    list.forEach((item) => {
      if (item.id === undefined) {
        URL.revokeObjectURL(item.previewUrl);
        previews.current.delete(item.previewUrl);
      }
    });
  }

  function resetTo(saved: HeroSlide[]) {
    releasePreviews(latestItems.current);
    setItems(fromSaved(saved));
    setProblems([]);
    setSaveError(null);
    setAnnouncement('');
  }

  useEffect(() => {
    if (data) resetTo(data);
    // resetTo only reads refs and setters; the list must follow the saved data only
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  async function addFiles(event: ChangeEvent<HTMLInputElement>) {
    const chosen = Array.from(event.target.files ?? []);
    event.target.value = '';
    const found: string[] = [];
    const wrongFormat = chosen.filter((file) => !ACCEPTED.includes(file.type) || file.size > MAX_SOURCE_BYTES);
    if (wrongFormat.length > 0) found.push(`Solo JPG, PNG o WebP de hasta 20 MB: ${names(wrongFormat.map((f) => f.name))}.`);
    const valid = chosen.filter((file) => !wrongFormat.includes(file));
    const room = Math.max(MAX_SLIDES - items.length, 0);
    if (valid.length > room) {
      const left = valid.length - room;
      found.push(`El carrusel admite hasta ${MAX_SLIDES} fotos: ${left === 1 ? 'una quedó fuera' : `${left} quedaron fuera`}.`);
    }
    setProblems(found);
    const pending = valid.slice(0, room);
    if (pending.length === 0) return;

    setPreparing(true);
    const prepared: HeroSlideItem[] = [];
    const unreadable: string[] = [];
    const tooHeavy: string[] = [];
    // One at a time: several full-size phone photos decoded at once can exhaust a phone's memory
    for (const file of pending) {
      try {
        const small = await optimizeImage(file, SMALL_WIDTH);
        const large = await optimizeImage(file, LARGE_WIDTH);
        if (small.size > MAX_UPLOAD_BYTES || large.size > MAX_UPLOAD_BYTES) {
          tooHeavy.push(file.name);
        } else {
          const previewUrl = URL.createObjectURL(small);
          previews.current.add(previewUrl);
          prepared.push({ key: `new-${crypto.randomUUID()}`, previewUrl, small, large });
        }
      } catch {
        unreadable.push(file.name);
      }
      if (!mounted.current) return;
    }
    setPreparing(false);
    if (unreadable.length > 0) found.push(`No pudimos leer: ${names(unreadable)}.`);
    if (tooHeavy.length > 0) found.push(`No pudimos reducir lo suficiente: ${names(tooHeavy)}. Elige fotos de hasta 5 MB.`);
    setProblems([...found]);

    // The admin may have removed or reordered photos while these were being prepared
    const current = latestItems.current;
    const added = prepared.slice(0, Math.max(MAX_SLIDES - current.length, 0));
    releasePreviews(prepared.slice(added.length));
    if (added.length > 0) setItems([...current, ...added]);
  }

  function moveTo(from: number, to: number) {
    if (from === to || to < 0 || to >= items.length) return;
    const next = [...items];
    next.splice(to, 0, next.splice(from, 1)[0]);
    setItems(next);
    setAnnouncement(`Foto movida a la posición ${to + 1} de ${next.length}.`);
  }

  function remove(index: number) {
    releasePreviews([items[index]]);
    const next = items.filter((_, position) => position !== index);
    setItems(next);
    setAnnouncement(`Foto quitada. Quedan ${next.length}.`);
  }

  async function handleSave() {
    setSaveError(null);
    setNotice(false);
    try {
      await save.mutateAsync(items);
      setNotice(true);
    } catch (error) {
      const fieldError = isAxiosError<ApiErrorResponse>(error) ? error.response?.data.fieldErrors?.[0] : undefined;
      setSaveError(fieldError?.message ?? 'No pudimos guardar el carrusel. Intenta de nuevo.');
    }
  }

  const dirty = data ? !sameAsSaved(items, data) : false;
  const full = items.length >= MAX_SLIDES;
  const busy = preparing || save.isPending;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="font-display text-ink text-title-lg">Carrusel de inicio</h1>
        <p className="text-body text-ink-muted">
          Fotos de la portada de la tienda, en este orden. Arrastra una foto o usa Alt y las flechas para moverla.
        </p>
      </div>

      {isPending ? <p className="text-body text-ink-muted">Cargando las fotos...</p> : null}

      {isError ? (
        <div role="alert" className="flex flex-col items-start gap-3">
          <p className="text-body font-bold text-error-text">No pudimos cargar las fotos del carrusel.</p>
          <Button variant="outline" onClick={() => refetch()}>
            Reintentar
          </Button>
        </div>
      ) : null}

      {data ? (
        <>
          {items.length === 0 ? (
            <p className="text-body text-ink-muted">
              Aún no hay fotos en el carrusel. Agrega al menos una para mostrarla en la página de inicio.
            </p>
          ) : null}
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, index) => (
              <li
                key={item.key}
                draggable
                tabIndex={0}
                aria-label={`Foto ${index + 1} de ${items.length}, arrastra o usa Alt y las flechas para moverla`}
                onDragStart={(event) => {
                  if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
                  setDragging(index);
                }}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  if (dragging !== null) moveTo(dragging, index);
                  setDragging(null);
                }}
                onDragEnd={() => setDragging(null)}
                onKeyDown={(event) => {
                  if (!event.altKey) return;
                  const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key];
                  if (step === undefined) return;
                  event.preventDefault();
                  moveTo(index, index + step);
                }}
                className={`group relative cursor-grab rounded-md focus-visible:shadow-focus focus-visible:outline-none ${
                  dragging === index ? 'opacity-40' : ''
                }`}
              >
                <img
                  src={item.previewUrl}
                  alt={`Foto ${index + 1}`}
                  draggable={false}
                  className="aspect-video w-full rounded-md bg-surface-celeste object-cover"
                />
                <span className="absolute top-2 left-2 flex h-7 min-w-7 items-center justify-center rounded-full bg-surface px-2 text-label text-ink shadow-md">
                  {index + 1}
                </span>
                {item.id === undefined ? (
                  <span className="absolute bottom-2 left-2 rounded-full bg-surface px-2 py-0.5 text-caption text-ink">
                    Sin guardar
                  </span>
                ) : null}
                <button
                  type="button"
                  onClick={() => remove(index)}
                  disabled={items.length <= 1 || busy}
                  aria-label={`Quitar foto ${index + 1}`}
                  title={items.length <= 1 ? 'El carrusel necesita al menos una foto' : undefined}
                  className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-surface text-ink opacity-0 shadow-md group-focus-within:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100 focus-visible:shadow-focus focus-visible:outline-none disabled:hidden"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
          <p aria-live="polite" className="sr-only">
            {announcement}
          </p>

          <input
            ref={inputRef}
            type="file"
            multiple
            accept={ACCEPTED.join(',')}
            aria-label="Archivos de foto"
            tabIndex={-1}
            className="sr-only"
            onChange={(event) => void addFiles(event)}
          />
          <div className="flex flex-wrap items-center gap-3">
            <Button type="button" variant="outline" disabled={full || busy} onClick={() => inputRef.current?.click()}>
              Agregar fotos
            </Button>
            <span aria-live="polite" className="text-body-sm text-ink-muted">
              {preparing ? 'Preparando fotos…' : full ? `Máximo ${MAX_SLIDES} fotos` : `${items.length} de ${MAX_SLIDES}`}
            </span>
          </div>
          {problems.map((problem) => (
            <p key={problem} className="text-body-sm font-bold text-error-text">
              {problem}
            </p>
          ))}

          {saveError ? (
            <p role="alert" className="text-body-sm font-bold text-error-text">
              {saveError}
            </p>
          ) : null}
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button type="button" disabled={!dirty || busy} onClick={() => void handleSave()} className="w-full sm:w-auto">
              {save.isPending ? 'Guardando…' : 'Guardar'}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={!dirty || busy}
              onClick={() => resetTo(data)}
              className="w-full sm:w-auto"
            >
              Descartar cambios
            </Button>
          </div>
        </>
      ) : null}

      {notice ? (
        <div className={NOTICE_POSITION}>
          <Notification variant="success" title="Carrusel actualizado" onClose={() => setNotice(false)} />
        </div>
      ) : null}
    </div>
  );
}
