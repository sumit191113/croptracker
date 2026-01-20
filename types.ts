export interface PriceRecord {
  id: string;
  vegetable: string;
  price: number; // ₹ per kg
  date: string; // ISO date string YYYY-MM-DD
  market?: string;
  notes?: string;
  timestamp: number;
  synced?: boolean;
}

export enum Season {
  SUMMER = "Garmi (Summer)",
  MONSOON = "Baarish (Monsoon)",
  WINTER = "Sardi (Winter)",
  SPRING = "Basant (Spring)"
}

export interface VegetableStats {
  name: string;
  averagePrice: number;
  highestPrice: number;
  lowestPrice: number;
  bestSeason: Season;
  trend: 'up' | 'down' | 'stable';
}

export type ViewState = 'dashboard' | 'add' | 'analytics' | 'history' | 'assistant' | 'more' | 'weather' | 'chat';

export const POPULAR_VEGETABLES = [
  "Potato (Aloo)",
];

// Weather Types
export interface WeatherData {
  temp: number;
  humidity: number;
  windSpeed: number;
  description: string;
  icon: string;
  cityName: string;
  feelsLike: number;
  pressure: number;
  rainChance?: number; // Approximate
  forecast: DailyForecast[];
}

export interface DailyForecast {
  date: string; // Day name
  tempMax: number;
  tempMin: number;
  icon: string;
  description: string;
  rainProb: number;
}

// Chat Types
export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  timestamp: number;
  deviceId?: string; // To identify own messages
}
