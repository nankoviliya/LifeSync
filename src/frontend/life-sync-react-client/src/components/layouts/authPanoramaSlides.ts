export interface AuthPanoramaSlide {
  id: 'overview' | 'remember' | 'balance' | 'plans';
  titleKey: string;
  defaultTitle: string;
  descriptionKey: string;
  defaultDescription: string;
  dotLabelKey: string;
  defaultDotLabel: string;
  transform: string;
}

const createSlide = (
  id: AuthPanoramaSlide['id'],
  defaultDotLabel: string,
  defaultTitle: string,
  defaultDescription: string,
  transform: string,
): AuthPanoramaSlide => ({
  id,
  titleKey: `auth-panorama-${id}-title`,
  defaultTitle,
  descriptionKey: `auth-panorama-${id}-desc`,
  defaultDescription,
  dotLabelKey: `auth-panorama-dot-${id}`,
  defaultDotLabel,
  transform,
});

export const AUTH_PANORAMA_SLIDES: readonly AuthPanoramaSlide[] = [
  createSlide(
    'overview',
    'Overview',
    'Your life, in one place',
    'A little more clarity in your day.',
    'none',
  ),
  createSlide(
    'remember',
    'Remember',
    'Remember what matters',
    'Keep the details you’ll want to come back to.',
    'translate(69%, -26%) scale(2.42)',
  ),
  createSlide(
    'balance',
    'Balance',
    'Know where you stand',
    'Check your balance and see where your money went.',
    'translate(3%, -25%) scale(2.45)',
  ),
  createSlide(
    'plans',
    'Plans',
    'Make time for what’s next',
    'Finish the small things and get back to your plans.',
    'translate(-70%, -20%) scale(2.42)',
  ),
];

export const getSceneIndexFromNormalizedX = (normalizedX: number): number => {
  if (normalizedX < 0.3) return 1;
  if (normalizedX < 0.61) return 2;
  return 3;
};
