# Expo consumption boundary

This extraction is a web component library. No native component library is
implemented or promised; do not import DOM components or CSS into Expo.

Only after separate approval, a native consumer may depend on this workspace
package and read portable tokens:

```tsx
import tokens from '@workspace/esoko-design-system/tokens';
```

Read docs/AGENTS.md and references/runtime.md first. Source light is the Next
brand scope; dark is derived. Existing mobile palette differences are not
authorization to replace mobile colors. Font-family token names are web
stacks; native font loading/weight mapping requires platform-specific work.
Do not reference nonexistent components/native exports.
