import type { ExtensionSettings, SiteState, SiteId } from './types';
import type { ExtensionStorage } from './storage';

const SETTINGS_KEY = 'web_companion_settings';

const DEFAULT_SETTINGS: ExtensionSettings = {
  global: {
    debugLogs: false
  },
  sites: {}
};

const buildSiteState = (input: {
  siteEnabledByDefault: boolean;
  defaultSiteSettings?: Record<string, unknown>;
  featureDefaults: Record<string, boolean>;
}): SiteState => ({
  enabled: input.siteEnabledByDefault,
  values: { ...(input.defaultSiteSettings ?? {}) },
  featureFlags: { ...input.featureDefaults }
});

export class SettingsService {
  private cachedSettings: ExtensionSettings | null = null;

  constructor(private readonly storage: ExtensionStorage) {}

  async getAll(): Promise<ExtensionSettings> {
    if (this.cachedSettings) {
      return this.cachedSettings;
    }
    const settings = await this.storage.get<ExtensionSettings>(SETTINGS_KEY, DEFAULT_SETTINGS);
    this.cachedSettings = settings;
    return settings;
  }

  async registerSiteDefaults(input: {
    siteId: SiteId;
    siteEnabledByDefault: boolean;
    defaultSiteSettings?: Record<string, unknown>;
    featureDefaults: Record<string, boolean>;
  }): Promise<void> {
    await this.updateSettings((current) => {
      const previousSite = current.sites[input.siteId];
      const generated = buildSiteState(input);

      const nextSite: SiteState = {
        enabled: previousSite?.enabled ?? generated.enabled,
        values: {
          ...generated.values,
          ...(previousSite?.values ?? {})
        },
        featureFlags: {
          ...generated.featureFlags,
          ...(previousSite?.featureFlags ?? {})
        }
      };

      return {
        ...current,
        sites: {
          ...current.sites,
          [input.siteId]: nextSite
        }
      };
    });
  }

  async isSiteEnabled(siteId: SiteId, enabledByDefault: boolean): Promise<boolean> {
    const all = await this.getAll();
    return all.sites[siteId]?.enabled ?? enabledByDefault;
  }

  async setSiteEnabled(siteId: SiteId, enabled: boolean): Promise<void> {
    await this.updateSettings((current) => {
      const existing = current.sites[siteId] ?? {
        enabled,
        values: {},
        featureFlags: {}
      };

      return {
        ...current,
        sites: {
          ...current.sites,
          [siteId]: {
            ...existing,
            enabled
          }
        }
      };
    });
  }

  async isFeatureEnabled(
    siteId: SiteId,
    featureId: string,
    enabledByDefault: boolean
  ): Promise<boolean> {
    const all = await this.getAll();
    return all.sites[siteId]?.featureFlags[featureId] ?? enabledByDefault;
  }

  async setFeatureEnabled(siteId: SiteId, featureId: string, enabled: boolean): Promise<void> {
    await this.updateSettings((current) => {
      const existing = current.sites[siteId] ?? {
        enabled: true,
        values: {},
        featureFlags: {}
      };

      return {
        ...current,
        sites: {
          ...current.sites,
          [siteId]: {
            ...existing,
            featureFlags: {
              ...existing.featureFlags,
              [featureId]: enabled
            }
          }
        }
      };
    });
  }

  async getSiteSetting<T>(siteId: SiteId, key: string, fallback: T): Promise<T> {
    const all = await this.getAll();
    return (all.sites[siteId]?.values[key] as T | undefined) ?? fallback;
  }

  async setSiteSetting<T>(siteId: SiteId, key: string, value: T): Promise<void> {
    await this.updateSettings((current) => {
      const existing = current.sites[siteId] ?? {
        enabled: true,
        values: {},
        featureFlags: {}
      };

      return {
        ...current,
        sites: {
          ...current.sites,
          [siteId]: {
            ...existing,
            values: {
              ...existing.values,
              [key]: value
            }
          }
        }
      };
    });
  }

  async getGlobalSetting<T>(key: string, fallback: T): Promise<T> {
    const all = await this.getAll();
    return (all.global[key] as T | undefined) ?? fallback;
  }

  async setGlobalSetting<T>(key: string, value: T): Promise<void> {
    await this.updateSettings((current) => ({
      ...current,
      global: {
        ...current.global,
        [key]: value
      }
    }));
  }

  private async updateSettings(
    updater: (current: ExtensionSettings) => ExtensionSettings
  ): Promise<void> {
    const current = await this.getAll();
    const next = updater(current);
    this.cachedSettings = next;
    await this.storage.set<ExtensionSettings>(SETTINGS_KEY, next);
  }
}
