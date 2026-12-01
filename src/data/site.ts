import { profile } from './portfolio';

export const site = {
  brand: '<MMH />',
  title: 'MMH — Backend Developer Portfolio',
  description:
    'A backend engineering portfolio with demonstration case studies and technical writing on APIs, data, and reliability.',
  socialImage: '/images/social.png',
};

export const navigation = [
  { label: 'Home', section: 'home' },
  { label: 'About', section: 'about' },
  { label: 'Skills', section: 'skills' },
  { label: 'Experience', section: 'experience' },
  { label: 'Projects', section: 'projects' },
  { label: 'Blog', section: 'blog' },
  { label: 'Contact', section: 'contact' },
];

const vercelEnvironment = import.meta.env.VERCEL_ENV;
const preview = Boolean(
  vercelEnvironment && vercelEnvironment !== 'production',
);
const measurementId = import.meta.env.PUBLIC_GA_MEASUREMENT_ID ?? '';
export const analyticsId =
  import.meta.env.PROD &&
  (!preview || import.meta.env.PUBLIC_ENABLE_PREVIEW_ANALYTICS === 'true') &&
  import.meta.env.PUBLIC_ENABLE_ANALYTICS === 'true' &&
  /^G-[A-Z0-9]+$/.test(measurementId)
    ? measurementId
    : '';

export const indexing =
  import.meta.env.PROD &&
  !preview &&
  !profile.demo &&
  Boolean(import.meta.env.PUBLIC_SITE_URL) &&
  import.meta.env.PUBLIC_ENABLE_INDEXING === 'true';

export function webUrl(value?: string) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) &&
      !url.username &&
      !url.password
      ? url.href
      : undefined;
  } catch {
    return undefined;
  }
}
