# Button

Source `artifacts/esoko-next/src/components/home/ui/button.tsx:1–64`, discovered
in the recursive migration audit after the initial extraction inventory.
This corrects the initial seven-family inventory; the component is required by
six consumers (Navbar, HeroCarousel, DeveloperSection, ContactHandoffSection,
ContactForm and DemoRequestForm), so migrate it rather than leave a duplicate.

Workspace-owned source with shadcn-style API; public dependencies Radix Slot
and class-variance-authority are preserved. Destination `components/ui/button`.
`cn` is behavior-identical to source home/utils and comes from lib/utils.
Preserve forwardRef, asChild, ButtonProps, buttonVariants, six variants
(default/destructive/outline/secondary/ghost/link), four sizes, disabled/native
button props and class overrides. Only imports, JSX pragma, comments and
formatting differ; no component behavior or class strings are changed.

Story covers every variant/size, disabled, labelled icon, asChild link and local
click feedback. See runtime.md for source light and derived dark caveats.
