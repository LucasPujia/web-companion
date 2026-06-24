import type { SiteModule } from '@core/types';

const jiraSiteModule: SiteModule = {
  id: 'jira',
  name: 'Jira',
  matches(url) {
    return url.hostname.includes('atlassian.net') || url.hostname.includes('jira');
  },
  features: [],
  enabledByDefault: true,
  defaultSettings: {
    copyIssueKeyButton: true
  },
  async initialize() {
    // Jira features are added independently under src/sites/jira/features.
  }
};

export default jiraSiteModule;
