export type Language = 'en' | 'kn';
export type AppTab = 'doctor' | 'mandi' | 'weather' | 'advisor' | 'community';

export interface WeatherReport {
  temperature: string;
  condition: string;
  humidity: string;
  windSpeed: string;
  spraySuitability: string;
  soilMoistureEstimate: string;
  agriAdvice: string;
  forecast: { day: string; temp: string; condition: string }[];
}

export interface AnalysisResult {
  status: 'healthy' | 'diseased' | 'unknown';
  cropName: string;
  diseaseName?: string;
  confidence: number;
  description: string;
  treatment: string[];
  prevention: string[];
  pesticides?: string[];
}

export interface MandiPrice {
  market: string;
  crop: string;
  price: string;
  unit: string;
  trend: 'up' | 'down' | 'stable';
}

export interface CropAdvice {
  bestCrop: string;
  expectedYield: string;
  reasoning: string;
  rainPrediction: string;
}

export interface PestAlert {
  id: number;
  crop: string;
  pest: string;
  location: string;
  lat: number;
  lng: number;
  timestamp: string;
}
