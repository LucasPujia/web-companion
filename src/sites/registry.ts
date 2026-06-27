import type { SiteRegistryEntry } from '@core/types';

export const siteRegistry: SiteRegistryEntry[] = [
  {
    id: 'github',
    name: 'GitHub',
    matches: (url) => url.hostname === 'github.com',
    loader: () => import('./github')
  },
  {
    id: 'googleKeep',
    name: 'Google Keep',
    matches: (url) => url.hostname === 'keep.google.com',
    loader: () => import('./google-keep')
  },
  {
    id: 'jira',
    name: 'Jira',
    matches: (url) => url.hostname.includes('atlassian.net') || url.hostname.includes('jira'),
    loader: () => import('./jira')
  },
  {
    id: 'mercadolibre',
    name: 'MercadoLibre',
    matches: (url) => url.hostname.includes('mercadolibre.com.ar'),
    loader: () => import('./mercadolibre')
  },
  {
    id: 'youtube',
    name: 'YouTube',
    matches: (url) => url.hostname === 'www.youtube.com' || url.hostname === 'youtube.com',
    loader: () => import('./youtube')
  }
];
