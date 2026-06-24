import type { Feature } from '@core/types';
import { injectOnce, removeInjected, waitForElement } from '@shared/index';
import { githubSelectors } from '../selectors';

const BUTTON_ID = 'wc-copy-pr-title-btn';
const INJECT_KEY = 'github-copy-pr-title-button';

export const copyPrTitleFeature: Feature = {
  id: 'copyPrTitleButton',
  enabledByDefault: true,
  matches(url) {
    return /\/pull\//.test(url.pathname);
  },
  async initialize(context) {
    context.logger.debug('Initializing copy PR title feature');

    const actions = await waitForElement<HTMLElement>(githubSelectors.repositoryHeaderActions, {
      timeoutMs: 5000
    });

    if (document.getElementById(BUTTON_ID)) {
      return () => removeInjected(document, INJECT_KEY);
    }

    const button = injectOnce(actions, INJECT_KEY, () => {
      const element = document.createElement('button');
      element.id = BUTTON_ID;
      element.type = 'button';
      element.textContent = 'Copy PR title';
      element.style.marginLeft = '8px';
      element.style.padding = '4px 8px';
      element.style.border = '1px solid #d0d7de';
      element.style.borderRadius = '6px';
      element.style.background = '#f6f8fa';
      element.style.cursor = 'pointer';
      return element;
    });

    const onClick = async (): Promise<void> => {
      const titleNode = document.querySelector<HTMLElement>(githubSelectors.pullRequestTitle);
      const title = titleNode?.innerText.trim();
      if (!title) {
        return;
      }
      await navigator.clipboard.writeText(title);
      button.textContent = 'Copied';
      window.setTimeout(() => {
        button.textContent = 'Copy PR title';
      }, 1200);
    };

    button.addEventListener('click', onClick);

    return () => {
      button.removeEventListener('click', onClick);
      removeInjected(document, INJECT_KEY);
    };
  }
};
