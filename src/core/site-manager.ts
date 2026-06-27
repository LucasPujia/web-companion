import { CleanupBag } from '@shared/index';

import type {
  DestroyFn,
  Feature,
  FeatureContext,
  ScopedLogger,
  SettingsApi,
  SiteContext,
  SiteModule,
  SiteRegistryEntry
} from './types';

interface ActiveSite {
  module: SiteModule;
  context: SiteContext;
  siteCleanup?: DestroyFn;
  featureCleanups: CleanupBag;
  initializedFeatures: Map<string, { feature: Feature; context: FeatureContext }>;
}

export class SiteManager {
  private readonly activeSites = new Map<string, ActiveSite>();
  private readonly loadingSites = new Map<string, Promise<void>>();

  constructor(
    private readonly registry: SiteRegistryEntry[],
    private readonly settings: SettingsApi,
    private readonly logger: ScopedLogger
  ) {}

  async initialize(url: URL): Promise<void> {
    await this.reconcile(url);
  }

  async onNavigation(url: URL): Promise<void> {
    await this.reconcile(url);

    for (const active of this.activeSites.values()) {
      active.context.url = url;
      await active.module.onRouteChange?.(active.context);

      await this.reconcileActiveSiteFeatures(active, url);

      for (const featureState of active.initializedFeatures.values()) {
        featureState.context.url = url;
        await featureState.feature.onRouteChange?.(featureState.context);
      }
    }
  }

  async destroy(): Promise<void> {
    const ids = [...this.activeSites.keys()];
    for (const siteId of ids) {
      await this.teardownSite(siteId);
    }
  }

  private async reconcile(url: URL): Promise<void> {
    const matches = this.registry.filter((entry) => entry.matches(url));
    const nextIds = new Set(matches.map((entry) => entry.id));

    for (const siteId of this.activeSites.keys()) {
      if (!nextIds.has(siteId)) {
        await this.teardownSite(siteId);
      }
    }

    await Promise.all(
      matches.map(async (entry) => {
        if (this.activeSites.has(entry.id)) {
          return;
        }

        if (this.loadingSites.has(entry.id)) {
          await this.loadingSites.get(entry.id);
          return;
        }

        const loadPromise = this.loadAndInitialize(entry, url);
        this.loadingSites.set(entry.id, loadPromise);

        try {
          await loadPromise;
        } finally {
          this.loadingSites.delete(entry.id);
        }
      })
    );
  }

  private async loadAndInitialize(entry: SiteRegistryEntry, url: URL): Promise<void> {
    this.logger.debug('Loading site module:', entry.id );
    const moduleExport = await entry.loader();
    const site = moduleExport.default;

    await this.settings.registerSiteDefaults({
      siteId: site.id,
      siteEnabledByDefault: site.enabledByDefault ?? true,
      defaultSiteSettings: site.defaultSettings,
      featureDefaults: Object.fromEntries(site.features.map((feature) => [feature.id, feature.enabledByDefault]))
    });

    const siteEnabled = await this.settings.isSiteEnabled(site.id, site.enabledByDefault ?? true);
    if (!siteEnabled) {
      this.logger.debug('Site disabled, skipping initialization', { siteId: site.id });
      return;
    }

    const siteLogger = this.logger.child(site.id);
    const siteContext: SiteContext = {
      url,
      logger: siteLogger,
      settings: this.settings
    };

    const active: ActiveSite = {
      module: site,
      context: siteContext,
      featureCleanups: new CleanupBag(),
      initializedFeatures: new Map()
    };

    const siteCleanup = await site.initialize?.(siteContext);
    if (siteCleanup) {
      active.siteCleanup = siteCleanup;
    }

    for (const feature of site.features) {
      if (feature.matches && !feature.matches(url)) {
        continue;
      }

      const featureEnabled = await this.settings.isFeatureEnabled(
        site.id,
        feature.id,
        feature.enabledByDefault
      );

      if (!featureEnabled) {
        continue;
      }

      const featureContext: FeatureContext = {
        siteId: site.id,
        url,
        logger: siteLogger.child(feature.id),
        settings: this.settings
      };

      try {
        const cleanup = await feature.initialize(featureContext);
        if (cleanup) {
          active.featureCleanups.add(cleanup);
        }
      } catch (error: unknown) {
        const err = error instanceof Error ? error : new Error(String(error));
        active.context.logger.error('Error initializing feature', { featureId: feature.id, error: err });
        continue;
      }
      active.initializedFeatures.set(feature.id, { feature, context: featureContext });
      active.context.logger.debug('Feature initialized', { featureId: feature.id });
    }

    this.activeSites.set(site.id, active);
    this.logger.debug('Initialized site module: ', site.id);
  }

  private async reconcileActiveSiteFeatures(active: ActiveSite, url: URL): Promise<void> {
    for (const feature of active.module.features) {
      const matches = feature.matches?.(url) ?? true;
      const existing = active.initializedFeatures.get(feature.id);

      if (!matches && existing) {
        await existing.feature.destroy?.();
        active.initializedFeatures.delete(feature.id);
        continue;
      }

      if (!matches || existing) {
        continue;
      }

      const featureEnabled = await this.settings.isFeatureEnabled(
        active.module.id,
        feature.id,
        feature.enabledByDefault
      );

      if (!featureEnabled) {
        continue;
      }

      const featureContext: FeatureContext = {
        siteId: active.module.id,
        url,
        logger: active.context.logger.child(feature.id),
        settings: this.settings
      };

      try {
        const cleanup = await feature.initialize(featureContext);
        if (cleanup) {
          active.featureCleanups.add(cleanup);
        }
      } catch (error: unknown) {
        const err = error instanceof Error ? error : new Error(String(error));
        active.context.logger.error('Error initializing feature', { featureId: feature.id, error: err });
        continue;
      }
      active.initializedFeatures.set(feature.id, { feature, context: featureContext });
    }
  }

  private async teardownSite(siteId: string): Promise<void> {
    const active = this.activeSites.get(siteId);
    if (!active) {
      return;
    }

    for (const featureState of active.initializedFeatures.values()) {
      await featureState.feature.destroy?.();
    }

    await active.featureCleanups.flush();
    await active.module.destroy?.();
    await active.siteCleanup?.();

    this.activeSites.delete(siteId);
    this.logger.debug('Destroyed site module', { siteId });
  }
}
