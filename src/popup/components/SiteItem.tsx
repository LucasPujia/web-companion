import type { SiteModule } from '@core/types';
import FeatureItem from './FeatureItem';
import Arrow from './Arrow';
import Toggle from './Toggle';

interface Props {
  site: { module: SiteModule; enabled: boolean; featuresEnabled: Record<string, boolean> };
  expanded: boolean;
  expandedFeatures: Record<string, Record<string, boolean>>;
  toggleSite: (siteId: string, enabled: boolean) => void;
  toggleFeature: (siteId: string, featureId: string, enabled: boolean) => void;
  toggleExpandSite: (siteId: string) => void;
  toggleExpandFeature: (siteId: string, featureId: string) => void;
  humanize: (id: string) => string;
}

export default function SiteItem({ site, expanded, expandedFeatures, toggleSite, toggleFeature, toggleExpandSite, toggleExpandFeature, humanize }: Props) {
  const module = site.module;

  return (
    <div className={site.enabled ? 'site' : 'site disabled'}>
      <div className="site-header" onClick={() => toggleExpandSite(module.id)}>
        <div className="site-title">
          <Toggle checked={site.enabled} onChange={async (v) => await toggleSite(module.id, v)} />
          <div className="name">{module.name}</div>
        </div>

        <span className="chev-btn">
          <Arrow open={Boolean(expanded)} />
        </span>
      </div>

      {expanded && (
        <div className="feature-list">
          {(module.features ?? []).map((feature) => (
            <FeatureItem
              key={feature.id}
              siteId={module.id}
              feature={feature}
              enabled={Boolean(site.featuresEnabled[feature.id])}
              expanded={Boolean(expandedFeatures[module.id]?.[feature.id])}
              hasConfig={Boolean(feature.config?.fields?.length)}
              onToggleFeature={(featureId, enabled) => toggleFeature(module.id, featureId, enabled)}
              onToggleExpand={(featureId) => toggleExpandFeature(module.id, featureId)}
              humanize={humanize}
            />
          ))}
        </div>
      )}
    </div>
  );
}
