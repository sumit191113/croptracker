import React, { useState, useEffect } from 'react';
import { getWeatherByPin, getWeatherByLocation, getFarmingTip } from '../services/weatherService';
import { WeatherData } from '../types';
import { CloudRain, Wind, Droplets, MapPin, Search, Navigation, Sun, Thermometer, Loader2 } from 'lucide-react';

const WeatherView: React.FC = () => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [pincode, setPincode] = useState('');

  const fetchWeatherByPin = async () => {
    if (pincode.length !== 6) {
      setError('Please enter a valid 6-digit Pincode');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await getWeatherByPin(pincode);
      setWeather(data);
    } catch (err) {
      setError('Could not fetch weather. Please check PIN code.');
    } finally {
      setLoading(false);
    }
  };

  const fetchWeatherByLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      return;
    }
    setLoading(true);
    setError('');
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const data = await getWeatherByLocation(position.coords.latitude, position.coords.longitude);
          setWeather(data);
        } catch (err) {
          setError('Could not fetch weather for your location.');
        } finally {
          setLoading(false);
        }
      },
      () => {
        setError('Location access denied. Please use PIN code.');
        setLoading(false);
      }
    );
  };

  return (
    <div className="pb-24 animate-fade-in space-y-6">
      {/* Header Container with stable height to minimize CLS */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 min-h-[160px]">
        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2 mb-4">
          <Sun className="w-6 h-6 text-orange-500" /> Mandi Mausam
        </h2>

        <div className="flex gap-2">
          <div className="relative flex-1">
            <input 
              type="number"
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              placeholder="Enter PIN Code"
              className="w-full p-3 pl-10 bg-gray-50 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-kisan-500 font-bold text-gray-700"
            />
            <MapPin className="w-5 h-5 text-gray-400 absolute left-3 top-3.5" />
          </div>
          <button 
            onClick={fetchWeatherByPin}
            className="bg-kisan-600 text-white p-3 rounded-xl hover:bg-kisan-700 active:scale-95 transition-transform"
            aria-label="Search"
          >
            <Search className="w-5 h-5" />
          </button>
          <button 
            onClick={fetchWeatherByLocation}
            className="bg-blue-50 text-blue-600 border border-blue-100 p-3 rounded-xl hover:bg-blue-100 active:scale-95 transition-transform"
            aria-label="Current Location"
          >
            <Navigation className="w-5 h-5" />
          </button>
        </div>
        
        {error && <p className="text-red-500 text-xs mt-2 font-bold bg-red-50 p-2 rounded-lg">{error}</p>}
        {loading && (
          <div className="flex items-center gap-2 text-kisan-600 text-sm mt-3 font-medium">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Fetching update...</span>
          </div>
        )}
      </div>

      {weather && (
        <div className="animate-fade-in space-y-6">
          {/* Current Weather Card with min-height */}
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden min-h-[280px]">
             <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
             
             <div className="relative z-10">
                <div className="flex justify-between items-start">
                    <div>
                        <h3 className="text-2xl font-bold">{weather.cityName}</h3>
                        <p className="text-blue-100 text-sm font-medium capitalize">{weather.description}</p>
                    </div>
                    <img 
                      src={`https://openweathermap.org/img/wn/${weather.icon}@2x.png`} 
                      alt="weather icon"
                      loading="lazy"
                      width="64"
                      height="64"
                      className="w-16 h-16 drop-shadow-md"
                    />
                </div>

                <div className="mt-6 flex items-baseline gap-2">
                    <span className="text-6xl font-bold font-hind leading-tight">{weather.temp}°</span>
                    <span className="text-lg text-blue-100">Feels like {weather.feelsLike}°</span>
                </div>

                <div className="mt-8 grid grid-cols-3 gap-4 border-t border-white/20 pt-4">
                    <div className="text-center">
                        <div className="flex justify-center mb-1"><Droplets className="w-5 h-5 text-blue-200" /></div>
                        <span className="block font-bold">{weather.humidity}%</span>
                        <span className="text-[10px] text-blue-200 uppercase font-bold">Humidity</span>
                    </div>
                    <div className="text-center border-l border-white/20">
                        <div className="flex justify-center mb-1"><Wind className="w-5 h-5 text-blue-200" /></div>
                        <span className="block font-bold">{weather.windSpeed}</span>
                        <span className="text-[10px] text-blue-200 uppercase font-bold">km/h Wind</span>
                    </div>
                    <div className="text-center border-l border-white/20">
                        <div className="flex justify-center mb-1"><CloudRain className="w-5 h-5 text-blue-200" /></div>
                        <span className="block font-bold">{weather.rainChance}%</span>
                        <span className="text-[10px] text-blue-200 uppercase font-bold">Rain Prob</span>
                    </div>
                </div>
             </div>
          </div>

          {/* Advisory */}
          <div className="bg-orange-50 border border-orange-100 rounded-2xl p-5 shadow-sm min-h-[80px]">
             <h4 className="font-bold text-orange-800 flex items-center gap-2 mb-2">
                <Thermometer className="w-5 h-5" /> Kisan Advice
             </h4>
             <p className="text-sm text-gray-700 font-medium leading-relaxed">
                {getFarmingTip(weather)}
             </p>
          </div>

          {/* Forecast */}
          <div className="min-h-[300px]">
            <h3 className="font-bold text-gray-800 mb-3 ml-1">Next 5 Days</h3>
            <div className="space-y-3">
               {weather.forecast.map((day, idx) => (
                   <div key={idx} className="bg-white p-4 rounded-xl shadow-sm border border-gray-50 flex items-center justify-between hover:bg-gray-50 transition-colors">
                       <div className="flex items-center gap-3">
                           <img 
                              src={`https://openweathermap.org/img/wn/${day.icon}.png`} 
                              loading="lazy"
                              width="40"
                              height="40"
                              className="w-10 h-10 bg-gray-100 rounded-full"
                              alt=""
                           />
                           <div>
                               <p className="font-bold text-gray-800">{day.date}</p>
                               <p className="text-xs text-gray-500 capitalize">{day.description}</p>
                           </div>
                       </div>
                       
                       <div className="flex items-center gap-4 text-sm font-medium">
                           <div className="flex items-center gap-1 text-blue-600">
                               <Droplets className="w-3 h-3" /> {Math.round(day.rainProb)}%
                           </div>
                           <div className="text-gray-800">
                               <span className="font-bold">{Math.round(day.tempMax)}°</span>
                               <span className="text-gray-400 text-xs ml-1">/ {Math.round(day.tempMin)}°</span>
                           </div>
                       </div>
                   </div>
               ))}
            </div>
          </div>
        </div>
      )}
      
      {!weather && !loading && (
          <div className="text-center py-20 opacity-60">
              <Sun className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 font-medium">Enter PIN code to see weather forecast</p>
          </div>
      )}
    </div>
  );
};

export default WeatherView;