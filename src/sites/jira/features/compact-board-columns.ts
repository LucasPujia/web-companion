import type { Feature } from '@core/types';
import { FeatureId } from '@core/types';
import { applyStyles } from '@shared/index';
import styles from './compact-board-columns.css?raw';

const STYLE_ID = 'wc-jira-compact-board-columns-styles';

export const compactBoardColumnsFeature: Feature = {
  id: FeatureId.CompactBoardColumns,
  enabledByDefault: true,
  initialize(context) {
    context.logger.debug('Initializing compact Jira board columns feature');

    applyStyles(document, STYLE_ID, styles);

    context.addCleanup(() => {
      document.getElementById(STYLE_ID)?.remove();
    });
  }
};
