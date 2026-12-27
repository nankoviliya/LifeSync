import { useEffect, useState } from 'react';

/**
 * The part of the page that an on-screen keyboard leaves visible. `position:
 * fixed` and `dvh` ignore the keyboard on iOS Safari and Android Chrome.
 */
export const useVisibleViewport = () => {
  const [viewport, setViewport] = useState({
    top: 0,
    height: window.innerHeight,
  });

  useEffect(() => {
    const { visualViewport } = window;
    if (!visualViewport) return;

    const update = () => {
      const { offsetTop: top, height, scale } = visualViewport;
      const isPinchZoomed = scale > 1;

      if (!isPinchZoomed) setViewport({ top, height });
    };

    update();
    visualViewport.addEventListener('resize', update);
    visualViewport.addEventListener('scroll', update);

    return () => {
      visualViewport.removeEventListener('resize', update);
      visualViewport.removeEventListener('scroll', update);
    };
  }, []);

  return viewport;
};
