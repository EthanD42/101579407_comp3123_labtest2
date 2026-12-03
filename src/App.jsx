
import React, { useEffect, useState } from 'react';

import {
  ArrowDown,
  ArrowUp,
  Cloud,
  CloudSun,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  Droplets,
  MapPin,
  Search,
  Sunrise,
  Sunset,
  Wind,
} from 'lucide-react';

import { getWeather } from './weatherApi.js';
import { describeWeather, formatDay, temperature } from './weather.js';



function WeatherIcon({ code, isDay = true, size = 28, className = '' }) {

  const iconProps = { size, strokeWidth: 1.8, className, 'aria-hidden': true };

  if ([45, 48].includes(code)) return <CloudFog {...iconProps} />;
  if ([51, 53, 55, 56, 57].includes(code)) return <CloudDrizzle {...iconProps} />;
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return <CloudRain {...iconProps} />;
  if ([71, 73, 75, 77, 85, 86].includes(code)) return <CloudSnow {...iconProps} />;
  if ([95, 96, 99].includes(code)) return <CloudLightning {...iconProps} />;
  if ([1, 2].includes(code)) return <CloudSun {...iconProps} />;
  if (code === 3) return <Cloud {...iconProps} />;


  return isDay ? (
    <span className={`sun-icon ${className}`} aria-hidden="true">☀</span>
  ) : (
    <span className={`moon-icon ${className}`} aria-hidden="true">☾</span>
  );

}



function formatClock(value) {

  if (!value) return '--:--';

  return new Date(value).toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit'
  });

}



