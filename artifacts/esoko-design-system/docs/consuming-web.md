# Consuming Esoko Design System on the web

Read docs/AGENTS.md, then the inventory and runtime references. This is a pilot;
do not apply it to existing screens until the catalog is complete and the user
has separately approved application.

After approval, add `@workspace/esoko-design-system` as a workspace dependency
according to the workspace dependency rules. Import the package directly:

```tsx
import { ScrollButton } from '@workspace/esoko-design-system/components/ui/scroll-button';
import { buttonClass } from '@workspace/esoko-design-system/lib/button-styles';
import { DemoHandoffProvider } from '@workspace/esoko-design-system/lib/demo-handoff';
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
