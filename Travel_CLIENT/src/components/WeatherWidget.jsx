import { useState, useEffect } from 'react';
import { FaCloudSun, FaTemperatureHigh, FaWind, FaMapMarkerAlt, FaSearch } from 'react-icons/fa';

export default function WeatherWidget({ defaultCity = 'Delhi' }) {
  const [city, setCity] = useState(defaultCity);
  const [searchInput, setSearchInput] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchWeather = async (cityName) => {
    setLoading(true);
    setError('');
    try {
      // 1. Geocode city
      const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=en&format=json`);
      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        throw new Error('City not found');
      }

      const location = geoData.results[0];
      setCity(location.name);

      // 2. Fetch weather using lat/lon
      const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&timezone=auto`);
      const weatherData = await weatherRes.json();

      setWeather({
        temp: weatherData.current_weather.temperature,
        wind: weatherData.current_weather.windspeed,
        code: weatherData.current_weather.weathercode,
        maxTemp: weatherData.daily.temperature_2m_max[0],
        minTemp: weatherData.daily.temperature_2m_min[0],
        country: location.country
      });

    } catch (err) {
      setError(err.message || 'Failed to map coordinates');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchWeather(defaultCity);
  }, [defaultCity]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchInput.trim()) {
      fetchWeather(searchInput);
      setSearchInput('');
    }
  };

  // Basic WMO Weather Code Mapping to simple descriptions
  const getWeatherDesc = (code) => {
    if (code === 0) return 'Clear Sky';
    if (code >= 1 && code <= 3) return 'Partly Cloudy';
    if (code >= 45 && code <= 48) return 'Foggy';
    if (code >= 51 && code <= 67) return 'Rainy';
    if (code >= 71 && code <= 77) return 'Snowy';
    if (code >= 95) return 'Thunderstorm';
    return 'Overcast';
  };

  return (
    <div className="card-glass overflow-hidden relative">
      <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/20 rounded-full blur-3xl -mr-10 -mt-10" />
      
      <div className="flex justify-between items-center mb-6 relative z-10">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <FaCloudSun className="text-yellow-400" /> Live Weather
        </h3>
        
        <form onSubmit={handleSearch} className="flex relative w-40 md:w-48">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search city..."
            className="w-full bg-white/10 border border-white/20 rounded-full py-1.5 pl-3 pr-8 text-sm text-white focus:outline-none focus:border-blue-400 focus:bg-white/20 transition-all placeholder:text-white/40"
          />
          <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white transition-colors">
            <FaSearch size={12} />
          </button>
        </form>
      </div>

      {loading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
        </div>
      ) : error ? (
        <div className="text-center py-6 text-red-400 font-medium bg-red-500/10 rounded-xl border border-red-500/20">
          {error}.<br/>Please try another city.
        </div>
      ) : weather ? (
        <div className="relative z-10 text-center animate-fade-in-up">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-sm font-medium text-blue-200 mb-6">
            <FaMapMarkerAlt className="text-blue-400" />
            {city}, {weather.country}
          </div>

          <div className="flex items-center justify-center gap-6 mb-8">
            <div className="text-6xl text-yellow-400 drop-shadow-lg">
              {weather.code >= 51 && weather.code <= 67 ? '🌧️' : weather.code <= 3 ? '⛅' : '🌩️'}
            </div>
            <div className="text-left">
              <div className="text-5xl font-black text-white tracking-tighter">
                {Math.round(weather.temp)}°<span className="text-3xl font-medium text-white/50">C</span>
              </div>
              <p className="text-lg font-medium text-blue-300 capitalize">{getWeatherDesc(weather.code)}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white/5 rounded-2xl p-4 border border-white/10 flex items-center justify-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
                <FaTemperatureHigh size={18} />
              </div>
              <div className="text-left">
                <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">H / L</p>
                <p className="text-white font-bold">{Math.round(weather.maxTemp)}° / {Math.round(weather.minTemp)}°</p>
              </div>
            </div>

            <div className="bg-white/5 rounded-2xl p-4 border border-white/10 flex items-center justify-center gap-3">
              <div className="w-10 h-10 rounded-full bg-teal-500/20 flex items-center justify-center text-teal-400">
                <FaWind size={18} />
              </div>
              <div className="text-left">
                <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Wind</p>
                <p className="text-white font-bold">{weather.wind} <span className="text-xs font-normal text-slate-400">km/h</span></p>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
