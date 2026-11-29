import type { DailyWeather } from '@/lib/weather/types';
import { dayLabel, describeSymbol, fmtRain, fmtTemp } from './weather-format';

type Props = {
  id: string;
  title: string;
  note: string;
  days: DailyWeather[];
  todayDate?: string;
  showConditions?: boolean;
  windNote: string;
};

/**
 * Day-by-day chart built as a table: every value is printed as text, and the
 * bars only repeat what the numbers say, so it reads correctly with a screen
 * reader, without colour and on very narrow screens.
 */
export function DailyWeatherChart({ id, title, note, days, todayDate, showConditions = false, windNote }: Props) {
  const temps = days.flatMap(day => [day.minC, day.maxC]).filter((value): value is number => value !== null);
  const low = Math.floor(Math.min(...temps)) - 1;
  const high = Math.ceil(Math.max(...temps)) + 1;
  const span = Math.max(1, high - low);
  const rainScale = Math.max(10, ...days.map(day => day.rainMm ?? 0));

  return (
    <figure className="weather-chart" aria-labelledby={`${id}-title`}>
      <figcaption>
        <h3 id={`${id}-title`}>{title}</h3>
        <p>{note}</p>
      </figcaption>
      <div className="weather-chart-scroll">
        <table>
          <caption className="sr-only">{title}. {windNote}</caption>
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col" className="weather-col-temp">Low and high</th>
              <th scope="col" className="weather-col-rain">Rain</th>
              <th scope="col" className="weather-col-wind">Wind</th>
              <th scope="col" className="weather-col-humidity">Humidity</th>
            </tr>
          </thead>
          <tbody>
            {days.map(day => {
              const condition = showConditions ? describeSymbol(day.symbol) : null;
              const left = day.minC === null ? 0 : ((day.minC - low) / span) * 100;
              const right = day.maxC === null ? 0 : ((high - day.maxC) / span) * 100;
              return (
                <tr key={day.date}>
                  <th scope="row">
                    <span className="weather-day">{dayLabel(day.date, todayDate)}</span>
                    {condition && (
                      <span className="weather-day-condition">
                        <condition.Icon aria-hidden="true" className="w-4 h-4" />
                        <span className="weather-day-condition-text">{condition.label}</span>
                      </span>
                    )}
                  </th>
                  <td className="weather-col-temp">
                    <span className="weather-range">
                      <span className="weather-range-value weather-range-low"><span className="sr-only">Low </span>{fmtTemp(day.minC)}</span>
                      <span className="weather-range-track" aria-hidden="true">
                        {day.minC !== null && day.maxC !== null && <span style={{ left: `${left}%`, right: `${right}%` }} />}
                      </span>
                      <span className="weather-range-value"><span className="sr-only">High </span>{fmtTemp(day.maxC)}</span>
                    </span>
                  </td>
                  <td className="weather-col-rain">
                    <span className="weather-rain">
                      <span className="weather-rain-track" aria-hidden="true">
                        <span style={{ width: `${day.rainMm ? Math.max(6, (day.rainMm / rainScale) * 100) : 0}%` }} />
                      </span>
                      <span>{fmtRain(day.rainMm)}</span>
                    </span>
                  </td>
                  <td className="weather-col-wind">{day.windKmh === null ? '–' : `${day.windKmh} km/h`}</td>
                  <td className="weather-col-humidity">{day.humidityPct === null ? '–' : `${day.humidityPct}%`}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="weather-chart-footnote">{windNote}</p>
    </figure>
  );
}
