import type { DestroyFn } from '@core/types';

export const observeUrlChanges = (onChange: (url: URL) => void): DestroyFn => {
  const originalPushState = history.pushState;
  const originalReplaceState = history.replaceState;
  let currentHref = window.location.href;

  const emitIfChanged = () => {
    if (window.location.href === currentHref) {
      return;
    }

    currentHref = window.location.href;
    onChange(new URL(currentHref));
  };

  history.pushState = function pushState(...args) {
    const result = originalPushState.apply(this, args);
    emitIfChanged();
    return result;
  };

  history.replaceState = function replaceState(...args) {
    const result = originalReplaceState.apply(this, args);
    emitIfChanged();
    return result;
  };

  window.addEventListener('popstate', emitIfChanged);
  window.addEventListener('hashchange', emitIfChanged);

  return () => {
    history.pushState = originalPushState;
    history.replaceState = originalReplaceState;
    window.removeEventListener('popstate', emitIfChanged);
    window.removeEventListener('hashchange', emitIfChanged);
  };
};
