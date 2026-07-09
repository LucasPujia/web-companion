import type { Feature } from '@core/types';
import { applyStyles, createElement, initializeRecurringInjectedButton, removeInjected } from '@shared/index';
import { SettingsService } from '@core/settings';
import { ExtensionStorage } from '@core/storage';
import { FeatureId, FeatureConfigKey } from '@core/types';
import styles from './proteccionism.css?raw';

const BUTTON_ID = 'wc-hide-pr-imports-btn';
const BUTTON_CLASS = 'wc-hide-pr-imports-btn';
const INJECT_KEY = 'github-hide-pr-imports-button';
const STYLE_ID = 'wc-hide-pr-imports-style';
const HIDDEN_ROW_CLASS = 'wc-hidden-import-row';
const HIDDEN_ROW_ATTR = 'data-wc-hidden-import-row';

function matchesPullRequestFilesView(url: URL): boolean {
  return /\/pull\/\d+\/changes(?:\/|$)/.test(url.pathname);
}

function findToolbarContainer(): HTMLElement | undefined {
  const copilotSpan = Array.from(document.querySelectorAll('span')).find((span) => {
    return span.textContent?.includes('Open Copilot panel');
  });

  if (copilotSpan) {
    return copilotSpan.parentElement?.parentElement as HTMLElement;
  }
}

function getRowText(row: HTMLTableRowElement): string {
  const preferredCell = row.querySelector(
    'td.blob-code-inner, td[class*="blob-code"], td[class*="diff-text-cell"], td code'
  );

  return (preferredCell?.textContent ?? row.textContent ?? '').trim();
}

function isImportLine(text: string): boolean {
  const normalized = text.replace(/^[-+]/, '').trim();
  return /^(import\s|import\{|package\s)/.test(normalized);
}

function getCodeRows(): HTMLTableRowElement[] {
  return Array.from(document.querySelectorAll('table tbody tr')) as HTMLTableRowElement[];
}

function countImportRows(): number {
  return getCodeRows().reduce((count, row) => {
    return isImportLine(getRowText(row)) ? count + 1 : count;
  }, 0);
}

function hideImportRows(): number {
  let hidden = 0;

  for (const row of getCodeRows()) {
    if (!isImportLine(getRowText(row))) continue;

    if (!row.classList.contains(HIDDEN_ROW_CLASS)) {
      row.classList.add(HIDDEN_ROW_CLASS);
      row.setAttribute(HIDDEN_ROW_ATTR, 'true');
    }

    hidden += 1;
  }

  return hidden;
}

function showImportRows(): void {
  const hiddenRows = document.querySelectorAll(`tr.${HIDDEN_ROW_CLASS}[${HIDDEN_ROW_ATTR}="true"]`);

  hiddenRows.forEach((row) => {
    row.classList.remove(HIDDEN_ROW_CLASS);
    row.removeAttribute(HIDDEN_ROW_ATTR);
  });
}

function getButtonLabel(importsHidden: boolean, hiddenCount: number): string {
  return importsHidden ? `Show imports (${hiddenCount}) 🙉` : `Hide imports (${hiddenCount}) 🙈`;
}

export const proteccionismFeature: Feature = {
  id: FeatureId.Proteccionism,
  enabledByDefault: true,
  config: {
    fields: [
      { id: FeatureConfigKey.HideByDefault, label: 'Hide imports by default', type: 'boolean', default: true }
    ]
  },
  matches: matchesPullRequestFilesView,
  async initialize(context) {
    context.logger.debug('Initializing Proteccionism feature');

    applyStyles(document, STYLE_ID, styles);

    const settings = new SettingsService(new ExtensionStorage());
    const hideByDefault = await settings.getSiteSetting<boolean>(context.siteId, FeatureConfigKey.HideByDefault, true);

    let importsHidden = Boolean(hideByDefault);
    let hiddenCount = importsHidden ? hideImportRows() : countImportRows();
    let lastRowCount = getCodeRows().length;

    const refreshView = (): void => {
      const currentRowCount = getCodeRows().length;
      if (currentRowCount !== lastRowCount) {
        lastRowCount = currentRowCount;
        hiddenCount = importsHidden ? hideImportRows() : countImportRows();
      }
    };
    const intervalId = initializeRecurringInjectedButton({
      injectKey: INJECT_KEY,
      strategy: 'prepend',
      refreshView: refreshView,
      locateContainer: findToolbarContainer,
      createButton: () => {
        const button = createElement('button', BUTTON_ID);
        button.type = 'button';
        button.className = `Button Button--secondary Button--small d-inline-flex ${BUTTON_CLASS}`;
        button.addEventListener('click', () => {
          importsHidden = !importsHidden;
          hiddenCount = importsHidden ? hideImportRows() : countImportRows();

          if (!importsHidden) showImportRows();

          button.textContent = getButtonLabel(importsHidden, hiddenCount);
        });
        return button;
      },
      refreshButton: (button) => {
        button.textContent = getButtonLabel(importsHidden, hiddenCount);
      },
    }, context)

    context.addCleanup(() => {
      showImportRows();
      removeInjected(document, INJECT_KEY);
      window.clearInterval(intervalId);
    });
  }
};