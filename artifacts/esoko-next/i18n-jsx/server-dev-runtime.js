import * as runtime from "react/jsx-dev-runtime";
import { getRequestI18n } from "./server.js";
import { mayNeedTranslation, translateProps } from "./core.js";

export const Fragment = runtime.Fragment;
export function jsxDEV(type, props, key, isStatic, source, self) {
  let next = props;
  if (mayNeedTranslation(type, props)) {
    const i18n = getRequestI18n();
    if (i18n) next = translateProps(type, props, i18n);
  }
  return runtime.jsxDEV(type, next, key, isStatic, source, self);
}
