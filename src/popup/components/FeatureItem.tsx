import { useEffect, useState } from 'preact/hooks';
import type { Feature, SiteId } from '@core/types';
import Arrow from './Arrow';
import Toggle from './Toggle';
import { ExtensionStorage } from '@core/storage';
import { SettingsService } from '@core/settings';

const storage = new ExtensionStorage();
const settings = new SettingsService(storage);

interface Props {
  siteId: SiteId;
  feature: Feature;
  enabled: boolean;
  expanded: boolean;
  hasConfig: boolean;
  onToggleFeature: (featureId: string, enabled: boolean) => void;
  onToggleExpand: (featureId: string) => void;
  humanize: (id: string) => string;
}

export default function FeatureItem({ siteId, feature, enabled, expanded, hasConfig, onToggleFeature, onToggleExpand, humanize }: Props) {
  const [fieldValues, setFieldValues] = useState<Record<string, unknown>>({});

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!feature.config?.fields?.length) return;
      const vals: Record<string, unknown> = {};
      for (const field of feature.config.fields) {
        vals[field.id] = await settings.getSiteSetting(siteId, field.id, field.default);
      }
      if (mounted) setFieldValues(vals);
    })();
    return () => { mounted = false; };
  }, [feature, siteId]);
  return (
    <div>
      <div className={enabled ? 'feature no-select' : 'feature disabled no-select'} onClick={() => { if (hasConfig) onToggleExpand(feature.id); }}>
        <div className="left">
          <Toggle checked={Boolean(enabled)} onChange={async (v) => onToggleFeature(feature.id, v)} />
          <div className="feature-name no-select">{humanize(feature.id)}</div>
        </div>

        {hasConfig && <Arrow open={Boolean(expanded)} />}
      </div>

      {hasConfig && expanded && (
        <div className="feature-config">
          {feature.config?.fields.map((fld) => (
            <div key={fld.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '6px 0' }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{fld.label ?? humanize(fld.id)}</div>
                {fld.type !== 'boolean' && <div className="small">Type: {fld.type}</div>}
              </div>
              <div>
                {fld.type === 'boolean' ? (
                  <Toggle checked={Boolean(fieldValues[fld.id])} onChange={async (val) => {
                    setFieldValues((prev) => ({ ...prev, [fld.id]: val }));
                    await settings.setSiteSetting(siteId, fld.id, val);
                  }} />
                ) : (
                  <input
                    type="text"
                    value={(fieldValues[fld.id] ?? '') as string}
                    onChange={async (e) => {
                      const v =( e.target as HTMLInputElement)?.value;
                      setFieldValues((prev) => ({ ...prev, [fld.id]: v }));
                      await settings.setSiteSetting(siteId, fld.id, v);
                    }}
                  />
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
