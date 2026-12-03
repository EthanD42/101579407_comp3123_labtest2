# 101579407_comp3123_labtest2

## Project overview

Sky Notes is a responsive React application that presents current weather and forecast information for a searched city. The interface displays temperature, conditions, humidity, wind speed, precipitation, sunrise and sunset times, an hourly forecast, and a five-day forecast. Users can switch between Celsius and Fahrenheit.

## Features

- Search for a city and retrieve its weather data.
- View current conditions and apparent temperature.
- Review humidity, wind speed, and precipitation.
- View local sunrise and sunset times.
- Browse hourly and five-day forecasts.
- Switch displayed temperatures between Celsius and Fahrenheit.
- Display loading and error feedback when data is being retrieved or a city cannot be found.

## API and data

The application uses the free [Open-Meteo API](https://open-meteo.com/). No API key is required.

1. The Geocoding API searches for the city and returns its coordinates:
   `https://geocoding-api.open-meteo.com/v1/search`
2. The Forecast API uses those coordinates to retrieve current, hourly, and daily weather:
   `https://api.open-meteo.com/v1/forecast`

The forecast request uses the `current`, `hourly`, `daily`, `forecast_days`, and `timezone` parameters. Weather descriptions are derived from the WMO weather codes returned by the API.

## Implementation

- React function components manage UI and weather data with `useState`.
- `useEffect` starts the weather request when the selected city changes and unsubscribes when the component updates or unmounts.
- The API module uses RxJS observables and `fromFetch` to request geocoding and forecast data in sequence.
- Vite provides the development server and production build.

## Run locally

Requirements: Node.js 18 or newer and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). To create and preview a production build, run:

```bash
npm run build
npm run preview
```

## Application screenshot

The following screenshot shows the Sky Notes dashboard with current conditions and forecast information.

![Sky Notes weather dashboard showing current conditions and forecasts](./screenshots/weather-main.png)

## Postman API response screenshots

These screenshots show successful GET requests to the Open-Meteo endpoints used by the application.

### City geocoding response

![Postman geocoding request and response for Toronto](./screenshots/postman-geocoding.png)

### Weather forecast response

![Postman forecast request and response](./screenshots/postman-weather.png)

## Deployment

Deployment status: not yet published. The Vite production build outputs to `dist`. No API-key environment variable is required.
