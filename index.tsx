import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Register Service Worker for offline-first capabilities
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    /**
     * Fix: The origin mismatch error happens when a module script on a different domain
     * tries to register a relative path. We force the resolution to the current page origin.
     */
    const swPath = new URL('./sw.js', window.location.origin).href;
    
    navigator.serviceWorker.register(swPath)
      .then(registration => {
        console.debug('SafeNeighbor: SW registered successfully. Scope:', registration.scope);
      })
      .catch(err => {
        // Log detailed error info for debugging origin issues
        console.warn('SafeNeighbor: SW registration failed. Path:', swPath, 'Error:', err.message);
      });
  });
}

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);