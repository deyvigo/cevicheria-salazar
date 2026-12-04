import { useId, type FocusEvent } from 'react';
import { Link } from 'react-router-dom';
import { buttonClassName } from '@/components/button-class-name';
import { useCarousel } from '@/features/home/use-carousel';
import { useHeroSlides } from '@/features/home/use-hero-slides';

const HERO_INTERVAL_MS = 6000;

export function HomeHero() {
  const titleId = useId();
  const slides = useHeroSlides();
  const carousel = useCarousel(slides.length, HERO_INTERVAL_MS);
  const { paused, reducedMotion, goTo, togglePaused, hold } = carousel;
  // The list can shrink after the admin removes photos while the page stays open
  const index = slides.length > 0 ? carousel.index % slides.length : 0;

  function leaveFocus(event: FocusEvent<HTMLElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) hold(false);
  }

  return (
    <section
      aria-labelledby={titleId}
      className="relative isolate flex min-h-[60svh] items-center overflow-hidden bg-ink lg:min-h-[70svh]"
      onMouseEnter={() => hold(true)}
      onMouseLeave={() => hold(false)}
      onFocus={() => hold(true)}
      onBlur={leaveFocus}
    >
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        {slides.map((slide, slideIndex) => (
          <img
            key={slide.id}
            src={slide.largeUrl}
            srcSet={`${slide.smallUrl} 1200w, ${slide.largeUrl} 2000w`}
            sizes="100vw"
            alt=""
            loading={slideIndex === 0 ? 'eager' : 'lazy'}
            fetchPriority={slideIndex === 0 ? 'high' : 'low'}
            data-active={slideIndex === index}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 motion-reduce:transition-none ${
              slideIndex === index ? 'opacity-100' : 'opacity-0'
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-ink/60 lg:bg-transparent lg:bg-linear-to-r lg:from-ink/80 lg:via-ink/55 lg:to-ink/20" />
      </div>

      <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-5 px-6 py-16">
        <h1 id={titleId} className="max-w-xl font-display text-title-xl text-surface">
          El sabor del mar en cada plato
        </h1>
        <p className="max-w-xl text-body-lg text-surface">
          Ceviches y chicharrones preparados al momento. Haz tu pedido en minutos.
        </p>
        <Link to="/menu" className={buttonClassName('primary')}>
          Ver la carta
        </Link>
      </div>

      {slides.length > 1 ? (
        <div className="absolute right-0 bottom-4 left-0 mx-auto flex w-full max-w-6xl items-center gap-2 px-6">
          {slides.map((slide, slideIndex) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => goTo(slideIndex)}
              aria-label={`Ver foto ${slideIndex + 1} de ${slides.length}`}
              aria-current={slideIndex === index ? 'true' : undefined}
              className="flex h-8 items-center rounded-full px-1 focus-visible:shadow-focus focus-visible:outline-none"
            >
              <span
                className={`block h-2 rounded-full transition-all duration-300 motion-reduce:transition-none ${
                  slideIndex === index ? 'w-6 bg-surface' : 'w-2 bg-surface/50 hover:bg-surface/80'
                }`}
              />
            </button>
          ))}
          {reducedMotion ? null : (
            <button
              type="button"
              onClick={togglePaused}
              className="ml-2 min-h-8 rounded-md px-2 text-caption text-surface underline-offset-2 hover:underline focus-visible:shadow-focus focus-visible:outline-none"
            >
              {paused ? 'Reanudar fotos' : 'Pausar fotos'}
            </button>
          )}
        </div>
      ) : null}
    </section>
  );
}
