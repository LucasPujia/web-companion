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
    id: 'mercadolibre',
    name: 'MercadoLibre',
    matches: (url) => url.hostname.includes('mercadolibre.com.ar'),
    loader: () => import('./mercadolibre')
  },
];
