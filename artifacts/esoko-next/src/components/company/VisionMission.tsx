import { Eye, Target, HeartHandshake } from 'lucide-react';

const ITEMS = [
  {
    icon: Eye,
    title: 'Vision',
    lead: '“Empowering Farmers, Restoring Earth”',
    text: 'Our tagline sums up our vision: a dual commitment to agricultural prosperity and environmental sustainability.',
  },
  {
    icon: Target,
    title: 'Mission',
    lead: 'Connecting last-mile communities with services through digital innovation.',
    text: 'We provide a reliable technology platform that manages transactions end to end, bringing efficiency and transparency to intervention programmes.',
  },
  {
    icon: HeartHandshake,
    title: 'Core Commitment',
    lead: 'Empowering every link in the agricultural value chain.',
    text: 'We harness technology to drive positive change in African agricultural markets.',
  },
];

/** Vision and Mission content supplied by Esoko for the About section. */
export function VisionMission() {
  return (
    <div id="vision" className="vision-mission scroll-mt-24 mt-16 md:mt-20" aria-labelledby="vision-mission-title">
      <div className="max-w-3xl">
        <h3 id="vision-mission-title" className="font-heading text-2xl font-bold text-foreground md:text-3xl">Vision and Mission</h3>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground md:text-lg">
          Our guiding principles centre on the power of technology to improve rural livelihoods and environmental health.
        </p>
      </div>
      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
        {ITEMS.map(({ icon: Icon, title, lead, text }) => (
          <article key={title} className="vision-card">
            <span className="vision-icon" aria-hidden="true"><Icon className="h-5 w-5" /></span>
            <h4>{title}</h4>
            <p className="vision-lead">{lead}</p>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
