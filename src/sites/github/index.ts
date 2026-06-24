import type { SiteModule } from '@core/types';
import { copyPrTitleFeature } from './features/copy-pr-title';
import { highlightStalePrFeature } from './features/highlight-stale-pr';

const features = [copyPrTitleFeature, highlightStalePrFeature];

const githubSiteModule: SiteModule = {
  id: 'github',
  name: 'GitHub',
  matches(url) {
    return url.hostname === 'github.com';
  },
  features,
  enabledByDefault: true,
  defaultSettings: {
    compactPullRequests: true
  },
  async initialize(context) {
    context.logger.debug('GitHub module initialized');
  },
  async destroy() {
    // Site-wide teardown hook for future integrations.
  }
};

export default githubSiteModule;
