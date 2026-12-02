# Consuming Esoko Design System on the web

Read docs/AGENTS.md, then the inventory and runtime references. The seven-family
extraction is complete. Applying it to existing screens still requires the user's
separate approval.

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

The theme includes Tailwind 4 and preflight. Next currently scopes its reset;
audit that boundary and per-page scopes before any migration. Never copy tokens
or source code into a consumer.

First render ScrollButton with buttonClass, typecheck and confirm its source-light
theme. A WorkWithEsokoButton consumer must supply its real routing callback through
DemoHandoffProvider. Do not invent a demo URL or replace the real form submission.
There is no generic Button, toast hook or Toaster in this extracted library.

## Complete component exports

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

HeroDots takes no props and needs a positioned, bounded parent. It is decorative,
non-interactive and transparent under reduced motion, exactly as in the source.
SocialBrandIcon supports Facebook, Instagram, LinkedIn, X and YouTube; it renders
a decorative 24px SVG. Put the accessible label on the surrounding link/control.
