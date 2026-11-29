import type { Context } from "react";
import type { I18nValue } from "./core";
export type { I18nValue };
export const I18nContext: Context<I18nValue | null>;
export function setRequestI18n(value: I18nValue | null): void;
export function getRequestI18n(): I18nValue | null;
