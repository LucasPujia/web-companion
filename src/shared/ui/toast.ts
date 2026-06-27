import toastStyles from './toast.css?raw';
import { createElement } from '../dom/safe-injection';

export type ToastVariant = 'info' | 'success' | 'error';

export interface ShowToastOptions {
  message: string;
  variant?: ToastVariant;
  durationMs?: number;
  dismissible?: boolean;
}

export interface ToastHandle {
  dismiss: () => void;
}

const STYLE_ID = 'wc-toast-styles';
const CONTAINER_ID = 'wc-toast-container';

const VARIANT_CLASS: Record<ToastVariant, string> = {
  info: 'wc-toast--info',
  success: 'wc-toast--success',
  error: 'wc-toast--error'
};

function ensureStyles(doc: Document): void {
  if (doc.getElementById(STYLE_ID)) {
    return;
  }

  const style = createElement('style', STYLE_ID);
  style.textContent = toastStyles;

  doc.head.append(style);
}

function getContainer(doc: Document): HTMLDivElement {
  const existing = doc.getElementById(CONTAINER_ID);
  if (existing instanceof HTMLDivElement) {
    return existing;
  }

  const container = createElement('div', CONTAINER_ID);
  doc.body.append(container);
  return container;
}

export function showToast(options: ShowToastOptions): ToastHandle {
  const doc = document;
  ensureStyles(doc);

  const container = getContainer(doc);
  const variant = options.variant ?? 'info';
  const durationMs = options.durationMs ?? 2800;
  const dismissible = options.dismissible ?? true;

  const toast = createElement('div');
  toast.className = `wc-toast ${VARIANT_CLASS[variant]}`;
  toast.setAttribute('role', variant === 'error' ? 'alert' : 'status');

  const message = createElement('div');
  message.className = 'wc-toast__message';
  message.textContent = options.message;
  toast.append(message);

  let removed = false;

  const remove = (): void => {
    if (removed) {
      return;
    }
    removed = true;

    toast.classList.remove('wc-toast--visible');
    window.setTimeout(() => {
      toast.remove();
      if (container.childElementCount === 0) {
        container.remove();
      }
    }, 140);
  };

  if (dismissible) {
    const closeButton = createElement('button');
    closeButton.type = 'button';
    closeButton.className = 'wc-toast__close';
    closeButton.setAttribute('aria-label', 'Close notification');
    closeButton.textContent = 'x';
    closeButton.addEventListener('click', remove);
    toast.append(closeButton);
  }

  container.append(toast);
  window.requestAnimationFrame(() => {
    toast.classList.add('wc-toast--visible');
  });

  const timer = window.setTimeout(remove, durationMs);

  return {
    dismiss: () => {
      window.clearTimeout(timer);
      remove();
    }
  };
}

export function showSuccessToast(message: string, durationMs?: number): ToastHandle {
  return showToast({ message, durationMs, variant: 'success' });
}

export function showErrorToast(message: string, durationMs?: number): ToastHandle {
  return showToast({ message, durationMs, variant: 'error' });
}
