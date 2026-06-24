export interface WaitForElementOptions {
  timeoutMs?: number;
  root?: ParentNode;
  signal?: AbortSignal;
}

export const waitForElement = <T extends Element>(
  selector: string,
  options: WaitForElementOptions = {}
): Promise<T> => {
  const root = options.root ?? document;
  const existing = root.querySelector(selector);

  if (existing) {
    return Promise.resolve(existing as T);
  }

  return new Promise<T>((resolve, reject) => {
    const observer = new MutationObserver(() => {
      const found = root.querySelector(selector);
      if (!found) {
        return;
      }

      cleanup();
      resolve(found as T);
    });

    const onAbort = () => {
      cleanup();
      reject(new Error(`waitForElement aborted for selector: ${selector}`));
    };

    const timer =
      options.timeoutMs !== undefined
        ? window.setTimeout(() => {
            cleanup();
            reject(new Error(`waitForElement timed out for selector: ${selector}`));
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
};
