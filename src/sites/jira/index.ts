import type { SiteModule } from '@core/types';
import { SiteId } from '@core/types';
import { compactBoardColumnsFeature } from './features/compact-board-columns';

const features = [compactBoardColumnsFeature];

const jiraSiteModule: SiteModule = {
  id: SiteId.Jira,
  name: 'Jira',
  features,
  enabledByDefault: true
};

export default jiraSiteModule;
