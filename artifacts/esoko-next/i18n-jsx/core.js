/**
 * Shared translation logic. Catalog keys are a 53-bit hash of the English
 * source text (trimmed, whitespace collapsed), so English stays verbatim in
 * components and English output is untouched (no context = passthrough).
 */
export function textKey(text) {
  return text.trim().replace(/\s+/g, " ");
}

export function hashKey(key) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < key.length; i++) {
    const ch = key.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

const HAS_LETTER = /\p{L}/u;

export function translateText(catalog, text) {
  if (typeof text !== "string" || !catalog) return text;
  const key = textKey(text);
  if (!key || !HAS_LETTER.test(key)) return text;
  const translated = catalog[hashKey(key)];
  if (typeof translated !== "string" || !translated) return text;
  const lead = /^\s*/.exec(text)[0];
  const trail = /\s*$/.exec(text)[0];
  return lead + translated + trail;
}

const SKIP_ELEMENTS = new Set(["script", "style", "code", "kbd", "samp"]);
const TEXT_ATTRIBUTES = ["alt", "aria-label", "title", "placeholder", "aria-description", "aria-roledescription", "aria-valuetext"];

/** True when an element could need translation, so runtimes skip context reads otherwise. */
export function mayNeedTranslation(type, props) {
  if (!props) return false;
  const c = props.children;
  if (typeof c === "string") return true;
  if (Array.isArray(c) && c.some(item => typeof item === "string")) return true;
  if (typeof type === "string") {
    if (type === "a" && typeof props.href === "string") return true;
    for (const name of TEXT_ATTRIBUTES) if (typeof props[name] === "string") return true;
  }
  return false;
}

/**
 * @param {{ locale: string, catalog: Record<string,string>|null, localizeHref?: (href: string) => string }} i18n
 */
export function translateProps(type, props, i18n) {
  if (!i18n || !i18n.catalog && !i18n.localizeHref) return props;
  if (typeof type === "string" && SKIP_ELEMENTS.has(type)) return props;
  // translate="no" keeps text as written (language names, brand marks), as in HTML.
  if (props.translate === "no") return props;
  const catalog = i18n.catalog;
  let out = props;
  const set = (name, value) => {
    if (out === props) out = { ...props };
    out[name] = value;
  };
  const children = props.children;
  if (typeof children === "string") {
    const next = translateText(catalog, children);
    if (next !== children) set("children", next);
  } else if (Array.isArray(children)) {
    let changed = false;
    const next = children.map(item => {
      if (typeof item !== "string") return item;
      const value = translateText(catalog, item);
      if (value !== item) changed = true;
      return value;
    });
    if (changed) set("children", next);
  }
  if (typeof type === "string") {
    for (const name of TEXT_ATTRIBUTES) {
      const value = props[name];
      if (typeof value === "string") {
        const next = translateText(catalog, value);
        if (next !== value) set(name, next);
      }
    }
    // Links with hrefLang point at a specific language version and are left alone.
    if (type === "a" && typeof props.href === "string" && !props.hrefLang && i18n.localizeHref) {
      const next = i18n.localizeHref(props.href);
      if (next !== props.href) set("href", next);
    }
  }
  return out;
}
