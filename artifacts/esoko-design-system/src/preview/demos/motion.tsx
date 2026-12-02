import { useState } from 'react';
import { Motion, FadeUp, RevealUp } from '../../components/ui/motion';
import { buttonClass } from '../../lib/button-styles';
export default function MotionDemo() {
  const [key, setKey] = useState(0);
  return <div className="space-y-6"><button className={buttonClass('min-h-11')} onClick={() => setKey(key + 1)}>Replay examples</button>
    <div key={key} className="space-y-4">
      <Motion whileHover={{ scale: 1.02 }} className="rounded-lg border p-6">Motion: hover state</Motion>
      <FadeUp as="h2" className="text-2xl font-semibold">FadeUp: heading</FadeUp>
      <RevealUp y={12} delay={0.1} className="rounded-lg bg-muted p-6">RevealUp: custom distance and delay</RevealUp>
      <Motion as="p" respectReduced={true} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Reduced motion removes transition props.</Motion>
    </div></div>;
}
