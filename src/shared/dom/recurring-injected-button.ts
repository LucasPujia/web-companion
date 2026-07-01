import type { FeatureContext } from '@core/types';
import { injectOnce, removeInjected } from './safe-injection';

export interface RecurringInjectedButtonOptions {
  injectKey: string;
  locateContainer: () => HTMLElement | undefined;
  createButton: () => HTMLButtonElement;
  refreshButton?: (button: HTMLButtonElement) => void;
  refreshView?: () => void;
  shouldRefreshView?: () => boolean;
  cleanup?: () => void;
  strategy?: 'append' | 'prepend';
  intervalMs?: number;
}

export function initializeRecurringInjectedButton(options: RecurringInjectedButtonOptions, context: FeatureContext): () => void {
  let isRefreshRunning = false;

  function ensureButtonMounted(): HTMLButtonElement | undefined {
    const container = options.locateContainer();
    if (!container) {
      context.logger.debug('Container not found');
      return;
    }

    const button = injectOnce(container, options.injectKey, options.createButton, context, options.strategy) as HTMLButtonElement;

    options.refreshButton?.(button);
    return button;
  }

  function refreshView(): void {
    if (isRefreshRunning || options.shouldRefreshView?.() === false) return;

    isRefreshRunning = true;
    try {
      options.refreshView?.();
      ensureButtonMounted();
    } finally {
      isRefreshRunning = false;
    }
  }

  refreshView();
  const intervalId = window.setInterval(refreshView, options.intervalMs ?? 1000);

  // TODO: sacarlo de acá
  return () => {
    window.clearInterval(intervalId);
    options.cleanup?.();
    removeInjected(document, options.injectKey);
  };
}