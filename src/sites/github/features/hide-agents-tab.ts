import type { Feature } from '@core/types';
import { FeatureId } from '@core/types';
import { applyStyles } from '@shared/index';
import styles from './hide-agents-tab.css?raw';

const STYLE_ID = 'wc-github-hide-agents-tab-styles';

export const hideAgentsTabFeature: Feature = {
  id: FeatureId.HideAgentsTab,
  enabledByDefault: true,
  initialize(context) {
    context.logger.debug('Initializing hide Agents tab feature');

    applyStyles(document, STYLE_ID, styles);

    context.addCleanup(() => {
      document.getElementById(STYLE_ID)?.remove();
    });
  }
};
