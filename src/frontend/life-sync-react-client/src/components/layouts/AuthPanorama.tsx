import { ChevronLeft, ChevronRight } from 'lucide-react';

import authPanorama from '@/assets/auth-panorama.svg';
import { AUTH_PANORAMA_SLIDES } from '@/components/layouts/authPanoramaSlides';
import { usePanoramaNavigation } from '@/components/layouts/usePanoramaNavigation';
import { useAppTranslations } from '@/hooks/useAppTranslations';
import { cn } from '@/lib/utils';

const TITLE_CLASSES =
  'm-0 text-[clamp(18px,4.7vw,21px)] leading-[1.18] font-[550] tracking-[-0.03em] text-foreground min-[651px]:text-[24px] min-[951px]:text-[clamp(23px,2.2vw,30px)]';
const DESCRIPTION_CLASSES =
  'm-0 mt-1 text-sm leading-[1.45] text-muted-foreground min-[651px]:text-base min-[951px]:mt-[7px]';

export const AuthPanorama = () => {
  const { translate } = useAppTranslations();
  const {
    slide,
    sceneRef,
    goToSlide,
    goToNext,
    goToPrevious,
    handleKeyDown,
    pointerHandlers,
  } = usePanoramaNavigation();

  const activeSlide = AUTH_PANORAMA_SLIDES[slide];

  const sceneTitle =
    slide === 0
      ? translate('auth-panorama-zoom-in-hint', {
          defaultValue: 'Select a scene to zoom in',
        })
      : translate('auth-panorama-zoom-out-hint', {
          defaultValue: 'Back to panorama',
        });

  return (
    <article
      aria-roledescription="carousel"
      aria-label={translate('auth-panorama-carousel-aria', {
        defaultValue: 'LifeSync overview',
      })}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="min-w-0 outline-none focus-visible:rounded-[var(--radius-lg)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring max-[950px]:mb-4 max-[950px]:border-b max-[950px]:border-border max-[950px]:pb-1.5 min-[651px]:max-[950px]:mb-5 min-[651px]:max-[950px]:pb-2 min-[951px]:col-start-1 min-[951px]:row-span-2 min-[951px]:row-start-1"
    >
      <div
        data-testid="auth-panorama-slide"
        {...pointerHandlers}
        className="touch-pan-y select-none"
      >
        <div
          ref={sceneRef}
          data-testid="auth-panorama-scene"
          data-slide={slide}
          title={sceneTitle}
          className={cn(
            'relative aspect-[1.94] w-full overflow-hidden rounded-[16px] bg-[#efd5ad] min-[951px]:aspect-[320/166] min-[951px]:rounded-[24px]',
            slide === 0 ? 'cursor-zoom-in' : 'cursor-zoom-out',
          )}
        >
          <img
            src={authPanorama}
            alt=""
            aria-hidden="true"
            draggable={false}
            data-testid="auth-panorama-art"
            style={{ transform: activeSlide.transform }}
            className="pointer-events-none block size-full origin-center object-cover transition-transform duration-[680ms] ease-[cubic-bezier(0.22,0.7,0.21,1)] motion-reduce:transition-none"
          />
        </div>

        <div className="mt-3 grid min-[951px]:mt-[22px]">
          {AUTH_PANORAMA_SLIDES.map((item) => (
            <div
              key={item.id}
              aria-hidden="true"
              className="invisible pointer-events-none col-start-1 row-start-1 select-none"
            >
              <span className={cn('block', TITLE_CLASSES)}>
                {translate(item.titleKey, { defaultValue: item.defaultTitle })}
              </span>
              <span className={cn('block', DESCRIPTION_CLASSES)}>
                {translate(item.descriptionKey, {
                  defaultValue: item.defaultDescription,
                })}
              </span>
            </div>
          ))}

          <div
            aria-live="polite"
            data-testid="auth-panorama-caption"
            className="col-start-1 row-start-1"
          >
            <h2 className={TITLE_CLASSES}>
              {translate(activeSlide.titleKey, {
                defaultValue: activeSlide.defaultTitle,
              })}
            </h2>
            <p className={DESCRIPTION_CLASSES}>
              {translate(activeSlide.descriptionKey, {
                defaultValue: activeSlide.defaultDescription,
              })}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-1 flex items-center gap-2 min-[951px]:mt-3">
        <div
          data-testid="auth-panorama-dots"
          className="mr-auto flex items-center"
        >
          {AUTH_PANORAMA_SLIDES.map((item, index) => {
            const isActive = index === slide;

            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isActive}
                aria-label={translate(item.dotLabelKey, {
                  defaultValue: item.defaultDotLabel,
                })}
                onClick={() => goToSlide(index)}
                className="grid h-10 w-7 cursor-pointer place-items-center rounded-[var(--radius-md)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'block h-[6px] rounded-full transition-all duration-200 motion-reduce:transition-none',
                    isActive
                      ? 'w-[20px] bg-primary'
                      : 'w-[6px] bg-input dark:bg-border-strong',
                  )}
                />
              </button>
            );
          })}
        </div>

        <button
          type="button"
          aria-label={translate('auth-panorama-prev', {
            defaultValue: 'Previous',
          })}
          onClick={goToPrevious}
          className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring min-[651px]:border min-[651px]:border-border dark:bg-surface"
        >
          <ChevronLeft className="size-[18px]" strokeWidth={1.75} />
        </button>

        <button
          type="button"
          aria-label={translate('auth-panorama-next', {
            defaultValue: 'Next',
          })}
          onClick={goToNext}
          className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring min-[651px]:border min-[651px]:border-border dark:bg-surface"
        >
          <ChevronRight className="size-[18px]" strokeWidth={1.75} />
        </button>
      </div>
    </article>
  );
};
