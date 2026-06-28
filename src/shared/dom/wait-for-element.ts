export interface WaitForElementOptions {
  timeoutMs?: number;
  root?: ParentNode;
  signal?: AbortSignal;
}

type ElementResolver<T extends Element> = () => T | null | undefined;

export function waitForElement<T extends Element>(
  selector: string,
  options?: WaitForElementOptions
): Promise<T>;
export function waitForElement<T extends Element>(
  resolver: ElementResolver<T>,
  options?: WaitForElementOptions
): Promise<T>;

export function waitForElement<T extends Element>(
  selectorOrResolver: string | ElementResolver<T>,
  options: WaitForElementOptions = {}
): Promise<T> {
  const root = options.root ?? document;
  const findElement = (): T | null => {
    if (typeof selectorOrResolver === 'string') {
      return root.querySelector(selectorOrResolver) as T | null;
    }

    return selectorOrResolver() || null;
  };

  const existing = findElement();

  if (existing) {
    return Promise.resolve(existing);
  }

  return new Promise<T>((resolve, reject) => {
    const observer = new MutationObserver(() => {
      const found = resolveElement();
      if (!found) {
        return;
      }

      cleanup();
      resolve(found);
    });

    const resolveElement = (): T | null => findElement();

    const sourceLabel =
      typeof selectorOrResolver === 'string' ? `selector: ${selectorOrResolver}` : 'custom resolver';

    const onAbort = () => {
      cleanup();
      reject(new Error(`waitForElement aborted for ${sourceLabel}`));
    };

    const timer =
      options.timeoutMs !== undefined
        ? window.setTimeout(() => {
            cleanup();
            reject(new Error(`waitForElement timed out for ${sourceLabel}`));
          }, options.timeoutMs)
        : undefined;

    const cleanup = () => {
      observer.disconnect();
      if (timer !== undefined) {
        window.clearTimeout(timer);
      }
      options.signal?.removeEventListener('abort', onAbort);
    };

    options.signal?.addEventListener('abort', onAbort);

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  });
}
