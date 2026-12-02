import { useState } from 'react';
import { Reveal } from '../../components/ui/reveal';
import { buttonClass } from '../../lib/button-styles';
export default function RevealDemo() {
  const [key, setKey] = useState(0);
  return <div className="space-y-6"><button className={buttonClass('min-h-11')} onClick={() => setKey(key+1)}>Replay reveal</button>
    <div key={key} className="space-y-4">
      <Reveal as="h2" hidden={{opacity:0,y:20}} visible={{opacity:1,y:0}} className="text-2xl font-bold">Heading reveal</Reveal>
      <Reveal hidden={{opacity:0,x:-20}} visible={{opacity:1,x:0}} delay={0.15} duration={0.45} className="rounded-lg border p-6">Horizontal reveal · custom delay and duration</Reveal>
      <Reveal as="p" hidden={{opacity:0}} visible={{opacity:1}}>Reduced motion applies the visible state immediately.</Reveal>
    </div></div>;
}
