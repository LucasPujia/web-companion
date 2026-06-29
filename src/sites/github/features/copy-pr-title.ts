import type { Feature } from '@core/types';
import { applyStyles, createElement, injectOnce, removeInjected, waitForElement } from '@shared/index';
import copyPrTitleStyles from './copy-pr-title.css?raw';

const BUTTON_ID = 'wc-copy-pr-title-btn';
const INJECT_KEY = 'github-copy-pr-title-button';
const STYLE_ID = 'wc-copy-pr-title-styles';
const BUTTON_CLASS = 'wc-copy-pr-title-btn';
const HIDDEN_TEXTAREA_CLASS = 'wc-copy-pr-title-hidden-textarea';
const formattedPattern = /^.+\s*::\s*.+\s*::\s*.+$/; //  {texto1} :: {texto2} :: {numero1}

function findPRTitleElement(): HTMLElement | undefined {
  return Array.from(document.querySelectorAll('h1'))
    .map(node => node as HTMLElement)
    .filter(node => node.textContent?.includes('#'))
    .filter(node => formattedPattern.test(node.textContent))
    .shift();
}

function resolveButtonContainer(titleHeading: HTMLElement): HTMLElement {
  const directSpans = titleHeading.querySelectorAll(':scope > span');
  const secondSpan = directSpans[1];
  return (secondSpan as HTMLElement) ?? titleHeading;
}

function buildFormattedTitle(rawTitle: string): string {
  const parts = rawTitle.split(/\s*::\s*/).map((part) => part.trim()).filter(Boolean);
  if (parts.length >= 3) {
    const firstSegment = parts[0] ?? '';
    const thirdSegment = parts[2]?.split('#')[0]?.trim() ?? '';
    if (firstSegment && thirdSegment) {
      return `${firstSegment} :: ${thirdSegment}`;
    }
  }
  return rawTitle?.split('#')?.[0]?.trim() || rawTitle;
}

function buildShortPullRequestUrl(): string {
  const match = window.location.pathname.match(
    /^\/([^/]+)\/([^/]+)\/pull\/(\d+)(?:\/|$)/
  );
  if (match) {
    const owner = match[1];
    const repo = match[2];
    const pullNumber = match[3];
    return `${window.location.origin}/${owner}/${repo}/pull/${pullNumber}`;
  }

  return `${window.location.origin}${window.location.pathname}`;
}

async function copyText(text: string): Promise<void> {
  const fallbackCopy = (): void => {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.classList.add(HIDDEN_TEXTAREA_CLASS);

    document.body.prepend(textarea);
    const previousX = window.scrollX;
    const previousY = window.scrollY;

    textarea.focus();
    textarea.select();
    try {
      document.execCommand('copy');
    } finally {
      textarea.remove();
      window.scrollTo(previousX, previousY);
    }
  };

  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      fallbackCopy();
      return;
    }
  }

  fallbackCopy();
}

export const copyPrTitleFeature: Feature = {
  id: 'copyPrTitleButton',
  enabledByDefault: true,
  matches(url) {
    return /\/pull\//.test(url.pathname);
  },
  async initialize(context) {
    context.logger.debug('Initializing copy PR title feature');

    applyStyles(document, STYLE_ID, copyPrTitleStyles);

    const onClick = async (event: Event): Promise<void> => {
      const button = event.currentTarget as HTMLButtonElement;
      const title = findPRTitleElement()?.textContent?.trim();
      if (!title) return;

      const formattedTitle = buildFormattedTitle(title);
      const textToCopy = `${formattedTitle}\n${buildShortPullRequestUrl()}`;

      await copyText(textToCopy);
      button.textContent = '✅ Copied';
      window.setTimeout(() => {
        button.textContent = '📋 Copy';
      }, 1200);
    };

    const insertCopyButton = async (): Promise<void> => {
      const titleHeading = await waitForElement(() => findPRTitleElement(), { timeoutMs: 5000 });
      const titleContainer = resolveButtonContainer(titleHeading);
      const button = injectOnce(titleContainer, INJECT_KEY, () => {
        const element = createElement('button', BUTTON_ID);
        element.type = 'button';
        element.textContent = '📋 Copy';
        element.classList.add(BUTTON_CLASS);
        return element;
      });

      if (!button.dataset.wcCopyPrTitleBound) {
        button.dataset.wcCopyPrTitleBound = 'true';
        button.addEventListener('click', onClick);
      }
    };

    insertCopyButton();

    let isChecking = false;
    const insertCopyButtonIfNeeded = (): void => {
      if (isChecking || document.hidden || document.getElementById(BUTTON_ID)) {
        return;
      }

      isChecking = true;
      context.logger.debug('Checking for PR title element to insert copy button');
      insertCopyButton().finally(() => isChecking = false);
    };

    const intervalId = window.setInterval(insertCopyButtonIfNeeded, 1000);
    document.addEventListener('visibilitychange', insertCopyButtonIfNeeded);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', insertCopyButtonIfNeeded);
      removeInjected(document, INJECT_KEY);
    };
  }
};
