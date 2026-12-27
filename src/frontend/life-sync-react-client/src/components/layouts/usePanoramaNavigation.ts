import { KeyboardEvent, PointerEvent, useRef, useState } from 'react';

import {
  AUTH_PANORAMA_SLIDES,
  getSceneIndexFromNormalizedX,
} from '@/components/layouts/authPanoramaSlides';

const SLIDE_COUNT = AUTH_PANORAMA_SLIDES.length;
const TAP_DISTANCE_LIMIT_PX = 9;
const SWIPE_MIN_DISTANCE_PX = 32;
const SWIPE_HORIZONTAL_RATIO = 1.3;

export const usePanoramaNavigation = () => {
  const [slide, setSlide] = useState(0);
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const pointerOriginRef = useRef<{ x: number; y: number } | null>(null);

  const goToSlide = (nextIndex: number) => {
    setSlide(((nextIndex % SLIDE_COUNT) + SLIDE_COUNT) % SLIDE_COUNT);
  };

  const goToNext = () => goToSlide(slide + 1);
  const goToPrevious = () => goToSlide(slide - 1);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Escape' || event.key === 'Home') {
      goToSlide(0);
      return;
    }

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goToNext();
      return;
    }

    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goToPrevious();
    }
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.isPrimary || event.button !== 0) return;

    pointerOriginRef.current = { x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const origin = pointerOriginRef.current;
    if (!origin) return;

    pointerOriginRef.current = null;

    const dx = event.clientX - origin.x;
    const dy = event.clientY - origin.y;
    const sceneRect = sceneRef.current?.getBoundingClientRect();

    if (sceneRect && Math.hypot(dx, dy) < TAP_DISTANCE_LIMIT_PX) {
      const normalizedX = (origin.x - sceneRect.left) / sceneRect.width;
      const normalizedY = (origin.y - sceneRect.top) / sceneRect.height;

      if (
        normalizedX >= 0 &&
        normalizedX <= 1 &&
        normalizedY >= 0 &&
        normalizedY <= 1
      ) {
        goToSlide(slide === 0 ? getSceneIndexFromNormalizedX(normalizedX) : 0);
        return;
      }
    }

    if (
      Math.abs(dx) > SWIPE_MIN_DISTANCE_PX &&
      Math.abs(dx) > Math.abs(dy) * SWIPE_HORIZONTAL_RATIO
    ) {
      if (dx < 0) goToNext();
      else goToPrevious();
    }
  };

  const handlePointerCancel = () => {
    pointerOriginRef.current = null;
  };

  return {
    slide,
    sceneRef,
    goToSlide,
    goToNext,
    goToPrevious,
    handleKeyDown,
    pointerHandlers: {
      onPointerDown: handlePointerDown,
      onPointerUp: handlePointerUp,
      onPointerCancel: handlePointerCancel,
    },
  };
};
