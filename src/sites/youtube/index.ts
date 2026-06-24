import type { SiteModule } from '@core/types';

const youtubeSiteModule: SiteModule = {
  id: 'youtube',
  name: 'YouTube',
  matches(url) {
    return url.hostname === 'www.youtube.com' || url.hostname === 'youtube.com';
  },
  features: [],
  enabledByDefault: true,
  async initialize() {
    // YouTube features are added independently under src/sites/youtube/features.
  }
};

export default youtubeSiteModule;
