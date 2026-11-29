import * as runtime from "react/jsx-runtime";
import { getRequestI18n } from "./server.js";
import { mayNeedTranslation, translateProps } from "./core.js";

function localize(type, props) {
  if (!mayNeedTranslation(type, props)) return props;
  const i18n = getRequestI18n();
  return i18n ? translateProps(type, props, i18n) : props;
}
export const Fragment = runtime.Fragment;
export function jsx(type, props, key) { return runtime.jsx(type, localize(type, props), key); }
export function jsxs(type, props, key) { return runtime.jsxs(type, localize(type, props), key); }
