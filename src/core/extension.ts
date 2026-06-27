import { observeUrlChanges } from '@shared/index';

import { Logger } from './logger';
import { SettingsService } from './settings';
import { SiteManager } from './site-manager';
import { ExtensionStorage } from './storage';
import type { DestroyFn, SiteRegistryEntry } from './types';

declare const __DEBUG__: boolean;

export const startExtension = async (registry: SiteRegistryEntry[]): Promise<DestroyFn> => {
  const logLevel = __DEBUG__ ? 'debug' : 'info';
  const logger = new Logger('extension', logLevel);
  
  logger.debug('Extension starting');
  const storage = new ExtensionStorage();
  const settings = new SettingsService(storage);
  const manager = new SiteManager(registry, settings, logger.child('site-manager'));

  const bootstrap = async () => {
    await manager.initialize(new URL(window.location.href));
  };

  if (document.readyState === 'loading') {
    await new Promise<void>((resolve) => {
      document.addEventListener('DOMContentLoaded', () => resolve(), { once: true });
    });
  }

  await bootstrap();

  const stopObservingRoutes = observeUrlChanges(async (url) => {
    await manager.onNavigation(url);
  });

  return async () => {
    stopObservingRoutes();
    await manager.destroy();
  };
};