function App() {

  const [query, setQuery] = useState('Toronto');
  const [city, setCity] = useState('Toronto');
  const [weatherData, setWeatherData] = useState(null);
  const [unit, setUnit] = useState('C');
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');
  const [retryCount, setRetryCount] = useState(0);


  useEffect(() => {

    setStatus('loading');
    setError('');

    const subscription = getWeather(city).subscribe({
      next: (result) => {
        setWeatherData(result);
        setStatus('ready');
      },

      error: (requestError) => {
        setError(requestError.message || 'Something went wrong while loading the weather.');
        setStatus('error');
      },
    });


    return () => subscription.unsubscribe();

  }, [city, retryCount]);



  function handleSearch(event) {

    event.preventDefault();

    const nextCity = query.trim();

    if (nextCity) setCity(nextCity);

  }



  const current = weatherData?.weather.current;
  const daily = weatherData?.weather.daily;
  const hourly = weatherData?.weather.hourly;
  const location = weatherData?.location;
  const code = current?.weather_code ?? 0;
  const description = describeWeather(code);

  const placeName = location
    ? [location.name, location.admin1, location.country].filter(Boolean).join(', ')
    : city;



  return (
    <main className="app-shell">

      <header className="topbar">

        <a className="brand" href="#" aria-label="Sky Notes home">
          <span className="brand-mark"><CloudSun size={21} strokeWidth={2.2} /></span>
          <span>Sky Notes</span>
        </a>

        <div className="topbar-note">
          <span className="live-dot" />
          Local weather and forecast
        </div>

        <div className="unit-toggle" role="group" aria-label="Temperature units">

          <button
            type="button"
            className={unit === 'C' ? 'active' : ''}
            aria-pressed={unit === 'C'}
            onClick={() => setUnit('C')}
          >
            °C
          </button>

          <button
            type="button"
            className={unit === 'F' ? 'active' : ''}
            aria-pressed={unit === 'F'}
            onClick={() => setUnit('F')}
          >
            °F
          </button>

        </div>

      </header>



      <section className="intro-row">

        <div>
          <p className="eyebrow">WEATHER FOR WHERE YOU ARE</p>
          <h1>What's the weather like?</h1>
          <p className="intro-copy">Search a city to see what's happening outside.</p>
        </div>

        <form className="search-form" onSubmit={handleSearch} role="search">

          <Search size={19} aria-hidden="true" />

          <label className="sr-only" htmlFor="city-search">Search for a city</label>

          <input
            id="city-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search any city..."
            autoComplete="off"
          />

          <button type="submit" aria-label="Search city">
            <span>Search</span>
            <Search size={17} aria-hidden="true" />
          </button>

        </form>

      </section>



      {status === 'error' && (
        <div className="error-banner" role="alert">

          <span>{error}</span>

          <button type="button" onClick={() => setRetryCount((count) => count + 1)}>
            Try again
          </button>

        </div>
      )}



      <section className={`weather-grid ${status === 'loading' ? 'is-loading' : ''}`} aria-live="polite">

        <article className="current-card panel">

          <div className="card-heading">

            <div className="location-label"><MapPin size={15} /> CURRENT WEATHER</div>

            {current && <span className="updated-label">LIVE NOW</span>}

          </div>


          {status === 'loading' && !current ? (

            <div className="loading-state">
              <span className="loader" /> Finding your forecast...
            </div>

          ) : (

            <>

              <div className="current-main">

                <div>

                  <p className="location-name">{placeName}</p>

                  <div className="temperature">
                    {current ? temperature(current.temperature_2m, unit) : '--°'}
                  </div>

                  <p className="condition">{current ? description : 'Weather loading'}</p>

                  {current && (
                    <p className="feels-like">
                      Feels like {temperature(current.apparent_temperature, unit)}
                    </p>
                  )}

                </div>


                <div className="hero-weather-icon" aria-label={description}>
                  <WeatherIcon code={code} isDay={current?.is_day === 1} size={86} />
                </div>

              </div>


              <div className="current-divider" />


              <div className="detail-row">

                <div className="detail-item">
                  <span className="detail-icon humidity"><Droplets size={18} /></span>
                  <span>
                    <small>Humidity</small>
                    <strong>{current ? `${current.relative_humidity_2m}%` : '--'}</strong>
                  </span>
                </div>

                <div className="detail-item">
                  <span className="detail-icon wind"><Wind size={19} /></span>
                  <span>
                    <small>Wind speed</small>
                    <strong>{current ? `${Math.round(current.wind_speed_10m)} km/h` : '--'}</strong>
                  </span>
                </div>

                <div className="detail-item">
                  <span className="detail-icon rain"><CloudRain size={18} /></span>
                  <span>
                    <small>Precipitation</small>
                    <strong>{current ? `${current.precipitation} mm` : '--'}</strong>
                  </span>
                </div>

              </div>

            </>

          )}

        </article>



        <article className="sun-card panel">

          <div className="card-heading">
            <div className="location-label">DAYLIGHT</div>
            <span className="subtle-label">LOCAL TIME</span>
          </div>


          <div className="sun-times">

            <div className="sun-time">
              <span className="sun-time-icon sunrise"><Sunrise size={21} /></span>
              <span>
                <small>Sunrise</small>
                <strong>{daily ? formatClock(daily.sunrise[0]) : '--:--'}</strong>
              </span>
            </div>

            <div className="sun-arc" aria-hidden="true"><span /></div>

            <div className="sun-time sunset-time">
              <span className="sun-time-icon sunset"><Sunset size={21} /></span>
              <span>
                <small>Sunset</small>
                <strong>{daily ? formatClock(daily.sunset[0]) : '--:--'}</strong>
              </span>
            </div>

          </div>

          <div className="timezone-note">
            {location?.timezone_abbreviation || 'Local'} · Today
          </div>

        </article>



        <article className="hourly-card panel">

          <div className="section-heading">

            <div>
              <p className="eyebrow">THE NEXT FEW HOURS</p>
              <h2>Hourly forecast</h2>
            </div>

            <span className="section-symbol"><Wind size={18} /></span>

          </div>


          {hourly && current ? (

            <div className="hourly-list">

              {hourly.time
                .map((time, index) => ({ time, index }))
                .filter(({ time }) => time >= current.time)
                .slice(0, 8)
                .map(({ time, index }, position) => (

                  <div className={`hour-item ${position === 0 ? 'this-hour' : ''}`} key={time}>

                    <span className="hour-time">
                      {position === 0 ? 'Now' : new Date(time).toLocaleTimeString([], { hour: 'numeric' })}
                    </span>

                    <WeatherIcon code={hourly.weather_code[index]} size={23} className="hour-icon" />

                    <strong>{temperature(hourly.temperature_2m[index], unit)}</strong>

                  </div>

                ))}

            </div>

          ) : (

            <div className="forecast-placeholder">Hourly conditions will appear here.</div>

          )}

        </article>



        <article className="week-card panel">

          <div className="section-heading">

            <div>
              <p className="eyebrow">PLAN AHEAD</p>
              <h2>5-day forecast</h2>
            </div>

            <span className="section-symbol"><ArrowUp size={17} /><ArrowDown size={17} /></span>

          </div>


          <div className="week-list">

            {daily ? daily.time.map((date, index) => (

              <div className="week-item" key={date}>

                <span className="week-day">{index === 0 ? 'Today' : formatDay(date)}</span>

                <WeatherIcon code={daily.weather_code[index]} size={22} className="week-icon" />

                <span className="week-condition">{describeWeather(daily.weather_code[index])}</span>

                <div className="week-range">

                  <span>{temperature(daily.temperature_2m_min[index], unit)}</span>

                  <div className="range-track">
                    <i style={{ left: `${18 + index * 6}%`, width: `${39 + (index % 2) * 10}%` }} />
                  </div>

                  <strong>{temperature(daily.temperature_2m_max[index], unit)}</strong>

                </div>

              </div>

            )) : (

              <div className="forecast-placeholder">Your five-day outlook is on its way.</div>

            )}

          </div>

        </article>

      </section>



      <footer className="footer">

        <span>Made for brighter, better-planned days.</span>

        <span>
          Weather data by <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a>
        </span>

      </footer>

    </main>
  );

}



export default App;
