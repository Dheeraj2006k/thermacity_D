
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const diagnostics = {
  lastError: null as string | null,
  lastEvent: null as string | null,
  push(event: string, detail?: unknown) {
    const payload = detail === undefined ? '' : typeof detail === 'string' ? detail : JSON.stringify(detail);
    this.lastEvent = event;
    this.lastError = payload || null;
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('thermacity:diagnostics', JSON.stringify({ event, detail: payload, timestamp: new Date().toISOString() }));
    }
    if (typeof console !== 'undefined') {
      console.info(`[ThermaCity][${event}]`, payload || '');
    }
  }
};

window.addEventListener('error', (event) => {
  diagnostics.push('window-error', event.error?.message || event.message);
});

window.addEventListener('unhandledrejection', (event) => {
  diagnostics.push('unhandled-rejection', event.reason?.message || String(event.reason));
});

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

if (typeof window !== 'undefined') {
  (window as Window & { __thermacityDiagnostics?: typeof diagnostics }).__thermacityDiagnostics = diagnostics;
}
