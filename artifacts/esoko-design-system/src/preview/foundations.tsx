import tokens from '../generated/tokens';
import { Guidelines } from './parts';
import { Motion, FadeUp } from '../components/ui/motion';
import { Reveal } from '../components/ui/reveal';
import { ScrollButton } from '../components/ui/scroll-button';
import { ScrollToButton, WorkWithEsokoButton } from '../components/ui/company-actions';
import { Field, inputClass, errorProps } from '../components/ui/form-fields';
import { DemoHandoffProvider } from '../lib/demo-handoff';
import { buttonClass } from '../lib/button-styles';
import { useState } from 'react';
import { HeroDots } from '../components/ui/hero-dots';
import { SocialBrandIcon, type SocialPlatform } from '../components/ui/social-brand-icon';
import { Button } from '../components/ui/button';

export function OverviewPage() {
  const [opened, setOpened] = useState(false);
  return <div className="space-y-8">
    <div className="rounded-lg border border-border bg-muted p-5">
      <p className="font-semibold">Source extraction complete</p>
      <p className="mt-2 text-sm text-muted-foreground">Eight reusable component families, source-backed foundations and usage guidelines. Next.js adoption is approved; existing canvas mockups remain separate.</p>
    </div>
    <div className="grid gap-4 sm:grid-cols-3">
      {(['primary', 'secondary', 'accent'] as const).map(role => <div key={role} className="overflow-hidden rounded-lg border">
        <div className="h-20" style={{ background: `hsl(var(--${role}))` }} />
        <p className="p-4 text-sm capitalize">{role} <span className="block font-mono text-xs text-muted-foreground">{tokens.color.light[role]} · source light</span></p>
      </div>)}
    </div>
    <section className="rounded-xl border bg-card p-6 sm:p-8">
      <p className="text-sm font-medium text-muted-foreground">Typography</p>
      <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Technology built around people.</h2>
      <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">Inter keeps information clear. Plus Jakarta Sans establishes a confident heading hierarchy. Green controls, orange accents and generous whitespace retain the existing Esoko identity.</p>
    </section>
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="space-y-4 rounded-xl border p-6 lg:col-span-2">
        <h2 className="text-lg font-semibold">Button</h2>
        <div className="flex flex-wrap gap-3"><Button onClick={() => setOpened(true)}>Primary action</Button><Button variant="outline">Outline</Button><Button disabled>Disabled</Button></div>
      </section>
      <section className="space-y-4 rounded-xl border p-6">
        <h2 className="text-lg font-semibold">Company actions</h2>
        <DemoHandoffProvider onOpen={() => setOpened(true)}>
          <div className="flex flex-wrap gap-3">
            <WorkWithEsokoButton className={buttonClass('min-h-11')}>Work with Esoko</WorkWithEsokoButton>
            <ScrollToButton target="pilot-destination" className={buttonClass('min-h-11', 'outline')}>Our impact</ScrollToButton>
          </div>
        </DemoHandoffProvider>
        {opened && <p role="status" className="text-sm">Demo handoff callback received. No navigation or submission occurred.</p>}
      </section>
      <section className="space-y-4 rounded-xl border p-6">
        <h2 className="text-lg font-semibold">Fields and feedback</h2>
        <Field id="overview-email" label="Email"><input type="email" className={inputClass} {...errorProps('overview-email')} placeholder="you@organization.com" /></Field>
      </section>
      <section className="space-y-4 rounded-xl border p-6">
        <h2 className="text-lg font-semibold">Offering motion</h2>
        <Motion className="rounded-md bg-muted p-4" whileHover={{ y: -3 }}>Motion · hover feedback</Motion>
        <FadeUp>FadeUp · on entry</FadeUp>
        <p className="text-sm text-muted-foreground">RevealUp viewport examples are available in the Offering motion story.</p>
      </section>
      <section className="space-y-4 rounded-xl border p-6">
        <h2 className="text-lg font-semibold">Company reveal</h2>
        <Reveal hidden={{ opacity: 1, y: 0 }} visible={{ opacity: 1, y: 0 }} className="rounded-md bg-muted p-4">Reveal · visible state. Open the Company reveal story to replay the animation.</Reveal>
      </section>
      <section className="space-y-4 rounded-xl border p-6 lg:col-span-2">
        <h2 className="text-lg font-semibold">Scroll button</h2>
        <ScrollButton target="pilot-destination" className={buttonClass('min-h-11')}>Explore the section</ScrollButton>
        <p id="pilot-destination" className="scroll-mt-8 text-sm text-muted-foreground">Scroll destination · controls preserve the source APIs.</p>
      </section>
      <section className="space-y-4 rounded-xl border p-6">
        <h2 className="text-lg font-semibold">Social brand icons</h2>
        <div className="flex flex-wrap gap-5">
          {(['Facebook','Instagram','LinkedIn','X','YouTube'] as SocialPlatform[]).map(platform =>
            <span key={platform} role="img" aria-label={platform} className="text-primary"><SocialBrandIcon platform={platform} /></span>)}
        </div>
        <p className="text-sm text-muted-foreground">Original platform artwork, inheriting the surrounding text color.</p>
      </section>
      <section className="relative isolate overflow-hidden rounded-xl border bg-primary/10 p-6">
        <HeroDots />
        <h2 className="relative text-lg font-semibold">Hero dots</h2>
        <p className="relative mt-4 text-sm">Decorative motion with source behavior preserved. Essential content stays separate from the effect.</p>
      </section>
    </div>
    <p className="text-sm text-muted-foreground">Source light is the reference theme. Dark is derived for this library preview, not an existing Next.js screen. Known source accessibility limitations are documented under Colors and component stories.</p>
  </div>;
}
export function LogoPage() {
  return <div className="space-y-6"><div className="rounded-xl border bg-white p-8"><img src={`${import.meta.env.BASE_URL}esoko-logo.png`} alt="Esoko official logo" className="h-16 w-auto" /></div>
    <Guidelines items={[{kind:'do',text:'Use the official mark without stretching, recoloring or added effects; leave clear space at least the height of the E.'},{kind:'dont',text:'Recreate the logo or treat a photograph or generated favicon as the official mark.'}]} />
  </div>;
}
export function ColorsPage() {
  const [dark, setDark] = useState(false);
  const values = dark ? tokens.color.dark : tokens.color.light;
  return <div className="space-y-6">
    <p className="text-sm">Primary is green; secondary is earth gold; accent is leaf green. The separate brand orange is {tokens.source.brand}. Source HSL values are converted to rounded hex.</p>
    <button className={buttonClass('min-h-11')} onClick={() => setDark(!dark)}>{dark ? 'Show source light values' : 'Show derived dark values'}</button>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{Object.entries(values).map(([name, hex]) => <div key={name} className="overflow-hidden rounded-lg border"><div className="h-16" style={{ background: hex }} /><div className="p-3"><p className="text-sm">{name}</p><code className="text-xs text-muted-foreground">{hex}</code></div></div>)}</div>
    <Guidelines items={[{kind:'do',text:'Let neutrals carry most of the interface. Use orange as a limited brand signal and check every text pairing.'},{kind:'dont',text:'Use source orange behind normal-size white text: its roughly 4.09:1 contrast is below AA. Source green supports readable white labels.'}]} />
    <p className="text-sm text-muted-foreground">Source fidelity is not accessibility certification. Muted foreground, accent/white and destructive/white also need contrast review before adoption. Chart and sidebar assignments are derived from the palette, not source chart specifications.</p>
  </div>;
}
export function FontsPage() {
  return <div className="space-y-8"><section><h2 className="text-3xl font-bold">Plus Jakarta Sans</h2><p className="mt-3">Headings · source weights 500 / 600 / 700 / 800</p></section><section><p className="text-2xl">Inter for clear everyday information</p><p className="mt-3">Body and interface · source weights 400 / 500 / 600</p></section>
    {[['text-5xl','Page heading'],['text-3xl','Section heading'],['text-xl','Supporting heading'],['text-base','Body text'],['text-sm','Interface label'],['text-xs','Caption']] .map(([size,label]) => <p key={size} className={`${size} break-words`}>{label}</p>)}
    <Guidelines items={[{kind:'do',text:'Use one clear H1, size and weight for hierarchy, and readable body text of at least 16px.'},{kind:'dont',text:'Add new font downloads or rely on color alone to establish hierarchy.'}]} />
    <p className="text-sm text-muted-foreground">Georgia and system monospace are fallback roles, not additional brand fonts. Source fields retain their existing 14px classes; review before mobile adoption.</p>
  </div>;
}
export function LayoutPage() {
  return <div className="space-y-6"><p>Spacing base: {tokens.spacing} · radius base: {tokens.radius} (20px). Radius steps: 16 / 18 / 20 / 24px.</p>
    <div className="flex flex-wrap gap-6">{['sm','md','lg','xl'].map(r => <div key={r} className={`rounded-${r} border bg-muted p-6`}>{r}</div>)}</div>
    <Guidelines items={[{kind:'do',text:'Use the Tailwind spacing scale, a centered maximum-width container, and consistent section rhythm. Design for 360px first.'},{kind:'do',text:'Prefer whitespace to unnecessary boxes. Reserve edge-to-edge layouts for intentional photographic sections.'},{kind:'dont',text:'Hide important content on mobile or allow body-level horizontal scrolling.'}]} />
    <p className="text-sm text-muted-foreground">Resources and Careers use separate paper/forest surfaces. The unscoped Next root also differs from this brand scope; no page palettes were normalized during extraction.</p>
  </div>;
}
export function GuidelinesPage() {
  return <Guidelines items={[{kind:'do',text:'Write plainly and lead with the benefit to the reader. Many visitors use English as a second language.'},{kind:'do',text:'Prefer real, approved Esoko photography and describe people with dignity and meaningful alt text.'},{kind:'dont',text:'Present generated people as real Esoko staff, farmers or events, or invent claims and statistics.'},{kind:'do',text:'Use visible form labels, helpful errors, clear success states, keyboard focus and human-readable action labels.'},{kind:'do',text:'Keep motion purposeful and respect reduced-motion preferences.'}]} />;
}
