# Consuming Esoko Design System on the web

Read docs/AGENTS.md, then the inventory and runtime references. The eight-family
extraction is complete. The user approved Next.js adoption separately;
applying it to other existing screens still requires separate approval.

After approval, add `@workspace/esoko-design-system` as a workspace dependency
according to the workspace dependency rules. Import the package directly:

```tsx
import { ScrollButton } from '@workspace/esoko-design-system/components/ui/scroll-button';
import { buttonClass } from '@workspace/esoko-design-system/lib/button-styles';
import { DemoHandoffProvider } from '@workspace/esoko-design-system/lib/demo-handoff';
import { HeroDots } from '@workspace/esoko-design-system/components/ui/hero-dots';
import { SocialBrandIcon } from '@workspace/esoko-design-system/components/ui/social-brand-icon';
```

Theme import:
```css
@import "@workspace/esoko-design-system/styles.css";
```

The standalone theme includes Tailwind 4 and preflight. Existing Next instead uses:
```css
@import "@workspace/esoko-design-system/next.css";
```
This token-only entry registers the package's component sources and light brand
scopes; it never imports Tailwind/preflight. Next retains its one theme/utilities
pipeline, zero-specificity scoped reset, root fallback palette and separate
Resources/Careers styles. Shared fonts/colors/radius reference generated values.
Do not import both entries. Never copy tokens or source code into a consumer.

First render ScrollButton with buttonClass, typecheck and confirm its source-light
theme. A WorkWithEsokoButton consumer must supply its real routing callback through
DemoHandoffProvider. Do not invent a demo URL or replace the real form submission.
The source Button is included; there is no toast hook or Toaster.

## Complete component exports

- `components/ui/button`: Button, buttonVariants, type ButtonProps.
- `components/ui/motion`: Motion, FadeUp, RevealUp.
- `components/ui/reveal`: Reveal.
- `components/ui/company-actions`: ScrollToButton, WorkWithEsokoButton.
- `components/ui/form-fields`: Field, errorProps, inputClass, ServerError,
  SubmitLabel, SuccessPanel, NoScriptNote.
- `components/ui/scroll-button`: ScrollButton.
- `components/ui/hero-dots`: HeroDots.
- `components/ui/social-brand-icon`: SocialBrandIcon, type SocialPlatform.
- `hooks/use-reduced-motion`: useReducedMotion.
- `lib/demo-handoff`: DemoHandoffProvider, useBookDemo.
- `lib/button-styles`: buttonClass.
- `lib/utils`: cn.
- `lib/component-text`: ComponentTextProvider, useComponentText.

Wrap shared form visuals in ComponentTextProvider with a `(text: string) => string`
callback when the app has a catalog. Without it, source English is unchanged.
Next's DesignSystemProvider bridges its I18nContext and demo callback. The
catalog, API calls and route ownership remain application-specific. React JSX
pragmas keep this package independent of Next's custom JSX runtime. Next bundles
the package and deduplicates React; other source consumers must likewise use
one React instance (e.g. Vite resolve.dedupe).

HeroDots takes no props and needs a positioned, bounded parent. It is decorative,
non-interactive and transparent under reduced motion, exactly as in the source.
SocialBrandIcon supports Facebook, Instagram, LinkedIn, X and YouTube; it renders
a decorative 24px SVG. Put the accessible label on the surrounding link/control.
