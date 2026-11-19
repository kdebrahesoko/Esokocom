import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'wouter';
import {
  ClipboardList, MessageSquare, BookOpen, Users, ShoppingCart,
  Code, CheckCircle2, ArrowRight, ExternalLink,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const PRODUCTS = [
  {
    icon: ClipboardList,
    name: 'Insyt & Survey',
    tagline: 'Data Collection Platform',
    features: ['Offline data collection', 'GPS farm boundaries', 'Biometric verification', 'Real-time dashboards'],
    url: 'https://insyt-survey.esoko.com/',
  },
  {
    icon: MessageSquare,
    name: 'Push Messaging',
    tagline: 'Multi-channel Communications',
    features: ['Bulk SMS campaigns', 'Voice-SMS & IVR', 'USSD short codes', 'WhatsApp Business'],
    url: 'https://push.esoko.com/',
  },
  {
    icon: BookOpen,
    name: 'E Content',
    tagline: 'Agricultural Advisory',
    features: ['Hyper-local weather', 'Climate-smart advice', 'Market price alerts', 'Multilingual delivery'],
    url: 'https://content-web.esoko.com/',
  },
  {
    icon: ShoppingCart,
    name: 'Esoko Marketplace',
    tagline: 'Digital Trade Platform',
    features: ['Direct farmer-to-buyer', 'Verified seller profiles', 'Logistics coordination', 'Digital payments'],
    url: 'https://marketplace.esoko.com/',
  },
];

const SERVICES = [
  {
    icon: Users,
    name: 'Deployments',
    desc: 'Coordinate field agents, training, GPS tracking, and programme monitoring.',
    href: '/solutions/deployments',
  },
  {
    icon: Code,
    name: 'Software Development',
    desc: 'Custom data collection apps, AI analytics, and agricultural technology solutions.',
    href: '/products-services',
  },
  {
    icon: MessageSquare,
    name: 'Messaging Services',
    desc: 'Managed campaigns, from farmer segmentation to delivery and analytics — powered by Push.',
    href: '/solutions/messaging',
  },
  {
    icon: BookOpen,
    name: 'Content Services',
    desc: 'Curated, localized agricultural advisory content — powered by E Content.',
    href: '/solutions/content',
  },
];

const linkClass = 'inline-flex min-h-11 items-center gap-2 text-primary font-semibold hover:underline rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 w-fit';

export function SolutionsSection() {
  const reduced = useReducedMotion();
  const reveal = (index: number) => reduced ? {} : {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.3, delay: (index % 2) * 0.08 },
  };

  return (
    <section id="products-services" aria-labelledby="products-services-heading" className="py-24 bg-muted scroll-mt-24">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 id="products-services-heading" className="text-4xl md:text-5xl font-heading font-bold text-foreground mb-4">
            Products &amp; Services
          </h2>
          <p className="text-lg md:text-xl text-muted-foreground leading-relaxed">
            Four platforms. One ecosystem. Professional services to help you design, deploy, and run your programme.
          </p>
        </div>

        <h3 className="text-2xl font-heading font-bold text-foreground mb-3">Products &amp; Platforms</h3>
        <p className="text-muted-foreground mb-8">Standalone platforms you can deploy and operate independently.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {PRODUCTS.map((product, index) => (
            <motion.article key={product.name} {...reveal(index)} className="bg-card rounded-xl border border-border shadow-sm p-6 md:p-8 flex flex-col">
              <div className="flex items-start gap-4 mb-6">
                <div className="w-12 h-12 shrink-0 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                  <product.icon className="w-6 h-6" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-2xl font-heading font-bold text-foreground">{product.name}</h4>
                  <p className="text-muted-foreground mt-1">{product.tagline}</p>
                </div>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6 flex-1">
                {product.features.map(feature => (
                  <li key={feature} className="flex items-start gap-2 text-foreground">
                    <CheckCircle2 className="w-5 h-5 shrink-0 text-primary mt-0.5" aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
              <a href={product.url} target="_blank" rel="noopener noreferrer"
                aria-label={`Launch ${product.name} — opens in a new tab`} className={linkClass}>
                Launch {product.name} <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              </a>
            </motion.article>
          ))}
        </div>

        <div className="mt-16">
          <h3 className="text-2xl font-heading font-bold text-foreground mb-3">Professional Services</h3>
          <p className="text-muted-foreground mb-8">Managed deployments and consulting tailored to your programme.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {SERVICES.map((service, index) => (
              <motion.article key={service.name} {...reveal(index)} className="bg-card rounded-xl border border-border shadow-sm p-6 md:p-8 flex flex-col">
                <service.icon className="w-6 h-6 text-primary mb-4" aria-hidden="true" />
                <h4 className="text-2xl font-heading font-bold text-foreground mb-3">{service.name}</h4>
                <p className="text-muted-foreground leading-relaxed mb-4 flex-1">{service.desc}</p>
                <Link href={service.href} aria-label={`Explore ${service.name}`} className={linkClass}>
                  Explore service <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </motion.article>
            ))}
          </div>
        </div>

        <div className="mt-12 text-center">
          <Button asChild className="rounded-full bg-brand text-white text-xl font-bold min-h-12 h-auto px-6 py-3 whitespace-normal">
            <Link href="/products-services">
              View All Products &amp; Services <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
