import { useState } from 'react';
import { HeroDots } from '../../components/ui/hero-dots';
import { buttonClass } from '../../lib/button-styles';
import { Guidelines } from '../parts';

export default function HeroDotsDemo() {
  const [generation, setGeneration] = useState(0);
  const [shown, setShown] = useState(true);
  return <div className="space-y-6">
    <div className="flex flex-wrap gap-3">
      <button className={buttonClass('min-h-11')} onClick={() => setGeneration(generation + 1)}>Regenerate dots</button>
      <button className={buttonClass('min-h-11', 'outline')} aria-pressed={shown} onClick={() => setShown(!shown)}>{shown ? 'Hide effect' : 'Show effect'}</button>
    </div>
    <div className="relative isolate min-h-64 overflow-hidden rounded-xl border bg-primary/10 p-8" data-testid="hero-dots-stage">
      {shown && <HeroDots key={generation} />}
      <h2 className="relative text-2xl font-bold">Decorative data dots</h2>
      <p className="relative mt-3 max-w-md text-sm">The source effect sits behind content. It never captures a pointer or adds information to the accessibility tree.</p>
    </div>
    <p className="text-sm text-muted-foreground">Source behavior: 28 randomly placed dots appear after mounting. With reduced motion enabled, their animation is removed and they remain transparent. The preview controls only mount or unmount the original effect.</p>
    <Guidelines items={[{kind:'do',text:'Keep motion purposeful and respect the visitor’s reduced-motion preference.'},{kind:'dont',text:'Use decorative animation to carry essential information.'}]} />
  </div>;
}
