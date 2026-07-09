import type { SiteModule } from '@core/types';
import { SiteId } from '@core/types';
import { lockNoteFeature } from './features/lock-note';

const features = [lockNoteFeature];

const googleKeepSiteModule: SiteModule = {
  id: SiteId.GoogleKeep,
  name: 'Google Keep',
  features,
  enabledByDefault: true,
  async initialize(context) {
    context.logger.debug('Google Keep module initialized');
  }
};

export default googleKeepSiteModule;