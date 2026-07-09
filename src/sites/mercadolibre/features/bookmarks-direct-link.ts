import type { Feature } from '@core/types';
import { FeatureId } from '@core/types';
import { waitForElement } from '@shared/index';

const SELECTOR = '#nav-header-menu > ul > li > a.option-bookmarks.bookmarks-widget.modeless-box-trigger';
const BOOKMARKS_URL = 'https://myaccount.mercadolibre.com.ar/bookmarks/list';

export const bookmarksDirectLinkFeature: Feature = {
  id: FeatureId.BookmarksDirectLink,
  enabledByDefault: true,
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
      const target = (event.button === 1 || event.ctrlKey) ? '_blank' : '_self';
      window.open(targetUrl, target);
    };

    button.addEventListener('click', onClick);

    context.addCleanup(() => {
      button.removeEventListener('click', onClick);
    });
  }
};
