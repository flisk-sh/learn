// The one way to write an error to the log. Cloudflare keeps the log lines and Flisk Traces reads the errors among them
// (flisk-sh/connectors ADR 0152), so a line gets the same cleaning as a row that Learn sends itself: no quoted text, address, email or key.
import { cleanMessage, placeOf } from './trace.js';

export const logError = (where, err) => {
  const name = /^\w{1,40}$/.test(err?.name ?? '') ? err.name : 'Error';
  console.error([where, `${name}: ${cleanMessage(err?.message ?? err)}`, placeOf(err)].filter(Boolean).join(' '));
};
