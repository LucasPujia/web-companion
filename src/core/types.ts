import type { Logger } from './logger';

export type MaybePromise<T> = T | Promise<T>;

export type DestroyFn = () => MaybePromise<void>;

export interface FeatureContext {
  siteId: SiteId;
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
  id: FeatureId;
  enabledByDefault: boolean;
  /** Optional configuration schema describing configurable fields exposed in the popup */
  config?: {
    fields: Array<{
      id: string;
      label?: string;
      type?: 'boolean' | 'string' | 'number' | 'select';
      default?: unknown;
      options?: string[];
    }>;
  };
  initialize(context: FeatureContext): MaybePromise<void>;
  destroy?(): MaybePromise<void>;
  matches?(url: URL): boolean;
  onRouteChange?(context: FeatureContext): MaybePromise<void>;
}

export interface SiteModule {
  id: SiteId;
  name: string;
  features: Feature[];
  initialize?(context: SiteContext): MaybePromise<void>;
  destroy?(): MaybePromise<void>;
  onRouteChange?(context: SiteContext): MaybePromise<void>;
  defaultSettings?: Record<string, unknown>;
  enabledByDefault?: boolean;
}

export interface SiteRegistryEntry {
  id: SiteId;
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

export enum SiteId {
  GitHub = 'github',
  GoogleKeep = 'googleKeep',
  MercadoLibre = 'mercadolibre',
  Jira = 'jira'
}

export enum FeatureId {
  CopyPrTitleButton = 'copyPrTitleButton',
  HighlightStalePullRequests = 'highlightStalePullRequests',
  Proteccionism = 'Proteccionism',
  HideAgentsTab = 'hideAgentsTab',
  LockOpenNote = 'lockOpenNote',
  BookmarksDirectLink = 'bookmarksDirectLink',
  CompactBoardColumns = 'compactBoardColumns'
}

export enum FeatureConfigKey {
  HideByDefault = 'hideByDefault'
}
