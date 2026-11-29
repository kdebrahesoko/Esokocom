export type I18nValue = { locale: string; catalog: Record<string, string> | null; localizeHref?: (href: string) => string };
export function textKey(text: string): string;
export function hashKey(key: string): string;
export function translateText(catalog: Record<string, string> | null, text: string): string;
export function mayNeedTranslation(type: unknown, props: Record<string, unknown> | null): boolean;
export function translateProps<P>(type: unknown, props: P, i18n: I18nValue | null): P;
