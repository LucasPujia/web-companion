import { h, render } from 'preact';
import App from './App';

const container = document.querySelector<HTMLDivElement>('#app');
if (!container) throw new Error('Popup root not found');

render(h(App, {}), container);
