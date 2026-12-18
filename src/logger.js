import { Platform } from 'react-native';
import { API_BASE } from './config';

const APP_VERSION = '1.0.0';
const sentOnce = new Set();
let currentScreen = 'unknown';

export function setCurrentScreen(name) { currentScreen = name; }

// Sends a report to the server, which forwards it to Telegram. Never throws, never blocks the UI.
export async function sendReport({ kind = 'error', message = '', stack = '', note = '', userEmail = '' }) {
  try {
    const key = kind + '|' + String(message).slice(0, 120);
    if (kind === 'error' && sentOnce.has(key)) return;
    sentOnce.add(key);
    await fetch(API_BASE + '/api/app-log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind,
        app: 'Averon Android ' + APP_VERSION,
        device: `${Platform.OS} ${Platform.Version}`,
        screen: currentScreen,
        message,
        stack,
        note,
        userEmail
      })
    });
  } catch (e) { /* offline or server down: ignore */ }
}

// Catches crashes and uncaught JS errors and reports them to Telegram.
export function installErrorReporting() {
  try {
    const previous = ErrorUtils.getGlobalHandler && ErrorUtils.getGlobalHandler();
    ErrorUtils.setGlobalHandler((error, isFatal) => {
      sendReport({ kind: 'error', message: (isFatal ? 'FATAL: ' : '') + (error && error.message), stack: error && error.stack });
      if (previous) previous(error, isFatal);
    });
  } catch (e) {}
}
