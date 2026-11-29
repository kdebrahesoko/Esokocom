'use client';

import { useCallback, useEffect, useState } from 'react';
import { NEXT_BASE_PATH } from '@/lib/site-links';
import { DEFAULT_WEATHER_PLACE, WEATHER_PLACE_STORAGE_KEY } from '@/lib/weather/locations';
import type { WeatherPlace, WeatherResponse } from '@/lib/weather/types';

const PLACE_EVENT = 'esoko-weather-place';

function readSavedPlace(): WeatherPlace | null {
  try {
    const saved = JSON.parse(window.localStorage.getItem(WEATHER_PLACE_STORAGE_KEY) ?? 'null') as WeatherPlace | null;
    if (saved && typeof saved.name === 'string' && Number.isFinite(saved.lat) && Number.isFinite(saved.lon)) return saved;
  } catch { /* storage unavailable or malformed */ }
  return null;
}

/**
 * The visitor's chosen place, shared by the Weather page and the homepage preview.
 * Starts with the default on the server and first render (no hydration mismatch),
 * then switches to the remembered place after mount.
 */
export function useWeatherPlace(): [WeatherPlace, (place: WeatherPlace) => void, boolean] {
  const [place, setPlaceState] = useState<WeatherPlace>(DEFAULT_WEATHER_PLACE);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = readSavedPlace();
    if (saved) setPlaceState(saved);
    setReady(true);
    const sync = () => { const next = readSavedPlace(); if (next) setPlaceState(next); };
    window.addEventListener(PLACE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => { window.removeEventListener(PLACE_EVENT, sync); window.removeEventListener('storage', sync); };
  }, []);

  const setPlace = useCallback((next: WeatherPlace) => {
    setPlaceState(next);
    try {
      window.localStorage.setItem(WEATHER_PLACE_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(PLACE_EVENT));
    } catch { /* remembering is optional */ }
  }, []);

  return [place, setPlace, ready];
}

type State = { status: 'loading' } | { status: 'error' } | { status: 'ready'; data: WeatherResponse };

export function useWeather(place: WeatherPlace, enabled: boolean): State & { retry: () => void } {
  const [state, setState] = useState<State>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    setState({ status: 'loading' });
    fetch(`${NEXT_BASE_PATH}/weather-data/conditions/?lat=${place.lat}&lon=${place.lon}`, { signal: controller.signal })
      .then(response => (response.ok ? response.json() as Promise<WeatherResponse> : Promise.reject(new Error(String(response.status)))))
      .then(data => setState({ status: 'ready', data }))
      .catch(() => { if (!controller.signal.aborted) setState({ status: 'error' }); });
    return () => controller.abort();
  }, [place.lat, place.lon, enabled, attempt]);

  return { ...state, retry: () => setAttempt(n => n + 1) };
}

export async function searchWeatherPlaces(query: string): Promise<WeatherPlace[]> {
  const response = await fetch(`${NEXT_BASE_PATH}/weather-data/search/?q=${encodeURIComponent(query)}`);
  if (!response.ok) throw new Error(String(response.status));
  return ((await response.json()) as { places: WeatherPlace[] }).places;
}
