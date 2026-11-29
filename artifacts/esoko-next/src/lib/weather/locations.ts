import type { WeatherPlace } from "./types";

/**
 * Key farming areas offered in the location list. Coordinates are town centres
 * (OpenStreetMap). Visitors can search for any other town.
 */
export const WEATHER_PRESETS: readonly WeatherPlace[] = [
  { name: "Tamale", detail: "Northern Region, Ghana", lat: 9.4008, lon: -0.8393, countryCode: "gh" },
  { name: "Bolgatanga", detail: "Upper East Region, Ghana", lat: 10.7856, lon: -0.8514, countryCode: "gh" },
  { name: "Wa", detail: "Upper West Region, Ghana", lat: 10.0601, lon: -2.5099, countryCode: "gh" },
  { name: "Techiman", detail: "Bono East Region, Ghana", lat: 7.585, lon: -1.9364, countryCode: "gh" },
  { name: "Sunyani", detail: "Bono Region, Ghana", lat: 7.3399, lon: -2.3268, countryCode: "gh" },
  { name: "Kumasi", detail: "Ashanti Region, Ghana", lat: 6.6885, lon: -1.6244, countryCode: "gh" },
  { name: "Ho", detail: "Volta Region, Ghana", lat: 6.6008, lon: 0.4713, countryCode: "gh" },
  { name: "Koforidua", detail: "Eastern Region, Ghana", lat: 6.0941, lon: -0.2591, countryCode: "gh" },
  { name: "Cape Coast", detail: "Central Region, Ghana", lat: 5.1053, lon: -1.2466, countryCode: "gh" },
  { name: "Accra", detail: "Greater Accra Region, Ghana", lat: 5.6037, lon: -0.187, countryCode: "gh" },
];

export const DEFAULT_WEATHER_PLACE: WeatherPlace = WEATHER_PRESETS[0];

export const WEATHER_PLACE_STORAGE_KEY = "esoko_weather_place";
