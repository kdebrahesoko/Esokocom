import { ExternalLink } from 'lucide-react';

const SOURCES = [
  {
    name: 'Forecast and current conditions',
    by: 'MET Norway (Norwegian Meteorological Institute)',
    href: 'https://api.met.no/',
    licence: 'Licensed under CC BY 4.0.',
    licenceHref: 'https://creativecommons.org/licenses/by/4.0/',
    detail: 'Model forecasts, refreshed several times a day. "Now" is the forecast for the current hour, not a reading from a weather station.',
  },
  {
    name: 'Past 7 days',
    by: 'NASA POWER (Prediction Of Worldwide Energy Resources)',
    href: 'https://power.larc.nasa.gov/',
    licence: 'Free and open NASA data.',
    licenceHref: 'https://power.larc.nasa.gov/docs/referencing/',
    detail: 'Daily estimates from satellites and weather models. They are published a few days late, so the most recent days may not appear yet.',
  },
  {
    name: 'Official warnings',
    by: 'Ghana Meteorological Agency (GMet)',
    href: 'https://www.meteo.gov.gh/alerts',
    licence: 'Published by GMet as public domain.',
    licenceHref: 'https://www.meteo.gov.gh/api/cap/rss.xml',
    detail: 'Shown exactly as GMet issues them, for as long as they are in force. Esoko does not write or change warnings.',
  },
  {
    name: 'Town search',
    by: 'OpenStreetMap contributors',
    href: 'https://www.openstreetmap.org/copyright',
    licence: 'Data available under the ODbL.',
    licenceHref: 'https://opendatacommons.org/licenses/odbl/',
    detail: 'Used only to find the location of the town you search for.',
  },
];

const newTab = <span className="sr-only"> (opens in a new tab)</span>;

export function WeatherSources() {
  return (
    <section className="weather-sources py-14" aria-labelledby="weather-sources-title">
      <div className="container mx-auto max-w-6xl px-4 md:px-6">
        <h2 id="weather-sources-title" className="text-2xl font-heading font-bold text-foreground">Where this data comes from</h2>
        <p className="text-muted-foreground mt-2 max-w-3xl">
          Forecasts are estimates and can be wrong, especially for rain over small areas. For planting and harvest
          decisions, also follow advice from GMet and your local extension officer.
        </p>
        <ul className="weather-source-list">
          {SOURCES.map(source => (
            <li key={source.name}>
              <h3>{source.name}</h3>
              <p>
                <a href={source.href} target="_blank" rel="noopener noreferrer">
                  {source.by}<ExternalLink aria-hidden="true" className="weather-inline-icon" />{newTab}
                </a>
              </p>
              <p>{source.detail}</p>
              <p className="weather-source-licence">
                <a href={source.licenceHref} target="_blank" rel="noopener noreferrer">{source.licence}{newTab}</a>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
