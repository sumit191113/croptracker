import { WeatherData, DailyForecast } from '../types';

const API_KEY = 'aea86a59919961eb60b593dbae51ac33';
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

export const getWeatherByPin = async (pincode: string): Promise<WeatherData> => {
  // Pincode usually requires country code for accuracy, assuming India (IN)
  const response = await fetch(`${BASE_URL}/weather?zip=${pincode},IN&appid=${API_KEY}&units=metric`);
  if (!response.ok) throw new Error('Weather data not found');
  const current = await response.json();
  
  // Get forecast using lat/lon from current weather
  const forecast = await getForecast(current.coord.lat, current.coord.lon);
  
  return formatWeatherData(current, forecast);
};

export const getWeatherByLocation = async (lat: number, lon: number): Promise<WeatherData> => {
  const response = await fetch(`${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
  if (!response.ok) throw new Error('Weather data not found');
  const current = await response.json();
  
  const forecast = await getForecast(lat, lon);
  
  return formatWeatherData(current, forecast);
};

const getForecast = async (lat: number, lon: number): Promise<DailyForecast[]> => {
  // Using 5 day / 3 hour forecast
  const response = await fetch(`${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
  if (!response.ok) return [];
  const data = await response.json();
  
  // Process 3-hour chunks into daily summaries
  // We take one reading per day (around noon) or aggregate
  const dailyMap = new Map<string, DailyForecast>();
  
  data.list.forEach((item: any) => {
    const date = new Date(item.dt * 1000);
    const dateStr = date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' });
    
    if (!dailyMap.has(dateStr)) {
      dailyMap.set(dateStr, {
        date: dateStr,
        tempMax: item.main.temp_max,
        tempMin: item.main.temp_min,
        icon: item.weather[0].icon,
        description: item.weather[0].main,
        rainProb: item.pop * 100 // Probability of precipitation
      });
    } else {
      const existing = dailyMap.get(dateStr)!;
      existing.tempMax = Math.max(existing.tempMax, item.main.temp_max);
      existing.tempMin = Math.min(existing.tempMin, item.main.temp_min);
      // Update rain prob if higher
      existing.rainProb = Math.max(existing.rainProb, item.pop * 100);
    }
  });

  return Array.from(dailyMap.values()).slice(1, 6); // Next 5 days
};

const formatWeatherData = (current: any, forecast: DailyForecast[]): WeatherData => {
  return {
    cityName: current.name,
    temp: Math.round(current.main.temp),
    feelsLike: Math.round(current.main.feels_like),
    humidity: current.main.humidity,
    windSpeed: Math.round(current.wind.speed * 3.6), // m/s to km/h
    description: current.weather[0].description,
    icon: current.weather[0].icon,
    pressure: current.main.pressure,
    rainChance: forecast.length > 0 ? forecast[0].rainProb : 0,
    forecast
  };
};

export const getFarmingTip = (weather: WeatherData): string => {
  if (weather.rainChance && weather.rainChance > 50) return "🌧️ Heavy rain expected. Avoid spraying pesticides today.";
  if (weather.temp > 35) return "☀️ High heat alert. Irrigate crops in the evening to reduce water loss.";
  if (weather.windSpeed > 20) return "💨 Strong winds detected. Support tall crops like Banana or Maize.";
  if (weather.humidity > 80) return "💧 High humidity. Watch out for fungal diseases in vegetables.";
  return "✅ Weather looks good for general field work.";
};
