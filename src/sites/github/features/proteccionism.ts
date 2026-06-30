import type { Feature } from '@core/types';
import { applyStyles, createElement, injectOnce, removeInjected } from '@shared/index';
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
    return span.textContent.includes('Open Copilot panel')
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
  id: 'Proteccionism',
  enabledByDefault: true,
  matches: matchesPullRequestFilesView,
  initialize(context) {
    context.logger.debug('Initializing Proteccionism feature');

    applyStyles(document, STYLE_ID, styles);

    let importsHidden = false;
    let hiddenCount = countImportRows();
    let lastRowCount = getCodeRows().length;

    const updateButtonLabel = (): void => {
      const button = document.getElementById(BUTTON_ID) as HTMLButtonElement | null;
      if (!button) return;

      button.textContent = getButtonLabel(importsHidden, hiddenCount);
    };

    const insertToggleButton = (): void => {
      const toolbar = findToolbarContainer();
      if (!toolbar) return;

      const button = injectOnce(toolbar, INJECT_KEY, () => {
        const element = createElement('button', BUTTON_ID);
        element.type = 'button';
        element.className = `Button Button--secondary Button--small d-inline-flex ${BUTTON_CLASS}`;
        return element;
      }, 'prepend') as HTMLButtonElement;

      if (button.dataset.wcBound !== 'true') {
        button.dataset.wcBound = 'true';
        button.addEventListener('click', () => {
          importsHidden = !importsHidden;
          hiddenCount = importsHidden ? hideImportRows() : countImportRows();

          if (!importsHidden) showImportRows();

          updateButtonLabel();
        });
      }

      updateButtonLabel();
    };

    const refreshView = (): void => {
      if (!document.getElementById(BUTTON_ID)) insertToggleButton();
      if (!document.getElementById(BUTTON_ID)) return;

      const currentRowCount = getCodeRows().length;
      if (currentRowCount !== lastRowCount) {
        lastRowCount = currentRowCount;
        hiddenCount = importsHidden ? hideImportRows() : countImportRows();
        updateButtonLabel();
      }
    };

    refreshView();
    const refreshIntervalId = window.setInterval(refreshView, 1500);

    return () => {
      window.clearInterval(refreshIntervalId);
      showImportRows();
      removeInjected(document, INJECT_KEY);
    };
  }
};