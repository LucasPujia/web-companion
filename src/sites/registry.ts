import type { SiteRegistryEntry } from '@core/types';
import { SiteId } from '@core/types';

export const siteRegistry: SiteRegistryEntry[] = [
  {
    id: SiteId.GitHub,
    name: 'GitHub',
    matches: (url) => url.hostname === 'github.com',
    loader: () => import('./github')
  },
  {
    id: SiteId.GoogleKeep,
    name: 'Google Keep',
    matches: (url) => url.hostname === 'keep.google.com',
    loader: () => import('./google-keep')
  },
  {
    id: SiteId.MercadoLibre,
    name: 'MercadoLibre',
    matches: (url) => url.hostname.includes('mercadolibre.com.ar'),
    loader: () => import('./mercadolibre')
  },
];
