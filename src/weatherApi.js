
import { from, map, switchMap, throwError } from 'rxjs';
import { fromFetch } from 'rxjs/fetch';


function fetchJson(url, errorMessage) {
  return fromFetch(url).pipe(
    switchMap((response) => {
      if (!response.ok) {
        return throwError(() => new Error(errorMessage));
      }

      return from(response.json());
    }),
  );
}



export function getWeather(city) {

  const searchUrl = new URL('https://geocoding-api.open-meteo.com/v1/search');

  searchUrl.search = new URLSearchParams({
    name: city,
    count: '1',
    language: 'en',
    format: 'json',
  }).toString();


  return fetchJson(searchUrl, 'City search is unavailable right now. Please try again.')
    .pipe(
      map((result) => {
        const location = result.results?.[0];

        if (!location) {
          throw new Error(`We couldn't find "${city}". Check the spelling and try again.`);
        }

        return location;
      }),

      switchMap((location) => {

        const weatherUrl = new URL('https://api.open-meteo.com/v1/forecast');

        weatherUrl.search = new URLSearchParams({
          latitude: String(location.latitude),
          longitude: String(location.longitude),
          current: 'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m',
          hourly: 'temperature_2m,weather_code',
          daily: 'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset',
          forecast_days: '5',
          timezone: 'auto',
        }).toString();


        return fetchJson(weatherUrl, 'Weather data is unavailable right now. Please try again.')
          .pipe(
            map((weather) => ({ location, weather }))
          );

      }),
    );

}
