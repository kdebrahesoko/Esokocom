import Image from 'next/image';
import { Award } from 'lucide-react';
import { ACCOLADES, ASSET_BASE } from './CompanyData';
import { Reveal } from '@workspace/esoko-design-system/components/ui/reveal';

const AWARD_PHOTOS = [
  {
    src: `${ASSET_BASE}/company/esoko-team-awards-2023.webp`,
    alt: 'Esoko team members with award plaques at the Ghana Most Respected CEOs Awards 2023.',
    caption: 'Esoko team members at the Ghana Most Respected CEOs Awards 2023.',
  },
  {
    src: `${ASSET_BASE}/company/dan-asare-kyei-awards-2023.webp`,
    alt: 'Esoko CEO Dan Asare-Kyei holding two Ghana Industry and Entrepreneurship Awards.',
    caption: 'Esoko CEO Dan Asare-Kyei with his 2023 awards.',
  },
] as const;

/** Count of accolades per year, oldest first, for the year chart. */
function accoladesByYear() {
  const counts = new Map<number, number>();
  for (const item of ACCOLADES) counts.set(item.year, (counts.get(item.year) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => a[0] - b[0]).map(([year, count]) => ({ year, count }));
}

export function AccoladesSection() {
  const years = accoladesByYear();
  const max = Math.max(...years.map(y => y.count));
  const first = years[0].year;
  const last = years[years.length - 1].year;

  return (
    <section id="accolades" aria-labelledby="accolades-title" className="company-accolades scroll-mt-24 bg-background py-20 md:py-24">
      <div className="container mx-auto px-4 md:px-6">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal hidden={{ opacity: 0, y: 20 }} visible={{ opacity: 1, y: 0 }} className="lg:col-span-5">
            <span className="mb-4 inline-block rounded-full border border-border bg-muted px-5 py-2 text-sm font-semibold text-primary">
              Recognition
            </span>
            <h2 id="accolades-title" className="font-heading text-3xl font-bold leading-tight text-foreground md:text-4xl">
              Our Accolades
            </h2>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground md:text-lg">
              Since {first}, Esoko&apos;s work in agricultural technology, communication and innovation has been recognised by award programmes in Ghana, across Africa and internationally.
            </p>
          </Reveal>
          <figure className="lg:col-span-7">
            <div className="relative aspect-[3/2] overflow-hidden rounded-xl bg-muted">
              <Image
                src={`${ASSET_BASE}/company/award-presentation.webp`}
                alt="An Esoko representative receives an award trophy on stage at a business awards ceremony."
                fill
                sizes="(min-width: 1024px) 55vw, 100vw"
                className="object-cover"
              />
            </div>
            <figcaption className="mt-2 text-sm text-muted-foreground">Esoko receiving an award at a business awards ceremony.</figcaption>
          </figure>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2" data-testid="accolade-award-gallery">
          {AWARD_PHOTOS.map(photo => (
            <figure key={photo.src}>
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-muted">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(min-width: 1024px) 32vw, (min-width: 640px) 48vw, 100vw"
                  className="object-contain"
                />
              </div>
              <figcaption className="mt-2 text-sm text-muted-foreground">{photo.caption}</figcaption>
            </figure>
          ))}
        </div>

        <figure className="accolade-chart mt-14" aria-labelledby="accolade-chart-title">
          <figcaption>
            <strong id="accolade-chart-title">Awards and recognitions by year</strong>
            <span>{ACCOLADES.length} awards, nominations and finalist places, {first}–{last}. Years with none are not shown.</span>
          </figcaption>
          <div className="accolade-columns" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${years.length}, minmax(0, 1fr))` }}>
            {years.map(({ year, count }) => (
              <div key={year} className="accolade-column">
                <span className="accolade-value">{count}</span>
                <span className="accolade-bar" style={{ height: `${(count / max) * 100}%` }} />
                <span className="accolade-year">{year}</span>
              </div>
            ))}
          </div>
          <table className="sr-only">
            <caption>Awards and recognitions by year</caption>
            <thead><tr><th scope="col">Year</th><th scope="col">Number</th></tr></thead>
            <tbody>{years.map(({ year, count }) => <tr key={year}><th scope="row">{year}</th><td>{count}</td></tr>)}</tbody>
          </table>
        </figure>

        <ul className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" data-testid="accolade-list">
          {ACCOLADES.map(item => (
            <li key={`${item.title}-${item.body}`} className="accolade-card">
              <span className="accolade-icon" aria-hidden="true"><Award className="h-5 w-5" /></span>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
              <p className="accolade-card-year">{item.year}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
