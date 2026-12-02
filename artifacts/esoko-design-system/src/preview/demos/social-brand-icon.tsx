import { useState } from 'react';
import { SocialBrandIcon, type SocialPlatform } from '../../components/ui/social-brand-icon';
import { Guidelines } from '../parts';

const platforms: SocialPlatform[] = ['Facebook', 'Instagram', 'LinkedIn', 'X', 'YouTube'];
export default function SocialBrandIconDemo() {
  const [selected, setSelected] = useState<SocialPlatform | null>(null);
  return <div className="space-y-8">
    <div className="flex flex-wrap gap-5" data-testid="social-icon-examples">
      {platforms.map(platform => <div key={platform} className="flex flex-col items-center gap-3">
        <button type="button" aria-label={`Preview ${platform} icon`} onClick={() => setSelected(platform)}
          className="flex min-h-11 min-w-11 items-center justify-center rounded-full border text-primary transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-4">
          <SocialBrandIcon platform={platform} />
        </button>
        <span className="text-sm">{platform}</span>
      </div>)}
    </div>
    <p role="status" className="text-sm text-muted-foreground">{selected ? `${selected} selected. This preview does not open an external site.` : 'Select an icon to preview its action label.'}</p>
    <div className="flex flex-wrap gap-5 rounded-xl border bg-muted p-6" aria-label="Icons inheriting text color">
      {platforms.map(platform => <span key={platform} className="text-foreground" role="img" aria-label={platform}><SocialBrandIcon platform={platform} /></span>)}
    </div>
    <Guidelines items={[{kind:'do',text:'Use the real brand artwork and give icon-only controls a meaningful accessible label.'},{kind:'dont',text:'Substitute a generic symbol for a social platform’s brand mark.'}]} />
    <p className="text-sm text-muted-foreground">Source icons are 24 × 24, inherit current text color, and are decorative inside their labelled control. Original artwork: Simple Icons v11.15.0, CC0.</p>
  </div>;
}
