import { AlertTriangle, CheckCircle2, ExternalLink, Info } from 'lucide-react';
import type { AlertsResult, Section, WeatherPlace } from '@/lib/weather/types';
import { timeLabel } from './weather-format';

export const GMET_ALERTS_URL = 'https://www.meteo.gov.gh/alerts';

type Props = { alerts: Section<AlertsResult>; place: WeatherPlace; limit?: number };

/**
 * Official warnings only, exactly as issued by the Ghana Meteorological Agency.
 * Nothing here is generated or inferred from the forecast.
 */
export function OfficialAlerts({ alerts, place, limit }: Props) {
  const outsideGhana = place.countryCode !== undefined && place.countryCode !== 'gh';

  if (!alerts.ok) {
    return (
      <div className="weather-alerts-state" role="status">
        <Info aria-hidden="true" className="w-5 h-5" />
        <p>
          We couldn&apos;t reach the Ghana Meteorological Agency&apos;s warning feed just now. Check{' '}
          <a href={GMET_ALERTS_URL} target="_blank" rel="noopener noreferrer">GMet&apos;s alerts page<span className="sr-only"> (opens in a new tab)</span></a>{' '}
          for current warnings.
        </p>
      </div>
    );
  }

  const active = alerts.data.active;
  const shown = limit ? active.slice(0, limit) : active;

  return (
    <div className="weather-alerts-body">
      {outsideGhana && (
        <p className="weather-alerts-scope">
          These warnings cover Ghana only. For {place.name}, check your national weather service.
        </p>
      )}
      {active.length === 0 ? (
        <div className="weather-alerts-state" role="status">
          <CheckCircle2 aria-hidden="true" className="w-5 h-5" />
          <p>
            <strong>No active warnings from GMet.</strong>{' '}
            Checked at {timeLabel(alerts.data.checkedAt)}. Warnings appear here once GMet issues them.
          </p>
        </div>
      ) : (
        <ul className="weather-alert-list">
          {shown.map(alert => (
            <li key={alert.id} className={`weather-alert weather-alert-${alert.severity.toLowerCase() || 'unknown'}`}>
              <p className="weather-alert-meta">
                <AlertTriangle aria-hidden="true" className="w-4 h-4" />
                <span>{alert.severity || 'Unknown'} severity</span>
                {alert.coversLocation && <span className="weather-alert-here">Includes {place.name}</span>}
              </p>
              <h3>{alert.headline}</h3>
              {alert.areas.length > 0 && <p className="weather-alert-areas">Areas: {alert.areas.join(', ')}</p>}
              {alert.expires && <p className="weather-alert-areas">In force until {timeLabel(alert.expires, true)}</p>}
              {!limit && alert.description && <p>{alert.description}</p>}
              {!limit && alert.instruction && <p className="weather-alert-instruction"><strong>What to do:</strong> {alert.instruction}</p>}
              <a href={alert.url} target="_blank" rel="noopener noreferrer">
                Read the full warning on GMet <ExternalLink aria-hidden="true" className="w-3.5 h-3.5" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      )}
      {!limit && (
        <p className="weather-alerts-source">
          <a href={GMET_ALERTS_URL} target="_blank" rel="noopener noreferrer">
            All current and past warnings on GMet<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      )}
      {limit && active.length > shown.length && (
        <p className="weather-alerts-more">{active.length - shown.length} more warning{active.length - shown.length === 1 ? '' : 's'} on the Weather page.</p>
      )}
    </div>
  );
}
