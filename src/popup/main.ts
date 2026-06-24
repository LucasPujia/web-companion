import { SettingsService } from '@core/settings';
import { ExtensionStorage } from '@core/storage';

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) {
  throw new Error('Popup root not found');
}
const appRoot = app;

const storage = new ExtensionStorage();
const settings = new SettingsService(storage);

async function render(): Promise<void> {
  const all = await settings.getAll();

  appRoot.innerHTML = `
    <main style="font-family: ui-sans-serif, system-ui; min-width: 280px; padding: 12px;">
      <h1 style="margin: 0 0 12px; font-size: 16px;">Web Companion</h1>
      <label style="display:flex; gap: 8px; align-items:center; margin-bottom: 12px;">
        <input type="checkbox" id="debug-toggle" ${all.global.debugLogs ? 'checked' : ''} />
        Enable debug logs
      </label>
      <small>Site and feature-level controls can be added here as modules grow.</small>
    </main>
  `;

  const debugToggle = document.querySelector<HTMLInputElement>('#debug-toggle');
  debugToggle?.addEventListener('change', async () => {
    await settings.setGlobalSetting('debugLogs', Boolean(debugToggle.checked));
  });
}

void render();
