import { useEffect, useMemo, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { SettingsService } from '@core/settings';
import { ExtensionStorage } from '@core/storage';
import { siteRegistry } from '@sites/registry';
import type { SiteId, SiteModule } from '@core/types';
import './popup.css';
import SiteItem from './components/SiteItem';

const storage = new ExtensionStorage();
const settings = new SettingsService(storage);

export default function App(): JSX.Element {
  type SiteState = { module: SiteModule; enabled: boolean; featuresEnabled: Record<string, boolean> };
  const [sites, setSites] = useState<SiteState[]>([]);
  const [expandedSites, setExpandedSites] = useState<Record<string, boolean>>({});
  const [expandedFeatures, setExpandedFeatures] = useState<Record<string, Record<string, boolean>>>({});

  useEffect(() => {
    let mounted = true;

    (async () => {
      const loaded: typeof sites = [];
      for (const entry of siteRegistry) {
        try {
          const mod = (await entry.loader()).default;

          // register defaults in settings
          const featureDefaults: Record<string, boolean> = {};
          for (const f of mod.features ?? []) featureDefaults[f.id] = Boolean(f.enabledByDefault);

          await settings.registerSiteDefaults({
            siteId: mod.id,
            siteEnabledByDefault: Boolean(mod.enabledByDefault),
            defaultSiteSettings: mod.defaultSettings,
            featureDefaults
          });

          const siteEnabled = await settings.isSiteEnabled(mod.id, Boolean(mod.enabledByDefault));

          const featuresEnabled: Record<string, boolean> = {};
          for (const f of mod.features ?? []) {
            featuresEnabled[f.id] = await settings.isFeatureEnabled(mod.id, f.id, Boolean(f.enabledByDefault));
          }

          loaded.push({ module: mod, enabled: siteEnabled, featuresEnabled });
        } catch {
          // ignore failing loader
        }
      }

      if (mounted) setSites(loaded);
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const toggleSite = async (siteId: SiteId | string, enabled: boolean) => {
    await settings.setSiteEnabled(siteId as SiteId, enabled);
    setSites((s: SiteState[]) => s.map((x: SiteState) => (x.module.id === siteId ? { ...x, enabled } : x)));
  };

  const toggleFeature = async (siteId: SiteId | string, featureId: string, enabled: boolean) => {
    await settings.setFeatureEnabled(siteId as SiteId, featureId, enabled);
    setSites((s: SiteState[]) => s.map((x: SiteState) => x.module.id === siteId ? { ...x, featuresEnabled: { ...x.featuresEnabled, [featureId]: enabled } } : x));
  };

  const siteList = useMemo(() => sites, [sites]);

  function humanize(id: string) {
    // convert camelCase or PascalCase or kebab_case to Title Case
    const spaced = id
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .replace(/[-_]+/g, ' ')
      .replace(/([A-Z])([A-Z][a-z])/g, '$1 $2');
    return spaced.replace(/^./, (c) => c.toUpperCase());
  }

  return (
    <main className="wc-popup">
      <div className="card">
        <h1>Web Companion</h1>

        <div>
          {siteList.map((s: SiteState) => (
            <SiteItem
              key={s.module.id}
              site={s}
              expanded={Boolean(expandedSites[s.module.id])}
              expandedFeatures={expandedFeatures}
              toggleSite={toggleSite}
              toggleFeature={toggleFeature}
              toggleExpandSite={(siteId) => setExpandedSites((prev: Record<string, boolean>) => ({ ...prev, [siteId]: !prev[siteId] }))}
              toggleExpandFeature={(siteId, featureId) => setExpandedFeatures((prev: Record<string, Record<string, boolean>>) => ({
                ...prev,
                [siteId]: { ...(prev[siteId] ?? {}), [featureId]: !prev[siteId]?.[featureId] }
              }))}
              humanize={humanize}
            />
          ))}
        </div>
      </div>
    </main>
  );
}
