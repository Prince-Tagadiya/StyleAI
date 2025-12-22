
import { WeatherData } from '../types';

export const weatherService = {
  getLocation: (): Promise<{lat: number, lon: number}> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported'));
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
        (err) => reject(err)
      );
    });
  },

  getWeather: async (lat: number, lon: number): Promise<WeatherData> => {
    const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&timezone=auto`);
    const geoRes = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`);
    
    const weatherData = await weatherRes.json();
    const geoData = await geoRes.json();
    
    const code = weatherData.current.weather_code;
    let condition = 'Clear';
    let icon = '☀️';
    
    if (code > 0 && code <= 3) { condition = 'Partly Cloudy'; icon = '⛅'; }
    else if (code >= 45 && code <= 48) { condition = 'Foggy'; icon = '🌫️'; }
    else if (code >= 51 && code <= 67) { condition = 'Rainy'; icon = '🌧️'; }
    else if (code >= 71 && code <= 86) { condition = 'Snowy'; icon = '❄️'; }
    else if (code >= 95) { condition = 'Thunderstorm'; icon = '⛈️'; }

    return {
      temp: Math.round(weatherData.current.temperature_2m),
      condition,
      isRaining: weatherData.current.precipitation > 0,
      location: geoData.address.city || geoData.address.town || geoData.address.village || 'Nearby',
      icon
    };
  }
};
