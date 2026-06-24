import type { Feature } from '@core/types';
import { removeInjected } from '@shared/index';

const STYLE_ID = 'wc-stale-pr-style';
const STYLE_KEY = 'github-stale-pr-style';

export const highlightStalePrFeature: Feature = {
  id: 'highlightStalePullRequests',
  enabledByDefault: true,
  matches(url) {
    return /\/pulls$/.test(url.pathname) || /\/issues$/.test(url.pathname);
  },
  initialize() {
    if (document.getElementById(STYLE_ID)) {
      return () => removeInjected(document, STYLE_KEY);
    }

    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.setAttribute('data-web-companion-key', STYLE_KEY);
    style.textContent = `
      .js-issue-row[data-hovercard-type="pull_request"] .opened-by a.Link--muted {
        color: #9a6700 !important;
        font-weight: 600;
      }
    `;
    document.head.append(style);

    return () => removeInjected(document, STYLE_KEY);
  }
};
