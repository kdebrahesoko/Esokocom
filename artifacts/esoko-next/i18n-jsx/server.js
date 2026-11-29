import { cache } from "react";
const requestStore = cache(() => ({ current: null }));
/** Call at the top of every [locale] layout and page before returning JSX. */
export function setRequestI18n(value) {
  requestStore().current = value;
}
export function getRequestI18n() {
  try { return requestStore().current; } catch { return null; }
}
