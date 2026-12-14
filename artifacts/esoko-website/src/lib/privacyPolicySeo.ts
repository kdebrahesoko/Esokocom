import { SITE_URL } from './companySeo';

export const PRIVACY_TITLE = 'Privacy Policy | Esoko — Website Data Use';
export const PRIVACY_DESCRIPTION =
  'Read how Esoko uses and protects information submitted through its current website, including contact and demo requests, job applications, CVs, retention, and privacy requests.';
export const PRIVACY_URL = `${SITE_URL}/legal/privacy-policy`;
export const PRIVACY_IMAGE = `${SITE_URL}/hero-slide-1.jpg`;

export const PRIVACY_META = [
  ['name', 'description', PRIVACY_DESCRIPTION],
  ['property', 'og:title', PRIVACY_TITLE],
  ['property', 'og:description', PRIVACY_DESCRIPTION],
  ['property', 'og:type', 'website'],
  ['property', 'og:url', PRIVACY_URL],
  ['property', 'og:image', PRIVACY_IMAGE],
  ['name', 'twitter:card', 'summary_large_image'],
  ['name', 'twitter:title', PRIVACY_TITLE],
  ['name', 'twitter:description', PRIVACY_DESCRIPTION],
  ['name', 'twitter:image', PRIVACY_IMAGE],
] as const;
