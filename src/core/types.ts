import type { Logger } from './logger';

export type MaybePromise<T> = T | Promise<T>;

export type DestroyFn = () => MaybePromise<void>;

export interface FeatureContext {
  siteId: string;
  url: URL;
  logger: Logger;
  addCleanup(cleanup: DestroyFn): void;
}

export interface SiteContext {
  url: URL;
  logger: Logger;
  addCleanup(cleanup: DestroyFn): void;
}

export interface Feature {
  id: string;
  enabledByDefault: boolean;
  initialize(context: FeatureContext): MaybePromise<void>;
  destroy?(): MaybePromise<void>;
  matches?(url: URL): boolean;
  onRouteChange?(context: FeatureContext): MaybePromise<void>;
}

export interface SiteModule {
  id: string;
  name: string;
  features: Feature[];
  initialize?(context: SiteContext): MaybePromise<void>;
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

