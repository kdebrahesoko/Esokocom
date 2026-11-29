'use client';

import { useId, useState, type FormEvent } from 'react';
import { Loader2, MapPin, Search } from 'lucide-react';
import { WEATHER_PRESETS } from '@/lib/weather/locations';
import type { WeatherPlace } from '@/lib/weather/types';
import { searchWeatherPlaces } from './useWeather';

type Props = { place: WeatherPlace; onChange: (place: WeatherPlace) => void; compact?: boolean };

const keyOf = (place: WeatherPlace) => `${place.lat},${place.lon}`;

export function LocationPicker({ place, onChange, compact = false }: Props) {
  const id = useId();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'idle' | 'searching' | 'error' | 'empty'>('idle');
  const [results, setResults] = useState<WeatherPlace[]>([]);
  const isPreset = WEATHER_PRESETS.some(preset => keyOf(preset) === keyOf(place));

  async function search(event: FormEvent) {
    event.preventDefault();
    const q = query.trim();
    if (q.length < 2) { setStatus('empty'); setResults([]); return; }
    setStatus('searching');
    try {
      const places = await searchWeatherPlaces(q);
      setResults(places);
      setStatus(places.length ? 'idle' : 'empty');
    } catch {
      setResults([]);
      setStatus('error');
    }
  }

  function choose(next: WeatherPlace) {
    onChange(next);
    setResults([]);
    setQuery('');
    setStatus('idle');
  }

  const select = (
    <div className="weather-field">
      <label htmlFor={`${id}-preset`}>Farming area</label>
      <div className="weather-select">
        <MapPin aria-hidden="true" className="w-4 h-4" />
        <select id={`${id}-preset`} value={isPreset ? keyOf(place) : 'custom'}
          onChange={event => {
            const next = WEATHER_PRESETS.find(preset => keyOf(preset) === event.target.value);
            if (next) choose(next);
          }}>
          {!isPreset && <option value="custom">{place.name}</option>}
          {WEATHER_PRESETS.map(preset => (
            <option key={keyOf(preset)} value={keyOf(preset)}>{preset.name}, {preset.detail.replace(', Ghana', '')}</option>
          ))}
        </select>
      </div>
    </div>
  );

  if (compact) return <div className="weather-picker weather-picker-compact">{select}</div>;

  return (
    <div className="weather-picker">
      {select}
      <form className="weather-field" role="search" onSubmit={search}>
        <label htmlFor={`${id}-search`}>Or search for a town</label>
        <div className="weather-search">
          <input id={`${id}-search`} type="search" value={query} autoComplete="off" maxLength={80}
            placeholder="For example, Yendi" aria-describedby={`${id}-search-status`}
            onChange={event => setQuery(event.target.value)} />
          <button type="submit" disabled={status === 'searching'}>
            {status === 'searching'
              ? <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />
              : <Search aria-hidden="true" className="w-4 h-4" />}
            Search
          </button>
        </div>
        <p id={`${id}-search-status`} className="weather-search-status" role="status">
          {status === 'searching' && 'Searching…'}
          {status === 'empty' && (query.trim().length < 2 ? 'Type at least 2 letters of a town name.' : 'No towns found. Check the spelling or try a nearby larger town.')}
          {status === 'error' && 'Search is unavailable right now. Choose a farming area from the list instead.'}
        </p>
        {results.length > 0 && (
          <ul className="weather-results" aria-label="Matching towns">
            {results.map(result => (
              <li key={`${keyOf(result)}-${result.name}`}>
                <button type="button" onClick={() => choose(result)}>
                  <strong>{result.name}</strong>
                  {result.detail && <span>{result.detail}</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
      </form>
    </div>
  );
}
