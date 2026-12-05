import type { SiteModule } from '@core/types';
import { SiteId } from '@core/types';
import { copyPrTitleFeature } from './features/copy-pr-title';
import { highlightStalePrFeature } from './features/highlight-stale-pr';
import { proteccionismFeature } from './features/proteccionism';
import { hideAgentsTabFeature } from './features/hide-agents-tab';

const features = [copyPrTitleFeature, highlightStalePrFeature, proteccionismFeature, hideAgentsTabFeature];

const githubSiteModule: SiteModule = {
  id: SiteId.GitHub,
  name: 'GitHub',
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
