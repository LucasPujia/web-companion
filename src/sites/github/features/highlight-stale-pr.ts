import type { Feature } from '@core/types';
import { FeatureId } from '@core/types';
import { createElement, removeInjected } from '@shared/index';

const STYLE_ID = 'wc-stale-pr-style';
const STYLE_KEY = 'github-stale-pr-style';

export const highlightStalePrFeature: Feature = {
  id: FeatureId.HighlightStalePullRequests,
  enabledByDefault: true,
  matches(url) {
    return /\/pulls$/.test(url.pathname) || /\/issues$/.test(url.pathname);
  },
  initialize() {
    if (document.getElementById(STYLE_ID)) {
      return;
    }

    const style = createElement('style', STYLE_ID); 
    style.setAttribute('data-web-companion-key', STYLE_KEY);
    style.textContent = `
      .js-issue-row[data-hovercard-type="pull_request"] .opened-by a.Link--muted {
        color: #9a6700 !important;
        font-weight: 600;
      }
    `;
    document.head.append(style);
  },
  async destroy() {
    removeInjected(document, STYLE_KEY);
  }
};
