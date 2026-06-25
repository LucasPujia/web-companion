import type { SiteModule } from '@core/types';
import { lockNoteFeature } from './features/lock-note';

const features = [lockNoteFeature];

const googleKeepSiteModule: SiteModule = {
  id: 'googleKeep',
  name: 'Google Keep',
  matches(url) {
    return url.hostname === 'keep.google.com';
  },
  features,
  enabledByDefault: true,
  async initialize(context) {
    context.logger.debug('Google Keep module initialized');
  }
};

export default googleKeepSiteModule;