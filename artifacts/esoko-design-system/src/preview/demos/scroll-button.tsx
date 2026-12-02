import { ArrowDown } from 'lucide-react';
import { ScrollButton } from '../../components/ui/scroll-button';
import { buttonClass } from '../../lib/button-styles';
export default function ScrollButtonDemo() {
  return <div className="space-y-8"><div className="flex flex-wrap gap-4">
    <ScrollButton target="scroll-demo-target" className={buttonClass('min-h-11')}>Explore products</ScrollButton>
    <ScrollButton target="scroll-demo-target" className={buttonClass('min-h-11','outline')}>Outline action</ScrollButton>
    <ScrollButton target="scroll-demo-target" bounce ease="easeInOut" ariaLabel="Scroll to example section" className={buttonClass('min-h-11 min-w-11','outline')}><ArrowDown aria-hidden="true" /></ScrollButton>
    <button disabled className={buttonClass('min-h-11')}>Disabled style utility</button>
    </div><div id="scroll-demo-target" className="rounded-lg border p-6">Scroll target · reduced motion uses auto scrolling and disables bounce.</div>
    <p className="text-sm text-muted-foreground">Default and outline appearance come from the source buttonClass utility. ScrollButton itself retains the source props and does not expose disabled.</p>
  </div>;
}
