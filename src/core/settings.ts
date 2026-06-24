import type { ExtensionSettings, SettingsApi, SiteState, StorageAdapter } from './types';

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

export class SettingsService implements SettingsApi {
  constructor(private readonly storage: StorageAdapter) {}

  async getAll(): Promise<ExtensionSettings> {
    return this.storage.get<ExtensionSettings>(SETTINGS_KEY, DEFAULT_SETTINGS);
  }

  async registerSiteDefaults(input: {
    siteId: string;
    siteEnabledByDefault: boolean;
    defaultSiteSettings?: Record<string, unknown>;
    featureDefaults: Record<string, boolean>;
  }): Promise<void> {
    await this.storage.update<ExtensionSettings>(SETTINGS_KEY, DEFAULT_SETTINGS, (current) => {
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

  async isSiteEnabled(siteId: string, enabledByDefault: boolean): Promise<boolean> {
    const all = await this.getAll();
    return all.sites[siteId]?.enabled ?? enabledByDefault;
  }

  async setSiteEnabled(siteId: string, enabled: boolean): Promise<void> {
    await this.storage.update<ExtensionSettings>(SETTINGS_KEY, DEFAULT_SETTINGS, (current) => {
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
    siteId: string,
    featureId: string,
    enabledByDefault: boolean
  ): Promise<boolean> {
    const all = await this.getAll();
    return all.sites[siteId]?.featureFlags[featureId] ?? enabledByDefault;
  }

  async setFeatureEnabled(siteId: string, featureId: string, enabled: boolean): Promise<void> {
    await this.storage.update<ExtensionSettings>(SETTINGS_KEY, DEFAULT_SETTINGS, (current) => {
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

  async getSiteSetting<T>(siteId: string, key: string, fallback: T): Promise<T> {
    const all = await this.getAll();
    return (all.sites[siteId]?.values[key] as T | undefined) ?? fallback;
  }

  async setSiteSetting<T>(siteId: string, key: string, value: T): Promise<void> {
    await this.storage.update<ExtensionSettings>(SETTINGS_KEY, DEFAULT_SETTINGS, (current) => {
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
    await this.storage.update<ExtensionSettings>(SETTINGS_KEY, DEFAULT_SETTINGS, (current) => ({
      ...current,
      global: {
        ...current.global,
        [key]: value
      }
    }));
  }
}
