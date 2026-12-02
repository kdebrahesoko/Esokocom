import { useState } from 'react';
import { ScrollToButton, WorkWithEsokoButton } from '../../components/ui/company-actions';
import { DemoHandoffProvider } from '../../lib/demo-handoff';
import { buttonClass } from '../../lib/button-styles';
export default function CompanyActionsDemo() {
  const [count, setCount] = useState(0);
  return <div className="space-y-6"><DemoHandoffProvider onOpen={() => setCount(count+1)}>
    <div className="flex flex-wrap gap-4"><WorkWithEsokoButton className={buttonClass('min-h-11')}>Work with Esoko</WorkWithEsokoButton>
      <ScrollToButton target="company-actions-target" className={buttonClass('min-h-11','outline')}>Explore our impact</ScrollToButton></div>
    </DemoHandoffProvider>
    <p role="status">Demo callback received {count} times. This story never navigates or sends a request.</p>
    <p id="company-actions-target" className="rounded-lg bg-muted p-6">In-page destination</p>
    <p className="text-sm text-muted-foreground">These source buttons accept styling through className, not a variant or disabled prop. The source scroll action requests smooth scrolling; the extracted theme respects reduced motion globally.</p>
  </div>;
}
