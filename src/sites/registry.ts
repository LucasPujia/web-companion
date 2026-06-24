import type { SiteRegistryEntry } from '@core/types';

export const siteRegistry: SiteRegistryEntry[] = [
  {
    id: 'github',
    name: 'GitHub',
    matches: (url) => url.hostname === 'github.com',
    loader: () => import('./github')
  },
  {
    id: 'jira',
    name: 'Jira',
    matches: (url) => url.hostname.includes('atlassian.net') || url.hostname.includes('jira'),
    loader: () => import('./jira')
  },
  {
    id: 'youtube',
    name: 'YouTube',
    matches: (url) => url.hostname === 'www.youtube.com' || url.hostname === 'youtube.com',
    loader: () => import('./youtube')
  }
];
