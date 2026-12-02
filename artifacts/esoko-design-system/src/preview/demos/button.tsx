import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '../../components/ui/button';
export default function ButtonDemo() {
  const [count, setCount] = useState(0);
  return <div className="space-y-8">
    <div className="flex flex-wrap gap-4">
      {(['default','destructive','outline','secondary','ghost','link'] as const).map(variant =>
        <Button key={variant} variant={variant} onClick={() => setCount(count + 1)}>{variant}</Button>)}
    </div>
    <div className="flex flex-wrap items-center gap-4">
      <Button size="sm">Small</Button><Button>Default</Button><Button size="lg">Large</Button>
      <Button size="icon" aria-label="Example next action"><ArrowRight aria-hidden="true" /></Button>
      <Button disabled>Disabled</Button>
      <Button asChild variant="outline"><a href="#button-example-target">As a link</a></Button>
    </div>
    <p role="status" id="button-example-target">Action received {count} times.</p>
    <p className="text-sm text-muted-foreground">Ported from the nested homepage UI folder with the same Radix Slot, class-variance-authority variants, ref forwarding and class merging. Small/default targets retain source dimensions; this is not an accessibility redesign.</p>
  </div>;
}
