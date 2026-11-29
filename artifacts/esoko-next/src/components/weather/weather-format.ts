import {
  Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudMoon, CloudRain, CloudSnow, CloudSun, Moon, Sun,
  type LucideIcon,
} from 'lucide-react';

/** Plain-language label and icon for a MET Norway symbol code such as "lightrainshowers_day". */
export function describeSymbol(symbol: string | undefined): { label: string; Icon: LucideIcon } {
  const code = (symbol ?? '').replace(/_(day|night|polartwilight)$/, '');
  const night = symbol?.endsWith('_night');
  if (code.includes('thunder')) return { label: 'Thunderstorms', Icon: CloudLightning };
  if (code.includes('snow') || code.includes('sleet')) return { label: 'Snow or sleet', Icon: CloudSnow };
  if (code.startsWith('heavyrain')) return { label: 'Heavy rain', Icon: CloudRain };
  if (code.startsWith('lightrain')) return { label: code.includes('showers') ? 'Light showers' : 'Light rain', Icon: CloudDrizzle };
  if (code.startsWith('rain')) return { label: code.includes('showers') ? 'Rain showers' : 'Rain', Icon: CloudRain };
  if (code === 'fog') return { label: 'Fog', Icon: CloudFog };
  if (code === 'cloudy') return { label: 'Cloudy', Icon: Cloud };
  if (code === 'partlycloudy') return { label: 'Partly cloudy', Icon: night ? CloudMoon : CloudSun };
  if (code === 'fair') return { label: 'Mostly clear', Icon: night ? CloudMoon : CloudSun };
  if (code === 'clearsky') return { label: 'Clear', Icon: night ? Moon : Sun };
  return { label: 'Conditions unavailable', Icon: Cloud };
}

const COMPASS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
/** Direction the wind blows from, in words. */
export function windFrom(degrees: number): string {
  return COMPASS[Math.round((((degrees % 360) + 360) % 360) / 45) % 8];
}

/** "Mon 30 Nov" from a YYYY-MM-DD calendar date (no time zone shift). */
export function dayLabel(date: string, todayDate?: string): string {
  if (todayDate && date === todayDate) return 'Today';
  return new Intl.DateTimeFormat('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })
    .format(new Date(`${date}T12:00:00Z`));
}

/** Short date range such as "19–25 Nov". */
export function dateRange(first: string, last: string): string {
  const fmt = (date: string, opts: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('en-GB', { ...opts, timeZone: 'UTC' }).format(new Date(`${date}T12:00:00Z`));
  return first.slice(0, 7) === last.slice(0, 7)
    ? `${fmt(first, { day: 'numeric' })}–${fmt(last, { day: 'numeric', month: 'short' })}`
    : `${fmt(first, { day: 'numeric', month: 'short' })} – ${fmt(last, { day: 'numeric', month: 'short' })}`;
}

/** Visitor-local time with zone, e.g. "14:00 GMT". Client-only (depends on the browser zone). */
export function timeLabel(iso: string, withDay = false): string {
  return new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit', minute: '2-digit', timeZoneName: 'short',
    ...(withDay ? { weekday: 'short', day: 'numeric', month: 'short' } : {}),
  }).format(new Date(iso));
}

export const fmtTemp = (value: number | null) => (value === null ? '–' : `${Math.round(value)}°`);
export const fmtRain = (value: number | null) => (value === null ? '–' : `${value < 10 ? value.toFixed(1) : Math.round(value)} mm`);
