import { startExtension } from '@core/extension';
import { siteRegistry } from '@sites/registry';

void (async () => {
  const destroy = await startExtension(siteRegistry);

  window.addEventListener(
    'beforeunload',
    () => {
      void destroy();
    },
    { once: true }
  );
})();
