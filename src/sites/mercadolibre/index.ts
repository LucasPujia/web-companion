import type { SiteModule } from '@core/types';
import { bookmarksDirectLinkFeature } from './features/bookmarks-direct-link';

const features = [bookmarksDirectLinkFeature];

const mercadolibreSiteModule: SiteModule = {
  id: 'mercadolibre',
  name: 'MercadoLibre',
  features,
  enabledByDefault: true,
  async initialize(context) {
    context.logger.debug('MercadoLibre module initialized');
  }
};

export default mercadolibreSiteModule;
