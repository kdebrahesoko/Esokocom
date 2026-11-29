import * as runtime from "react/jsx-dev-runtime";
import * as React from "react";
import { I18nContext } from "./client.js";
import { mayNeedTranslation, translateProps } from "./core.js";

const internals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
/** Read the language only while a component is rendering (module-level JSX stays English). */
function current() {
  if (!internals || !internals.H) return null;
  try { return React.use(I18nContext); } catch { return null; }
}
export const Fragment = runtime.Fragment;
export function jsxDEV(type, props, key, isStatic, source, self) {
  const next = mayNeedTranslation(type, props) ? (() => { const i18n = current(); return i18n ? translateProps(type, props, i18n) : props; })() : props;
  return runtime.jsxDEV(type, next, key, isStatic, source, self);
}
