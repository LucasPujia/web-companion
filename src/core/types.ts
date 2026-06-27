export type MaybePromise<T> = T | Promise<T>;

export type DestroyFn = () => MaybePromise<void>;

export interface FeatureContext {
  siteId: string;
  url: URL;
  logger: ScopedLogger;
  settings: SettingsApi;
}

export interface SiteContext {
  url: URL;
  logger: ScopedLogger;
  settings: SettingsApi;
}

export interface Feature {
  id: string;
  enabledByDefault: boolean;
  initialize(context: FeatureContext): MaybePromise<void | DestroyFn>;
  destroy?(): MaybePromise<void>;
  matches?(url: URL): boolean;
  onRouteChange?(context: FeatureContext): MaybePromise<void>;
}

export interface SiteModule {
  id: string;
  name: string;
  features: Feature[];
  initialize?(context: SiteContext): MaybePromise<void | DestroyFn>;
  destroy?(): MaybePromise<void>;
  onRouteChange?(context: SiteContext): MaybePromise<void>;
  defaultSettings?: Record<string, unknown>;
  enabledByDefault?: boolean;
}

export interface SiteRegistryEntry {
  id: string;
  name: string;
  matches(url: URL): boolean;
  loader: () => Promise<{ default: SiteModule }>;
}

export interface SiteState {
  enabled: boolean;
  values: Record<string, unknown>;
  featureFlags: Record<string, boolean>;
}

export interface ExtensionSettings {
  global: Record<string, unknown>;
  sites: Record<string, SiteState>;
}

export interface StorageAdapter {
  get<T>(key: string, fallback: T): Promise<T>;
  set<T>(key: string, value: T): Promise<void>;
  update<T>(key: string, fallback: T, updater: (current: T) => T): Promise<T>;
}

export interface ScopedLogger {
  debug(message: string, meta?: unknown): void;
  info(message: string, meta?: unknown): void;
  warn(message: string, meta?: unknown): void;
  error(message: string, meta?: {error: Error, [key: string]: unknown}): void;
  child(scope: string): ScopedLogger;
}

export interface SettingsApi {
  getAll(): Promise<ExtensionSettings>;
  isSiteEnabled(siteId: string, enabledByDefault: boolean): Promise<boolean>;
  setSiteEnabled(siteId: string, enabled: boolean): Promise<void>;
  isFeatureEnabled(siteId: string, featureId: string, enabledByDefault: boolean): Promise<boolean>;
  setFeatureEnabled(siteId: string, featureId: string, enabled: boolean): Promise<void>;
  getSiteSetting<T>(siteId: string, key: string, fallback: T): Promise<T>;
  setSiteSetting<T>(siteId: string, key: string, value: T): Promise<void>;
  getGlobalSetting<T>(key: string, fallback: T): Promise<T>;
  setGlobalSetting<T>(key: string, value: T): Promise<void>;
  registerSiteDefaults(input: {
    siteId: string;
    siteEnabledByDefault: boolean;
    defaultSiteSettings?: Record<string, unknown>;
    featureDefaults: Record<string, boolean>;
  }): Promise<void>;
}
