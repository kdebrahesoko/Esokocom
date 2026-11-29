import * as runtime from "react/jsx-runtime";
import * as React from "react";
import { I18nContext } from "./client.js";
import { mayNeedTranslation, translateProps } from "./core.js";

const internals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
/** Read the language only while a component is rendering (module-level JSX stays English). */
function current() {
  if (!internals || !internals.H) return null;
  try { return React.use(I18nContext); } catch { return null; }
}
function localize(type, props) {
  if (!mayNeedTranslation(type, props)) return props;
  const i18n = current();
  return i18n ? translateProps(type, props, i18n) : props;
}
export const Fragment = runtime.Fragment;
export function jsx(type, props, key) { return runtime.jsx(type, localize(type, props), key); }
export function jsxs(type, props, key) { return runtime.jsxs(type, localize(type, props), key); }
