import type { Feature } from '@core/types';
import { waitForElement } from '@shared/index';

const SELECTOR = '#nav-header-menu > ul > li > a.option-bookmarks.bookmarks-widget.modeless-box-trigger';
const BOOKMARKS_URL = 'https://myaccount.mercadolibre.com.ar/bookmarks/list';

export const bookmarksDirectLinkFeature: Feature = {
  id: 'bookmarksDirectLink',
  enabledByDefault: true,
  matches(url) {
    return url.hostname === 'www.mercadolibre.com.ar';
  },
  async initialize(context) {
    context.logger.debug('Initializing bookmarks direct link feature');

    const button = await waitForElement<HTMLAnchorElement>(SELECTOR, { timeoutMs: 5000 });
    if (!button) {
      return;
    }

    const onClick = (event: MouseEvent): void => {
      const url = button.getAttribute('href') || BOOKMARKS_URL;

      event.preventDefault();
      event.stopPropagation();
      const targetUrl = new URL(url, window.location.origin).href;
      window.open(targetUrl, '_blank');
    };

    button.addEventListener('click', onClick);

    return () => {
      button.removeEventListener('click', onClick);
    };
  }
};
